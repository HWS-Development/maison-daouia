# Publication de Maison Daouia

- Source : [HWS-Development/maison-daouia](https://github.com/HWS-Development/maison-daouia), branche `main`, racine du dépôt. Commande `npm run build`, sortie `dist/`. Les images sont générées à partir de `public/images/` avant le rendu des 14 pages.
- Site officiel : [www.maisondaouia.com](https://www.maisondaouia.com/fr/), [projet Vercel](https://vercel.com/oussama-hws-projects/maison-daouia). Ne pas changer les DNS pour publier les mises à jour.
- Second déploiement : [maison-daouia.pages.dev](https://maison-daouia.pages.dev/fr/), Cloudflare Pages `maison-daouia`, source GitHub, Node 24, déploiements automatiques de `main` activés, autres branches désactivées. Les liens canoniques restent sur le domaine officiel. Aucune clé privée dans `public/` ou dans le dépôt.

## Envoi des demandes

Sur [Vercel, variables du projet](https://vercel.com/oussama-hws-projects/maison-daouia/settings/environment-variables), environnement Production, puis sur Cloudflare Pages → maison-daouia → Settings → Variables and Secrets si le second site doit également envoyer :

1. Dans Resend, valider le domaine d’expédition (ou un sous-domaine dédié, sans changer les MX de réception de la maison). Créer une clé limitée à l’envoi sur ce domaine. Enregistrer `RESEND_API_KEY` en secret et `CONTACT_FROM` comme adresse d’expédition vérifiée, sans nom ni chevrons.
2. Dans Cloudflare Turnstile, créer un widget Managed pour `www.maisondaouia.com` et, si activé, `maison-daouia.pages.dev`. Enregistrer la clé publique `TURNSTILE_SITE_KEY` et le secret `TURNSTILE_SECRET_KEY`. Ne jamais mettre les secrets dans Git, `settings.json`, une variable `VITE_*` ou dans le chat.
3. Redéployer la branche `main` après configuration sur chaque hébergeur. `GET /api/contact/` renvoie uniquement la clé publique ou `null` en l’absence de configuration. Un site statique seul (`vite` ou `scripts/serve.mjs`) ne lance pas les fonctions. Ne pas utiliser les clés de production en prévisualisation.
4. Vérifier avec la maison : depuis `/fr/contact/`, saisir une adresse de réponse contrôlée et « TEST Maison Daouia – [heure locale] – aucune réservation ». Faire un seul envoi, vérifier son acceptation côté fournisseur puis demander à l’équipe de confirmer sa réception, y compris dans les indésirables, et de répondre à l’expéditeur. Distinguer l’acceptation technique de la réception réelle. Ne pas utiliser de données client pendant la recette.

La fonction contrôle l’origine, le format, la taille, le champ piège et le jeton Turnstile (nom d’hôte et action). La limitation à cinq tentatives par minute par IP est complémentaire et locale à chaque instance, pas une limite distribuée. Le destinataire est fixé côté serveur ; le navigateur ne reçoit ni les secrets ni le détail des erreurs des fournisseurs. Vérifier la politique de confidentialité relative à Resend et Turnstile avant activation.

## Contrôles du 28 décembre 2026

Le push de `c498d3a` a déclenché la publication Vercel (déploiement GitHub Production `8907209220`, succès). Contrôle HTTPS des 14 pages : HTTP 200, langue, titre, téléphone, données structurées et alternances FR/EN. `sitemap.xml` contient 14 URL, `robots.txt` est servi en texte et les deux documents sont servis en PDF. Les anciennes routes nécessitent un slash final dans les règles Vercel, car le serveur normalise le chemin avant d’appliquer les règles.

Cloudflare a construit `c498d3a` depuis GitHub (premier build `91c25905-aeea-4dd3-bc7a-b18e20177b12`, demandé après connexion de la branche). Vérifier chaque nouvelle livraison dans les contrôles GitHub et les historiques des deux hébergeurs en comparant le SHA à `git rev-parse HEAD`. Tester les anciens chemins avec et sans slash, les entrées `/fr/` et `/en/`, les PDF et `/editor.html` sur le domaine officiel. Voir [le guide de gestion](HANDOFF.md) pour les accès et les paramètres externes.
