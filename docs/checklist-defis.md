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

---

## 2. Grille de contrôle final Qualité avant 7 h (16 points)

*(Design dépose sur la plateforme, Qualité contrôle chaque point.)*

- [ ] **Sujet principal** : URL du site en ligne vérifiée (tous les écrans répondent) + lien dépôt GitHub public.
- [ ] **Toyota (1/3)** : au moins 20 commits répartis sur toute la nuit et entre les trois membres.
- [ ] **Toyota (2/3)** : les 3 voyants SonarCloud au vert (Quality Gate `OK`, couverture ≥ 80 %, 0 security hotspot, 0 code smell).
- [ ] **Toyota (3/3)** : `.github/workflows/appeler-tps-challenge.yml` strictement intact, dépôt public, dernier scan sans régression.
- [ ] **Decathlon (1/3)** : URL directe vers `#/materiel` testée en ligne (chaussettes + vélo + guide + accessoires + lecture vocale + conseil Débutant / Expert).
- [ ] **Decathlon (2/3)** : dépôt GitHub complet et à jour.
- [ ] **Decathlon (3/3)** : `README.md` contenant l'URL déployée, le lien GitHub, les instructions locales, les choix techniques, l'usage de l'IA et les difficultés rencontrées.
- [ ] **Brandak (1/4)** : lien vers l'appli en ligne (les visuels Brandak doivent être visibles sur l'URL finale).
- [ ] **Brandak (2/4)** : designs utilisés fournis (images ou liens de partage Brandak) + QR code pointant vers la vraie URL déployée.
- [ ] **Brandak (3/4)** : note `docs/brandak.md` complète avec captures prises sur le site en ligne.
- [ ] **Brandak (4/4)** : e-mails des 3 membres transmis avec leur accord.
- [ ] **Red Bull** : URL du site avec lien « Légèreté » accessible depuis le pied de page + relevés Chrome `Maj+Échap` (< 300 Mo) reportés dans `docs/memoire.md` et `src/donnees/memoire.js`.
- [ ] **Salvia dev (1/3)** : `.claude/skills/greenskill-analyser/SKILL.md` présent sur `main`.
- [ ] **Salvia dev (2/3)** : `greenskill/RAPPORT.md` + `greenskill/demo-open-source.md` + `greenskill/minisearch-corrections.patch` présents et vérifiés.
- [ ] **Salvia dev (3/3)** : format de dépôt vérifié sur la page officielle du défi.
- [ ] **Test complet sur téléphone** : navigation par onglets, saisie d'une session en 30 s, affichage dans « Mon carnet » et « Espace Surfrider », export CSV, page « Mon matériel ».

---

## 3. Rappel de fin de nuit (gel de 5 h → clôture)

1. Ne jamais merger une PR si `Vérification des pull requests / verification` est rouge.
2. Toujours fusionner en **« Create a merge commit »** (jamais squash).
3. Éviter de pousser un commit isolé 2 minutes après un changement d'heure juste avant le dernier batch Toyota (pour ne pas créer une tranche horaire quasi vide qui ferait chuter l'entropie Heijunka).
4. Après les jurys : révoquer/supprimer les clés API de la nuit (`ANTHROPIC_API_KEY` si dédiée).
