# Accepta-ho tot

**Obra de net.art sobre el consentiment que donem sense llegir.**
Pràctica 2 de Disseny Web · Escola Politècnica Superior · Universitat de Lleida · 2026
Autores: **Júlia Solanilla** i **Mercè Isern**

- Web (GitHub Pages): https://juliaasolanilla.github.io/accepta-ho-tot/
- Web (Firebase Hosting): https://ID-DEL-PROJECTE.web.app
- Codi: https://github.com/juliaasolanilla/accepta-ho-tot

> Si el repositori o el projecte de Firebase tenen un altre nom, canvieu aquests enllaços.

## La idea

Entres a una web corporativa buida i et surt un bàner de galetes. L'acceptes. En surt un altre. I un altre.
Cada «sí» fa aparèixer més finestres, escalfa el fons cap a un rosa saturat i revela una dada del teu navegador.
Rebutjar costa: el botó fuig del cursor i la finestra es duplica. Tancar-ne una en fa aparèixer dues.
A la sisena acceptació la pàgina es trenca. Després, un **mirall de dades** et diu què ha sabut de tu,
i un **retrat** generatiu dibuixa el camí del teu punter i un cercle per cada acceptació.

### Les cinc capes

| Capa | Ruta | Què passa |
|---|---|---|
| 1. Intro | `#/` | Web falsa (OKEI·NET) i el primer bàner «Accepta-ho tot» |
| 2. Acceptació | `#/consentiment` | Finestres que es multipliquen; comptador de socis i acceptacions |
| 3. Saturació | `#/consentiment` | A 6 acceptacions: fons rosa, «TOT ACCEPTAT», botó «Continua» |
| 4. Revelació | `#/mirall` | Mirall de dades amb efecte de màquina d'escriure |
| 5. Retrat | `#/retrat` | Retrat SVG, resum en text, descarregar SVG, «Esborrar les meves dades» |

Altres pàgines: `#/condicions` (les condicions en clar), `#/sobre` (sobre l'obra) i 404.
**Esc** porta al retrat des de qualsevol moment. No es pot tornar a una capa anterior si no és esborrant les dades.

## Tecnologia

- **Vue 3** (Composition API, `<script setup>`) + **Vite 7**
- **Vue Router 4** (mode hash, guarda de navegació per capes)
- **Pinia** (estat de tota l'experiència, només a memòria)
- **Tailwind CSS 4** (utilitats) + CSS propi (`--heat`, saturació, glitch)
- **GSAP 3** (entrada de finestres, botó que fuig, sacsejada, flaix de saturació, màquina d'escriure, traç del retrat)
- **JSON propi** (`src/data/banners.json`): textos de bàners, avisos d'inactivitat, errors, socis i condicions
- **Firebase** (opcional): Hosting + un comptador global anònim a Firestore (`stats/global.count`)

## Accessibilitat

Botons reals i navegació amb teclat (Tab/Enter), focus que salta a la finestra nova, **Esc** per sortir,
regió `aria-live` que anuncia cada acceptació, dada revelada i error, contrast AA (auditat amb axe-core, 0 errors),
text legal gris decoratiu amb alternativa llegible («Llegir condicions»), botó **«Atura el moviment»**
i respecte per `prefers-reduced-motion` (el botó de rebutjar no fuig i les finestres es multipliquen més a poc a poc),
so opcional desactivat per defecte i disseny adaptat al mòbil.

## Privadesa

Totes les dades (clics, temps, recorregut del punter, idioma, hora, pantalla…) viuen només a la memòria de la pestanya.
No es fa servir localStorage ni s'envia res a cap servidor. L'únic que es pot enviar (si hi ha Firebase) és +1 a un número anònim.

## Executar-ho

```bash
npm install
npm run dev       # desenvolupament
npm run build     # genera dist/
npm run preview   # prova el build
```

## Publicar

**GitHub Pages:** la carpeta `docs/` conté el build ja fet. A *Settings → Pages* tria
*Deploy from a branch*, branca `main` i carpeta `/docs`. Per actualitzar-lo: `npm run build:docs`.
(Alternativa: el workflow `.github/workflows/deploy-pages.yml` publica amb GitHub Actions.)

**Firebase Hosting:** crea un projecte a la consola de Firebase i executa (per exemple a Google Cloud Shell):

```bash
bash scripts/deploy-firebase.sh ID-DEL-PROJECTE
```

Si al projecte hi crees una base de dades Firestore, el script també publica `firestore.rules` i s'activa el comptador global.

## Crèdits

Totes les imatges es generen amb codi (SVG) dins de l'obra. Tipografies Inter, Space Mono i Archivo Black (Google Fonts, llicència SIL OFL).
Les empreses, socis i textos legals són inventats.
