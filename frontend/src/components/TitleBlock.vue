<template>
  <header>
    <section class="byline">
      <p>stuart@myFiles</p>
      <p class="test">Personal media log. Films watched, books read.</p>
      <p class="test">Public read-only. Admin access requires auth.</p>
      <!-- TODO Hide before loaded -->
      <p class="test">
        Last updated:
        <NumberFlow
          :prefix="stats?.prefix"
          :value="stats?.daysAgo"
          :suffix="stats?.suffix"
        />
      </p>
      >
    </section>
    <section class="tracked">
      <p>tracked by Stuart</p>
      <p>
        since
        <NumberFlow
          :value="stats?.firstCreated"
          :format="{ useGrouping: false }"
        />
      </p>

      <p><NumberFlow :value="stats?.totalEntries" /> entries</p>
    </section>
  </header>
</template>
<script setup lang="ts">
import { formatDistanceToNow, getYear } from "date-fns";
import { onMounted, ref } from "vue";
import NumberFlow from "@number-flow/vue";

// TODO LOADING
import { backendAPIRoutes } from "../utils/media";
const { fetchStats } = backendAPIRoutes();

import { type apiStats } from "../utils/types";

const defaultApiStats: apiStats = {
  firstCreated: 1991,
  lastCreated: "",
  totalEntries: 0,

  daysAgo: 0,
  prefix: "",
  suffix: "",
};

const stats = ref<apiStats>({ ...defaultApiStats });

/**
 * Compute distance between a date and now, then split it around the number,
 * e.g. "about 3 days ago" → { prefix: "about ", daysAgo: 3, suffix: " days ago" }
 * @param inputDate string iso date
 */
const distanceBetweenDates = (inputDate: string) => {
  const distance = formatDistanceToNow(inputDate, {
    addSuffix: true,
  });

  const groups = distance.match(
    /^(?<prefix>.*?)(?<daysAgo>\d+)(?<suffix>.*)$/,
  )?.groups;

  return {
    prefix: groups?.prefix ?? "",
    daysAgo: Number(groups?.daysAgo ?? 0),
    suffix: groups?.suffix ?? "",
  };
};

onMounted(async () => {
  try {
    const res = await fetchStats();

    stats.value = {
      ...defaultApiStats,
      ...(res.lastCreated ? distanceBetweenDates(res.lastCreated) : {}),
      lastCreated: res.lastCreated ?? "",
      totalEntries: res.totalEntries,
      ...(res.firstCreated ? { firstCreated: getYear(res.firstCreated) } : {}),
    };
  } catch (error) {
    console.error("Error fetching stats:", error);
  }
});
</script>
<style>
.byline {
  text-align: left;
}

.test:before {
  content: "\2192";
}

.tracked {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
}
</style>
