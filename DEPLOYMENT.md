# Publication de Maison Daouia

- Source : [HWS-Development/maison-daouia](https://github.com/HWS-Development/maison-daouia), branche `main`, racine du dépôt. Commande `npm run build`, sortie `dist/`. Les images sont générées à partir de `public/images/` avant le rendu des 14 pages.
- Site officiel : [www.maisondaouia.com](https://www.maisondaouia.com/fr/), [projet Vercel](https://vercel.com/oussama-hws-projects/maison-daouia). Ne pas changer les DNS pour publier les mises à jour.
- Second déploiement : [maison-daouia.pages.dev](https://maison-daouia.pages.dev/fr/), Cloudflare Pages `maison-daouia`, source GitHub, Node 24, déploiements automatiques de `main` activés, autres branches désactivées. Les liens canoniques restent sur le domaine officiel. Aucune clé privée dans `public/` ou dans le dépôt.

## Contrôles du 28 décembre 2026

Le push de `c498d3a` a déclenché la publication Vercel (déploiement GitHub Production `8907209220`, succès). Contrôle HTTPS des 14 pages : HTTP 200, langue, titre, téléphone, données structurées et alternances FR/EN. `sitemap.xml` contient 14 URL, `robots.txt` est servi en texte et les deux documents sont servis en PDF. Les anciennes routes nécessitent un slash final dans les règles Vercel, car le serveur normalise le chemin avant d’appliquer les règles.

Cloudflare a construit `c498d3a` depuis GitHub (premier build `91c25905-aeea-4dd3-bc7a-b18e20177b12`, demandé après connexion de la branche). Vérifier chaque nouvelle livraison dans les contrôles GitHub et les historiques des deux hébergeurs en comparant le SHA à `git rev-parse HEAD`. Tester les anciens chemins avec et sans slash, les entrées `/fr/` et `/en/`, les PDF et `/editor.html` sur le domaine officiel. Voir [le guide de gestion](HANDOFF.md) pour les accès et les paramètres externes.
