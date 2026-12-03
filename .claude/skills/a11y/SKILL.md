---
description: Audit et correction de l'accessibilité du site
---
Ouvre le site local (npm run dev) avec Playwright et vérifie chaque page :

- contrastes de couleurs suffisants (niveau AA) ;
- texte alternatif sur toutes les images utiles, alt="" sur les décoratives ;
- tout est utilisable au clavier (Tab, Entrée, Échap), focus visible ;
- titres h1 à h3 dans l'ordre, un seul h1 par page ;
- boutons et liens avec un nom clair, formulaires avec des labels ;
- attribut lang="fr" sur la balise html.

Corrige directement les problèmes simples, avec un test quand c'est
possible. Liste les autres avec leur emplacement. Fais un commit
« a11y : corrections » sur la branche courante, jamais sur main.
