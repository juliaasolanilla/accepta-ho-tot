<script setup>
import { useRouter } from 'vue-router'
import { useConsent } from '../stores/consent'
const s = useConsent()
const router = useRouter()
const back = { intro: 'intro', acceptacio: 'consentiment', saturacio: 'consentiment', revelacio: 'mirall', retrat: 'retrat' }
</script>

<template>
  <article class="mx-auto max-w-3xl px-5 py-12">
    <p class="kicker text-pink-deep">Sobre l'obra</p>
    <h1 class="mt-2 font-display text-5xl leading-none">Accepta-ho tot</h1>
    <p class="mt-4 text-lg leading-relaxed">
      Cada dia diem «sí» desenes de vegades sense llegir: galetes, permisos, termes nous, notificacions.
      <strong>Accepta-ho tot</strong> exagera aquest gest fins a fer-lo visible. Com més acceptes, més finestres
      apareixen i més s'escalfa la pàgina. Quan ja no pots més, l'obra et mostra el que ha après de tu i
      en fa un retrat a partir dels teus clics i del camí del teu punter.
    </p>

    <h2 class="mt-10 text-2xl font-bold">Les cinc capes</h2>
    <ol class="mt-3 list-decimal space-y-1 pl-6">
      <li><strong>Intro:</strong> una web corporativa buida i el primer bàner de galetes.</li>
      <li><strong>Acceptació:</strong> cada «sí» en fa aparèixer un altre; a partir del tercer, es multipliquen.</li>
      <li><strong>Saturació:</strong> a la sisena acceptació, el fons es torna rosa i el disseny es trenca.</li>
      <li><strong>Revelació:</strong> un mirall de dades et diu què ha sabut de tu.</li>
      <li><strong>Retrat:</strong> una imatge única del teu recorregut, que pots descarregar o esborrar.</li>
    </ol>

    <h2 class="mt-10 text-2xl font-bold">Controls</h2>
    <ul class="mt-3 list-disc space-y-1 pl-6">
      <li><kbd>Tab</kbd> / <kbd>Maj+Tab</kbd> per moure't entre botons i <kbd>Enter</kbd> per triar.</li>
      <li><kbd>Esc</kbd> et porta directament al retrat des de qualsevol moment.</li>
      <li>«Atura el moviment» desactiva les animacions, el botó que fuig i redueix les finestres noves.</li>
      <li>El so és opcional i està desactivat per defecte.</li>
    </ul>

    <h2 class="mt-10 text-2xl font-bold">Privadesa</h2>
    <p class="mt-3">
      Tot el que l'obra «sap» de tu viu només a la memòria de la pestanya. No es desa al navegador ni s'envia a cap
      servidor. Si es connecta a Firebase, només s'hi suma un número anònim: quantes persones han arribat al final.
    </p>

    <h2 class="mt-10 text-2xl font-bold">Autoria</h2>
    <p class="mt-3">
      Júlia Solanilla i Mercè Isern · Disseny Web, Escola Politècnica Superior, Universitat de Lleida · 2026.
      Fet amb Vue 3, Vue Router, Pinia, Tailwind CSS i GSAP. Totes les imatges es generen amb codi (SVG) dins de l'obra.
      Els socis, empreses i textes legals són inventats.
    </p>

    <button type="button" class="btn btn-accept mt-10" @click="router.push({ name: back[s.phase] })">Tornar a l'obra</button>
  </article>
</template>
