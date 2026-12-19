// So opcional (desactivat per defecte): un «bip» curt amb Web Audio, sense fitxers externs.
let ctx = null
export function blip(freq = 440, type = 'sine') {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.value = freq
    g.gain.setValueAtTime(0.08, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18)
    o.connect(g).connect(ctx.destination)
    o.start()
    o.stop(ctx.currentTime + 0.2)
  } catch {
    /* sense àudio */
  }
}
