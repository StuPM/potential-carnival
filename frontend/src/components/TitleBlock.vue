<template>
  <UFooter
    :ui="{
      // UFooter stacks below lg by default; these overrides keep one row at every width
      root: 'sticky top-0 z-50 bg-default border-b border-default',
      container: 'flex h-(--title-bar-height) items-center gap-3 py-0 lg:py-0',
      left: 'order-1 flex-1 mt-0 justify-start',
      center: 'order-2 mt-0',
      right: 'order-3 flex-1 justify-end',
    }"
  >
    <template #left>
      <UPopover :content="{ align: 'start', sideOffset: 8 }" :ui="{ content: 'w-72 p-1.5' }">
        <UButton color="neutral" variant="ghost" class="rounded-full p-0" aria-label="Open profile menu">
          <UAvatar src="https://avatars.githubusercontent.com/u/739984?v=4" alt="" loading="lazy" />
        </UButton>

        <template #content>
          <div class="px-2.5 py-2">
            <p class="font-semibold text-highlighted">{{ owner }}'s log</p>
            <p class="text-xs text-primary">{{ entryCount }} entries since {{ trackingSince }}</p>
          </div>

          <USeparator class="my-1" />

          <UButton
            :to="REPO_URL"
            target="_blank"
            color="neutral"
            variant="ghost"
            icon="i-lucide-info"
            block
            class="justify-start items-start text-left"
          >
            <span class="flex flex-col">
              <span>About this log</span>
              <span class="text-xs font-normal text-muted"> What it is and how it's built </span>
            </span>
          </UButton>

          <div class="flex items-start gap-1.5 px-2.5 py-1.5 text-sm">
            <UIcon name="i-lucide-copyright" class="size-5 shrink-0 text-dimmed" />
            <span class="flex flex-col">
              <span class="font-medium text-default">Credits</span>
              <span class="text-xs text-muted"> Data from TMDB, MangaDex and Hardcover </span>
            </span>
          </div>

          <USeparator class="my-1" />

          <UButton
            to="/admin"
            color="neutral"
            variant="ghost"
            icon="i-lucide-lock"
            label="Sign in as admin"
            block
            class="justify-start"
          />
        </template>
      </UPopover>
    </template>

    <template #right>
      <UColorModeButton />
    </template>

    <!-- <p>6 of 6 entries show</p>
    <p>Sorted by:</p>
    <RouterLink to="/admin">
      <p>Admin</p>
    </RouterLink> -->
  </UFooter>
</template>

<script setup lang="ts">
const REPO_URL = "https://github.com/StuPM/potential-carnival";

// TODO: placeholders until these come from the stats endpoint
const owner = "Stuart";
const entryCount = 13;
const trackingSince = "2025-11";
</script>
