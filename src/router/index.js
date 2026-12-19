import { createRouter, createWebHashHistory } from 'vue-router'
import { useConsent } from '../stores/consent'
import IntroView from '../views/IntroView.vue'

// Mode hash: el mateix build funciona a GitHub Pages (subcarpeta) i a Firebase Hosting.
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'intro', component: IntroView, meta: { step: 0, title: 'Benvinguda' } },
    { path: '/consentiment', name: 'consentiment', component: () => import('../views/ConsentView.vue'), meta: { step: 1, title: 'Consentiment' } },
    { path: '/mirall', name: 'mirall', component: () => import('../views/MirallView.vue'), meta: { step: 3, title: 'Mirall de dades' } },
    { path: '/retrat', name: 'retrat', component: () => import('../views/RetratView.vue'), meta: { step: 4, title: 'El teu retrat' } },
    { path: '/condicions', name: 'condicions', component: () => import('../views/CondicionsView.vue'), meta: { title: 'Condicions (llegibles)' } },
    { path: '/sobre', name: 'sobre', component: () => import('../views/SobreView.vue'), meta: { title: "Sobre l'obra" } },
    { path: '/:pathMatch(.*)*', name: '404', component: () => import('../views/NotFoundView.vue'), meta: { title: 'No trobat' } }
  ],
  scrollBehavior: () => ({ top: 0 })
})

const routeForPhase = { intro: 'intro', acceptacio: 'consentiment', saturacio: 'consentiment', revelacio: 'mirall', retrat: 'retrat' }

/**
 * No es pot tornar enrere a una capa anterior (només reiniciant des del retrat)
 * ni saltar-se la saturació per arribar al mirall. El retrat (Esc) sempre és accessible.
 */
router.beforeEach((to) => {
  const s = useConsent()
  const step = to.meta.step
  if (step === undefined || to.name === 'retrat') return true
  const current = routeForPhase[s.phase]
  if (to.name === 'mirall' && !s.saturated) return { name: s.phase === 'intro' ? 'intro' : current }
  if (step < s.step && to.name !== current) return { name: current }
  if (to.name === 'consentiment' && s.phase === 'intro') s.start()
  return true
})

router.afterEach((to) => {
  document.title = to.name === 'intro' ? 'Accepta-ho tot' : `${to.meta.title} · Accepta-ho tot`
})

export default router
