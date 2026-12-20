# XCANNES — Frontend (Next.js)

Interface web du wallet **XCANNES** : site public + UI wallet (dashboard, send/receive/convert, ramps) + endpoints Next.js côté serveur (`/api/*`).

## Démarrage rapide

```bash
npm ci
cp .env.local.example .env.local
npm run dev
```

Ouvrir `http://localhost:2500`.

## Prérequis

- Node.js `>= 18`
- Un backend XCANNES disponible (repo : `XcannesOlivier/Backend-xcannes`)


## Variables d’environnement

Le template est `./.env.local.example` (ne pas committer `./.env.local`).

### Minimum (dev)

- `NEXT_PUBLIC_XCANNES_API_URL` (ex: `http://localhost:3001`)
- `NEXT_PUBLIC_XCANNES_WS_URL` (ex: `ws://localhost:3002`)
- `NEXT_PUBLIC_SITE_URL` / `NEXT_PUBLIC_RETURN_URL_WEB` (ex: `http://localhost:2500`)

### Services (server-side uniquement)

Ces variables **ne doivent pas** être préfixées par `NEXT_PUBLIC_` :

- Contact form : `RECAPTCHA_SECRET`, `OVH_EMAIL_PASSWORD`, optionnel `CONTACT_EMAIL`, `SMTP_HOST`, `SMTP_PORT` (`src/pages/api/contact.js`)
- SimpleSwap : `SIMPLESWAP_API_KEY`, optionnel `SIMPLESWAP_API_BASE_URL` (`src/lib/simpleswapServer.js`)

## Scripts utiles

- Dev : `npm run dev` (port `2500`)
- Build : `npm run build`
- Prod : `npm run start` (port `2500`)
- Lint : `npm run lint`
- Tests : `npm test`
- Format : `npm run format` / `npm run format:check`

### i18n / traductions

Le catalogue [`public/locales/fr/common.json`](public/locales/fr/common.json) est la référence éditoriale et structurelle du namespace `common`. La langue par défaut du site et la langue de repli à l’exécution sont l’anglais. Les entrées du catalogue français conservent les variables d’interpolation et les variantes de pluriel requises par les appels.

- `npm run --silent i18n:audit > /tmp/xcannes-i18n-audit.json` produit l’inventaire des usages et le rapport complet des 47 locales.
- `npm run i18n:check` échoue sur les régressions et les exceptions devenues caduques. `npm run i18n:check -- --strict --json` inclut les écarts connus.
- `npm run --silent i18n:sync -- --locale es` simule la synchronisation de l’espagnol. Omettre `--locale` pour obtenir le plan des 46 locales cibles. L’option `--apply` exige un fichier de traductions relues et ajoute uniquement des entrées absentes.
- `npm run i18n:test` exécute les tests des outils sur des catalogues temporaires.

Le [guide de maintenance i18n](scripts/i18n/README.md) décrit le registre d’exceptions, le format d’application des traductions relues et l’étude de chargement des catalogues.

La PWA autonome (`public/wallet-app/`), le wallet React Native (`../xcannes-wallet-native/`) et les messages serveur (`src/pages/api/`, `../services/` et les services partenaires) ont leurs propres textes. Leur inventaire et leur intégration relèvent de chantiers distincts.

## Structure (repères)

- `src/pages/` : pages Next.js (+ API routes sous `src/pages/api/`)
- `src/components/` : UI (dont wallet)
- `src/lib/` : clients server-side (ex: SimpleSwap)
- `public/wallet-app/` : assets de la PWA statique “wallet-app” (servie côté backend sous `/wallet-app/*`)

## Sécurité

- Ne jamais committer `.env.local` (seul `.env.local.example` doit être versionné).
- Ne jamais exposer de secrets côté client : tout ce qui est secret reste sans `NEXT_PUBLIC_` et n’est lu que côté serveur (API routes / SSR).

