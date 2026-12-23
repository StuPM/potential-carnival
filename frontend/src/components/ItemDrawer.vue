<template>
  <UDrawer
    v-model:open="open"
    :close="{ color: 'neutral', variant: 'subtle', class: 'rounded-full bg-default/80 backdrop-blur' }"
    :ui="{
      content: 'max-h-[90dvh]',
      // No side padding on the container so the backdrop and top band can run edge to edge;
      // the title and sections add px-4 themselves, keeping everything in line
      container: 'p-0 overflow-hidden',
      header: 'relative block p-0',
      wrapper: 'min-w-0 overflow-hidden',
      // Close button floats over the top-right of the backdrop (or the title when there's no backdrop)
      actions: 'absolute right-3 top-3 z-10',
      body: 'overflow-y-auto pb-4',
    }"
  >
    <template #title>
      <img
        v-if="backdrop && !backdropFailed"
        :src="backdrop"
        alt=""
        class="aspect-video max-h-56 w-full object-cover"
        @error="backdropFailed = true"
      />
      <!-- Marquee keeps long and foreign titles readable -->
      <div class="px-4" :class="backdrop && !backdropFailed ? 'pt-3' : 'pt-4 pr-14'">
        <Vue3Marquee :clone="true" :animate-on-overflow-only="true">
          <span class="pr-12 text-xl font-bold">{{ title }}</span>
        </Vue3Marquee>
      </div>
    </template>

    <template #body>
      <div v-if="record && selected">
        <!-- Top: the watch currently selected -->
        <div class="flex gap-4 bg-elevated/60 p-4">
          <div class="w-2/5 max-w-40 shrink-0">
            <Poster :media="record.media" :folded="isRewatch" />
            <p v-if="selected.location" class="mt-2 text-xs text-muted">{{ capitalise(selected.location) }}</p>
          </div>

          <div class="flex min-w-0 flex-col gap-2">
            <div>
              <p class="text-2xl leading-none" :aria-label="`${selected.rating / 2} out of 5`">
                {{ stars(selected.rating) }}
              </p>
              <p class="text-xs text-muted">Finished on the {{ finishedOn }}</p>
            </div>

            <div class="flex flex-wrap gap-1.5">
              <UBadge :icon="kind.icon" :label="kind.label" color="neutral" variant="outline" />
            </div>

            <div class="text-sm text-muted">
              <!-- TODO director / author isn't stored yet (documentation/BACKLOG.md) -->
              <p>{{ record.media.releaseDate.slice(0, 4) }} · [{{ kind.creator }}]</p>
              <p>{{ genres }}</p>
            </div>
          </div>
        </div>

        <!-- Review -->
        <UCollapsible default-open class="border-t border-default">
          <template #default="{ open: isOpen }">
            <ItemDrawerSection icon="i-lucide-align-left" title="Review" :open="isOpen" />
          </template>
          <template #content>
            <p v-if="selected.review" class="px-4 pb-4 text-sm">{{ selected.review }}</p>
            <p v-else class="px-4 pb-4 text-sm text-muted">No review yet</p>
          </template>
        </UCollapsible>

        <!-- History -->
        <UCollapsible default-open class="border-t border-default">
          <template #default="{ open: isOpen }">
            <ItemDrawerSection
              icon="i-lucide-history"
              title="History"
              :open="isOpen"
              :note="history ? (history.length > 1 ? `${history.length} times` : kind.first) : undefined"
            />
          </template>
          <template #content>
            <div class="px-4 pb-4">
              <div v-if="historyError" class="flex items-center gap-3 text-sm text-muted">
                Couldn't load history
                <UButton size="xs" color="neutral" variant="outline" label="Retry" @click="loadHistory" />
              </div>

              <div v-else-if="!history" class="space-y-2">
                <USkeleton v-for="n in 2" :key="n" class="h-8 w-full" />
              </div>

              <ul v-else class="border-l border-accented">
                <li v-for="entry in history" :key="entry.id">
                  <button
                    type="button"
                    class="grid w-full cursor-pointer grid-cols-[6.5rem_1fr_auto] items-center gap-2 border-b border-default px-3 py-2 text-left text-sm last:border-b-0"
                    :class="entry.id === selected.id ? 'bg-primary/10 font-semibold' : 'hover:bg-elevated'"
                    :aria-current="entry.id === selected.id"
                    @click="selected = entry"
                  >
                    <span class="text-xs text-muted">{{ entry.finished.slice(0, 10) }}</span>
                    <span class="truncate">{{ entry.location ? capitalise(entry.location) : "" }}</span>
                    <span class="text-xs">{{ stars(entry.rating) }}</span>
                  </button>
                </li>
              </ul>
            </div>
          </template>
        </UCollapsible>

        <!-- Synopsis -->
        <UCollapsible class="border-y border-default">
          <template #default="{ open: isOpen }">
            <ItemDrawerSection icon="i-lucide-info" title="Synopsis" :open="isOpen" />
          </template>
          <template #content>
            <p class="px-4 pb-4 text-sm">{{ record.media.overview }}</p>
          </template>
        </UCollapsible>
      </div>
    </template>
  </UDrawer>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { format, parseISO } from "date-fns";
import type { historyEntry, mediaRecord } from "../utils/types";
import { useMediaStore } from "../store/pinia";
import { backendAPIRoutes } from "../utils/media";
import { backdropUrl, capitalise, stars, typeDisplay } from "../utils/display";
import Poster from "./Poster.vue";
import ItemDrawerSection from "./ItemDrawerSection.vue";

/** The clicked entry; null closes the drawer */
const record = defineModel<mediaRecord | null>("record", { required: true });

const store = useMediaStore();

const open = computed({
  get: () => record.value !== null,
  set: (isOpen) => {
    if (!isOpen) record.value = null;
  },
});

/** The watch shown in the top section: starts as the clicked one, changes when a History row is clicked */
const selected = ref<historyEntry | null>(null);

const history = ref<historyEntry[] | null>(null);
const historyError = ref(false);

const loadHistory = async () => {
  const current = record.value;
  if (!current) return;

  history.value = null;
  historyError.value = false;

  try {
    const res = await backendAPIRoutes().fetchHistory(current.media);
    if (record.value !== current) return; // a different item was opened while this was loading
    // TODO remove once the backend sorts history (documentation/BACKLOG.md)
    history.value = [...res.mediaHistory].sort((a, b) => b.finished.localeCompare(a.finished));
  } catch {
    if (record.value === current) historyError.value = true;
  }
};

watch(
  record,
  (current) => {
    selected.value = current;
    if (current) loadHistory();
  },
  { immediate: true },
);

const title = computed(() => {
  const media = record.value?.media;
  if (!media) return "";
  return media.originalTitle && media.originalTitle !== media.title
    ? `${media.title} / ${media.originalTitle}`
    : media.title;
});

const backdrop = computed(() => (record.value ? backdropUrl(record.value.media) : undefined));
const backdropFailed = ref(false);
watch(backdrop, () => (backdropFailed.value = false));

const kind = computed(() => typeDisplay[record.value?.media.type ?? "film"]);
const isRewatch = computed(() => !!selected.value && store.rewatchIds.has(selected.value.id));
/** e.g. "1st December 2026" */
const finishedOn = computed(() => (selected.value ? format(parseISO(selected.value.finished), "do MMMM yyyy") : ""));
const genres = computed(() => record.value?.media.genres.map(capitalise).join(", ") ?? "");
</script>
