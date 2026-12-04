# Démonstration open source – Défi Salvia dev (`greenskill-analyser`)

Ce document présente l'application du skill `.claude/skills/greenskill-analyser/SKILL.md`
sur un projet open source tiers réel, avec mesures reproductibles avant et après
correction et évaluation honnête du coût en tokens par rapport au gain obtenu.

---

## 1. Projet open source retenu

| Critère | Valeur |
|---|---|
| **Projet** | **MiniSearch** (`lucaong/minisearch`) |
| **Dépôt** | https://github.com/lucaong/minisearch |
| **Version / commit de départ** | `v7.2.0` (`3d239d1`) |
| **Licence** | MIT |
| **Taille du code source (`src/**/*.ts`)** | **2 940 lignes** (102 059 octets sur 6 fichiers TypeScript) |
| **Suite de tests** | Jest (`src/MiniSearch.test.js`, `src/SearchableMap/SearchableMap.test.js` — 165 tests) |
| **Corpus de mesure** | Corpus officiel inclus dans le dépôt (`benchmarks/divinaCommedia.js` : **14 097 documents**, **13 497 termes**) |
| **Emplacement d'exécution** | Cloné dans un dossier isolé hors du dépôt Woovy |

---

## 2. Mesures avant optimisation (`v7.2.0` non modifié)

| Indicateur | Valeur avant |
|---|---|
| Tests unitaires (`npm test`) | 2 suites, **165/165 tests verts** (11,48 s à froid) |
| Build ES (`dist/es/index.js` / `SearchableMap.js`) | 78 014 o / 19 210 o |
| `termCount` (`SearchableMap.size`, 30 calculs) | **249,60 ms** |
| Itération par préfixe (`50 × atPrefix('c')` via `TreeIterator.key()`) | **39,05 ms** |
| Recherche exacte radix tree (`100 000 × SearchableMap.get()`) | **51,57 ms** |
| Recherche multi-termes BM25 (`1 200` requêtes = `1 286 800` résultats) | **1 583,06 ms** |
| Suppression de 500 documents (`remove()`) | **9,76 ms** |
| Nettoyage `vacuum()` après 1 000 `discard()` | **36,64 ms** |
| Consommation électrique matérielle (wattmètre) | non mesuré |

*(Toutes les durées de benchmark sont des médianes sur 5 passes croisées A/B dans le même processus Node v26.14.0 avec vérification d'empreinte de résultats `checksumMatch: true`.)*

---

## 3. Constats détectés par `greenskill-analyser`

| # | Fichier et lignes | Famille | Cause de surconsommation | Gain attendu | Risque | Décision |
|---|---|---|---|---|---|---|
| 1 | `src/SearchableMap/SearchableMap.ts:209-218` & `TreeIterator.ts:75-80` | Processeur & Mémoire | `SearchableMap.size` itérait via `this.entries()` : pour chaque terme, `TreeIterator.key()` allouait 2 tableaux temporaires (`.map().filter().join('')`) et un tuple `[key, value]` immédiatement jeté juste pour compter `+1`. | Fort | Faible | **Corrigé (commit 1)** |
| 2 | `src/SearchableMap/SearchableMap.ts:331-339, 398-412` | Processeur & Mémoire | `lookup()` était récursif et allouait une sous-chaîne `key.slice(k.length)` à chaque niveau du radix tree ; `cleanup()` recopiait le tableau `path` via `path.slice(0, -1)` à chaque niveau de suppression. | Fort | Faible | **Corrigé (commit 2)** |
| 3 | `src/MiniSearch.ts:1119, 1723-1724, 1893-1916, 1961-1985` | Processeur & Mémoire | `executeQuerySpec` recopiait tout l'objet `boosts` (`{ ...boosts }`) à chaque champ dans `.reduce()` ; `termResults` recalculait `Math.log` (`invDocFreq`) et le poids champ/terme à chaque document ; `removeTerm` traversait 3 fois le radix tree (`has` + `fetch` + `get`) ; `performVacuuming` refaisait `this._index.get(term)` alors que `fieldsData` était déjà disponible. | Fort | Faible | **Corrigé (commit 3)** |
| 4 | `src/MiniSearch.ts:1896` & `2069` (`Map.keys()` vs `[k, v]`) | Mémoire (V8) | Remplacer `keys()` + `get()` par `for (const [k, v] of map)` sur 3M d'itérations alloue des tuples `[k, v]` qui dégradent le débit en V8 (vérifié au benchmark : régression mesurée). | Négatif | Faible | **Écarté après mesure** |
| 5 | `src/MiniSearch.ts:701-707` (constructeur) | Mémoire | Spread des options par défaut exécuté une seule fois à l'instanciation. | Faible | Faible | **Écarté (exécuté 1 fois)** |

---

## 4. Corrections appliquées (1 constat = 1 commit, tests verts après chaque étape)

Le patch complet applicable via `git apply` est conservé dans [`greenskill/minisearch-corrections.patch`](minisearch-corrections.patch).

1. **`b9e5df4` — `perf(SearchableMap): count leaves directly in size and avoid temp arrays in TreeIterator.key`**
   - Ajout de `countLeaves(this._tree)` (parcours itératif par pile des feuilles `LEAF`, zéro chaîne ni tuple alloué) pour `SearchableMap.size`.
   - Remplacement de `.map().filter().join('')` par une boucle directe dans `TreeIterator.key()`.
   - Résultat : `eslint` 0 erreur, 165/165 tests Jest verts.

2. **`d48ceaf` — `perf(SearchableMap): make lookup zero-slice iterative and avoid path copies in cleanup`**
   - Réécriture itérative de `lookup()` avec curseur `pos` et `key.startsWith(k, pos)` (cohérente avec `createPath()`, zéro `slice()`, zéro récursion).
   - Réécriture itérative de `cleanup()` utilisant `path.pop()` sur place (zéro `path.slice(0, -1)`).
   - Résultat : `eslint` 0 erreur, 165/165 tests Jest verts.

3. **`b21ad77` — `perf(MiniSearch): hoist BM25 invariants, remove redundant index lookups and object copies`**
   - Construction directe de `boosts` sans recopie d'objet dans `.reduce()`.
   - Sortie hors boucle des invariants BM25 (`invDocFreq`, `k + 1`, `1 - b`, `b / avgFieldLength`, `baseWeight`) avec mise à jour uniquement si un document obsolète est retiré.
   - Remplacement des 3 traversées radix dans `removeTerm()` par un seul `this._index.get(term)` et suppression du lookup redondant `this._index.get(term)` dans `performVacuuming()`.
   - Résultat : `eslint` 0 erreur, 165/165 tests Jest verts.

---

## 5. Mesures après optimisation (médiane sur 5 passes croisées A/B)

Vérification fonctionnelle : `checksumMatch: true` (`13497|511450|100000|1286800|13597|12894` — résultats strictement identiques avant et après).

| Constat / Opération | Fichier(s) | Avant (`v7.2.0`) | Après (3 commits) | Gain mesuré |
|---|---|---:|---:|---:|
| `termCount` (`SearchableMap.size`, 30 appels) | `SearchableMap.ts` | 249,60 ms | 46,90 ms | **−81,2 %** (5,3× plus rapide) |
| Itération par préfixe (`50 × atPrefix('c')`) | `TreeIterator.ts` | 39,05 ms | 20,29 ms | **−48,1 %** (1,9× plus rapide) |
| Suppression de 500 documents (`remove`) | `MiniSearch.ts`, `SearchableMap.ts` | 9,76 ms | 4,97 ms | **−49,1 %** (2,0× plus rapide) |
| Nettoyage `vacuum` (1 000 docs supprimés) | `MiniSearch.ts`, `TreeIterator.ts` | 36,64 ms | 23,95 ms | **−34,6 %** (1,5× plus rapide) |
| Recherche exacte radix (`100 000 × get`) | `SearchableMap.ts` | 51,57 ms | 44,43 ms | **−13,8 %** |
| Recherche multi-termes BM25 (`1 200` requêtes) | `MiniSearch.ts`, `SearchableMap.ts` | 1 583,06 ms | 1 409,36 ms | **−11,0 %** (−173,7 ms / lot) |
| Suite de tests (`npm test`, 165 tests) | Tous | 11,48 s | 6,55 s | 165/165 verts |
| Taille du build ES (`dist/es/index.js`) | `dist/` | 78 014 o | 78 655 o | +641 o (+0,8 %) |

**Bilan des constats :** **5 constats identifiés**, **3 corrigés** (tous à gain mesuré positif), **2 écartés** (dont 1 écarté *grâce à la mesure* après détection d'une régression V8 sur l'itérateur de `Map`).

---

## 6. Évaluation : coût en tokens vs gain sur le code

### Coût de l'analyse (transparent, sans chiffre inventé)
- **Facturation API directe (`claude -p --output-format json`)** : non mesuré (analyse exécutée dans l'agent de développement sans compteur API isolé).
- **Estimation transparente d'après le volume exact traité** :
  - **Entrée** : 102 059 octets de code source (`src/**/*.ts`) + 2 913 octets du skill (`SKILL.md`) = **104 972 octets**, soit environ **26 200 tokens** (~4 octets/token).
  - **Sortie** : tableau des constats + 3 corrections (~234 lignes de diff) + rapport ≈ **3 500 tokens**.
  - **Volume total estimé** : **~29 700 tokens** (~30 k tokens), soit un coût indicatif d'environ **0,13 \$** au tarif public de référence d'un modèle Sonnet (\$3 / 1M tokens entrée, \$15 / 1M tokens sortie).

### Comparaison avec le gain en production
- Le coût de l'analyse IA est **ponctuel** (payé une seule fois lors de l'audit).
- Le gain sur le code est **cumulatif à chaque exécution** :
  - Sur le corpus *Divina Commedia*, chaque recherche multi-termes BM25 économise **0,145 ms CPU** (`173,7 ms / 1 200 requêtes`), chaque itération de préfixe économise **48 %** de temps CPU, et `termCount` économise **81 %**.
  - Pour une bibliothèque open source comme MiniSearch utilisée sur des milliers de sites (plusieurs millions de recherches par jour côté clients et serveurs), **10 millions de requêtes** économisent à elles seules **~24 minutes de temps CPU pur** (soit **~146 heures CPU par an**), sans compter les gains sur `autoSuggest` (préfixes), `remove` et `vacuum`.
- **Conclusion honnête** : l'usage de `greenskill-analyser` est très rentable dès que le code analysé est exécuté fréquemment (chemins chauds, librairies partagées, boucles d'interface), **à double condition** :
  1. écarter systématiquement les micro-optimisations et le code exécuté une seule fois (étape 3 du skill) ;
  2. toujours **mesurer après** pour rejeter les fausses bonnes idées (comme l'itération `[k, v]` sur `Map` en V8, écartée ici après mesure).
