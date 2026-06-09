# Bob — Tableau de bord (projet de test)

Tableau de bord React servant de maquette pour le futur CRM **bobcrm.com**.
Le projet inclut une **fausse API locale** qui imite la vraie API : tout le code
côté front communique avec `/api/*` exactement comme il le fera en production.

## Stack technique

- **React 18** + **TypeScript**
- **Vite 5** (serveur de dev + build)
- **Tailwind CSS 3** (styles)
- **Express** (fausse API locale)

## Démarrage rapide

```bash
npm install
npm run dev:all
```

Cette commande lance **simultanément** :

- le front sur http://localhost:5173
- la fausse API sur http://localhost:4001/api

## Scripts disponibles

| Commande            | Description                                          |
| ------------------- | ---------------------------------------------------- |
| `npm run dev:all`   | Lance le front **et** la fausse API en parallèle     |
| `npm run dev`       | Lance uniquement le front (Vite)                     |
| `npm run mock`      | Lance uniquement la fausse API (port 4001)           |
| `npm run build`     | Compile le projet pour la production                 |
| `npm run preview`   | Prévisualise le build de production                  |
| `npm run lint`      | Vérifie les types TypeScript                         |

## Endpoints de la fausse API

Toutes les routes sont préfixées par `/api`.

| Endpoint                  | Description                          |
| ------------------------- | ------------------------------------ |
| `GET /api/stats`          | Compteurs et KPI du tableau de bord  |
| `GET /api/customers`      | Liste des clients                    |
| `GET /api/customers/:id`  | Détail d'un client                   |
| `GET /api/contracts`      | Liste des contrats                   |
| `GET /api/activities`     | Flux d'activités récentes            |

Test rapide :

```bash
curl http://localhost:4001/api/stats
```

## Déploiement gratuit (100% statique)

Le projet peut être déployé en ligne **sans backend** : toute la logique du
mock-server (scaling, agrégation, filtre date) est aussi embarquée dans le
bundle React via [src/lib/mockApi.ts](src/lib/mockApi.ts). Le client HTTP
[src/api/client.ts](src/api/client.ts) bascule automatiquement vers ce mock
quand `VITE_API_URL` est vide.

`[.env.production](.env.production)` force `VITE_API_URL=""` → tous les builds
prod utilisent le mock embarqué par défaut.

### Vercel (le plus simple)

1. Push le code sur un repo GitHub.
2. Sur [vercel.com](https://vercel.com), clique sur "Import Project" et choisis le repo.
3. Vercel détecte Vite automatiquement (via [vercel.json](vercel.json)).
4. Clique "Deploy" → tu récupères une URL `bob-xxx.vercel.app`.

**Zéro config**, gratuit (100 GB bandwidth/mois), HTTPS auto, déploiement à chaque push.

### Netlify

Pareil : import du repo, Netlify détecte Vite, build = `npm run build`,
publish directory = `dist`.

### Cloudflare Pages

Pareil. Build = `npm run build`, output = `dist`.

### Plus tard : brancher la vraie API

Dans les variables d'environnement de Vercel (ou autre), ajoute :

```
VITE_API_URL=https://bobcrm.com/api
```

Redéploie. Le client utilisera alors fetch() vers la vraie API au lieu du mock.

## Passer à la vraie API en local

Une seule ligne à changer dans [.env](.env) :

```bash
# Avant (dev)
VITE_API_URL=http://localhost:4001/api

# Après (prod)
VITE_API_URL=https://bobcrm.com/api
```

Si la vraie API demande un token, décommente `VITE_API_TOKEN` dans le même
fichier : le client l'envoie automatiquement en `Authorization: Bearer <token>`.

## Adapter à la structure exacte de la vraie API

Quand tu nous transmets la structure réelle des réponses :

1. **Données mock** → modifie les fichiers de [mock-server/data/](mock-server/data/)
   pour qu'ils correspondent au format exact.
2. **Types TypeScript** → ajuste les interfaces dans [src/types.ts](src/types.ts).
3. **Endpoints** → si les chemins diffèrent, ajuste-les dans
   [src/pages/Dashboard.tsx](src/pages/Dashboard.tsx) et
   [mock-server/server.js](mock-server/server.js).

Aucun autre fichier ne devrait être touché.

## Structure du projet

```
bob/
├── mock-server/
│   ├── server.js              Serveur Express (fausse API)
│   └── data/
│       ├── stats.json
│       ├── customers.json
│       ├── contracts.json
│       └── activities.json
└── src/
    ├── api/client.ts          Client HTTP centralisé (URL + auth via .env)
    ├── hooks/useFetch.ts      Hook générique de fetch
    ├── types.ts               Types des données de l'API
    ├── components/            Sidebar, Header, StatCard, DataTable
    ├── pages/Dashboard.tsx    Page principale
    └── App.tsx                Mise en page
```
