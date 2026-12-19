<script setup>
import { computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import gsap from 'gsap'
import { useConsent } from './stores/consent'
import TopBar from './components/TopBar.vue'

const s = useConsent()
const route = useRoute()
const router = useRouter()

// --heat a l'arrel: tota la paleta s'escalfa amb les acceptacions
watch(() => s.heat, (h) => document.documentElement.style.setProperty('--heat', h.toFixed(3)), { immediate: true })

const dark = computed(() => ['mirall', 'retrat'].includes(route.name))
// les pàgines de lectura (condicions, sobre, 404) sempre són tranquil·les i neutres
const calm = computed(() => ['condicions', 'sobre', '404'].includes(route.name))

// Transicions entre capes amb GSAP (simples si el moviment està aturat)
function onEnter(el, done) {
  if (s.reduced) return gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2, onComplete: done })
  gsap.fromTo(el, { opacity: 0, y: 24, filter: 'blur(6px)' }, {
    opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.55, ease: 'power3.out',
    onComplete: () => { gsap.set(el, { clearProps: 'filter,transform' }); done() }
  })
}
function onLeave(el, done) {
  if (s.reduced) return gsap.to(el, { opacity: 0, duration: 0.12, onComplete: done })
  gsap.to(el, { opacity: 0, scale: 0.98, duration: 0.25, ease: 'power2.in', onComplete: done })
}

// En canviar de pàgina, el focus va al contingut (lectors de pantalla i teclat)
watch(() => route.fullPath, (to, from) => {
  if (from) nextTick(() => document.getElementById('contingut')?.focus({ preventScroll: true }))
})

// Recorregut del punter (ratolí o dit), normalitzat a la finestra. Només a la memòria.
let lastT = 0
function onMove(e) {
  const t = performance.now()
  if (t - lastT < 35) return
  lastT = t
  if (s.phase === 'retrat') return
  s.track(e.clientX / window.innerWidth, e.clientY / window.innerHeight)
}

// Esc: sortida directa al retrat final des de qualsevol estat
function onKey(e) {
  if (e.key === 'Escape' && route.name !== 'retrat') {
    e.preventDefault()
    router.push({ name: 'retrat' })
  }
}

onMounted(() => {
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerdown', onMove, { passive: true })
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('pointerdown', onMove)
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div
    class="relative min-h-dvh"
    :class="[{ 'is-still': s.reduced, 'is-saturated': s.saturated && route.name === 'consentiment' }, dark ? 'bg-night text-white' : calm ? 'bg-paper' : 'stage-bg']"
  >
    <a href="#contingut" class="sr-only-focusable fixed left-3 top-3 z-[100] rounded bg-acid px-3 py-2 font-bold text-ink">Salta al contingut</a>

    <TopBar :dark="dark" />

    <main id="contingut" tabindex="-1" class="relative outline-none">
      <RouterView v-slot="{ Component, route: r }">
        <Transition mode="out-in" :css="false" @enter="onEnter" @leave="onLeave">
          <component :is="Component" :key="r.name" />
        </Transition>
      </RouterView>
    </main>

    <!-- Regió viva: anuncia cada acceptació, dada revelada, error o canvi de capa -->
    <p class="sr-only" role="status" aria-live="polite" aria-atomic="true">{{ s.announcement }}</p>
  </div>
</template>
