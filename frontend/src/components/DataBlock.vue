<template>
  <div>
    <p v-if="store.loading && !years.length" class="p-4 text-sm text-muted">Loading…</p>
    <p v-else-if="!years.length" class="p-4 text-sm text-muted">No entries</p>

    <!-- Each year's header sticks under the title bar until the next year pushes it off -->
    <section v-for="year in years" :key="year.label">
      <h2
        class="sticky top-(--title-bar-height) z-30 flex h-(--year-header-height) items-center border-b border-default bg-default px-2 text-sm font-semibold"
      >
        {{ year.label }}
      </h2>

      <!-- One band per month, newest first, alternating background -->
      <section
        v-for="month in year.months"
        :key="month.key"
        class="flex gap-2 px-2 py-3"
        :class="month.band % 2 ? 'bg-primary/10' : 'bg-elevated/60'"
      >
        <!-- Month label sticks below the year header until its band scrolls past -->
        <div class="w-5 shrink-0 border-r border-accented">
          <h3
            class="sticky top-[calc(var(--title-bar-height)+var(--year-header-height)+0.75rem)] rotate-180 text-xs font-semibold [writing-mode:vertical-rl]"
          >
            {{ month.label }}
          </h3>
        </div>

        <div class="grid flex-1 grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          <button
            v-for="record in month.records"
            :key="record.id"
            type="button"
            class="cursor-pointer text-left"
            @click="clickOnRecord(record)"
          >
            <div
              class="relative aspect-[2/3] overflow-hidden rounded-sm"
              :class="{ 'poster-folded': rewatchIds.has(record.id) }"
              :style="posterUrl(record) ? undefined : { backgroundColor: fallbackColour(record.media.title) }"
            >
              <img
                v-if="posterUrl(record)"
                :src="posterUrl(record)"
                alt=""
                loading="lazy"
                class="size-full object-cover"
              />
              <!-- Folded corner marks a rewatch / reread -->
              <span
                v-if="rewatchIds.has(record.id)"
                class="absolute right-0 top-0 size-3 bg-white/40 [clip-path:polygon(0_0,0_100%,100%_100%)]"
              />
              <div class="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 to-transparent p-1.5 pt-6">
                <p class="line-clamp-2 text-xs font-semibold text-white">{{ record.media.title }}</p>
              </div>
            </div>

            <div class="mt-1 flex items-center justify-between gap-1 text-[0.65rem] text-muted">
              <span :aria-label="`${record.rating / 2} out of 5`">{{ stars(record.rating) }}</span>
              <span class="flex gap-1">
                <UIcon :name="typeIcons[record.media.type]" class="size-3" />
                <UIcon v-if="record.review" name="i-lucide-align-left" class="size-3" />
              </span>
            </div>
          </button>
        </div>
      </section>
    </section>

    <UModal
      v-model:open="drawerOpen"
      fullscreen
      :close="{
        color: 'primary',
        variant: 'outline',
        class: 'rounded-full',
      }"
      :ui="{
        wrapper: 'flex-1 min-w-0 overflow-hidden',
        close: 'static shrink-0',
      }"
    >
      <template #title>
        <Vue3Marquee :clone="true" :animate-on-overflow-only="true">
          <span class="pr-12">{{ modalTitle }}</span>
        </Vue3Marquee>
      </template>

      <template #body>
        <div v-if="openRecord" class="flex flex-col">
          <div class="flex">
            <div class="flex flex-col relative w-1/2 aspect-[2/3] rounded-md overflow-hiddsen">
              <!-- TODO Could turn into component v-if="openRecord.media.type == 'film'" -->
              <img
                class="w-full h-full object-cover"
                :src="
                  openRecord.media.posterPath
                    ? 'https://image.tmdb.org/t/p/w342/' + openRecord.media.posterPath
                    : '/poster-placeholder.svg'
                "
              />
              <div>
                <div>
                  {{ format(parseISO(openRecord.finished), "dd/MM/yyyy") }}
                </div>
                <div>{{ openRecord.location }}</div>
              </div>
            </div>
            <div class="right flex flex-col">
              <div>
                <p>Rating:</p>
                <UInputRating v-model="modelReview" :step="0.5" readonly hoverable />
              </div>
              <div>
                Released:
                {{ format(parseISO(openRecord.finished), "dd/MM/yyyy") }}
              </div>
              <div>Length</div>
              <div>
                Genres
                <!-- todo fix this -->
                <template v-for="genre in openRecord.media.genres" :key="genre">
                  <UBadge :label="genre.toUpperCase()" />
                </template>
              </div>
              <!-- TODO Need to store this first -->
              <!-- <div>Director</div> -->

              <!-- TODO Need to get the information -->
              <!-- <div>watch count</div> -->
            </div>
          </div>

          <section>
            <h3>Synopsis</h3>
            <p>{{ openRecord.media.overview }}</p>
          </section>

          <!-- v-if="openRecord.review" -->
          <section>
            <h3 class="font-semibold">Review</h3>
            <p>{{ openRecord.review }}</p>
          </section>

          <section>
            <h3>History</h3>
          </section>
        </div>
      </template>
    </UModal>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import type { mediaRecord } from "../utils/types";
import { useMediaStore } from "../store/pinia";
import { format, parseISO } from "date-fns";
const store = useMediaStore();

const openRecord = ref<mediaRecord | null>(null);

/**
 * Whether the drawer should open or not
 * GET - True if a record is selected, otherwise false
 * SET - Close the modal and clear openRecord
 */
const drawerOpen = computed({
  get: () => openRecord.value !== null,
  set: (open) => {
    if (!open) openRecord.value = null;
  },
});

// Click on a record, save the record and open the modal
const clickOnRecord = (record: mediaRecord) => {
  console.log(record);
  openRecord.value = record;
};

const modalTitle = computed(() => {
  if (openRecord.value?.media.title !== openRecord.value?.media.originalTitle) {
    return openRecord.value?.media.title + " / " + openRecord.value?.media.originalTitle;
  }
  return openRecord.value?.media.title;
});

const modelReview = computed(() => {
  return Number(openRecord.value?.rating) / 2;
});

type MonthGroup = { key: string; label: string; band: number; records: mediaRecord[] };

/**
 * Filtered records grouped by year, then by the month they were finished, newest first.
 * `band` counts months across all years so the background keeps alternating over year boundaries.
 */
const years = computed(() => {
  const sorted = [...store.filtered].sort((a, b) => b.finished.localeCompare(a.finished));
  const result: { label: string; months: MonthGroup[] }[] = [];
  let band = 0;

  for (const record of sorted) {
    const date = parseISO(record.finished);
    const yearLabel = format(date, "yyyy");
    const monthKey = format(date, "yyyy-MM");

    let year = result.at(-1);
    if (year?.label !== yearLabel) result.push((year = { label: yearLabel, months: [] }));

    let month = year.months.at(-1);
    if (month?.key !== monthKey)
      year.months.push((month = { key: monthKey, label: format(date, "MMMM"), band: band++, records: [] }));

    month.records.push(record);
  }
  return result;
});

/** Ids of history entries that aren't the first time this media was finished */
const rewatchIds = computed(() => {
  const first = new Map<string, mediaRecord>();
  for (const record of store.records) {
    const current = first.get(record.mediaId);
    if (!current || record.finished < current.finished) first.set(record.mediaId, record);
  }
  return new Set(store.records.filter((r) => first.get(r.mediaId) !== r).map((r) => r.id));
});

// TODO manga covers need the MangaDex id: https://uploads.mangadex.org/covers/{id}/{file}.256.jpg
const posterUrl = (record: mediaRecord) =>
  record.media.type === "film" && record.media.posterPath
    ? "https://image.tmdb.org/t/p/w342" + record.media.posterPath
    : undefined;

/** Muted colour picked from the title, so posterless tiles keep the same colour between visits */
const fallbackColour = (title: string) => {
  let hash = 0;
  for (const char of title) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return `hsl(${hash} 30% 32%)`;
};

/** 0-10 rating as stars, e.g. 7 → ★★★½ */
const stars = (rating: number) => "★".repeat(Math.floor(rating / 2)) + (rating % 2 ? "½" : "");

const typeIcons: Record<mediaRecord["media"]["type"], string> = {
  film: "i-lucide-film",
  manga: "i-lucide-book-open",
  book: "i-lucide-book",
};

// Fetch the data for the supplied record
// const fetchData = async () => {
//   // Split on - but capture everything after as one group to counter multiple - filter off the empty string
//   const splits = props.data.split(/-(.*)/).filter((x) => x);

//   try {
//     await fetchCustom(`${splits[0]}/${splits[1]}?include=history,${splits[0]}`);
//   } catch { }

// };

onMounted(() => {
  store.load();
});
</script>

<style lang="css">
/* Cut the top-right corner off; the light triangle inside it reads as the folded flap */
.poster-folded {
  clip-path: polygon(0 0, calc(100% - 0.75rem) 0, 100% 0.75rem, 100% 100%, 0 100%);
}

.test2 {
  width: 100%;
  /* display: grid; */
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
}

.test2 img {
  width: 100%;
  aspect-ratio: 2 / 3;
  /* TMDB posters are 2:3 */
  object-fit: cover;
  /* crop rather than stretch */
  display: block;
}
</style>
