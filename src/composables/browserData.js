/**
 * Dades que qualsevol web pot llegir del navegador sense demanar permís.
 * L'obra les revela una a una, a cada acceptació. No s'envien enlloc.
 */
function browserName(ua) {
  if (/Edg\//.test(ua)) return 'Edge'
  if (/OPR\//.test(ua)) return 'Opera'
  if (/Firefox\//.test(ua)) return 'Firefox'
  if (/Chrome\//.test(ua)) return 'Chrome'
  if (/Safari\//.test(ua)) return 'Safari'
  return 'desconegut'
}
function systemName(ua) {
  if (/iPhone|iPad|iPod/.test(ua)) return 'iOS'
  if (/Android/.test(ua)) return 'Android'
  if (/Mac OS X/.test(ua)) return 'macOS'
  if (/Windows/.test(ua)) return 'Windows'
  if (/Linux/.test(ua)) return 'Linux'
  return 'desconegut'
}
export function deviceType() {
  const coarse = window.matchMedia?.('(pointer: coarse)').matches
  const w = Math.min(window.screen?.width || window.innerWidth, window.screen?.height || window.innerHeight)
  if (coarse && w < 600) return 'mòbil'
  if (coarse) return 'tauleta'
  return 'ordinador'
}

const pad = (n) => String(n).padStart(2, '0')

export function readBrowserData(store) {
  const nav = window.navigator
  const ua = nav.userAgent || ''
  const d = new Date()
  const secs = store?.firstClickMs != null ? (store.firstClickMs / 1000).toFixed(1).replace('.', ',') + ' s' : '—'
  return [
    { key: 'idioma', label: 'Idioma', value: nav.language || 'desconegut' },
    { key: 'hora', label: 'Hora local', value: `${pad(d.getHours())}:${pad(d.getMinutes())}` },
    { key: 'pantalla', label: 'Pantalla', value: `${window.screen?.width ?? '?'} × ${window.screen?.height ?? '?'} px` },
    { key: 'dispositiu', label: 'Dispositiu', value: deviceType() },
    { key: 'zona', label: 'Zona horària', value: Intl.DateTimeFormat().resolvedOptions().timeZone || 'desconeguda' },
    { key: 'navegador', label: 'Navegador', value: `${browserName(ua)} a ${systemName(ua)}` },
    { key: 'primer', label: 'Temps fins al primer clic', value: secs },
    { key: 'moviments', label: 'Moviments del punter registrats', value: String(store?.moves ?? 0) },
    { key: 'finestra', label: 'Mida de la finestra', value: `${window.innerWidth} × ${window.innerHeight} px` },
    { key: 'tema', label: 'Tema preferit', value: window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'fosc' : 'clar' },
    { key: 'nuclis', label: 'Nuclis del processador', value: String(nav.hardwareConcurrency ?? '?') },
    { key: 'densitat', label: 'Densitat de píxels', value: `${window.devicePixelRatio ?? 1}×` },
    { key: 'tactil', label: 'Pantalla tàctil', value: (nav.maxTouchPoints ?? 0) > 0 ? 'sí' : 'no' },
    { key: 'idiomes', label: 'Idiomes que entens', value: (nav.languages || [nav.language]).join(', ') },
    { key: 'connexio', label: 'Connexió', value: nav.connection?.effectiveType || 'no ho diu (encara)' }
  ]
}
