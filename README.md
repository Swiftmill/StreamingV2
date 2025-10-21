# StreamingV2

Plateforme de streaming type Netflix reposant uniquement sur des fichiers locaux (JSON + assets). Le projet comprend :

- **API Node/Express** (`server.js`) gérant le catalogue, l'authentification file-based, le suivi de lecture et toutes les opérations d'administration.
- **Frontend React (Vite)** situé dans `frontend/` pour l'expérience utilisateur (hero, carrousels, lecteur vidéo) et un panneau d'administration basique.
- **Données seed** dans `seed/` permettant de restaurer un catalogue de démonstration (3 catégories, 8 films, 2 séries × 6 épisodes) avec flux HLS/MP4 publics.
- **Scripts utilitaires** pour recharger les seeds, sauvegarder les données et valider la cohérence du catalogue JSON.

## Structure du repository

```
.
├── data/                      # Données actives (JSON + images locales éventuelles)
│   ├── catalog/
│   │   ├── categories.json
│   │   ├── movies.json
│   │   └── series/*.json
│   └── users/
│       ├── admin.json         # Utilisateur admin (bcrypt hash)
│       ├── progress/          # Historique lecture par utilisateur
│       └── sessions/          # Sessions actives (cookies)
├── frontend/                  # Application React (Vite)
├── lib/                       # Modules Node pour accès fichiers, catalogue, sessions...
├── scripts/                   # seed, backup, lint catalogue
├── seed/                      # Jeu de données de démonstration
├── public/                    # Assets statiques partagés (fallback poster...)
├── server.js                  # Serveur Express principal
├── package.json               # Dépendances API + scripts npm
└── docker-compose.yml         # Stack Node API + frontend Vite
```

## Pré-requis

- Node.js ≥ 18 (API + Vite)
- npm (ou pnpm/yarn si adapté)
- Accès réseau pour installer les dépendances (`express`, `bcryptjs`, `hls.js`, etc.)

> ⚠️ Dans cet environnement d'évaluation, `npm install` peut échouer (proxy 403). Exécutez les commandes ci-dessous sur votre machine pour installer les dépendances.

## Installation & exécution

```bash
# Installer les dépendances du backend
npm install

# Installer les dépendances du frontend
cd frontend
npm install
cd ..

# Lancer l'API Express (http://localhost:3001)
npm run dev

# Dans une autre console, lancer le frontend Vite (http://localhost:5173)
cd frontend
npm run dev
```

### Via Docker Compose

```bash
docker compose up --build
```

- API disponible sur `http://localhost:3001`
- Frontend sur `http://localhost:3000` (proxifié vers Vite 5173)
- Le volume `./data` est monté dans le conteneur API pour conserver les modifications.

## Authentification

- **Admin par défaut** : `admin` / `admin123`
- Les mots de passe sont hachés avec `bcryptjs` et stockés dans `data/users/*.json`.
- L'API crée des sessions persistantes via cookies (`streaming_session`) sauvegardées dans `data/users/sessions/`.

## Scripts npm

| Commande              | Description |
| --------------------- | ----------- |
| `npm run dev`         | API Express avec `nodemon` |
| `npm start`           | API Express en mode production |
| `npm run seed`        | Restaure les fichiers `data/` depuis `seed/` (catalogue démo) |
| `npm run backup:data` | Archive `data/` dans `backups/data-backup-*.tar.gz` |
| `npm run lint:catalog`| Vérifie la cohérence de `data/catalog/*.json` |

## Fonctionnalités clés

### Backend (Express)
- Catalogue géré par fichiers JSON avec verrous simples (`lib/fileStore.js`).
- CRUD Admin : films, séries, catégories, mise à jour ordre.
- Validation basique des entrées (nettoyage texte, whitelist d'URL média).
- Authentification file-based (`bcryptjs`), sessions cookies stockées côté serveur.
- API de recherche, de suivi de lecture (JSON par utilisateur) et de mise à jour du statut “continuer”.

### Frontend (React + Vite)
- Interface “Netflix-like” : hero animé, carrousels horizontaux, hover preview.
- Pages détaillées film/série, recherche et panneau admin minimal.
- Lecteur vidéo custom (`VideoPlayer` + `hls.js`) : vitesse, sous-titres, auto-next épisode.
- Suivi de lecture : sync avec API si connecté, fallback `localStorage` sinon.
- Responsive (mobile/desktop), animations `framer-motion`, barre “Continuer la lecture”.

## Données de démonstration

- `seed/catalog/movies.json` : 8 films avec posters, flux MP4/HLS publics + sous-titres.
- `seed/catalog/series/*.json` : 2 séries (6 épisodes chacune) avec flux de test.
- `seed/catalog/categories.json` : 4 sections dont un hero.
- `seed/users/admin.json` : compte administrateur préconfiguré.

Lancer `npm run seed` pour réinitialiser le catalogue actif (`data/`).

## Sauvegarde & validation

- `npm run backup:data` crée une archive `tar.gz` des données courantes (`data/`).
- `npm run lint:catalog` effectue des contrôles de base (présence d'id, streamUrl, épisodes...).

## Tests manuels recommandés

1. Lancer API + frontend, se connecter avec `admin/admin123` via `/admin`.
2. Ajouter un film (flux `https://storage.googleapis.com/...`) et vérifier l'apparition dans une catégorie.
3. Lire un film / épisode, vérifier la barre “Continuer la lecture”.
4. Tester la recherche (`/recherche?q=sky`).
5. Vérifier le script seed : `npm run seed` puis relancer l'appli.

## Sécurité & bonnes pratiques

- Les URLs médias acceptées sont limitées aux domaines de confiance (`storage.googleapis.com`, `test-streams.mux.dev`, `bitdash-a.akamaihd.net`, `images.unsplash.com`).
- Les écritures JSON sont atomiques avec fichiers temporaires + lock `.lock`.
- Les formulaires admin appliquent une sanitation basique (`sanitizeString`).
- Rate limiting et validations avancées peuvent être ajoutés selon les besoins (non inclus dans cette version).

## Limitations connues

- Les flux vidéo sont des démos publiques : pas de DRM / multi-bitrate avancé.
- Le panneau admin est volontairement simplifié (création d'un épisode unique par série). Pour des workflows complexes, étendre les formulaires ou fournir une UI dédiée.
- Dans l'environnement de cette évaluation, l'installation des dépendances peut échouer (pas de réseau). Utilisez votre machine locale pour lancer le projet.

## Licence

Projet éducatif – adapter selon vos besoins.
