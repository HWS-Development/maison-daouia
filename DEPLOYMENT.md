# Publication de Maison Daouia

- Source : [HWS-Development/maison-daouia](https://github.com/HWS-Development/maison-daouia), branche `main`, racine du dépôt. Commande `npm run build`, sortie `dist/`. Les images sont générées à partir de `public/images/` avant le rendu des 14 pages.
- Site officiel : [www.maisondaouia.com](https://www.maisondaouia.com/fr/), [projet Vercel](https://vercel.com/oussama-hws-projects/maison-daouia). Ne pas changer les DNS pour publier les mises à jour.
- Second déploiement : [maison-daouia.pages.dev](https://maison-daouia.pages.dev/fr/), Cloudflare Pages `maison-daouia`, source GitHub, Node 24, déploiements automatiques de `main` activés, autres branches désactivées. Les liens canoniques restent sur le domaine officiel. Aucune clé privée dans `public/` ou dans le dépôt.

## Envoi des demandes

Mise en service le 29 décembre 2026 : commit applicatif `d96f97b` de `main` déployé automatiquement sur Vercel et Cloudflare Pages (`71636a24.maison-daouia.pages.dev`). Les contrôles GitHub des deux plateformes sont passés. Le relais privé, également déployé automatiquement depuis sa branche `main`, a été vérifié séparément. Résultat de l’essai de livraison dans `QA.md`.

Les deux sites utilisent `/api/contact/` sur leur propre domaine. Aucune clé de messagerie ou de validation n’est nécessaire sur Vercel ou sur le projet Pages du site. Ne jamais les placer dans Git ou dans le navigateur. Les prévisualisations locales ne transmettent aucune demande.

Le relais HWS `hws-daouia-contact.pages.dev` est géré séparément sur Cloudflare Pages (dépôt privé HWS, `main`, `npm test`, sortie `public`, Node 24, prévisualisations désactivées). Déploiement Git vérifié : `2724c42`. Seul ce service possède les secrets de validation et d’envoi. Le fournisseur de messagerie est Resend. Le déploiement du site ou son transfert ne transfère pas le service HWS. En cas de changement de domaine ou de prestataire, coordonner la migration du relais et du widget avec HWS avant bascule.

Pour la recette : depuis `/fr/contact/`, envoyer un seul message de test clairement identifié, avec une adresse de réponse contrôlée. Vérifier le statut chez le prestataire puis demander à l’équipe de confirmer sa réception, y compris dans les indésirables, et de répondre à l’expéditeur. Distinguer l’acceptation technique de la réception réelle. Ne pas utiliser de données client pendant la recette.

La fonction contrôle l’origine, le format, la taille, le champ piège et le jeton Turnstile (nom d’hôte et action). La limitation à cinq tentatives par minute par IP est complémentaire et locale à chaque instance, pas une limite distribuée. Le destinataire est fixé côté serveur ; le navigateur ne reçoit ni les secrets ni le détail des erreurs des fournisseurs. Vérifier la politique de confidentialité relative à Resend et Turnstile avant activation.

## Contrôles du 28 décembre 2026

Le push de `c498d3a` a déclenché la publication Vercel (déploiement GitHub Production `8907209220`, succès). Contrôle HTTPS des 14 pages : HTTP 200, langue, titre, téléphone, données structurées et alternances FR/EN. `sitemap.xml` contient 14 URL, `robots.txt` est servi en texte et les deux documents sont servis en PDF. Les anciennes routes nécessitent un slash final dans les règles Vercel, car le serveur normalise le chemin avant d’appliquer les règles.

Cloudflare a construit `c498d3a` depuis GitHub (premier build `91c25905-aeea-4dd3-bc7a-b18e20177b12`, demandé après connexion de la branche). Vérifier chaque nouvelle livraison dans les contrôles GitHub et les historiques des deux hébergeurs en comparant le SHA à `git rev-parse HEAD`. Tester les anciens chemins avec et sans slash, les entrées `/fr/` et `/en/`, les PDF et `/editor.html` sur le domaine officiel. Voir [le guide de gestion](HANDOFF.md) pour les accès et les paramètres externes.
