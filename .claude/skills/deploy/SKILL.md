---
description: Vérifie, commit, pousse la branche et fusionne la pull request si tout est vert
disable-model-invocation: true
---
1. Si on est sur main, crée une branche au nom de la fonctionnalité.
2. Lance npm run lint, npm run build, puis npx vitest run --coverage.
   La couverture globale doit rester au-dessus de 80 %.
3. Lance npm audit. Corrige toute faille critique ou élevée.
4. Corrige tout échec avant de continuer.
5. Fais des petits commits, avec un message clair en français.
6. git push sur la branche, puis gh pr create si la pull request n'existe pas.
7. Suis les vérifications avec gh pr checks --watch. Si le Quality Gate
   est rouge, lis le rapport SonarCloud et corrige avant tout le reste.
8. Quand tout est vert : gh pr merge --merge (pas de squash : chaque
   commit compte pour le défi Toyota). Annonce que Vercel déploie.
