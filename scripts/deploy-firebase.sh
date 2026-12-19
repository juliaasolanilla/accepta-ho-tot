#!/usr/bin/env bash
# Publica «Accepta-ho tot» a Firebase Hosting.
# Funciona a Google Cloud Shell o a qualsevol ordinador amb Node 20+.
#
# Ús:   bash scripts/deploy-firebase.sh ID-DEL-PROJECTE
# Ex.:  bash scripts/deploy-firebase.sh accepta-ho-tot-dw
#
# Abans: crea el projecte a https://console.firebase.google.com (gratuït, pla Spark).
# Opcional: si al projecte hi crees una base de dades Firestore, s'activa el comptador global anònim.
set -e
P="${1:-}"
if [ -z "$P" ]; then
  echo "Falta l'ID del projecte. Ús: bash scripts/deploy-firebase.sh ID-DEL-PROJECTE"; exit 1
fi
cd "$(dirname "$0")/.."
printf '{\n  "projects": {\n    "default": "%s"\n  }\n}\n' "$P" > .firebaserc

echo "▶ Instal·lant dependències…"
npm ci --no-audit --no-fund --loglevel=error
FB="npx --yes firebase-tools@14"
if ! $FB projects:list >/dev/null 2>&1; then
  echo "▶ Cal iniciar sessió a Firebase: obre l'enllaç que surt, tria el compte i enganxa el codi aquí."
  $FB login --no-localhost
fi

echo "▶ Registrant l'app web (si cal)…"
if ! $FB apps:list WEB --project "$P" | grep -q accepta-web; then
  $FB apps:create WEB accepta-web --project "$P"
fi
ID=$($FB apps:list WEB --project "$P" --json | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const r=JSON.parse(s).result;console.log(r.find(a=>a.displayName==='accepta-web').appId)})")
$FB apps:sdkconfig WEB "$ID" --project "$P" --json > /tmp/sdk.json
node -e "
const fs=require('fs');let r=JSON.parse(fs.readFileSync('/tmp/sdk.json','utf8')).result;let c=r.sdkConfig||r;
if(typeof c==='string')c=JSON.parse(c.match(/\{[\s\S]*\}/)[0]);
const m={apiKey:'API_KEY',authDomain:'AUTH_DOMAIN',projectId:'PROJECT_ID',storageBucket:'STORAGE_BUCKET',messagingSenderId:'MESSAGING_SENDER_ID',appId:'APP_ID'};
fs.writeFileSync('.env',Object.entries(m).map(([k,v])=>'VITE_FIREBASE_'+v+'='+(c[k]||'')).join('\n')+'\n');
console.log('▶ Configuració de Firebase desada a .env');"

echo "▶ Generant el build…"
npm run build

echo "▶ Publicant a Firebase Hosting…"
$FB deploy --only hosting --project "$P" --non-interactive

echo "▶ Publicant les regles de Firestore (només si has creat la base de dades)…"
$FB deploy --only firestore:rules --project "$P" --non-interactive \
  || echo "   (Sense Firestore: l'obra funciona igual, només no es mostra el comptador global.)"

echo ""
echo "✅ FET! L'obra és a https://$P.web.app"
