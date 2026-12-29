# Maison Daouia — modifications du 28 décembre 2026

Référence : document client du 27 décembre 2026 (11 pages). Le téléphone confirmé est **+212 666 915 556**. Couleurs, photographies et typographie existantes conservées ; ajouts avec les styles du site.

## Modifier les tarifs sans développeur

1. Ouvrir [l’éditeur de tarifs](https://www.maisondaouia.com/editor.html) sur le site après publication.
2. Modifier les montants, le pourcentage ou la date de fin. Télécharger `settings.json`.
3. Dans GitHub, [importer ce fichier](https://github.com/HWS-Development/maison-daouia/upload/main/public/content) en remplaçant `settings.json`. Vérifier que seules les valeurs souhaitées ont changé. Ne jamais mettre de mot de passe ou de clé privée dans ce fichier public.
4. Choisir « Commit changes » pour enregistrer les modifications. Utiliser une branche de travail si une validation est souhaitée. La mise à jour du site est déclenchée quand les changements arrivent sur `main`.
5. Attendre la fin du déploiement Vercel puis vérifier [le tableau en français](https://www.maisondaouia.com/fr/chambres/) et [en anglais](https://www.maisondaouia.com/en/rooms/). Cela ne modifie pas les tarifs dans HotelRunner : les vérifier séparément.

Le tableau des repas et les réponses de la FAQ utilisent les mêmes valeurs. La remise est masquable via `directOffer.enabled` et limitée au 31 janvier 2028. Prévoir un nouveau build à l’expiration pour actualiser aussi le HTML statique destiné aux moteurs.

## Textes, photos, cartes

- Textes des pages : ouvrir le fichier [français](src/locales/fr.json) puis [anglais](src/locales/en.json), cliquer sur le crayon GitHub et modifier seulement le texte entre guillemets, sans toucher aux clés ni aux virgules. Enregistrer avec « Commit changes ». Privatisation et FAQ : [stay.js](src/data/stay.js). Référencement : [seo.js](src/data/seo.js).
- Photos : ouvrir [images](public/images/) puis le sous-dossier concerné. Repérer la photo à remplacer et importer la nouvelle avec exactement le même nom, les mêmes majuscules et le même format, via « Add file » → « Upload files ». Enregistrer avec « Commit changes ». Les variantes WebP sont recréées automatiquement à la publication. Ordre des photos : [chambres](src/data/rooms.js), [galerie](src/data/gallery.js).
- Menu et spa : fichiers bilingues locaux `public/documents/menu.pdf` et `public/documents/spa.pdf`. Remplacer ces fichiers par des PDF de même nom pour les actualiser.
- Avis : `public/content/settings.json`, chaque entrée conservant auteur, date exacte, extrait, langue originale et source. Trois avis Google Maps de novembre 2026 récupérés le 28 décembre 2026 via Firecrawl Maps ; traductions explicitement signalées. Ne pas modifier les propos ni inventer d’avis.

## Statistiques

L’identifiant GA4 a été renseigné dans `analytics.ga4Id` de `public/content/settings.json` par la maison (commit `51c437a`). Vérifier la remontée des événements avec le propriétaire de la propriété après consentement.

Les événements sont `booking_click` (paramètres `room_name`, `source`, `language`), `whatsapp_click`, `private_quote_click`, `contact_submit`, `contact_mailto_click` et `page_view`. Aucun nom, e-mail, message ou date de séjour n’est transmis. `contact_mailto_click` n’est pas une preuve d’envoi du formulaire.

Dans GA4, créer une exploration par événement et dimensions `room_name`, `source` et `language`, puis inviter Maison Daouia avec le rôle Lecteur. L’accès au compte GA4 est nécessaire ; aucun accès n’a été attribué durant ce travail local. Les clics de réservation ne sont pas des réservations confirmées.

Le consentement est stocké 180 jours, avec accepter/refuser/personnaliser et retrait depuis le pied de page. Le script GA4 et les événements ne sont autorisés qu’après accord Statistiques. Aucun pixel publicitaire n’est installé. Le retrait désactive GA4, efface ses cookies et recharge la page. La carte Google Maps est chargée uniquement sur action explicite du visiteur.

## Formulaire de contact

`contactEndpoint` pointe vers `/api/contact/`. Voir [l’activation de l’envoi](DEPLOYMENT.md#envoi-des-demandes). Une fois configuré, le bouton « Envoyer ma demande » envoie directement à `contact@maisondaouia.com`. Le bouton « Répondre » dans le message reçu cible le visiteur. La vérification Turnstile démarre à la demande d’envoi. Un refus ou une panne conserve le texte ; une nouvelle tentative sans modification réutilise la même référence d’envoi.

Tant que les services ne sont pas configurés, la page précise que l’envoi direct est indisponible et propose l’application e-mail sur clic explicite ou WhatsApp. Ne pas confondre ce mode de secours avec l’envoi direct. `contact_submit` n’est émis qu’après acceptation par le prestataire et sous consentement statistique.

## HotelRunner

URL : `https://maison-daouia.hotelrunner.com/bv3/search`.

La méthode de langue vérifiée est **`locale=fr-FR` / `locale=en-US`**, et non `locale=fr`. Le paramètre `search` est un objet JSON encodé une seule fois : `checkin_date`, `checkout_date`, `day_count`, `room_count`, `total_adult`, `total_child`, `rooms` et `guest_rooms`. Le formulaire expose 1–4 adultes ; les enfants et réservations multi-chambres se précisent dans HotelRunner (mention visible). Les sélections sont conservées dans l’onglet lors de la navigation et du changement de langue.

Deux recherches non standard ont été contrôlées par langue sur le moteur réel : FR 10–13 mars 2027 / 3 adultes, 6–8 avril 2027 / 2 adultes ; EN 4–8 mai 2027 / 4 adultes, 1–3 juin 2027 / 1 adulte. Les dates, adultes et langues étaient bien reflétés. Aucune réservation n’a été effectuée.

**Sélection directe d’une chambre : à confirmer par le support.** Le paramètre public `filters[room_id]=HR:…` a été testé mais ne filtre pas effectivement cette version ; il n’est donc pas envoyé. Chaque bouton de chambre ouvre la recherche fonctionnelle dans la bonne langue et mesure la chambre d’origine.

Message prêt pour le support :

> Bonjour, pour Maison Daouia, moteur BV3 `maison-daouia.hotelrunner.com/bv3/search`, pouvez-vous confirmer le contrat pérenne `locale=fr-FR/en-US` et le lien documenté permettant d’ouvrir ou filtrer une chambre précise ? Les identifiants observés sont TERRE 1121402, RIVIÈRE 1121403, LAVANDE 1121404, FORÊT 1121405, NEIGE 1121406, CHAMPS 1121407, FRUITS 1121408. `filters[room_id]=HR:…` ne filtre pas nos essais. Merci également de confirmer les suppléments repas 200/400 DH adulte, 150/300 DH 4–11 ans, gratuit avant 4 ans, hébergement gratuit avant 12 ans, taxe de 25 DH dès 12 ans et offre directe de 20 % jusqu’au 31/01/2028.

Les conditions et montants du site reposent sur le PDF confirmé par le client. Une remise de 20 % et les montants de taxe correspondants ont été observés sur les résultats HotelRunner ; une réservation avec suppléments repas et enfants n’a pas été finalisée.

## Livraison et accès

- Dépôt source : https://github.com/HWS-Development/maison-daouia, branche clonée `main`, base `3768dff`.
- [Télécharger le code source en ZIP](https://github.com/HWS-Development/maison-daouia/archive/refs/heads/main.zip). Le dépôt est public ; la consultation est libre. La modification directe nécessite un compte invité avec le droit d’écriture sur ce dépôt.
- Build Vercel : `npm run build`, sortie `dist`. `vercel.json` conserve Vercel comme hébergeur et prévoit redirections historiques et domaine canonique. Le projet existant n’a pas été migré.
- Les invitations GitHub (écriture), Vercel (modification du projet uniquement) et GA4 (lecture de la propriété de la maison) sont nominatives. Ne jamais partager un compte ou un mot de passe.
- La redirection publique `https://maisondaouia.com` vers `https://www.maisondaouia.com/` répondait 307 puis 200 le 28/12/2026. Ce contrôle porte sur la version actuellement publiée, pas sur les changements locaux.

Installation et validation : `npm ci`, `npm run lint`, `npm test`, `npm run build`, `npx playwright install chromium`, `npm run test:browser`. Le démarrage local (`npm run dev`) et le build génèrent les variantes d’images depuis les originaux.
