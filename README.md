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

1. Ouvrir `chrome://extensions/` dans Chrome
2. Activer le **Mode développeur** (en haut à droite)
3. Cliquer sur **Charger l'extension non empaquetée**
4. Sélectionner le dossier `FluxTab`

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
- `https://flux.yoandev.co/search-index.json` — articles français
- `https://flux.yoandev.co/world/search-index.json` — articles internationaux

## Licence

MIT
