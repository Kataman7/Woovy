# Rapport Greenskill – Woovy (2e passe sur les écrans et routes ajoutés)

- **Date** : 4 décembre 2026 (02h20)
- **Périmètre analysé** : écrans, calculs et routes API fusionnés depuis l'analyse de minuit (`src/ecrans/Conditions.jsx`, `src/ecrans/conditions/calculs.js`, `src/ecrans/MonCarnet.jsx`, `src/ecrans/carnet/calculs.js`, `src/ecrans/MonMateriel.jsx`, `partage/produits.js`, `partage/conseil-regles.js`, `api/_lib/open-meteo.js`, `api/_lib/statistiques.js`, `api/_lib/service-conseil.js`, base `main` au commit `c690056`)
- **Skill utilisé** : `.claude/skills/greenskill-analyser/SKILL.md`

---

## 1. Mesures avant optimisation

*(Toutes les durées de micro-benchmark sont des médianes sur 5 passes Node v26.14.0 avec vérification d'empreinte des résultats.)*

| Indicateur | Valeur avant |
|---|---|
| Taille du build initial (`index.html` + `index.css` + `index.js`) | 244,24 kB brut / 76,65 kB gzip (`Conditions.js` : 3,99 kB / 1,77 kB gzip ; `MonCarnet.js` : 4,68 kB / 1,84 kB gzip ; `MonMateriel.js` : 24,38 kB / 8,35 kB gzip) |
| Requêtes réseau au chargement | non mesuré (analyse locale hors navigateur) |
| Mémoire navigateur | non mesuré (protocole Chrome `Maj+Échap` dans `docs/memoire.md`) |
| Suite de tests (`npm test -- --coverage`) | 39 fichiers, 592 tests verts (17,32 s), couverture 99,9 % lignes / 99,0 % branches |
| `conditions/calculs.js` (`cartesConditions`, 5 000 appels sur 48 h) | **1 690,40 ms** (empreinte `115000`) |
| `api/_lib/open-meteo.js` (`adressesOpenMeteo` + `fusionnerConditions`, 2 000 appels sur 48 h) | **419,82 ms** (empreinte `652000`) |
| `api/_lib/statistiques.js` (`calculerStatistiques`, 200 × 500 sessions) | **143,78 ms** (empreinte `115400`) |
| `carnet/calculs.js` (`bilanCarnet`, 500 × 200 sessions) | **131,12 ms** (empreinte `115000`) |
| `partage/produits.js` (`trouverProduit` + `gabaritDe` + `sectionsDe`, 20 000 appels) | **21,44 ms** (empreinte `166675`) |
| `npm audit --audit-level=high` | 0 vulnérabilité |

---

## 2. Constats détectés et classés

| # | Fichier et lignes | Famille | Pourquoi cela consomme | Gain attendu | Risque | Décision |
|---|---|---|---|---|---|---|
| 1 | `src/ecrans/conditions/calculs.js:20-24, 47-50, 62-71` | Processeur & Mémoire | `formaterMesure` appelait `toLocaleString('fr-FR', { maximumFractionDigits })` 8 fois par rendu (instanciation ICU répétée) ; `texteMeteo` faisait une recherche linéaire imbriquée `.find(.includes)` ; `prochainExtreme` copiait tout le tableau `heures` via `.map()` et allouait un tuple `[avant, ici, apres]` à chaque heure. | Fort | Faible | **Corrigé** |
| 2 | `api/_lib/open-meteo.js:54, 71-82, 92` | Processeur & Mémoire | `indexerParHeure` appelait `Object.entries(variables)` à chaque heure (96 allocations par requête) et itérait via `.entries()` ; `adressesOpenMeteo` recalculait `Object.values(variables).join(',')` ; `fusionnerConditions` triait des horodatages ISO avec `localeCompare`. | Fort | Faible | **Corrigé** |
| 3 | `api/_lib/statistiques.js:5, 48, 51-68, 80` | Processeur & Mémoire | `Object.keys(frequentation)` allouait un tableau à chaque session ; `cumuler` allouait 3 closures et `JSON.stringify([ville, spot])` par session ; `localeCompare('fr')` résolvait la locale à chaque comparaison de tri. | Moyen | Faible | **Corrigé** |
| 4 | `src/ecrans/carnet/calculs.js:15-20, 36-46, 52` | Processeur & Mémoire | `bilanCarnet` appelait `JSON.stringify` et allouait 3 objets temporaires (`{ mois }`, `{ ville, spot }`, `{ ville, spot, mois }`) à chaque session même lorsque la clé existait déjà, puis triait les mois ISO avec `localeCompare`. | Moyen | Faible | **Corrigé** |
| 5 | `partage/produits.js:9-11, 16-18, 43` | Processeur & Mémoire | `trouverProduit` faisait un `.find()` linéaire ; `estVenduParLot` et `A_DES_DONNEES.magasins` allouaient un tableau via `flatMap` (`taillesDe`) pour un simple `.some()`. | Moyen | Faible | **Corrigé** |
| 6 | `src/ecrans/MonMateriel.jsx:33, 35, 48` | Processeur | `gabaritDe(produit)` appelé 3 fois par rendu et `toLocaleString('fr-FR')` sur la note/avis. | Faible | Faible | **Écarté** (exécuté uniquement au changement de produit) |
| 7 | `partage/conseil-regles.js:75` | Mémoire | `taillesDe(produit)` dans `regleLot` (2 produits, appelé uniquement en repli d'un appel `POST /api/conseil`). | Faible | Faible | **Écarté** (hors boucle chaude) |

**Bonnes pratiques déjà en place vérifiées lors de cette 2e passe :**
- `api/_lib/open-meteo.js` : cache CDN `s-maxage=1800` et arrondi des coordonnées à `0,01°` pour mutualiser le cache entre surfeurs du même spot ; appels marine et météo exécutés en parallèle (`Promise.all`).
- `api/_lib/service-conseil.js` : mise en cache en base (`conseils_ia`) par produit et par niveau avant tout appel à l'API Claude, avec `max_tokens: 400` et `thinking: { type: 'disabled' }`.
- `src/ecrans/MonCarnet.jsx` : chargement différé (`React.lazy`) de `GraphiqueExposition` uniquement si le carnet contient au moins une session ; `useMemo` sur `bilanCarnet` ; aucun appel API tant que le pseudo est vide.
- `src/ecrans/surfrider/calculs.js` et `partage/produits.js` : formateurs `Intl.DateTimeFormat` et `Intl.NumberFormat` déjà mis en cache en constantes de module.

---

## 3. Corrections appliquées (1 constat = 1 commit)

1. `5c8b2fc` — `perf(conditions): cache Intl.NumberFormat, index Map météo et parcours sans copie (greenskill)`
2. `e66d870` — `perf(open-meteo): précalcul des entrées horaires et tri ISO sans localeCompare (greenskill)`
3. `8b888cf` — `perf(statistiques): précalcul des clés compteurs, Intl.Collator et cumul sans allocations par session (greenskill)`
4. `ce9cd09` — `perf(carnet): cumul sans allocations intermédiaires ni JSON.stringify par session (greenskill)`
5. `ae22255` — `perf(produits): index Map par identifiant et détection des tailles sans flatMap (greenskill)`

---

## 4. Mesures après optimisation et bilan

Toutes les empreintes de vérification (`ref`) sont strictement identiques avant et après correction (comportement inchangé à 100 %).

| Constat | Fichier | Correction | Avant | Après | Gain mesuré |
|---|---|---|---:|---:|---:|
| Instanciation ICU répétée + scan météo + copie des niveaux | `src/ecrans/conditions/calculs.js` | Cache `Intl.NumberFormat`, `Map` WMO, boucle directe | 1 690,40 ms | 33,26 ms | **−98,0 %** (50,8× plus rapide) |
| Allocations `Object.entries` par heure + tri `localeCompare` | `api/_lib/open-meteo.js` | Entrées et chaînes horaires précalculées + tri ISO | 419,82 ms | 210,14 ms | **−49,9 %** (2,0× plus rapide) |
| `Object.keys` + closures + `JSON.stringify` par session | `api/_lib/statistiques.js` | Clés compteurs précalculées, `Intl.Collator`, cumul sans closure | 143,78 ms | 117,54 ms | **−18,2 %** (1,2× plus rapide) |
| Objets temporaires et `JSON.stringify` par session | `src/ecrans/carnet/calculs.js` | Cumul en place sans allocation sur clés existantes + tri ISO | 131,12 ms | 72,95 ms | **−44,4 %** (1,8× plus rapide) |
| Scan linéaire + `flatMap` dans les prédicats catalogue | `partage/produits.js` | `Map` par identifiant + `.some()` imbriqué sans tableau intermédiaire | 21,44 ms | 4,17 ms | **−80,6 %** (5,1× plus rapide) |
| Taille du build initial (`npm run build`) | `dist/` | — | 76,65 kB gzip | 76,65 kB gzip | **0,00 kB** (stable) |
| Chunks touchés (`Conditions`, `MonCarnet`, `MonMateriel`) | `dist/assets/` | — | 1,77 / 1,84 / 8,35 kB gzip | 1,80 / 1,87 / 8,36 kB gzip | +0,07 kB gzip au total |
| Mémoire navigateur / requêtes réseau | — | — | non mesuré | non mesuré | non mesuré |

**Bilan :** **7 constats trouvés**, **5 corrigés** (tous à gain CPU/mémoire mesuré positif, sans aucun changement de comportement), **2 écartés** (hors boucle chaude).
