# Woovy — Surfe. Note. Protège l'océan.

Application web réalisée en une nuit par l'équipe **spyder edn** pour la **Nuit de l'Info 2026** (sujet national **Surfrider Foundation**).

Woovy permet aux surfeurs et watermen de consulter les conditions de leur spot, d'enregistrer leur session en 30 secondes (sans mot de passe) et de fournir à Surfrider des données d'exposition et de pollution visualisables et exportables en CSV.

- **Dépôt GitHub** : https://github.com/SamiIlyas-Nouicer/Woovy
- **Site déployé (Vercel)** : *(renseigner l'URL finale Vercel ici avant clôture)*

---

## Les écrans de l'application

| Route | Écran | Fonctionnalités principales |
|---|---|---|
| `#/conditions` | **Conditions** | Houle, vagues, vent, météo, température de l'eau et estimation de marée sur 48 h via Open-Meteo (marine + météo), bouton « Démarrer ma session » préremplissant le spot. |
| `#/session` | **Ma session** | Formulaire complet de la fiche Surfrider (pseudo, ville/spot avec autocomplétion, date, horaires, durée calculée, activité, fréquentation baigneurs/nautiques/bateaux, produits, pollutions, symptômes, remarques). |
| `#/carnet` | **Mon carnet** | Historique des sessions d'un surfeur retrouvé par son pseudo, bilan sur 12 mois et graphique d'exposition mensuel. |
| `#/surfrider` | **Espace Surfrider** | Chiffres clés sur 12 mois, carte Leaflet interactive des spots (chargée à la demande), graphique SVG maison par mois/spot, 50 derniers signalements de pollution et export CSV sécurisé (`;`, BOM UTF-8, protection formules). |
| `#/materiel` | **Mon matériel** *(Decathlon)* | Page produit « caméléon » pilotée par les données (`lot`, `technique`, `simple`) : guide des tailles interactif, accessoires conseillés selon la météo du spot, indice Seconde Vie / réparabilité, mode lecture épurée + taille du texte (100–150 %) + synthèse vocale, et conseil Débutant / Expert (`POST /api/conseil`). |
| `#/legerete` | **Légèreté** *(Red Bull)* | Suivi transparent du budget mémoire (< 300 Mo), tailles exactes du build et techniques appliquées dans le code. |

---

## Lancer le projet en local

Prérequis : **Node.js 22+** (testé également sous Node 26) et **npm**.

```bash
npm ci
npm run dev
```

### Commandes principales

| Commande | Action |
|---|---|
| `npm run dev` | Lance le serveur de développement Vite |
| `npm run lint` | Vérifie tout le code avec ESLint |
| `npm test` | Exécute la suite de tests Vitest (`vitest run`) |
| `npm test -- --coverage` | Lance les tests avec rapport de couverture v8 |
| `npm run build` | Construit le bundle de production dans `dist/` |
| `npm run preview` | Prévisualise le build de production en local |

### Variables d'environnement (côté serveur uniquement, dans `api/`)

Aucune clé n'est jamais exposée dans le front (`src/`).

| Variable | Rôle |
|---|---|
| `SUPABASE_URL` | Adresse du projet Postgres Supabase |
| `SUPABASE_SECRET_KEY` | Clé secrète serveur (`service_role`, RLS activé sans règle publique) |
| `ANTHROPIC_API_KEY` | *(Optionnel)* Clé API Claude pour `POST /api/conseil` — sans clé ou en cas d'erreur, le moteur de règles (`partage/conseil-regles.js`) prend le relais automatiquement |

Schéma SQL complet dans [`docs/base-de-donnees.md`](docs/base-de-donnees.md) et contrat d'API dans [`docs/api.md`](docs/api.md).

---

## Architecture et choix techniques

- **Un seul projet JavaScript** à la racine (`src/` pour React 19 + Vite 8, `api/` pour les fonctions serverless Vercel, `partage/` pour la logique métier partagée entre front et back).
- **Sobriété des dépendances** : seulement 4 dépendances runtime (`react`, `react-dom`, `leaflet`, `@supabase/supabase-js` côté serveur uniquement), zéro framework CSS (variables CSS natives dans `src/theme.css`), graphiques SVG faits maison sans bibliothèque tierce.
- **Chargement à la demande (`React.lazy`) et installabilité** : chaque écran, la carte Leaflet et le graphique SVG ne sont téléchargés qu'à leur affichage, les ressources (`carte.remove()`, `ResizeObserver.disconnect()`, `removeEventListener`, `speechSynthesis.cancel()`) sont libérées au démontage, et un `manifest.webmanifest` rend le site installable sur téléphone.
- **Usage maîtrisé de l'IA** :
  - Côté application : `POST /api/conseil` interroge d'abord le cache Postgres (`conseils_ia`), appelle ensuite l'API Claude (`claude-haiku-5-5`, `max_tokens: 400`, entrée bornée à 1 000 caractères, sans SDK externe), et bascule sans erreur sur le moteur de règles déterministe `partage/conseil-regles.js` si la clé est absente ou le service indisponible.
  - Côté développement : skills dédiés dans `.claude/skills/` (`greenskill-analyser`, `a11y`, `checklist-defi`, `deploy`, `demo`).

### Difficultés rencontrées

- **Réconcilier des produits hétérogènes (Decathlon)** sans aucun branchement sur le nom du produit : résolu en déduisant le gabarit et les sections visibles à partir de critères structurels (`details.length`, présence de `notice`, `quantite_lot > 1`, `impact_co2_kg`, `magasins`).
- **Maintenir la qualité TPS en parallèle sur une nuit** : ajout d'une chaîne PR (`verif-pr.yml`) reprenant SonarCloud, couverture ≥ 80 % et Trivy avant fusion, pour protéger `main`.
- **Éviter les optimisations contre-productives** : les micro-benchmarks avant/après ont montré que certaines réécritures intuitives peuvent dégrader V8 (cas documenté sur l'itération de `Map` dans MiniSearch) et ont guidé les choix retenus.

---

## Les 5 défis relevés

| Défi | Ce qui est livré | Documentation |
|---|---|---|
| **Toyota TPS** | Quality Gate SonarCloud vert, 100 % de couverture sur le code applicatif, 0 vulnérabilité Trivy / `npm audit`, commits réguliers, vérification PR avant merge | `.github/workflows/verif-pr.yml` |
| **Decathlon** | Page `#/materiel` caméléon (niveaux 1, 2 et 3 : gabarits dynamiques, guide des tailles, accessoires météo, Seconde Vie, lecture épurée + synthèse vocale) + `POST /api/conseil` IA/règles | [`docs/decathlon.md`](docs/decathlon.md) |
| **Brandak** | Pack de 5 visuels cohérents + détournement « carte de session à partager » + thème par variables CSS | [`docs/brandak.md`](docs/brandak.md) |
| **Red Bull (< 300 Mo)** | Découpage `React.lazy`, Leaflet isolé/détruit, SVG maison, socle JS initial ~75,2 Ko gzip, écran dédié `#/legerete` | [`docs/memoire.md`](docs/memoire.md) |
| **Salvia dev** | Skill `.claude/skills/greenskill-analyser/SKILL.md` appliqué en 3 passes sur Woovy et sur le projet open source MiniSearch `v7.2.0` (patch reproductible + bilan tokens vs gains) | [`greenskill/RAPPORT.md`](greenskill/RAPPORT.md) |
