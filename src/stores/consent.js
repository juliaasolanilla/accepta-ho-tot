import { defineStore } from 'pinia'
import data from '../data/banners.json'
import { readBrowserData } from '../composables/browserData'
import { blip } from '../composables/sound'

/**
 * Estat de tota l'experiència. Tot viu només a la memòria de la pestanya:
 * no es fa servir localStorage ni s'envia res enlloc.
 *
 * Fases (capes): intro → acceptacio → saturacio → revelacio → retrat
 */
export const SATURATION = 6 // acceptacions que porten a la saturació
export const PHASES = ['intro', 'acceptacio', 'saturacio', 'revelacio', 'retrat']

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const isSmall = () => typeof window !== 'undefined' && window.matchMedia?.('(max-width: 639px)').matches

const rand = (a, b) => a + Math.random() * (b - a)
const pick = (list) => list[Math.floor(Math.random() * list.length)]

function freshState() {
  return {
    phase: 'intro',
    maxStep: 0,
    arrivedAt: Date.now(),
    startedAt: null,
    finishedAt: null,
    lastActionAt: null,
    firstClickMs: null,
    accepts: [], // { t, dt, x, y, titol }
    rejects: [], // { t, x, y }
    closes: [], // { t, x, y }
    idles: 0,
    duplicates: 0,
    conditionsRead: 0,
    points: [], // recorregut del punter, normalitzat 0–1 { x, y, t }
    moves: 0,
    revealed: [], // dades del navegador que l'obra et va mostrant
    windows: [], // finestres obertes
    partners: 0,
    nextId: 1,
    bannerCursor: 0,
    order: shuffle(data.banners.map((_, i) => i)),
    announcement: '',
    counted: false
  }
}

function shuffle(a) {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

export const useConsent = defineStore('consent', {
  state: () => ({
    ...freshState(),
    reduced: prefersReduced(), // moviment reduït / animacions aturades
    sound: false
  }),

  getters: {
    acceptCount: (s) => s.accepts.length,
    heat: (s) => Math.min(s.accepts.length / SATURATION, 1),
    saturated: (s) => s.accepts.length >= SATURATION,
    step: (s) => PHASES.indexOf(s.phase),
    maxWindows: () => (isSmall() ? 4 : 12),
    elapsed: (s) => (s.startedAt ? (s.finishedAt ?? Date.now()) - s.startedAt : 0),
    averageDecision: (s) =>
      s.accepts.length ? s.accepts.reduce((sum, a) => sum + a.dt, 0) / s.accepts.length : 0,
    fastestDecision: (s) => (s.accepts.length ? Math.min(...s.accepts.map((a) => a.dt)) : 0)
  },

  actions: {
    now() {
      return this.startedAt ? Date.now() - this.startedAt : 0
    },
    announce(msg) {
      // es buida i es torna a omplir perquè els lectors de pantalla repeteixin missatges iguals
      this.announcement = ''
      setTimeout(() => (this.announcement = msg), 30)
    },
    setPhase(phase) {
      this.phase = phase
      this.maxStep = Math.max(this.maxStep, PHASES.indexOf(phase))
    },

    /* ---------- recorregut ---------- */
    track(xn, yn) {
      this.moves++
      const last = this.points[this.points.length - 1]
      if (last && Math.hypot(last.x - xn, last.y - yn) < 0.006) return
      this.points.push({ x: +xn.toFixed(4), y: +yn.toFixed(4), t: this.now() })
      // es redueix la resolució si el recorregut és molt llarg
      if (this.points.length > 3000) this.points = this.points.filter((_, i) => i % 2 === 0)
    },

    /* ---------- capa 1: acceptació ---------- */
    start() {
      if (this.phase !== 'intro') return
      this.startedAt = Date.now()
      this.lastActionAt = Date.now()
      this.setPhase('acceptacio')
      this.spawn(1)
    },

    nextBanner() {
      const idx = this.order[this.bannerCursor % this.order.length]
      this.bannerCursor++
      return { ...data.banners[idx] }
    },

    spawn(n = 1, kind = 'banner', copyOf = null) {
      for (let i = 0; i < n; i++) {
        let content
        if (copyOf) content = { ...copyOf.content }
        else if (kind === 'idle') content = { ...pick(data.inactivitat), id: 'idle' }
        else content = this.nextBanner()
        this.windows.push({
          id: this.nextId++,
          kind,
          content,
          x: rand(3, 60),
          y: rand(8, 58),
          rot: this.saturated ? rand(-6, 6) : rand(-1.5, 1.5),
          bornAt: Date.now(),
          tries: 0,
          message: '',
          error: ''
        })
      }
      // massa finestres: les més antigues desapareixen sota la pila
      while (this.windows.length > this.maxWindows) this.windows.shift()
    },

    remove(id) {
      const w = this.windows.find((w) => w.id === id)
      this.windows = this.windows.filter((w) => w.id !== id)
      return w
    },

    markAction() {
      const now = Date.now()
      if (this.firstClickMs === null && this.startedAt) this.firstClickMs = now - this.startedAt
      const dt = this.lastActionAt ? now - this.lastActionAt : 0
      this.lastActionAt = now
      return dt
    },

    accept(id, x = 0.5, y = 0.5) {
      const w = this.remove(id)
      if (!w) return
      const dt = this.markAction()
      this.accepts.push({ t: this.now(), dt, x, y, titol: w.content.titol })
      this.partners += (w.content.socis || 5) + Math.floor(Math.random() * 9)
      if (this.sound) blip(220 + this.accepts.length * 40)

      // cada acceptació revela una dada del navegador
      const all = readBrowserData(this)
      const datum = all[(this.accepts.length - 1) % all.length]
      this.revealed.push(datum)
      let msg = `Acceptat. Dada revelada: ${datum.label}, ${datum.value}.`

      const wasSaturated = this.accepts.length - 1 >= SATURATION
      if (this.accepts.length === SATURATION && !wasSaturated) {
        this.setPhase('saturacio')
        msg += ' Has arribat a la saturació. Ja pots continuar.'
      }
      // menys de 3: n'apareix una de nova; a partir de 3 es multipliquen
      const n = this.accepts.length < 3 ? 1 : this.reduced ? 1 : 2
      this.spawn(n)
      this.announce(msg)
    },

    reject(id, x = 0.5, y = 0.5) {
      const w = this.windows.find((w) => w.id === id)
      if (!w) return { duplicated: false }
      this.markAction()
      this.rejects.push({ t: this.now(), x, y })
      w.tries++
      if (this.sound) blip(140, 'square')

      if (this.saturated || this.reduced) {
        w.error = data.errors[(this.rejects.length - 1) % data.errors.length]
        this.announce(w.error)
        // amb moviment reduït les finestres es multipliquen més a poc a poc
        if (!this.reduced && w.tries >= 2) {
          w.tries = 0
          this.duplicates++
          this.spawn(1, 'dup', w)
        }
        return { duplicated: false }
      }
      w.message = data.rebuig[(w.tries - 1) % data.rebuig.length]
      if (w.tries >= 2) {
        w.tries = 0
        this.duplicates++
        this.spawn(1, 'dup', w)
        this.announce(`${w.message} La finestra s'ha duplicat.`)
        return { duplicated: true }
      }
      this.announce(w.message)
      return { duplicated: false }
    },

    close(id, x = 0.5, y = 0.5) {
      const w = this.remove(id)
      if (!w) return
      this.markAction()
      this.closes.push({ t: this.now(), x, y })
      const n = this.reduced ? 1 : 2
      this.spawn(n)
      this.announce(`Finestra tancada. N'han aparegut ${n === 1 ? 'una altra' : 'dues de noves'}.`)
    },

    idle() {
      if (!['acceptacio', 'saturacio'].includes(this.phase)) return
      this.idles++
      this.spawn(1, 'idle')
      this.announce('Encara hi ets? Ha aparegut una finestra nova.')
    },

    /* ---------- capes 3 i 4 ---------- */
    reveal() {
      this.setPhase('revelacio')
      this.windows = []
    },
    finish() {
      if (!this.startedAt) this.startedAt = Date.now()
      if (!this.finishedAt) this.finishedAt = Date.now()
      this.windows = []
      this.setPhase('retrat')
    },

    /* ---------- «Esborrar les meves dades» ---------- */
    reset() {
      const keep = { reduced: this.reduced, sound: this.sound }
      Object.assign(this, freshState(), keep)
      this.announce('Les teves dades s\'han esborrat. Tornes a començar.')
    },

    toggleReduced() {
      this.reduced = !this.reduced
      this.announce(this.reduced ? 'Moviment aturat.' : 'Moviment activat.')
    },
    toggleSound() {
      this.sound = !this.sound
      if (this.sound) blip(440)
      this.announce(this.sound ? 'So activat.' : 'So desactivat.')
    }
  }
})
