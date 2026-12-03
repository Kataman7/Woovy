# Rapport Greenskill – Woovy (analyse de minuit)

- **Date** : 4 décembre 2026 (00h45)
- **Périmètre analysé** : `src/`, `api/` et `partage/` (base `main` au commit `8d06efd`)
- **Skill utilisé** : `.claude/skills/greenskill-analyser/SKILL.md`

---

## 1. Mesures avant optimisation

| Indicateur | Valeur avant |
|---|---|
| Taille du build (`npm run build`) | 238,87 kB total (76,79 kB gzip) — `index.js` : 223,78 kB (70,51 kB gzip), `MaSession.js` : 9,72 kB (4,03 kB gzip) |
| Requêtes réseau au chargement | non mesuré (analyse locale hors navigateur) |
| Mémoire navigateur | non mesuré (relevé prévu dans `docs/memoire.md`) |
| Suite de tests (`npx vitest run --coverage`) | 13 fichiers, 139 tests, 6,47 s, couverture 100 % |
| Micro-benchmark `spots.js` (10 000 appels `villesConnues` + `spotsDe` + `trouverSpot`) | 145,83 ms |
| Micro-benchmark `partage/session.js` (5 000 appels `validerSession`) | 490,34 ms |
| Micro-benchmark `formulaire.js` (5 000 appels `valeursInitiales`) | 1 369,25 ms |
| `npm audit` | 0 vulnérabilité |

---

## 2. Constats détectés et classés

| # | Fichier et ligne | Famille | Pourquoi cela consomme | Gain attendu | Risque | Décision |
|---|---|---|---|---|---|---|
| 1 | `src/donnees/spots.js:32-51` | Processeur & Mémoire | `villesConnues()`, `spotsDe()` et `trouverSpot()` re-normalisaient (NFD + regex) et réallouaient `Set`/tableaux sur les 19 spots à chaque rendu de `MaSession` (à chaque frappe). | Fort | Faible | Corrigé |
| 2 | `partage/session.js:130-141, 168-188` | Processeur & Mémoire | `dateDuJourParis()` reconstruisait `new Intl.DateTimeFormat` + `.map()` + `Object.fromEntries()` à chaque validation (front et API) ; `produitAutre()` réallouait une closure à chaque appel ; `choix`/`listeDeChoix` faisaient des recherches linéaires `.includes()`. | Fort | Faible | Corrigé |
| 3 | `src/ecrans/ma-session/formulaire.js:7-14, 46` | Processeur | `heureParis()` reconstruisait `new Intl.DateTimeFormat` deux fois par appel à `valeursInitiales()`, qui reconstruisait aussi `Object.fromEntries` pour les compteurs. | Fort | Faible | Corrigé |
| 4 | `src/composants/Champ.jsx:23-29` | Mémoire DOM & Rendu | `<datalist>` rendait des `<option>` dupliquées (`Grande Plage`, `Plage Centrale`) avec des clés React identiques à chaque rendu sans ville saisie, créant des nœuds DOM redondants et des avertissements React répétés. | Moyen | Faible | Corrigé |
| 5 | `src/ecrans/MaSession.jsx:26-32` | Processeur | Le helper `champ()` recrée un objet de props et une fonction `onChange` pour 6 champs par rendu. | Faible | Moyen (complexifierait `Champ` sans gain notable) | Écarté |
| 6 | `partage/session.js:221` | Processeur | `Object.entries(REGLES)` sur 15 clés exécuté une fois par soumission de formulaire. | Faible | Faible | Écarté |

**Bonnes pratiques déjà en place vérifiées lors de l'audit :**
- `src/App.jsx` : chargement à la demande (`React.lazy`) des 5 écrans.
- `api/_lib/supabase.js` : client Supabase mis en cache en singleton.
- `src/navigation.js` : écouteur `hashchange` correctement nettoyé dans le retour de `useEffect`.

---

## 3. Corrections appliquées (1 constat = 1 commit)

1. `perf(spots): précalcul des index et listes de spots en mémoire (greenskill)` — indexation `Map` (`SPOTS_PAR_VILLE`, `INDEX_SPOTS`) et tableaux figés `VILLES_CONNUES` / `TOUS_LES_SPOTS` au chargement du module.
2. `perf(session): réutilisation d'Intl.DateTimeFormat et précalcul des Set de validation (greenskill)` — réutilisation de `FORMAT_DATE_PARIS`, suppression des allocations intermédiaires dans `dateDuJourParis()`, précalcul de `VALIDER_PRODUIT_AUTRE` et `Set` dans `choix`/`listeDeChoix`.
3. `perf(formulaire): réutilisation d'Intl.DateTimeFormat et compteurs initiaux précalculés (greenskill)` — réutilisation de `FORMAT_HEURE_PARIS` et `COMPTEURS_INITIAUX`.
4. `perf(champ): déduplication mémorisée des options datalist (greenskill)` — ajout de `src/composants/Champ.test.jsx` puis déduplication mémorisée (`useMemo`) des `<option>` du `<datalist>`.

---

## 4. Mesures après optimisation et bilan

| Constat | Fichier | Correction | Avant | Après | Gain mesuré |
|---|---|---|---|---|---|
| Re-normalisation et réallocations répétées des spots | `src/donnees/spots.js` | Index `Map` + tableaux figés en module | 145,83 ms (10 000 appels) | 12,23 ms (10 000 appels) | **−91,6 %** (11,9× plus rapide) |
| Instanciation répétée d'`Intl.DateTimeFormat` et allocations dans la validation | `partage/session.js` | Formateur singleton + `Set` + closure précalculée | 490,34 ms (5 000 appels) | 45,85 ms (5 000 appels) | **−90,6 %** (10,7× plus rapide) |
| Double instanciation d'`Intl.DateTimeFormat` à l'initialisation | `src/ecrans/ma-session/formulaire.js` | Formateur singleton + `COMPTEURS_INITIAUX` | 1 369,25 ms (5 000 appels) | 34,64 ms (5 000 appels) | **−97,5 %** (39,5× plus rapide) |
| Doublons d'`<option>` dans `<datalist>` | `src/composants/Champ.jsx` | Déduplication mémorisée (`useMemo`) + test dédié | 19 `<option>` dont 2 doublons (+ avertissements React) | 17 `<option>` uniques (0 avertissement React) | **−2 nœuds DOM** par liste globale, 0 warning React |
| Taille du build (`npm run build`) | `dist/` | — | 238,87 kB (76,79 kB gzip) | 239,16 kB (76,94 kB gzip) | +0,15 kB gzip (stable) |
| Tests et couverture (`npx vitest run --coverage`) | Tous | +2 tests (`Champ.test.jsx`) | 139 tests, 6,47 s, 100 % couverture | 141 tests, 7,22 s, 100 % couverture | Couverture maintenue à **100 %** |
| Mémoire navigateur / requêtes réseau | — | — | non mesuré | non mesuré | non mesuré |

**Bilan :** **6 constats trouvés**, **4 corrigés** (sans aucun changement de comportement, 141/141 tests verts, 100 % de couverture, `eslint` et `npm audit` à 0 erreur), **2 écartés** (micro-optimisations à gain négligeable).
