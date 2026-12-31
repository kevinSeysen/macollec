# MaCollec

Application web pour rassembler tous ses objets de collection par thème et suivre leur valeur.

## Fonctions de la V1

- **Tableau de bord** par profil : valeur totale, valeur et part de chaque thème, objets les plus précieux, prix à compléter.
- **Objets** : photo, état, année, quantité, prix actuel, prix d'achat, notes. Recherche, tri et filtre.
- **Thèmes** : cartes Pokémon, sneakers, voitures de modélisme vintage et montres au départ. On peut en créer d'autres.
- **Sauvegarde** : export et import d'un fichier JSON avec les photos.
- Installable sur téléphone et utilisable hors ligne.

Les prix sont saisis à la main. L'estimation automatique par API est prévue pour la V2.

## Données

Tout est stocké dans le navigateur (IndexedDB) et rien n'est envoyé sur Internet. Les profils séparent les collections, mais ne sont pas protégés par un mot de passe.

## Lancer l'application

Aucune installation ni compilation. Servir le dossier, puis ouvrir http://localhost:8080 :

```
python3 -m http.server 8080
```

## Fichiers

- `index.html`, `style.css`, `app.js` : l'application
- `sw.js`, `manifest.json`, `icon-*.png` : installation et mode hors ligne
- `fonts/` : polices Figtree et Gabarito (licence OFL)
