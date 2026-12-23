<template>
  <div
    class="relative aspect-[2/3] overflow-hidden rounded-sm"
    :class="{ 'poster-folded': folded }"
    :style="showImage ? undefined : { backgroundColor: fallbackColour(media.title) }"
  >
    <img v-if="showImage" :src="url" alt="" loading="lazy" class="size-full object-cover" @error="failed = true" />

    <!-- Folded corner marks a rewatch / reread -->
    <span v-if="folded" class="absolute right-0 top-0 size-3 bg-white/40 [clip-path:polygon(0_0,0_100%,100%_100%)]" />

    <div v-if="showTitle" class="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 to-transparent p-1.5 pt-6">
      <p class="line-clamp-2 text-xs font-semibold text-white">{{ media.title }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { innerMediaRecord } from "../utils/types";
import { fallbackColour, posterUrl } from "../utils/display";

const props = defineProps<{
  media: innerMediaRecord;
  folded?: boolean; // show the rewatch corner
  showTitle?: boolean; // overlay the title along the bottom
}>();

// A missing or broken image falls back to the coloured tile
const failed = ref(false);
const url = computed(() => posterUrl(props.media));
watch(url, () => (failed.value = false));
const showImage = computed(() => !!url.value && !failed.value);
</script>

<style scoped>
/* Cut the top-right corner off; the light triangle inside it reads as the folded flap */
.poster-folded {
  clip-path: polygon(0 0, calc(100% - 0.75rem) 0, 100% 0.75rem, 100% 100%, 0 100%);
}
</style>
