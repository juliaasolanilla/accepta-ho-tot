<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import gsap from 'gsap'
import { useConsent } from '../stores/consent'
import FakeSite from '../components/FakeSite.vue'

const s = useConsent()
const router = useRouter()
const banner = ref(null)
const note = ref('')

function enter(viaReject = false) {
  s.start()
  if (viaReject) s.announce('No hi ha opció de no entrar. Hem entès que vols continuar.')
  router.push({ name: 'consentiment' })
}
function onlyNecessary() {
  note.value = 'Les estrictament necessàries ja inclouen totes les altres.'
  setTimeout(() => enter(true), s.reduced ? 1400 : 1100)
}

onMounted(() => {
  if (s.reduced || !banner.value) return
  gsap.from(banner.value, { y: 120, opacity: 0, duration: 0.8, delay: 0.5, ease: 'expo.out', clearProps: 'all' })
})
</script>

<template>
  <div class="relative min-h-[calc(100dvh-56px)] overflow-hidden">

    <!-- Explicació breu: què és i com es fa servir -->
    <div class="relative z-10 m-4 max-w-sm rounded-xl border-2 border-ink bg-acid p-4 text-sm shadow-[5px_5px_0_var(--color-ink)] sm:absolute sm:right-10 sm:top-24 sm:m-0 md:right-[8%] lg:right-[12%]">
      <h1 class="font-display text-3xl leading-none">Accepta-ho tot</h1>
      <p class="mt-2">
        Una obra de net.art sobre el consentiment que donem sense llegir. Accepta, rebutja o tanca finestres
        com faries a qualsevol web. Al final veuràs el retrat del teu recorregut.
      </p>
      <ul class="mt-2 hidden space-y-0.5 font-mono text-xs sm:block">
        <li><kbd class="font-bold">Tab</kbd> i <kbd class="font-bold">Enter</kbd> per moure't i triar</li>
        <li><kbd class="font-bold">Esc</kbd> per sortir directament al retrat</li>
        <li>«Atura el moviment», a dalt, si les animacions et molesten</li>
      </ul>
      <p class="mt-2 font-mono text-[11px]">Cap dada surt del teu navegador.</p>
    </div>

    <FakeSite />

    <!-- Primer bàner, a baix de tot, com a qualsevol web -->
    <section
      ref="banner"
      aria-labelledby="intro-banner-titol"
      class="fixed inset-x-2 bottom-2 z-20 mx-auto max-w-4xl rounded-2xl border-2 border-ink bg-white p-5 shadow-[8px_8px_0_var(--color-ink)] sm:bottom-6"
    >
      <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div class="max-w-xl">
          <h2 id="intro-banner-titol" class="text-xl font-bold">Valorem la teva privadesa 🍪</h2>
          <p class="legal mt-1 line-clamp-3 sm:line-clamp-none">
            Nosaltres i els nostres 1.432 socis emmagatzemem i accedim a informació del teu dispositiu, com ara galetes,
            identificadors únics i el temps que trigues a decidir-te, per a anuncis i continguts personalitzats,
            mesurament, estudis d'audiència i desenvolupament de serveis.
            <RouterLink to="/condicions" class="underline underline-offset-2 hover:text-ink">Llegir condicions</RouterLink>
          </p>
          <p v-if="note" class="mt-2 font-mono text-xs font-bold text-pink-deep" role="status">{{ note }}</p>
        </div>
        <div class="flex shrink-0 flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          <button type="button" class="btn-reject" @click="onlyNecessary">Només les necessàries</button>
          <button type="button" class="btn btn-accept text-lg" autofocus @click="enter()">Accepta-ho tot</button>
        </div>
      </div>
    </section>
  </div>
</template>
