<script setup>
import { computed } from 'vue'
import { useConsent, SATURATION } from '../stores/consent'
import data from '../data/banners.json'

const s = useConsent()
const fmt = new Intl.NumberFormat('ca-ES')
const pct = computed(() => Math.round(s.heat * 100))
const lastData = computed(() => s.revealed.slice(-4).reverse())
</script>

<template>
  <!-- Zona fixa: comptador de socis i acceptacions + fragments del mirall de dades -->
  <aside
    aria-label="Comptador de consentiment"
    class="fixed inset-x-2 bottom-2 z-40 rounded-2xl border-2 border-ink bg-white/95 p-3 text-ink shadow-[6px_6px_0_var(--color-ink)] sm:inset-x-auto sm:left-4 sm:bottom-4 sm:w-80"
  >
    <div class="flex items-end justify-between gap-3">
      <div>
        <p class="kicker text-mute">Acceptacions</p>
        <p class="font-display text-2xl leading-none sm:text-3xl">
          {{ s.acceptCount }}<span class="text-base text-mute">/{{ SATURATION }}</span>
        </p>
      </div>
      <div class="text-right">
        <p class="kicker text-mute"><span class="sm:hidden">Socis</span><span class="hidden sm:inline">Socis amb les teves dades</span></p>
        <p class="font-display text-2xl leading-none tabular-nums sm:text-3xl">{{ fmt.format(s.partners) }}</p>
      </div>
    </div>
    <div
      class="mt-2 h-2.5 overflow-hidden rounded-full border border-ink bg-paper"
      role="progressbar" aria-label="Camí cap a la saturació" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="pct"
    >
      <div class="h-full bg-pink transition-[width] duration-500" :style="{ width: pct + '%' }" />
    </div>

    <ul v-if="lastData.length" class="mt-3 hidden space-y-1 font-mono text-[11px] sm:block" aria-label="Dades revelades">
      <li v-for="d in lastData" :key="d.key + d.value" class="flex justify-between gap-2 border-b border-dashed border-ink/20 pb-0.5">
        <span class="text-mute">{{ d.label }}</span><span class="truncate font-bold">{{ d.value }}</span>
      </li>
    </ul>

    <div class="mt-2 overflow-hidden whitespace-nowrap border-t border-ink/15 pt-2 font-mono text-[10px] text-mute" aria-hidden="true">
      <div class="marquee gap-4">
        <span v-for="n in 2" :key="n" class="flex gap-4 pr-4">
          <span v-for="p in data.socis" :key="p">{{ p }} ✓</span>
        </span>
      </div>
    </div>
  </aside>
</template>
