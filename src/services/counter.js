/**
 * Extensió opcional: comptador global i anònim de persones que han arribat al final.
 * - Amb configuració de Firebase (variables VITE_FIREBASE_*) suma 1 a Firestore: stats/global.count
 *   No es desa cap altra dada.
 * - Sense configuració, l'obra funciona igual i el comptador no es mostra.
 */
const cfg = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
}
export const isRemote = Boolean(cfg.apiKey && cfg.projectId)

let fs = null
async function firestore() {
  if (fs) return fs
  const [{ initializeApp }, mod] = await Promise.all([import('firebase/app'), import('firebase/firestore')])
  fs = { db: mod.getFirestore(initializeApp(cfg)), mod }
  return fs
}

/** Suma una persona al comptador i retorna el total (o null si no hi ha Firebase o falla). */
export async function addMeAndCount() {
  if (!isRemote) return null
  const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 6000))
  return Promise.race([count(), timeout])
}

async function count() {
  try {
    const { db, mod } = await firestore()
    const ref = mod.doc(db, 'stats', 'global')
    await mod.setDoc(ref, { count: mod.increment(1) }, { merge: true })
    const snap = await mod.getDoc(ref)
    return snap.data()?.count ?? null
  } catch (e) {
    console.warn('[accepta-ho tot] comptador global no disponible', e)
    return null
  }
}
