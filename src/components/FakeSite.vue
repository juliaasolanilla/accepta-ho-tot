<script setup>
import data from '../data/banners.json'
// Web corporativa «de mentida» que fa de fons: només esquelets, cap contingut real.
defineProps({ shimmer: { type: Boolean, default: true } })
</script>

<template>
  <div class="pointer-events-none select-none px-4 pb-40 pt-6 sm:px-10" aria-hidden="true">
    <div class="mx-auto max-w-6xl">
      <div class="flex items-center justify-between">
        <p class="font-display text-2xl tracking-tight opacity-80">{{ data.empresa }}</p>
        <div class="hidden gap-3 sm:flex">
          <span v-for="i in 4" :key="i" class="skeleton h-3 w-16" />
        </div>
      </div>
      <div class="mt-10 grid gap-8 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p class="text-4xl font-bold leading-tight opacity-60 sm:text-6xl">{{ data.eslogan }}</p>
          <div class="mt-6 space-y-2">
            <span class="skeleton block h-3 w-11/12" :class="{ shimmer }" />
            <span class="skeleton block h-3 w-10/12" :class="{ shimmer }" />
            <span class="skeleton block h-3 w-8/12" :class="{ shimmer }" />
          </div>
          <div class="mt-6 flex gap-3">
            <span class="skeleton h-11 w-36 !rounded-full" />
            <span class="skeleton h-11 w-28 !rounded-full" />
          </div>
        </div>
        <div class="skeleton aspect-[4/3] w-full" :class="{ shimmer }" />
      </div>
      <div class="mt-12 grid gap-5 sm:grid-cols-3">
        <div v-for="i in 3" :key="i" class="rounded-xl border border-ink/10 bg-white/40 p-4">
          <span class="skeleton block aspect-video w-full" :class="{ shimmer }" />
          <span class="skeleton mt-3 block h-3 w-9/12" />
          <span class="skeleton mt-2 block h-3 w-6/12" />
        </div>
      </div>
    </div>
  </div>
</template>
