# Suivi mémoire – Défi Red Bull (< 300 Mo)

Ce document recense les mesures de poids du build et d'empreinte mémoire de
**Woovy**, face à la limite de **300 Mo** fixée par le défi Red Bull.

> Règle de rigueur : aucun chiffre n'est inventé. Les tailles de bundles sont
> mesurées directement sur `npm run build` ; la colonne « Mémoire Chrome » est
> à renseigner depuis le gestionnaire de tâches Chrome (`Maj+Échap`) sur le site
> déployé (étapes `t053` puis mesure finale `t082`).

---

## 1. Empreinte du build de production (`npm run build`)

- **Date du relevé** : 4 décembre 2026 (01h40)
- **Dépendances runtime** : 4 (`react`, `react-dom`, `leaflet` chargé en lazy, `@supabase/supabase-js` serveur uniquement)
- **Socle initial chargé au démarrage** :
  - `index.html` : 0,73 Ko (0,44 Ko gzip)
  - `index.css` : 13,06 Ko (2,73 Ko gzip)
  - `index.js` : 230,46 Ko (73,49 Ko gzip)
  - **Total initial** : **244,25 Ko brut / 76,66 Ko gzip**

### Détail par écran (découpage `React.lazy`)

| Écran | Chunk(s) chargé(s) à la demande | Taille brute | Taille gzip | Mémoire Chrome (`Maj+Échap`) | Part des 300 Mo |
|---|---|---:|---:|---:|---:|
| Ma session | `MaSession.js` + `formulaire.js` | 11,78 Ko | 4,72 Ko | Non mesuré | — |
| Espace Surfrider | `EspaceSurfrider.js` + `GraphiqueExposition.js` + `CarteSpots.js` + `CarteSpots.css` | 172,70 Ko | 53,03 Ko | Non mesuré | — |
| Conditions | `Conditions.js` | 4,01 Ko | 1,78 Ko | Non mesuré | — |
| Mon carnet | `MonCarnet.js` | 4,68 Ko | 1,84 Ko | Non mesuré | — |
| Mon matériel | `MonMateriel.js` | 24,38 Ko | 8,34 Ko | Non mesuré | — |
| Légèreté | `Legerete.js` | 5,09 Ko | 1,92 Ko | Non mesuré | — |

---

## 2. Techniques réellement appliquées dans le code

1. **Chargement différé des écrans (`React.lazy`)** — `src/App.jsx` : aucun écran secondaire n'est téléchargé ni évalué avant sa visite.
2. **Isolation et destruction de Leaflet** — `src/ecrans/EspaceSurfrider.jsx` et `src/ecrans/surfrider/CarteSpots.jsx` : Leaflet (149,45 Ko / 43,75 Ko gzip + 15,09 Ko CSS) n'est chargé que sur l'Espace Surfrider, et `carte.remove()` libère l'instance au démontage.
3. **Graphique SVG maison sans bibliothèque** — `src/ecrans/surfrider/GraphiqueExposition.jsx` : 3,33 Ko (1,44 Ko gzip), chargé à la demande.
4. **Nettoyage des écouteurs et observateurs** — `src/navigation.js` (`removeEventListener`) et `src/ecrans/surfrider/useLargeur.js` (`ResizeObserver.disconnect()`).
5. **Requêtes API bornées** — `api/_lib/depot-surfrider.js` (colonnes ciblées, pagination 1 000 lignes, 50 signalements max) et `api/_lib/supabase.js` (client unique).
6. **CSS natif par variables** — `src/theme.css` : aucun framework CSS externe.

---

## 3. Protocole pour relever la mémoire Chrome (`Maj+Échap`)

1. Ouvrir l'URL Vercel en production dans un onglet Chrome (navigation privée pour écarter les extensions).
2. Appuyer sur **`Maj+Échap`** (Gestionnaire de tâches Chrome) et repérer la colonne **Empreinte mémoire** de l'onglet Woovy.
3. Visiter chaque écran (`Ma session`, `Espace Surfrider` carte ouverte, `Conditions`, `Mon carnet`, `Mon matériel`, `Légèreté`), attendre 3 secondes et reporter la valeur en Mo ici ainsi que dans `src/donnees/memoire.js`.
