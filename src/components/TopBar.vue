<script setup>
import { useRoute } from 'vue-router'
import { useConsent } from '../stores/consent'
defineProps({ dark: Boolean })
const s = useConsent()
const route = useRoute()
</script>

<template>
  <header
    class="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-2 border-b-2 px-3 py-2 sm:px-5"
    :class="dark ? 'border-white/20 bg-night/90 text-white backdrop-blur' : 'border-ink bg-white/85 backdrop-blur'"
  >
    <RouterLink to="/" class="flex items-center gap-2 font-display text-lg leading-none tracking-tight" aria-label="Accepta-ho tot, inici">
      <span class="grid size-7 place-items-center rounded-md bg-pink text-ink" aria-hidden="true">✓</span>
      <span class="hidden min-[400px]:inline">accepta-ho tot</span>
    </RouterLink>

    <nav aria-label="Controls de l'experiència" class="flex flex-wrap items-center gap-1.5 text-sm">
      <button
        type="button"
        class="chip min-h-9 cursor-pointer"
        :class="dark ? '!border-white/40 !bg-white/10 text-white' : ''"
        :aria-pressed="s.reduced"
        @click="s.toggleReduced()"
      >
        <span aria-hidden="true">{{ s.reduced ? '▶' : '❚❚' }}</span>
        <span class="sr-only sm:not-sr-only">{{ s.reduced ? 'Activa el moviment' : 'Atura el moviment' }}</span>
      </button>
      <button
        type="button"
        class="chip min-h-9 cursor-pointer"
        :class="dark ? '!border-white/40 !bg-white/10 text-white' : ''"
        :aria-pressed="s.sound"
        @click="s.toggleSound()"
      >
        <span aria-hidden="true">{{ s.sound ? '♪' : '∅' }}</span> So<span class="sr-only sm:not-sr-only">&nbsp;{{ s.sound ? 'activat' : 'desactivat' }}</span>
      </button>
      <RouterLink
        v-if="route.name !== 'retrat'"
        :to="{ name: 'retrat' }"
        class="chip min-h-9"
        :class="dark ? '!border-white/40 !bg-white/10 text-white' : ''"
      >
        Sortir <kbd class="hidden rounded border border-current px-1 text-[10px] sm:inline">Esc</kbd>
      </RouterLink>
      <RouterLink
        :to="{ name: 'sobre' }"
        class="chip min-h-9"
        :class="dark ? '!border-white/40 !bg-white/10 text-white' : ''"
      >Sobre<span class="sr-only sm:not-sr-only">&nbsp;l'obra</span></RouterLink>
    </nav>
  </header>
</template>
