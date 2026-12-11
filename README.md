# Récepteur Chromecast StackHouse

Page web statique affichée par le Chromecast : plateau de jeu (canvas), minuteur, indice, points en jeu et scores. Elle reçoit les messages du téléphone sur le canal `urn:x-cast:fr.BuibuiNicho` (protocole : [`docs/cast.md`](../docs/cast.md)).

Repris en 2026 de `LetUsGeek/TestCast` (dossier `receiver/`, décembre 2021) et migré du SDK récepteur v2 vers le **Web Receiver CAF v3**.

| Fichier | Rôle |
| --- | --- |
| `index.html` | Mise en page et styles |
| `cast.js` | Branchement Cast (CAF v3) : écoute le canal et passe les messages au jeu |
| `imaginegame.js` | Dessin du plateau et des panneaux à partir des messages |
| `img/0.png` … `49.png` | Pictogrammes, copiés depuis l'app par `scripts/sync-receiver-images.sh` |

## Tester sans Chromecast

Ouvrir `index.html` dans Chrome avec `?debug=1` ne suffit pas : le SDK Cast ne démarre que sur un appareil Cast. Pour un test visuel, on peut remplacer le script du SDK par un faux contexte et appeler `handleMessage('C|Animal')` dans la console.

## Héberger

Le Chromecast charge la page depuis l'URL déclarée dans la [Google Cast Developer Console](https://cast.google.com/publish/#/overview) pour l'application `39B39848`. Il faut :

1. un hébergement **HTTPS** qui sert ce dossier tel quel (fichiers statiques, aucun serveur applicatif) ;
2. mettre l'URL de `index.html` dans la console Cast (le changement peut prendre quelques minutes à se propager ; redémarrer le Chromecast aide).

Options : Cloudflare Pages ou Netlify (gratuits, déploiement depuis ce dépôt privé), ou un VPS (IONOS…) avec un serveur web et un certificat Let's Encrypt. GitHub Pages ne fonctionne avec un dépôt privé qu'avec un compte GitHub payant.
