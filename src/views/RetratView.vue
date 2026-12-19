<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useConsent } from '../stores/consent'
import { addMeAndCount } from '../services/counter'
import PortraitSvg from '../components/PortraitSvg.vue'

const s = useConsent()
const router = useRouter()
s.finish()

const portrait = ref(null)
const globalCount = ref(null)
const sec = (ms) => (ms / 1000).toFixed(1).replace('.', ',')
const fmt = new Intl.NumberFormat('ca-ES')

// Identificador del retrat, derivat de les dades (sempre el mateix per al mateix recorregut)
const code = computed(() => {
  let h = 2166136261
  const str = `${s.accepts.map((a) => a.dt).join()}|${s.points.length}|${s.rejects.length}|${s.closes.length}`
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  return (h >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 6)
})

const profile = computed(() => {
  if (!s.acceptCount && !s.rejects.length) return 'Espectador/a: has sortit abans de començar. Fins i tot això diu alguna cosa.'
  if (s.rejects.length > s.acceptCount) return 'Resistent: has intentat dir que no més vegades que sí. El sistema ha guanyat igualment.'
  if (s.averageDecision < 1500) return 'Llampec: decideixes més ràpid del que es triga a llegir una paraula.'
  if (s.conditionsRead) return 'Lector/a: has obert les condicions. Ets una espècie en perill d\'extinció.'
  return 'Complaent: dius que sí perquè les finestres s\'acabin. No s\'acaben mai.'
})

const summary = computed(() => [
  ['Acceptacions', s.acceptCount],
  ['Intents de rebutjar', s.rejects.length],
  ['Finestres tancades', s.closes.length],
  ['Finestres duplicades', s.duplicates],
  ['Avisos per inactivitat', s.idles],
  ['Condicions llegides', s.conditionsRead],
  ['Temps total', `${sec(s.elapsed)} s`],
  ['Decisió mitjana', `${sec(s.averageDecision)} s`],
  ['Punts de recorregut', fmt.format(s.points.length)],
  ['Socis (inventats)', fmt.format(s.partners)]
])

function download() {
  const el = portrait.value?.svg
  if (!el) return
  const xml = new XMLSerializer().serializeToString(el)
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `retrat-accepta-ho-tot-${code.value}.svg` })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  s.announce('Retrat descarregat com a imatge SVG.')
}

function erase() {
  s.reset()
  router.push({ name: 'intro' })
}

onMounted(async () => {
  if (s.acceptCount && !s.counted) {
    s.counted = true
    globalCount.value = await addMeAndCount()
  }
})
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
    <p class="kicker text-acid">Capa 4 · Retrat final</p>
    <h1 class="mt-2 font-display text-4xl leading-none sm:text-6xl">El teu retrat de consentiment <span class="text-pink">#{{ code }}</span></h1>

    <div class="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
      <figure class="self-start overflow-hidden rounded-2xl border-2 border-white/20">
        <PortraitSvg ref="portrait" />
        <figcaption class="flex flex-wrap gap-x-5 gap-y-1 border-t border-white/15 bg-white/5 px-4 py-3 font-mono text-xs text-white/80">
          <span><span class="text-pink" aria-hidden="true">●</span> acceptació (més gran = més ràpida)</span>
          <span><span class="text-acid" aria-hidden="true">✕</span> intent de rebutjar</span>
          <span><span aria-hidden="true">◉</span> finestra tancada</span>
          <span><span class="text-pink" aria-hidden="true">〰</span> camí del punter</span>
        </figcaption>
      </figure>

      <section aria-labelledby="resum-titol" class="space-y-5">
        <div class="rounded-2xl bg-pink p-4 text-ink">
          <h2 id="resum-titol" class="kicker">Perfil</h2>
          <p class="mt-1 text-lg font-bold leading-snug">{{ profile }}</p>
        </div>
        <dl class="grid grid-cols-2 gap-x-3 gap-y-2 font-mono text-sm">
          <template v-for="[k, v] in summary" :key="k">
            <dt class="text-white/70">{{ k }}</dt>
            <dd class="text-right font-bold">{{ v }}</dd>
          </template>
        </dl>
        <p v-if="!s.points.length" class="rounded-lg border border-white/25 p-3 text-sm text-white/80">
          No hem registrat cap moviment del punter: potser has fet servir el teclat. També és una dada.
        </p>
        <p v-if="globalCount" class="rounded-lg border border-acid p-3 text-sm">
          Ets la persona número <strong class="text-acid">{{ fmt.format(globalCount) }}</strong> que arriba fins aquí.
        </p>
        <div class="flex flex-col gap-3">
          <button type="button" class="btn border-2 border-white text-white hover:bg-white hover:text-ink" @click="download">
            Descarregar el retrat (SVG)
          </button>
          <button type="button" class="btn btn-pink" @click="erase">Esborrar les meves dades</button>
          <p class="text-xs text-white/70">Esborra-ho tot i torna a començar. De fet, res d'això ha sortit mai del teu navegador.</p>
        </div>
      </section>
    </div>
  </div>
</template>
