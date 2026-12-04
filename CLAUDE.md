# Nuit de l'Info 2026 – Règles du projet

## Contexte
- Compétition d'une nuit. Appli pour les surfeurs, portée par Surfrider :
  préparer la session, l'enregistrer en 30 secondes, et fournir à
  l'association des données à visualiser et à exporter.
- Sujet : doc_projet/ (PDF). Défis : defi/<nom>/. Designs Brandak : package_design/.
- Cinq défis : Toyota, Decathlon, Brandak, Red Bull, Salvia dev.

## Stack (validée par l'équipe, ne pas la changer)
- Un seul projet Node à la racine, en JavaScript. Un seul package.json.
- Front : React + Vite, dans src/. Style en CSS simple avec variables.
- Back : fonctions Vercel en JavaScript, dans api/. Le front appelle /api/...
- Base : Postgres Supabase, avec le client @supabase/supabase-js.
- Comptes : un pseudo sans mot de passe, pas d'authentification.
- Conditions de surf : API marine et API météo d'Open-Meteo, sans clé.
  Afficher le lien « Weather data by Open-Meteo.com ».
- Carte : Leaflet et OpenStreetMap, chargés à la demande.
- Graphiques : SVG fait maison, sans bibliothèque.
- Tests : Vitest pour tout (front et api), jsdom et Testing Library pour
  les composants. vitest et @vitest/coverage-v8 gardent la même version.
  Le script "test" de package.json reste "vitest run" : la chaîne Toyota
  y ajoute elle-même les options de couverture.
- Hébergement : Vercel pour le front et le back.
- Aucune clé dans le front. Les clés sont des variables d'environnement
  Vercel, lues seulement dans api/.
- Tout est gratuit en ligne, à deux exceptions près, qui appellent l'API
  Claude (modèle claude-haiku-5-5) avec fetch si la variable
  ANTHROPIC_API_KEY existe :
  - la fonction IA de la page produit. Réponse gardée en base par
    produit et par niveau, max_tokens 400, entrée limitée à 1000
    caractères. Sans clé ou en cas d'erreur : moteur de règles avec les
    textes préparés ;
  - la saisie « Raconte ta session » de Ma session. max_tokens 300,
    texte limité à 500 caractères, ni gardé ni journalisé. Sans clé ou
    en cas d'erreur : repli sans IA (règles simples).
- La voix est la synthèse vocale du navigateur.
- Le site est adapté au téléphone et installable. Pas de mode hors ligne
  complet, sauf demande explicite.
- Le formulaire « Ma session » contient tous les champs listés dans le
  sujet (doc_projet/), sans en retirer.

## Façon de travailler
- Avant une grosse fonctionnalité : proposer un plan court, attendre validation.
- Après chaque fonctionnalité visible : ouvrir le site avec Playwright et
  vérifier qu'elle marche vraiment avant de dire « fini ».
- Si une tâche dépasse 20 minutes sans progrès : s'arrêter et proposer
  plus simple.
- Utiliser Context7 pour la documentation des librairies au lieu de deviner.
- Textes de l'interface en français, sans faute, repris de docs/textes.md.
- Accessibilité : contrastes suffisants, textes alternatifs, navigation au
  clavier, balises sémantiques. Le site doit marcher sur téléphone.

## Défi Toyota : règles absolues
- Ne jamais modifier le fichier de workflow Toyota dans .github/workflows/.
- Ne jamais exclure de fichier du scan SonarCloud ni de la couverture.
- Jamais de push direct sur main : une branche par fonctionnalité, fusion
  seulement si le Quality Gate est vert.
- Chaque fonctionnalité arrive avec ses tests. Couverture visée : 80 %.
- Composants minces, logique dans des fonctions pures faciles à tester.
- Pas de duplication, pas de code mort, pas de console.log oublié.
- Aucune nouvelle dépendance sans la demander. npm audit sans faille
  critique ni élevée.
- Des petits commits réguliers, jamais un gros commit de fin de tâche.
- Ne jamais committer de fichier .env, de clé ou de jeton.

## Autres défis
- Red Bull : moins de 300 Mo de mémoire. Charger à la demande (React.lazy)
  la carte, les graphiques et la page produit.
- Brandak : toutes les couleurs viennent des variables CSS du thème. Les
  emplacements des designs sont dans docs/brandak.md.
- Decathlon : la page produit choisit son gabarit d'après les données,
  jamais d'après le nom du produit. Les avis de démonstration sont
  signalés comme tels à l'écran.
- Salvia dev : le skill greenskill-analyser est dans .claude/skills/.
  Après chaque écran terminé, le lancer sur la branche avant /deploy.
