# FluxTab — Veille tech dans chaque onglet

Extension Chrome qui remplace votre nouvel onglet par un flux d'actualités tech françaises, propulsée par [Flux](https://flux.yoandev.co).

## Fonctionnalités

- Flux d'articles tech dans chaque nouvel onglet
- Filtrage par catégorie (Programmation, IA, DevOps, Cybersécurité, Cloud, Web)
- Filtrage par type (Articles, Podcasts, Vidéos)
- Recherche instantanée (raccourci `/`)
- Favoris (bookmarks)
- Articles lus grisés
- Rafraîchissement automatique toutes les heures
- Thème sombre

## Installation (développement)

1. Générer les icônes PNG (nécessite un outil de conversion SVG → PNG, ou utiliser les icônes placeholder)
2. Ouvrir `chrome://extensions/` dans Chrome
3. Activer le **Mode développeur** (en haut à droite)
4. Cliquer sur **Charger l'extension non empaquetée**
5. Sélectionner le dossier `FluxTab`

## Génération des icônes

Les icônes PNG doivent être générées à partir de `icons/icon.svg` :

```bash
# Avec rsvg-convert (librsvg)
rsvg-convert -w 16 -h 16 icons/icon.svg > icons/icon16.png
rsvg-convert -w 48 -h 48 icons/icon.svg > icons/icon48.png
rsvg-convert -w 128 -h 128 icons/icon.svg > icons/icon128.png

# Ou avec ImageMagick
convert -background none -resize 16x16 icons/icon.svg icons/icon16.png
convert -background none -resize 48x48 icons/icon.svg icons/icon48.png
convert -background none -resize 128x128 icons/icon.svg icons/icon128.png
```

## Architecture

```
FluxTab/
├── manifest.json      # Chrome Extension Manifest V3
├── background.js      # Service worker (fetch + cache articles)
├── newtab.html        # Page nouvel onglet
├── newtab.css         # Styles (dark theme Flux)
├── newtab.js          # Logique UI (filtres, recherche, rendu)
└── icons/
    ├── icon.svg       # Source SVG
    ├── icon16.png     # Favicon
    ├── icon48.png     # Extension management
    └── icon128.png    # Chrome Web Store
```

## API

L'extension consomme l'endpoint public :
- `https://flux.yoandev.co/search-index.json` — tous les articles français

## Licence

MIT
