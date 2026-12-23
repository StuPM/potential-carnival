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
            <Poster :media="record.media" :folded="store.rewatchIds.has(record.id)" show-title />

            <div class="mt-1 flex items-center justify-between gap-1 text-[0.65rem] text-muted">
              <span :aria-label="`${record.rating / 2} out of 5`">{{ stars(record.rating) }}</span>
              <span class="flex gap-1">
                <UIcon :name="typeDisplay[record.media.type].icon" class="size-3" />
                <UIcon v-if="record.review" name="i-lucide-align-left" class="size-3" />
              </span>
            </div>
          </button>
        </div>
      </section>
    </section>

    <ItemDrawer v-model:record="openRecord" />
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import type { mediaRecord } from "../utils/types";
import { useMediaStore } from "../store/pinia";
import { format, parseISO } from "date-fns";
import { stars, typeDisplay } from "../utils/display";
import Poster from "./Poster.vue";
import ItemDrawer from "./ItemDrawer.vue";
const store = useMediaStore();

/** The entry open in the drawer; null when closed */
const openRecord = ref<mediaRecord | null>(null);

const clickOnRecord = (record: mediaRecord) => {
  openRecord.value = record;
};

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
