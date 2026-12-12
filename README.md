# Récepteur Chromecast StackHouse

Page web statique affichée par le Chromecast : plateau de jeu (canvas), minuteur, indice, points en jeu et scores. Elle reçoit les messages du téléphone sur le canal `urn:x-cast:fr.BuibuiNicho` (protocole : [`docs/cast.md`](../docs/cast.md)).

Repris en 2026 de `LetUsGeek/TestCast` (dossier `receiver/`, décembre 2021) et migré du SDK récepteur v2 vers le **Web Receiver CAF v3**.

| Fichier | Rôle |
| --- | --- |
| `index.html` | Mise en page et styles |
| `cast.js` | Branchement Cast (CAF v3) : écoute le canal et passe les messages au jeu |
| `imaginegame.js` | Dessin du plateau et des panneaux à partir des messages |
| `img/0.svg` … `49.svg` | Formes du jeu (vectorielles), copiées depuis l'app par `scripts/shapes/build.py` |

## Tester sans Chromecast

Ouvrir `index.html` dans Chrome avec `?debug=1` ne suffit pas : le SDK Cast ne démarre que sur un appareil Cast. Pour un test visuel, on peut remplacer le script du SDK par un faux contexte et appeler `handleMessage('C|Animal')` dans la console.

## Héberger

Le Chromecast charge la page depuis l'URL déclarée dans la [Google Cast Developer Console](https://cast.google.com/publish/#/overview) pour l'application `39B39848`. Il faut :

1. un hébergement **HTTPS** qui sert ce dossier tel quel (fichiers statiques, aucun serveur applicatif) ;
2. mettre l'URL de `index.html` dans la console Cast (le changement peut prendre quelques minutes à se propager ; redémarrer le Chromecast aide).

**Hébergement actuel** : GitHub Pages, via le dépôt public [LetUsGeek/StackHouse-receiver](https://github.com/LetUsGeek/StackHouse-receiver), en ligne à **https://letusgeek.github.io/StackHouse-receiver/**. C'est cette URL qui est déclarée dans la console Cast. Le dépôt se redéploie à chaque push sur `main`.

Ce dossier reste la source de référence. Le numéro `?v=` des scripts dans `index.html` est remplacé au déploiement par le commit, pour que les appareils Cast ne gardent pas une ancienne version en cache.

**Tester sans l'app** : https://letusgeek.github.io/StackHouse-receiver/test-sender.html (Chrome sur ordinateur). Cette page lance le récepteur sur un appareil Cast, envoie un scénario D/C/S/T/I et affiche ou masque le journal à l'écran (message `X|debug`). Le journal est aussi visible avec `?debug=1` dans l'URL.

Validé le 11/12/2026 sur NVIDIA Shield (Android TV, CAF 3.0.0162) : indice, scores, minuteur et images animées. Après une modification, recopiez son contenu dans le dépôt public, puis poussez sur `main`.
