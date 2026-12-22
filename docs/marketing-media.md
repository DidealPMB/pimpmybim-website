# Captures et vidéos – refonte IFC-first

La vidéo IFC historique est affichée dans le hero (contrôles natifs, pas d’autoplay). La vidéo Revit historique reste sur sa page et dans la section secondaire. Les légendes signalent que l’interface de la bêta peut avoir évolué.

- Remplacer `assets/videos/PMB-IFC-DEMO.mp4` et `assets/videos/PMB-PI_DEMO.mp4` par les vidéos réellement validées, ou mettre à jour les `source` sur `index.html`, `ifc.html`, `revit.html`, `demo.html`.
- Ajouter un poster WebP de la dernière bêta à chaque vidéo (`poster="/assets/marketing/…webp"`) : 1280×720, idéalement <250 Ko.
- Insérer des captures authentiques dans les six cartes `mk-module` : viewer, contrôles, coordination, Data Manager, rapports, optimiseur. Utiliser WebP, `loading="lazy"`, dimensions et alt localisé.
- Ne publier aucun résultat chiffré sans recette reproductible et jeu de données non confidentiel. Ne pas ajouter de promesse d’essai Pro.

Les pages marketing utilisent `marketing.css` et `marketing-i18n.js`. Le moteur de tarifs, le portail, les téléchargements et les fonctions Cloudflare demeurent indépendants.
