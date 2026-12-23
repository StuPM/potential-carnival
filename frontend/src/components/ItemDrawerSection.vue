<template>
  <!-- Trigger row for a collapsible section in the item drawer -->
  <button type="button" class="flex w-full cursor-pointer items-center gap-2 px-4 py-3 text-left font-semibold">
    <UIcon :name="icon" class="size-4 text-muted" />
    <span class="flex-1">{{ title }}</span>
    <span v-if="note" class="text-xs font-normal text-muted">{{ note }}</span>
    <UIcon :name="open ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'" class="size-4 text-muted" />
  </button>
</template>

<script setup lang="ts">
defineProps<{
  icon: string;
  title: string;
  open: boolean;
  note?: string; // small text on the right, e.g. "3 times"
}>();
</script>
