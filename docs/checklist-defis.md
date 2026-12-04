# Audit des cinq défis et contrôle final des rendus (`/checklist-defi`)

- **Équipe** : spyder edn (Didier, Rémi, Sami)
- **Date de l'audit** : 4 décembre 2026 (04h15, sur `main` au commit `287bc1f`)
- **Rôle** : Qualité — vérification exhaustive des exigences avant le gel de 5 h et les dépôts de 7 h.

---

## 1. État des exigences par défi

| Défi | Exigence / livrable | Statut | Où dans le code / dépôt |
|---|---|---|---|
| **Sujet national (Surfrider)** | Conditions de surf (Open-Meteo marine + météo + attribution) | **Fait** | `api/conditions.js`, `api/_lib/open-meteo.js`, `src/ecrans/Conditions.jsx` |
| **Sujet national (Surfrider)** | Saisie de session en 30 s avec tous les champs de la fiche Surfrider | **Fait** | `partage/session.js`, `api/sessions.js`, `src/ecrans/MaSession.jsx` |
| **Sujet national (Surfrider)** | Carnet personnel par pseudo sans mot de passe + graphique | **Fait** | `src/ecrans/MonCarnet.jsx`, `src/ecrans/carnet/calculs.js` |
| **Sujet national (Surfrider)** | Espace Surfrider (totaux, carte Leaflet lazy, graphique SVG, signalements, export CSV sécurisé) | **Fait** | `api/statistiques.js`, `api/signalements.js`, `api/export.js`, `src/ecrans/EspaceSurfrider.jsx` |
| **Sujet national (Surfrider)** | Site adapté au téléphone et installable (PWA) | **Fait** | `public/manifest.webmanifest`, `index.html`, `src/theme.css` |
| **Toyota TPS** | Dépôt public, workflow TPS officiel intact, secret `SONAR_TOKEN` | **Fait** | `.github/workflows/appeler-tps-challenge.yml` |
| **Toyota TPS** | Vérification PR avant merge (ESLint, Vitest ≥ 80 %, SonarCloud PR Gate, Trivy) | **Fait** | `.github/workflows/verif-pr.yml` |
| **Toyota TPS** | Quality Gate vert, couverture 100 %, 0 code smell, 0 vulnérabilité `npm audit` / Trivy | **Fait** | Classement live #1 (`96,02`), couverture Sonar `100,0 %` |
| **Toyota TPS** | Heijunka régulier jusqu'à la fin + dernier scan vert sans régression | **En cours** | Rythme régulier de petits commits jusqu'au gel, dernier commit sûr 20 min avant clôture |
| **Decathlon** | Niveau 1 : page `#/materiel` caméléon pilotée par les données (`lot`, `technique`, `simple`) | **Fait** | `partage/produits.js`, `partage/produits.json`, `src/ecrans/MonMateriel.jsx` |
| **Decathlon** | Niveau 2 : guide des tailles, accessoires contextuels météo, Seconde Vie / réparabilité | **Fait** | `partage/guide-tailles.js`, `partage/accessoires.js`, `partage/seconde-vie.js`, `src/ecrans/materiel/` |
| **Decathlon** | Niveau 3 : accessibilité, mode lecture épurée, taille du texte 100–150 %, synthèse vocale | **Fait** | `src/ecrans/materiel/BarreLecture.jsx`, `lecture.js`, `useLectureVocale.js`, `src/a11y.test.jsx` |
| **Decathlon** | Niveau 4 : conseil Débutant / Expert via `POST /api/conseil` (cache Postgres + Claude + repli règles) | **Fait** | `api/conseil.js`, `api/_lib/service-conseil.js`, `partage/conseil-regles.js`, `src/ecrans/materiel/ConseilNiveau.jsx` |
| **Decathlon** | `README.md` complet avec URL déployée + lien direct `#/materiel` | **Partiel** | `README.md` complet ; renseigner l'URL finale Vercel avant dépôt |
| **Brandak** | Note explicative + maquettes + pack Brandak intégré + détournement carte de session + QR code URL finale | **Partiel** | `docs/brandak.md`, `package_design/` ; branche `brandak-responsive` en cours de finalisation, QR code à régénérer sur l'URL finale |
| **Red Bull** | `React.lazy`, Leaflet isolé/détruit, SVG maison, nettoyage écouteurs/voix, page `#/legerete` | **Fait** | `src/App.jsx`, `src/ecrans/Legerete.jsx`, `src/donnees/memoire.js`, `docs/memoire.md` |
| **Red Bull** | Relevés réels Chrome `Maj+Échap` (< 300 Mo) sur chaque écran de l'URL déployée | **À faire** | Renseigner la colonne « Mémoire Chrome » dans `docs/memoire.md` et `src/donnees/memoire.js` |
| **Salvia dev** | Skill `.claude/skills/greenskill-analyser/SKILL.md` dans le dépôt | **Fait** | `.claude/skills/greenskill-analyser/SKILL.md` |
| **Salvia dev** | 3 passes sur Woovy + démo open source MiniSearch `v7.2.0` + patch + rapport consolidé coût tokens vs gain | **Fait** | `greenskill/RAPPORT.md`, `notre-appli-minuit.md`, `notre-appli-3h.md`, `notre-appli-materiel.md`, `demo-open-source.md`, `minisearch-corrections.patch` |
