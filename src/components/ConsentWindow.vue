<script setup>
import { ref, onMounted, computed } from 'vue'
import gsap from 'gsap'
import { useConsent } from '../stores/consent'

const props = defineProps({ win: { type: Object, required: true }, index: { type: Number, default: 0 } })
const emit = defineEmits(['acted'])
const s = useConsent()

const root = ref(null)
const rejectBtn = ref(null)
const titleId = computed(() => `finestra-${props.win.id}-titol`)
const bodyId = computed(() => `finestra-${props.win.id}-cos`)

// Coordenades normalitzades del clic (o del centre del botó si s'ha fet amb teclat)
function point(e) {
  let x = e?.clientX, y = e?.clientY
  if (!x && !y && e?.currentTarget) {
    const r = e.currentTarget.getBoundingClientRect()
    x = r.left + r.width / 2
    y = r.top + r.height / 2
  }
  return [x / window.innerWidth, y / window.innerHeight]
}

function accept(e) {
  const [x, y] = point(e)
  s.accept(props.win.id, x, y)
  emit('acted')
}

function close(e) {
  const [x, y] = point(e)
  s.close(props.win.id, x, y)
  emit('acted')
}

function reject(e) {
  const [x, y] = point(e)
  const { duplicated } = s.reject(props.win.id, x, y)
  if (!s.reduced && root.value) {
    gsap.fromTo(root.value, { x: -10 }, { x: 0, duration: 0.45, ease: 'elastic.out(1, 0.3)' })
  }
  if (duplicated) emit('acted')
}

// El botó de rebutjar s'escapa del cursor (només amb ratolí i si hi ha moviment)
let escapes = 0
function escape(e) {
  if (s.reduced || e.pointerType !== 'mouse' || !rejectBtn.value) return
  escapes++
  const dx = (Math.random() > 0.5 ? 1 : -1) * (40 + Math.random() * 90)
  const dy = (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 30)
  gsap.to(rejectBtn.value, { x: dx, y: dy, rotation: (Math.random() - 0.5) * 20, duration: 0.25, ease: 'power2.out' })
  // després de 3 fugides, torna al seu lloc (que es pugui clicar si insisteixes)
  if (escapes % 3 === 0) gsap.to(rejectBtn.value, { x: 0, y: 0, rotation: 0, delay: 0.6, duration: 0.4 })
}

onMounted(() => {
  if (s.reduced || !root.value) return
  gsap.from(root.value, {
    opacity: 0, scale: 0.8, y: 30, rotation: props.win.rot * 3,
    duration: 0.5, delay: Math.min(props.index, 3) * 0.06, ease: 'back.out(1.8)', clearProps: 'opacity,scale,y'
  })
})
</script>

<template>
  <section
    ref="root"
    class="consent win-pos"
    :style="{ '--x': win.x + '%', '--y': win.y + '%', '--r': win.rot + 'deg', zIndex: win.id }"
    :aria-labelledby="titleId"
    :aria-describedby="bodyId"
    :data-win="win.id"
  >
    <div class="flex items-start justify-between gap-3">
      <p class="kicker text-pink-deep">
        {{ win.kind === 'idle' ? 'Avís d\'inactivitat' : win.kind === 'dup' ? 'Ho tornem a preguntar' : 'Consentiment' }}
      </p>
      <button
        type="button"
        class="-mr-1 -mt-1 grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-lg leading-none hover:bg-ink hover:text-white"
        :aria-label="`Tancar la finestra «${win.content.titol}»`"
        @click="close"
      >×</button>
    </div>
    <h2 :id="titleId" class="mt-1 text-lg font-bold leading-tight">{{ win.content.titol }}</h2>
    <p :id="bodyId" class="legal mt-2">{{ win.content.cos }}</p>
    <p class="mt-2 font-mono text-[11px] text-mute">
      + {{ win.content.socis }} socis ·
      <RouterLink to="/condicions" class="underline underline-offset-2 hover:text-ink">Llegir condicions</RouterLink>
    </p>

    <p v-if="win.error" class="mt-3 rounded-md border-2 border-ink bg-acid px-2 py-1.5 font-mono text-xs font-bold">⚠ {{ win.error }}</p>
    <p v-else-if="win.message" class="mt-3 font-mono text-xs font-bold text-pink-deep">{{ win.message }}</p>

    <div class="mt-4 flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
      <button type="button" class="btn btn-accept" data-accept @click="accept">{{ win.content.accepta }}</button>
      <button
        ref="rejectBtn"
        type="button"
        class="btn-reject relative z-10 self-center"
        @pointerenter="escape"
        @click="reject"
      >{{ win.content.rebutja }}</button>
    </div>
  </section>
</template>

<style scoped>
@media (min-width: 640px) {
  .win-pos {
    position: absolute;
    left: var(--x);
    top: var(--y);
    transform: rotate(var(--r));
  }
}
</style>
