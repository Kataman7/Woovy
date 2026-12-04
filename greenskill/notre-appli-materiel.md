# Rapport Greenskill – Woovy (3e passe sur les modules Mon matériel niveaux 2 & 3)

- **Date** : 4 décembre 2026 (03h25)
- **Périmètre analysé** : nouveaux modules fusionnés dans les PR #49 et #50 (`partage/accessoires.js`, `partage/seconde-vie.js`, `partage/guide-tailles.js`, `src/ecrans/materiel/SecondeVie.jsx`, `Accessoires.jsx`, `GuideTailles.jsx`, `BarreLecture.jsx`, `lecture.js`, `useLectureVocale.js`, base `main` au commit `524f7e0`)
- **Skill utilisé** : `.claude/skills/greenskill-analyser/SKILL.md`

---

## 1. Mesures avant optimisation

*(Médianes sur 5 passes Node v26.14.0 avec vérification d'empreinte `ref`.)*

| Indicateur | Valeur avant |
|---|---|
| `partage/seconde-vie.js` (`criteresReparabilite` + `indiceReparabilite` + `carboneParAnnee` + `gestesDurabilite` + `aDesDonneesSecondeVie`, 30 000×) | **94,01 ms** (empreinte `255000`) |
| `partage/accessoires.js` (`accessoiresDe`, 30 000×) | **52,78 ms** (empreinte `135000`) |
| Taille du chunk `MonMateriel.js` (`npm run build`) | 34,78 Ko brut / 11,79 Ko gzip |
| Mémoire navigateur / requêtes réseau | non mesuré |

---

## 2. Constats détectés et classés

| # | Fichier et lignes | Famille | Pourquoi cela consomme | Gain attendu | Risque | Décision |
|---|---|---|---|---|---|---|
| 1 | `partage/seconde-vie.js:18, 43, 46` | Processeur & Mémoire | `maxMagasins` allouait `flatMap` + `.map()` ; `gestesDurabilite` exécutait `symboles.map(...match...).find()` sur tous les symboles et rappelait `usageDe(produit)` en entier (caractéristiques, symboles et détails) juste pour tester `/salin/i`. | Fort | Faible | **Corrigé** |
| 2 | `partage/accessoires.js:23-25, 82` | Processeur & Mémoire | Trois regex recréées dans `usageDe()`, concaténation de chaîne `${conseils} ${stockage}` et double tableau `.filter().map()` dans `accessoiresDe()`. | Moyen | Faible | **Corrigé** |
| 3 | `src/ecrans/materiel/SecondeVie.jsx:13-15, 44` | Processeur (rendu) | Recalculait critères, indice, carbone et gestes à chaque changement de couleur, taille ou mode de lecture dans `MonMateriel`. | Moyen | Faible | **Corrigé (`useMemo`)** |
| 4 | `partage/accessoires.js:27-30` (boucle `for..of` caractéristiques) | Processeur (V8) | Remplacer les deux `.find()` par une boucle `for..of` déstructurée sans arrêt anticipé a **dégradé** `accessoiresDe` (52,78 ms → 61,96 ms). | Négatif | Faible | **Écarté après mesure** |

---

## 3. Mesures après optimisation et bilan

Empreintes strictement identiques avant/après (`255000` et `135000`).

| Constat | Fichier | Correction | Avant | Après | Gain mesuré |
|---|---|---|---:|---:|---:|
| Allocations et `usageDe` redondant | `partage/seconde-vie.js` | `maxMagasins`, `temperatureLavage` court-circuit, `estExposeAuSel` | 94,01 ms | 20,44 ms | **−78,3 %** (4,6× plus rapide) |
| Regex inline + double tableau `.filter().map()` | `partage/accessoires.js` | Constantes regex, `estExposeAuSel` sans concaténation, boucle unique | 52,78 ms | 42,77 ms | **−19,0 %** (1,23× plus rapide) |
| Recalculs à chaque re-rendu de `MonMateriel` | `src/ecrans/materiel/SecondeVie.jsx` | Mémoïsation `useMemo(..., [produit])` | recalcul par rendu | 1 calcul par produit | **0 recalcul** hors changement de produit |
| Mémoire navigateur / requêtes réseau | — | — | non mesuré | non mesuré | non mesuré |

**Bilan :** **4 constats trouvés**, **3 corrigés** (tous à gain mesuré positif, 100 % de couverture maintenu), **1 piste écartée après mesure** (régression V8 détectée au benchmark).
