# Scénario de démonstration Woovy (2 minutes)

Ce scénario suit strictement les fonctionnalités présentes dans le code de **Woovy**.
Ordre : d'abord le sujet national **Surfrider Foundation**, puis chacun des cinq défis.

---

## Avant de démarrer
- Ouvrir Woovy sur un onglet Chrome propre (format téléphone ou fenêtre réduite pour montrer l'ergonomie mobile, puis agrandir au besoin).
- Vérifier qu'au moins 2 ou 3 sessions de démonstration existent déjà dans la base pour que « Mon carnet » et « Espace Surfrider » affichent immédiatement des chiffres, la carte et le graphique.

---

## Déroulé pas à pas (2 min 00)

| Temps | Écran / lien | Actions à montrer | Ce qui est prouvé |
|---|---|---|---|
| **0:00 – 0:20** | **Conditions** (`#/conditions`) | Choisir un spot connu (ex. *Hossegor — La Gravière*). Montrer les 5 cartes (houle, vent, météo, température de l'eau, estimation de marée sur 48 h) et la mention *Weather data by Open-Meteo.com*. Cliquer sur **« Démarrer ma session »**. | Préparation de session en un seul endroit, spot reporté automatiquement dans le formulaire. |
| **0:20 – 0:45** | **Ma session** (`#/session`) | Le spot, la date et une heure de session sont déjà préremplis. Taper un pseudo (sans mot de passe), régler un compteur de fréquentation, cocher un produit (`Crème solaire`), déplier *« Observations sur le milieu »* pour signaler `Déchets`, puis cliquer sur **« Enregistrer ma session »**. | Tous les champs de la fiche Surfrider saisis en moins de 30 secondes, validation partagée front/back. |
| **0:45 – 1:00** | **Mon carnet** (`#/carnet`) | Ouvrir l'onglet « Mon carnet » : le pseudo retenu charge le bilan sur 12 mois, le graphique SVG mensuel et la liste des sessions. | Retour utile pour le surfeur sans création de compte ni mot de passe. |
| **1:00 – 1:20** | **Espace Surfrider** (`#/surfrider`) | Montrer les totaux (sessions, surfeurs, temps d'exposition), la carte Leaflet des spots (cercles proportionnels), le filtre par spot sur le graphique SVG, les 50 derniers signalements et le bouton **« Exporter en CSV »** (séparateur `;`, BOM UTF-8, protection contre l'injection de formules). | Données directement exploitables et exportables par Surfrider Foundation. |
| **1:20 – 1:45** | **Mon matériel** (`#/materiel`) — *Défi Decathlon* | Montrer d'abord les **chaussettes** (gabarit `lot` : couleurs, prix du lot, impact carbone) puis basculer sur le **vélo gravel** (gabarit `technique` : composants repliés, disponibilité magasin/atelier). Tester le **guide des tailles** (170 cm → conseille la plus petite entre deux tailles), les **accessoires liés aux conditions du spot**, l'indice **Seconde Vie**, la barre **Confort de lecture** (*Lecture épurée*, `A+`, *Écouter*), et basculer **Débutant / Expert** (`POST /api/conseil`). | Les 4 niveaux Decathlon : gabarit piloté uniquement par les données, contexte météo, accessibilité + voix, conseil personnalisé IA/règles. |
| **1:45 – 2:00** | **Légèreté** (`#/legerete`) + **Salvia / Toyota / Brandak** | Cliquer sur **« Légèreté et mémoire (< 300 Mo) »** en pied de page : montrer le budget de 300 Mo, le socle JS léger (~75 Ko gzip) et le chargement `React.lazy`. Terminer en citant l'identité cohérente **Brandak**, les 3 passes + démo open source MiniSearch du skill **`greenskill-analyser`** (`greenskill/RAPPORT.md`) et la discipline **Toyota TPS** (Quality Gate vert, 100 % couverture, 0 faille). | Sobriété mémoire, éco-conception mesurée et qualité industrielle de bout en bout. |
