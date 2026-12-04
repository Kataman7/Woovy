# Page produit « Mon matériel » (défi Decathlon)

## Données

`partage/produits.json` est extrait des deux fichiers fournis par Decathlon
(`chaussettes.json` et `velo.json`, 370 Ko à eux deux) : on n'y garde que les
champs affichés, soit environ 22 Ko.

| Champ du catalogue | Origine dans le JSON Decathlon |
|---|---|
| `nom`, `marque`, `nature` | `webLabel`, `brandLabel`, `natureLabel` |
| `accroche`, `pour_qui` | `catchline`, `designedFor` |
| `note` | `reviews.notation`, `reviews.count` |
| `variantes[]` | `models[]` : libellé, couleur, composition, disponibilité, première image |
| `variantes[].tailles[]` | `skus[]` : taille, prix, prix précédent, quantité du lot, prix à l'unité, disponibilité, nombre de magasins |
| `atouts[]` | `productBenefits[]` |
| `caracteristiques[]` | `structurationValues[]`, regroupées par type, sans les lignes « non concerné » |
| `details[]` | `functionalities[]` |
| `entretien` | `maintenanceAdv`, `careSymbols`, `storageAdv`, `usageRestriction`, `notice` |
| `tests`, `garantie` | `labTests`, `guarantee` |
| `impact_co2_kg` | `climateImpactKgCO2e`, arrondi au centième |

Ajouts de l'équipe : `id` et `usage_surf` (le lien du produit avec la session de
surf). Les images sont demandées en 480 px de large (`?format=auto&f=480x0`),
soit une vingtaine de Ko au lieu de 1,6 Mo.

## Gabarit choisi d'après les données

`partage/produits.js` ne lit jamais le nom du produit.

| Gabarit | Condition | Ordre des sections |
|---|---|---|
| `technique` | au moins 4 composants décrits, ou une notice | choix, composants, caractéristiques, points forts, magasins, entretien, tests |
| `lot` | une taille vendue par plusieurs pièces | choix, points forts, caractéristiques, entretien, impact carbone, tests |
| `simple` | sinon | choix, points forts, caractéristiques, entretien, tests |

Une section sans donnée n'est pas affichée. Un troisième produit ajouté au
catalogue prend donc sa forme sans toucher au code.

## Conseil Débutant / Expert

`POST /api/conseil` (voir [api.md](api.md)) répond avec l'API Claude quand elle
est disponible. Sinon, `partage/conseil-regles.js` assemble le conseil à partir
des données du produit, jamais de son nom :

| Niveau | Règles, dans l'ordre (une règle sans donnée est sautée) |
|---|---|
| `debutant` | usage en surf, niveau de pratique (« débutant », « tous niveaux » ou « confirmé »), restriction d'usage, notice, première consigne d'entretien |
| `expert` | trois points forts au plus, consigne contre le sel (celle du catalogue s'il en parle), lot de plusieurs pièces, garantie |
