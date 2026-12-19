<script setup>
import { useRouter } from 'vue-router'
import { useConsent } from '../stores/consent'
import data from '../data/banners.json'

const s = useConsent()
const router = useRouter()
s.conditionsRead++

const back = { intro: 'intro', acceptacio: 'consentiment', saturacio: 'consentiment', revelacio: 'mirall', retrat: 'retrat' }
</script>

<template>
  <article class="mx-auto max-w-2xl px-5 py-12">
    <p class="kicker text-pink-deep">Versió llegible</p>
    <h1 class="mt-2 font-display text-4xl leading-none sm:text-5xl">Condicions (de debò)</h1>
    <p class="mt-3 text-lg">Les finestres de l'obra tenen text legal petit i gris, com totes. Aquí tens el que diu de veritat, en clar.</p>
    <section v-for="c in data.condicions" :key="c.titol" class="mt-8 rounded-2xl border-2 border-ink bg-white p-5">
      <h2 class="text-xl font-bold">{{ c.titol }}</h2>
      <p class="mt-2 leading-relaxed">{{ c.text }}</p>
    </section>
    <button type="button" class="btn btn-accept mt-10" @click="router.push({ name: back[s.phase] })">Tornar</button>
  </article>
</template>
