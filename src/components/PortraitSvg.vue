<script setup>
import { computed, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { useConsent } from '../stores/consent'

/**
 * El retrat: el recorregut del punter + un cercle per cada acceptació
 * (com més ràpid has decidit, més gran), una creu per cada rebuig i un punt per cada finestra tancada.
 */
const props = defineProps({
  animate: { type: Boolean, default: true },
  minimal: { type: Boolean, default: false }
})
const s = useConsent()
const W = 1000
// l'alçada segueix la proporció de la pantalla del visitant (vertical al mòbil)
const H = Math.round(W * Math.min(1.9, Math.max(0.56, (typeof window !== 'undefined' ? window.innerHeight / window.innerWidth : 0.625))))
const svg = ref(null)

const pathD = computed(() => {
  const p = s.points
  if (p.length < 2) return ''
  // corba suau (punts mitjos) per evitar l'aspecte de línia trencada
  let d = `M${(p[0].x * W).toFixed(1)},${(p[0].y * H).toFixed(1)}`
  for (let i = 1; i < p.length - 1; i++) {
    const mx = ((p[i].x + p[i + 1].x) / 2) * W
    const my = ((p[i].y + p[i + 1].y) / 2) * H
    d += ` Q${(p[i].x * W).toFixed(1)},${(p[i].y * H).toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`
  }
  const l = p[p.length - 1]
  return d + ` L${(l.x * W).toFixed(1)},${(l.y * H).toFixed(1)}`
})

const circles = computed(() =>
  s.accepts.map((a, i) => ({
    cx: a.x * W,
    cy: a.y * H,
    r: Math.max(14, Math.min(70, 70 - a.dt / 120)),
    n: i + 1
  }))
)
const crosses = computed(() => s.rejects.map((r) => ({ x: r.x * W, y: r.y * H })))
const dots = computed(() => s.closes.map((c) => ({ x: c.x * W, y: c.y * H })))

const path = ref(null)
onMounted(() => {
  if (!props.animate || s.reduced || !svg.value) return
  const el = path.value
  if (el) {
    const len = el.getTotalLength()
    gsap.fromTo(el, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2.6, ease: 'power1.inOut' })
  }
  gsap.from(svg.value.querySelectorAll('.mark'), {
    scale: 0, transformOrigin: '50% 50%', opacity: 0, duration: 0.5, ease: 'back.out(2)',
    stagger: 0.08, delay: 0.6
  })
})

defineExpose({ svg })
</script>

<template>
  <svg
    ref="svg"
    :viewBox="`0 0 ${W} ${H}`"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    :aria-label="`Retrat del teu recorregut: ${s.points.length} punts del punter, ${s.accepts.length} acceptacions, ${s.rejects.length} rebuigs i ${s.closes.length} finestres tancades.`"
    class="block h-auto w-full"
  >
    <defs>
      <linearGradient id="traç" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#d7ff3a" />
        <stop offset=".55" stop-color="#ff2d95" />
        <stop offset="1" stop-color="#8b5cf6" />
      </linearGradient>
      <radialGradient id="bola">
        <stop offset="0" stop-color="#ff2d95" stop-opacity=".95" />
        <stop offset="1" stop-color="#ff2d95" stop-opacity=".15" />
      </radialGradient>
    </defs>
    <rect :width="W" :height="H" fill="#0d0d10" />
    <!-- graella tènue -->
    <g v-if="!minimal" stroke="#ffffff" stroke-opacity=".06">
      <line v-for="i in 9" :key="'v' + i" :x1="i * 100" :x2="i * 100" y1="0" :y2="H" />
      <line v-for="i in Math.floor(H / 100)" :key="'h' + i" :y1="i * 100" :y2="i * 100" x1="0" :x2="W" />
    </g>
    <path v-if="pathD" ref="path" :d="pathD" fill="none" stroke="url(#traç)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" :stroke-opacity="minimal ? 0.5 : 0.9" />
    <g v-if="!minimal">
      <g v-for="c in circles" :key="'c' + c.n" class="mark">
        <circle :cx="c.cx" :cy="c.cy" :r="c.r" fill="url(#bola)" style="mix-blend-mode: screen" />
        <circle :cx="c.cx" :cy="c.cy" :r="c.r" fill="none" stroke="#ff2d95" stroke-width="1.5" />
        <text :x="c.cx" :y="c.cy + 5" text-anchor="middle" font-family="Space Mono, monospace" font-size="15" font-weight="700" fill="#fff">{{ c.n }}</text>
      </g>
      <g v-for="(x, i) in crosses" :key="'x' + i" class="mark" stroke="#d7ff3a" stroke-width="4" stroke-linecap="round">
        <line :x1="x.x - 11" :y1="x.y - 11" :x2="x.x + 11" :y2="x.y + 11" />
        <line :x1="x.x + 11" :y1="x.y - 11" :x2="x.x - 11" :y2="x.y + 11" />
      </g>
      <g v-for="(d, i) in dots" :key="'d' + i" class="mark">
        <circle :cx="d.x" :cy="d.y" r="6" fill="#fff" />
        <circle :cx="d.x" :cy="d.y" r="13" fill="none" stroke="#fff" stroke-opacity=".5" />
      </g>
    </g>
  </svg>
</template>
