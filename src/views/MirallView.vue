<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import gsap from 'gsap'
import { useConsent } from '../stores/consent'
import PortraitSvg from '../components/PortraitSvg.vue'

const s = useConsent()
if (s.phase === 'saturacio') s.reveal()

const sec = (ms) => (ms / 1000).toFixed(1).replace('.', ',')
const fmt = new Intl.NumberFormat('ca-ES')

const lines = computed(() => {
  const L = [
    `Has acceptat ${s.acceptCount} vegades en ${sec(s.elapsed)} segons.`,
    `De mitjana has trigat ${sec(s.averageDecision)} s a decidir-te. La decisió més ràpida: ${sec(s.fastestDecision)} s.`,
    s.rejects.length
      ? `Has intentat rebutjar ${s.rejects.length} ${s.rejects.length === 1 ? 'vegada' : 'vegades'}.` + (s.duplicates ? ` ${s.duplicates === 1 ? 'Una finestra s\'ha duplicat' : s.duplicates + ' finestres s\'han duplicat'} per tornar-t'ho a preguntar.` : '')
      : 'No has intentat rebutjar res ni una sola vegada.',
    s.closes.length
      ? `Has tancat ${s.closes.length === 1 ? 'una finestra' : s.closes.length + ' finestres'}. Per cada una, n'han aparegut més.`
      : 'No has tancat cap finestra.',
    s.conditionsRead
      ? `Has obert les condicions ${s.conditionsRead} ${s.conditionsRead === 1 ? 'vegada' : 'vegades'}. Gràcies per llegir.`
      : 'Has llegit les condicions 0 vegades.',
    s.idles ? `Has dubtat ${s.idles} ${s.idles === 1 ? 'vegada' : 'vegades'}: també ho hem apuntat.` : 'No has dubtat mai.',
    `Ara ${fmt.format(s.partners)} socis inventats tenen les teves dades.`
  ]
  for (const d of s.revealed) L.push(`${d.label}: ${d.value}.`)
  L.push(`El teu punter ha deixat ${fmt.format(s.points.length)} punts de rastre.`)
  L.push('No t\'ha calgut llegir res. Aquest és el teu reflex.')
  return L
})

// Efecte d'escriptura a màquina (GSAP). Amb moviment aturat, tot apareix de cop.
const typed = ref(0) // caràcters mostrats en total
const total = computed(() => lines.value.reduce((n, l) => n + l.length, 0))
const done = computed(() => typed.value >= total.value)
const visible = computed(() => {
  let left = typed.value
  return lines.value.map((l) => {
    const t = l.slice(0, Math.max(0, left))
    left -= l.length
    return t
  })
})
let tween = null
function skip() {
  tween?.kill()
  typed.value = total.value
}
onMounted(() => {
  if (s.reduced) return skip()
  const o = { n: 0 }
  tween = gsap.to(o, { n: total.value, duration: Math.min(14, total.value / 40), ease: 'none', onUpdate: () => (typed.value = Math.floor(o.n)) })
})
onBeforeUnmount(() => tween?.kill())
</script>

<template>
  <div class="relative min-h-[calc(100dvh-56px)] overflow-hidden">
    <div class="pointer-events-none absolute inset-0 opacity-40" aria-hidden="true">
      <PortraitSvg minimal :animate="false" class="h-full w-full object-cover" />
    </div>
    <div class="relative mx-auto max-w-3xl px-5 py-12 sm:py-16">
      <p class="kicker text-acid">Capa 3 · Revelació</p>
      <h1 class="mt-2 font-display text-5xl leading-none sm:text-7xl">Mirall de dades</h1>
      <p class="mt-3 max-w-xl text-white/80">Això és el que l'obra ha sabut de tu mentre deies que sí.</p>

      <!-- Versió per a lectors de pantalla: text complet, sense animació -->
      <ul class="sr-only">
        <li v-for="(l, i) in lines" :key="i">{{ l }}</li>
      </ul>

      <ol class="mt-8 space-y-2 font-mono text-sm leading-relaxed sm:text-base" aria-hidden="true">
        <li
          v-for="(l, i) in visible"
          v-show="l"
          :key="i"
          :class="[i === lines.length - 1 ? 'mt-4 text-acid font-bold' : '', l.length < lines[i].length ? 'caret' : '']"
        >
          <span class="mr-2 text-pink" aria-hidden="true">›</span>{{ l }}
        </li>
      </ol>

      <div class="mt-10 flex flex-wrap items-center gap-3">
        <RouterLink :to="{ name: 'retrat' }" class="btn btn-pink">Veure el meu retrat →</RouterLink>
        <button v-if="!done" type="button" class="btn border-2 border-white/60 text-white hover:bg-white hover:text-ink" @click="skip">
          Mostrar-ho tot ara
        </button>
      </div>
    </div>
  </div>
</template>
