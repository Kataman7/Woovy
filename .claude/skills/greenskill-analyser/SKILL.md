---
name: greenskill-analyser
description: Détecte et corrige les structures de code qui surconsomment mémoire, processeur, réseau ou entrées/sorties. À utiliser quand on demande de réduire la consommation d'une portion de code, de l'alléger, de l'optimiser ou d'en mesurer l'impact écologique.
---
# Greenskill : sobriété du code

Périmètre : $ARGUMENTS. Sans argument, analyse les fichiers modifiés par
rapport à main.

## 1. Mesurer avant
Relève ce qui est mesurable sans rien modifier : taille du build, nombre de
requêtes réseau au chargement, durée des tests, mémoire si un script de
mesure existe. Sinon, note « non mesuré ».

## 2. Détecter
Lis le code du périmètre et cherche ces structures. Adapte les exemples au
langage rencontré.

Processeur
- Boucles imbriquées sur les mêmes données, remplaçables par une Map ou un Set.
- Calcul identique refait à chaque tour de boucle ou à chaque rendu.
- Concaténation de chaînes en boucle (StringBuilder en C# ou Java, join en
  JavaScript ou Python).
- Tri, filtre ou expression régulière reconstruits à chaque appel.
- Composants d'interface re-rendus sans changement de données.
- Interrogation périodique là où un événement suffit.

Mémoire
- Écouteurs, minuteries ou abonnements jamais libérés.
- Cache ou tableau qui grossit sans limite.
- Jeu de données chargé en entier alors qu'une page ou un flux suffit.
- Copies inutiles de gros tableaux ou objets.
- Bibliothèque entière importée pour une seule fonction.

Réseau et entrées/sorties
- Appel à un service ou à une base dans une boucle, au lieu d'un appel groupé.
- Même requête répétée sans cache.
- Requête à chaque frappe, sans délai de regroupement.
- Requête sans filtre ni limite, qui ramène tout.
- Fichier relu ou réécrit à chaque passage.
- Ressource lourde chargée au démarrage alors qu'elle peut être différée.

## 3. Classer
Pour chaque constat : fichier et ligne, famille, pourquoi cela consomme,
gain attendu (fort, moyen, faible), risque de la correction. Écarte ce qui
n'est exécuté qu'une fois et les micro-optimisations. Présente le tableau,
trié par gain.

## 4. Corriger
Si la demande dit seulement d'analyser, arrête-toi au tableau et demande
quels constats corriger. Sinon, corrige en commençant par gain fort et
risque faible :
- ne change jamais le comportement ;
- s'il n'existe pas de test sur le code touché, écris-en un avant ;
- lance les tests après chaque correction ;
- une correction = un commit, avec le constat dans le message.

## 5. Mesurer après et rapporter
Refais les mesures de l'étape 1. Rends un tableau : constat | fichier |
correction | avant | après | gain. N'annonce jamais un gain qui n'a pas été
mesuré : écris « non mesuré ». Termine par le nombre de constats trouvés,
corrigés et écartés.
