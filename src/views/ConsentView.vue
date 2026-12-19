<script setup>
import { onMounted, onBeforeUnmount, nextTick, watch, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import gsap from 'gsap'
import { useConsent } from '../stores/consent'
import FakeSite from '../components/FakeSite.vue'
import ConsentWindow from '../components/ConsentWindow.vue'
import PartnerMeter from '../components/PartnerMeter.vue'

const s = useConsent()
const router = useRouter()
const stage = ref(null)
const flash = ref(null)

if (s.phase === 'intro') s.start()

// La finestra més nova va primer (a dalt de tot al mòbil, primera amb el tabulador)
const newestFirst = computed(() => [...s.windows].reverse())

// Després d'actuar, el focus passa a la finestra més nova (navegació amb teclat contínua)
function focusNewest() {
  nextTick(() => {
    const list = stage.value?.querySelectorAll('[data-win] [data-accept]')
    if (list?.length) list[0].focus({ preventScroll: true })
  })
}

// Inactivitat: si no fas res, apareixen missatges i finestres sols
let timer = null
function armIdle() {
  clearTimeout(timer)
  timer = setTimeout(() => {
    s.idle()
    armIdle()
  }, s.reduced ? 12000 : 7000)
}
const events = ['pointerdown', 'keydown', 'wheel', 'touchstart']

// Flaix en arribar a la saturació
watch(() => s.saturated, (sat) => {
  if (!sat) return
  nextTick(() => document.getElementById('continua')?.focus({ preventScroll: true }))
  if (s.reduced || !flash.value) return
  gsap.fromTo(flash.value, { opacity: 0.95 }, { opacity: 0, duration: 0.9, ease: 'power2.out' })
})

function continua() {
  s.reveal()
  router.push({ name: 'mirall' })
}

onMounted(() => {
  events.forEach((e) => window.addEventListener(e, armIdle, { passive: true }))
  armIdle()
  focusNewest()
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  events.forEach((e) => window.removeEventListener(e, armIdle))
})
</script>

<template>
  <div class="relative min-h-[calc(100dvh-56px)] overflow-hidden">
    <h1 class="sr-only">Consentiment: accepta, rebutja o tanca les finestres</h1>
    <FakeSite :shimmer="!s.saturated" />

    <!-- Text gegant de fons en saturació -->
    <p
      v-if="s.saturated"
      class="glitch pointer-events-none absolute inset-x-0 top-1/3 z-0 select-none text-center font-display text-[18vw] leading-none text-ink/15"
      aria-hidden="true"
    >TOT ACCEPTAT</p>

    <div
      v-if="s.saturated"
      class="relative z-50 flex justify-center px-4 pt-4 sm:fixed sm:bottom-8 sm:right-8 sm:p-0"
    >
      <button id="continua" type="button" class="btn btn-pink px-8 py-4 font-display text-2xl" @click="continua">
        Continua →
      </button>
    </div>

    <div
      ref="stage"
      class="relative z-10 flex flex-col items-center gap-4 px-4 pb-64 pt-4 sm:absolute sm:inset-0 sm:block sm:p-0"
      aria-label="Finestres de consentiment"
      role="region"
    >
      <ConsentWindow
        v-for="(w, i) in newestFirst"
        :key="w.id"
        :win="w"
        :index="i"
        @acted="focusNewest"
      />
    </div>

    <PartnerMeter />

    <div ref="flash" class="pointer-events-none fixed inset-0 z-[60] bg-pink opacity-0" aria-hidden="true" />
  </div>
</template>
