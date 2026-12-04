# Designs Brandak dans Woovy

Cinq designs, pas plus : la grille récompense la pertinence, pas la quantité.
Tous les fichiers sont dans `package_design/Brandak/`, légers (moins de 300 Ko) et aux couleurs exactes du pack.

## Couleurs du pack (respectées exactement)

- #7E64E8 (bleu ciel / violet)
- #60DCFB (bleu clair)
- #FBE265 (jaune orange)

Neutres uniquement pour le texte et le fond : blanc et indigo très sombre (#1B1B3A).

## Les 5 designs

| # | Fichier | Emplacement dans l'appli | Raison |
|---|---|---|---|
| 1 | `ecran_ouverture_woovy.png` | Écran d'accueil | Premier contact : le logo sur fond violet pose l'ambiance océan et l'accroche « Surfe. Note. Protège l'océan. » donne envie de continuer. |
| 2 | `ecran_vide_woovy.png` | Écran vide « Aucune session pour l'instant » | Un écran vide est un moment faible : le design le rend accueillant (soleil, vagues, logo) et pousse à démarrer une première session. |
| 3 | `apercu_lien_woovy.png` (1200 × 630 px) | Image d'aperçu du lien | C'est la première image vue quand Woovy est partagé : nom, accroche et logo reconnaissables d'un coup d'œil. |
| 4 | `qr_aide_woovy.png` | QR code sur la page d'aide | Permet d'installer ou de retrouver Woovy sur le téléphone, en gardant l'identité visuelle. |
| 5 | `carte_session_woovy.png` | Carte de session à partager | Voir le détournement ci-dessous. |

**À faire avant le rendu : le QR code.**
`qr_aide_woovy_PROVISOIRE.png` pointe vers une adresse d'exemple. Quand l'adresse du site en ligne est connue, lance :

```
python generer_visuels_brandak.py https://adresse-du-site
```

Le script (dossier `package_design/Brandak/`, à côté de `logo_pages_woovy.jpg`) crée alors `qr_aide_woovy.png` avec le bon lien. Teste le QR avec ton téléphone, supprime le fichier PROVISOIRE, puis refais la capture d'écran.

## Le détournement : la carte de session

La carte « Je participe à… » du pack garde son principe (une phrase d'annonce, un lieu en grand, des repères en pastilles), mais elle n'annonce plus un événement.
Elle devient la **carte de session à partager** :

- « Je surfe à » + le spot, en jaune #FBE265
- Pastilles : durée (« 1h30 dans l'eau ») et date (« 04/12 »)
- Signature : « Je prends soin de l'eau avec Woovy »

Pourquoi c'est pertinent : le surfeur partage sa session comme un coureur partage son parcours.
Chaque carte partagée fait connaître Woovy et la cause de Surfrider, sans effort pour l'utilisateur.
Dans l'appli, le spot, la durée et la date viennent de la session enregistrée. Les valeurs de la carte fournie (Côte des Basques, 1h30, 04/12) sont des données de démonstration.

## Autres fichiers livrés

- `logo_app_woovy.jpg` : icône de l'appli
- `logo_pages_woovy.jpg` : logo rond sur fond #7E64E8, pour les pages
- `Woovy_Design.png` : maquettes des écrans (dans `docs/design/`)

## Captures à faire (sur le site en ligne)

Une capture par design en place : accueil, écran vide, aperçu du lien dans un message, page d'aide avec le QR code, carte de session partagée.