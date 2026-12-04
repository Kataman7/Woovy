# Textes de l'interface

Référence des textes affichés. Le code les lit dans `src/textes.js`, qui reprend
ce document mot pour mot. On ajoute ici les textes d'un écran avant de le coder.

## Général

| Clé | Texte |
|---|---|
| `appli.nom` | Woovy |
| `appli.accroche` | Ta session en 30 secondes, des données utiles pour l'océan. |
| `appli.chargement` | Chargement… |
| `appli.erreur` | Une erreur est survenue. Réessaie dans un instant. |
| `appli.reessayer` | Réessayer |
| `appli.aller_au_contenu` | Aller au contenu |

## Navigation

| Clé | Texte |
|---|---|
| `nav.libelle` | Navigation principale |
| `nav.conditions` | Conditions |
| `nav.session` | Ma session |
| `nav.carnet` | Mon carnet |
| `nav.surfrider` | Espace Surfrider |
| `nav.materiel` | Mon matériel |
| `nav.legerete` | Légèreté |

## Pied de page

| Clé | Texte |
|---|---|
| `pied.libelle` | Pied de page |
| `pied.legerete` | Légèreté et mémoire (< 300 Mo) |

## Ma session

| Clé | Texte |
|---|---|
| `session.titre` | Ma session |
| `session.intro` | Enregistre ta session : tes observations aident Surfrider à défendre la qualité de l'eau. |
| `session.identification` | Ma session |
| `session.pseudo` | Pseudo |
| `session.pseudo_aide` | Sans mot de passe. Garde le même pour retrouver ton carnet. |
| `session.ville` | Ville |
| `session.spot` | Spot |
| `session.date` | Date |
| `session.heure_debut` | Heure de début de baignade |
| `session.heure_fin` | Heure de fin de baignade |
| `session.duree` | Durée de baignade |
| `session.activite` | Activité |
| `session.frequentation` | Fréquentation du spot |
| `session.baigneurs` | Baigneurs |
| `session.pratiquants_nautiques` | Pratiquants d'activités nautiques |
| `session.bateaux` | Bateaux |
| `session.bateaux_peche` | De pêche |
| `session.bateaux_loisir` | De loisir |
| `session.bateaux_voile` | À voiles |
| `session.diminuer` | Diminuer |
| `session.augmenter` | Augmenter |
| `session.produits` | Produits utilisés dans la journée |
| `session.produit_autre` | Précise le produit |
| `session.milieu` | Observations sur le milieu |
| `session.pollutions` | Pollution visible |
| `session.symptomes` | Symptômes après la session |
| `session.observations` | Remarques |
| `session.enregistrer` | Enregistrer ma session |
| `session.envoi` | Enregistrement… |
| `session.succes` | Session enregistrée. Merci pour l'océan ! |
| `session.nouvelle` | Enregistrer une autre session |
| `session.erreur_champs` | Vérifie les champs signalés. |

### Activités

| Code | Texte |
|---|---|
| `surf` | Surf |
| `kitesurf` | Kitesurf |
| `bodyboard` | Bodyboard |
| `paddle` | Stand up paddle |
| `planche_a_voile` | Planche à voile |
| `nage` | Nage |
| `autre` | Autre |

### Produits

| Code | Texte |
|---|---|
| `creme_solaire` | Crème solaire |
| `parfum_deodorant` | Parfum / Déodorant |
| `creme_hydratante` | Crème hydratante |
| `maquillage` | Maquillage |
| `essence` | Essence |
| `cigarette` | Cigarette |
| `engrais_pesticides` | Engrais / pesticides |
| `peintures` | Peintures |
| `autre` | Autre |

### Pollutions

| Code | Texte |
|---|---|
| `dechets` | Déchets |
| `hydrocarbures` | Hydrocarbures |
| `mousse` | Mousse |
| `eau_coloree` | Eau colorée |
| `odeur` | Mauvaise odeur |
| `algues` | Algues en excès |

### Symptômes

| Code | Texte |
|---|---|
| `otite` | Otite |
| `gastro` | Gastro-entérite |
| `irritation_peau` | Irritation de la peau |
| `irritation_yeux` | Irritation des yeux |

### Messages de validation

| Clé | Texte |
|---|---|
| `validation.requis` | Ce champ est obligatoire. |
| `validation.pseudo` | Le pseudo doit compter entre 2 et 30 caractères. |
| `validation.texte_long` | Ce texte est trop long. |
| `validation.date` | Date attendue au format AAAA-MM-JJ. |
| `validation.date_future` | La date ne peut pas être dans le futur. |
| `validation.heure` | Heure attendue au format HH:MM. |
| `validation.duree` | L'heure de fin doit être différente de l'heure de début. |
| `validation.entier` | Nombre entier positif attendu. |
| `validation.choix` | Choix non reconnu. |
| `validation.coordonnee` | Coordonnée invalide. |

## Mon carnet

| Clé | Texte |
|---|---|
| `carnet.titre` | Mon carnet |
| `carnet.intro` | Tes sessions et ton temps passé dans l'eau. |
| `carnet.voir` | Voir mon carnet |
| `carnet.sans_pseudo` | Indique ton pseudo pour retrouver tes sessions. |
| `carnet.vide` | Aucune session pour ce pseudo. |
| `carnet.premiere` | Enregistrer une session |
| `carnet.bilan` | Mon bilan |
| `carnet.periode` | Douze derniers mois |
| `carnet.sessions` | Sessions |
| `carnet.temps` | Temps dans l'eau |
| `carnet.spots` | Spots fréquentés |
| `carnet.exposition` | Mon temps dans l'eau par mois |
| `carnet.liste` | Mes sessions |
| `carnet.pollutions` | Pollution vue |
| `carnet.symptomes` | Symptômes |

## Mon matériel

Les textes des produits eux-mêmes viennent de `partage/produits.json`.

| Clé | Texte |
|---|---|
| `materiel.titre` | Mon matériel |
| `materiel.intro` | Deux équipements Decathlon autour de la session : la page s'adapte à chaque produit. |
| `materiel.choix_produit` | Produit présenté |
| `materiel.cote_surf` | Côté surf |
| `materiel.gabarits.lot` | L'essentiel, vendu par lot |
| `materiel.gabarits.technique` | Fiche technique |
| `materiel.gabarits.simple` | L'essentiel |
| `materiel.sections.choix` | Mon choix |
| `materiel.sections.composants` | Composants et géométrie |
| `materiel.sections.caracteristiques` | Caractéristiques |
| `materiel.sections.atouts` | Points forts |
| `materiel.sections.magasins` | Disponibilité en magasin et à l'atelier |
| `materiel.sections.entretien` | Entretien |
| `materiel.sections.impact` | Impact carbone |
| `materiel.sections.tests` | Tests et garantie |
| `materiel.couleur` | Couleur |
| `materiel.taille` | Taille |
| `materiel.indisponible` | indisponible |
| `materiel.lot_de` | Lot de |
| `materiel.unite` | l'unité |
| `materiel.au_lieu_de` | au lieu de |
| `materiel.en_stock` | En stock en ligne |
| `materiel.en_rupture` | Indisponible en ligne |
| `materiel.composition` | Composition |
| `materiel.magasins_aide` | Nombre de magasins où la taille est disponible, pour l'essayer ou la faire régler à l'atelier. |
| `materiel.stockage` | Rangement |
| `materiel.restriction` | À respecter |
| `materiel.notice` | Notice du produit (PDF) |
| `materiel.impact_total` | Total sur le cycle de vie |
| `materiel.garantie` | Garantie |
| `materiel.source` | Voir le produit sur decathlon.fr |

## Messages du serveur

Renvoyés par les routes `/api` dans le champ `erreur`.

| Clé | Texte |
|---|---|
| `http.invalide` | Certains champs sont invalides. |
| `http.methode` | Méthode non prise en charge. |
| `http.interne` | Erreur du serveur. Réessaie dans un instant. |

## Espace Surfrider

| Clé | Texte |
|---|---|
| `surfrider.titre` | Espace Surfrider |
| `surfrider.intro` | Les sessions des surfeurs, réunies pour Surfrider : où et quand on passe du temps dans l'eau, et ce qui y a été signalé. |
| `surfrider.periode` | Douze derniers mois |
| `surfrider.chiffres` | En chiffres |
| `surfrider.sessions` | Sessions |
| `surfrider.surfeurs` | Surfeurs |
| `surfrider.exposition_totale` | Temps d'exposition cumulé |
| `surfrider.aucune_session` | Aucune session enregistrée sur la période. |
| `surfrider.carte` | Carte des spots |
| `surfrider.carte_aide` | Plus le cercle est grand, plus le temps d'exposition cumulé sur le spot est long. |
| `surfrider.carte_libelle` | Carte des spots fréquentés |
| `surfrider.carte_chargement` | Chargement de la carte… |
| `surfrider.sans_position` | Spots sans position connue : |
| `surfrider.exposition` | Temps d'exposition par mois |
| `surfrider.choix_spot` | Spot |
| `surfrider.tous_spots` | Tous les spots |
| `surfrider.tableau` | Voir les données en tableau |
| `surfrider.mois` | Mois |
| `surfrider.temps` | Temps d'exposition |
| `surfrider.signalements` | Signalements de pollution |
| `surfrider.signalements_aide` | Les 50 plus récents, toutes périodes confondues. |
| `surfrider.aucun_signalement` | Aucune pollution signalée pour l'instant. |
| `surfrider.export` | Exporter toutes les sessions (CSV) |
| `surfrider.export_aide` | Toutes les sessions depuis le début, dans un fichier lisible par un tableur. |

La période s'affiche ainsi : « Douze derniers mois : du 1 janvier 2026 au
4 décembre 2026 ». Textes composés par le code : « 1 session », « 3 sessions » ; un temps s'écrit
« 45 min » sous une heure, « 3 h 05 » au-delà.

## Conditions

| Clé | Texte |
|---|---|
| `conditions.titre` | Conditions |
| `conditions.intro` | Houle, vent et marée sur ton spot, pour préparer ta session. |
| `conditions.choix_spot` | Spot |
| `conditions.prevision` | Prévision pour |
| `conditions.houle` | Houle |
| `conditions.vagues` | Vagues |
| `conditions.periode` | Période |
| `conditions.direction` | Direction |
| `conditions.vent` | Vent |
| `conditions.rafales` | Rafales |
| `conditions.meteo` | Météo |
| `conditions.air` | Air |
| `conditions.eau` | Eau |
| `conditions.maree` | Marée |
| `conditions.mer_monte` | La mer monte |
| `conditions.mer_descend` | La mer descend |
| `conditions.mer_etale` | Mer étale |
| `conditions.pleine_mer` | Pleine mer vers |
| `conditions.basse_mer` | Basse mer vers |
| `conditions.maree_aide` | Estimation du niveau de la mer, pas un annuaire des marées officiel. |
| `conditions.non_disponible` | Non disponible |
| `conditions.j_y_vais` | J'y vais |
| `conditions.j_y_vais_aide` | Ouvre « Ma session » avec ce spot déjà rempli. |
| `conditions.source` | Weather data by Open-Meteo.com |
| `conditions.meteo_codes.degage` | Ciel dégagé |
| `conditions.meteo_codes.plutot_degage` | Plutôt dégagé |
| `conditions.meteo_codes.nuageux` | Partiellement nuageux |
| `conditions.meteo_codes.couvert` | Couvert |
| `conditions.meteo_codes.brouillard` | Brouillard |
| `conditions.meteo_codes.bruine` | Bruine |
| `conditions.meteo_codes.pluie` | Pluie |
| `conditions.meteo_codes.neige` | Neige |
| `conditions.meteo_codes.averses` | Averses |
| `conditions.meteo_codes.averses_neige` | Averses de neige |
| `conditions.meteo_codes.orage` | Orage |

L'heure s'écrit « 14 h ». Une mesure s'écrit à la française avec son unité :
« 1,5 m », « 11 s », « 7,1 nœuds », « 15,1 °C ». Une direction s'écrit avec le
point cardinal d'où viennent la houle ou le vent, puis les degrés : « ONO (299°) ».

Mention obligatoire partout où des conditions sont affichées :
« Weather data by Open-Meteo.com », avec un lien vers https://open-meteo.com/.

## Légèreté

| Clé | Texte |
|---|---|
| `legerete.titre` | Légèreté et mémoire |
| `legerete.intro` | Woovy est conçu pour rester largement sous la limite de 300 Mo de mémoire sur téléphone comme sur ordinateur. |
| `legerete.budget_titre` | Budget mémoire |
| `legerete.limite` | Limite Red Bull |
| `legerete.pic_mesure` | Pic Chrome mesuré |
| `legerete.socle` | Socle JS initial (gzip) |
| `legerete.non_mesure` | Non mesuré |
| `legerete.techniques_titre` | Techniques appliquées dans le code |
| `legerete.mesures_titre` | Mesures par écran |
| `legerete.mesures_aide` | Tailles issues du build de production et relevés mémoire Chrome (Maj+Échap) archivés dans docs/memoire.md. |
| `legerete.colonne_ecran` | Écran |
| `legerete.colonne_memoire` | Mémoire Chrome |
| `legerete.colonne_bundle` | Chunk (gzip) |
| `legerete.colonne_budget` | Part des 300 Mo |
