# Validation locale — 29 décembre 2026

## Recette en production après activation du relais

Le 29 décembre, sur la version `d96f97b`, un seul envoi réel depuis `https://www.maisondaouia.com/fr/contact/` après refus des cookies facultatifs. Un seul POST (200), confirmation affichée, statut **Delivered** dans Resend pour `contact@maisondaouia.com`. Le serveur destinataire a accepté le message. Classement en boîte de réception, lecture et réponse restent à confirmer par l’équipe. Ne pas répéter ce test sans accord.

GET de configuration actif et jeton invalide rejeté avec HTTP 403 sur les deux hébergements. Les 14 pages ont été contrôlées sur chaque domaine. Formulaire FR et EN et consentement revérifiés en production aux huit dimensions ci-dessous, collecte GA4 interceptée pendant les contrôles des choix. Lighthouse mobile 13.9.1, un passage sur la page Contact FR publique : performance 95, accessibilité 100, bonnes pratiques 100, SEO 100, LCP 1,7 s, CLS 0, TBT 60 ms.

## Essais locaux avant activation

Base `a3d7c3c` récupérée avant modification, incluant le correctif de badge `824b629`, la configuration GA4 et les avis mis à jour. Le CSS reste celui de `824b629`.

- Après séparation : 7 tests Node sur le site, 6 sur le relais privé, 33 scénarios Playwright, compilation Vite et compilation Pages. Les tests automatisés utilisent des doubles de test pour les services externes ; ils ne prouvent pas la réception d’un e-mail réel.
- FR/EN : refus du contrôle antispam, validation des entrées, limitation des tentatives, refus des erreurs et des réponses HTML, conservation du message, nouvelle tentative avec la même clé, destinataire et Reply-To, conversion après succès seulement. En l’absence des variables, vérification du mode de secours et de l’absence d’envoi.
- Émulation tactile Chromium avec mouvement réduit : contact et contrôle de non-chevauchement de l’arrivée avec le badge à 320×740, 390×844, 430×932, 844×390, 768×1024, 1024×768, 1280×720 et 1440×900 dans les deux langues. Tests sur appareils physiques non réalisés.
- Relais HWS en production : un jeton Turnstile invalide a reçu HTTP 403. Le test réel et la confirmation en boîte sont distincts des tests automatisés. Procédure dans `DEPLOYMENT.md`.
- Lighthouse 13.9.1, profil mobile, un passage local sur `/fr/contact/` en mode de secours sans prestataire actif : performance 99, accessibilité 100, bonnes pratiques 100, SEO 100 ; LCP 2,0 s, CLS 0,036, TBT 40 ms. Captures du refus antispam relues à 320 et 1280 px. Refaire la mesure une fois Turnstile activé.

# Historique — 28 décembre 2026

## Résultats exécutés

- `npm run lint` : PASS, sans avertissement ESLint.
- `npm test` : PASS, 2 tests (dates calendaires, fuseau Marrakech, bornes adultes, contrat HotelRunner).
- `npm run build` : PASS. 14 routes FR/EN pré-rendues, contenu et SEO présents dans le HTML initial, sitemap XML, robots et page 404 générés.
- `npm run test:browser` : PASS, 21 scénarios Chromium / Playwright après le second contrôle. Les tests couvrent les lits, capacités et surfaces des sept chambres, le tableau des repas et les liens de contact et de réservation des 14 pages.
- Contrôle `git diff --check` : PASS avant livraison.

## Couverture navigateur

Accueil et Chambres dans les deux langues : 320×740, 390×844, 430×932, 844×390, 768×1024, 1440×900. Absence de débordement horizontal, barre mobile visible sur téléphone, capture de chaque combinaison dans `test-results/`. Captures accueil FR mobile et chambres EN desktop relues. Il s’agit d’émulation Chromium, pas de tests sur appareils iOS Safari/Android physiques.

Le premier test masquait un défaut : il attendait une barre cachée en paysage 844×390. Elle est désormais visible, sans bulle ni badge superposé. Les vignettes des chambres passent de 32 à 140 px de largeur en paysage, de 16 à 125 px sur tablette 768×1024. Le menu tactile en paysage permet de passer de Chambres à Rooms et de rouvrir les préférences en anglais. Le refus reste possible même si le navigateur bloque le stockage local.

Les 14 pages ont été chargées directement : un H1, hydratation sans erreur React, liens canoniques et trois alternates, toutes les images chargées après activation du lazy-loading. Pied de page : `tel:+212666915556` et affichage +212 666 915 556. Les 7 CTA chambres portent la bonne locale. Photos de chambre : dialogue natif, touches fléchées et Escape testées.

Consentement : première visite, refus puis rechargement, choix Statistiques seul (Publicité refusée), réouverture, retrait et changement FR/EN. Aucun appel analytique avant accord. Test supplémentaire sur le bundle avec **identifiant GA4 de test et réponse réseau simulée** : chargement après accord, événement de clic réel, suppression du loader et arrêt après retrait/rechargement. La propriété GA4 réelle n’étant pas fournie, son alimentation et ses accès ne sont pas déclarés vérifiés.

Sélection des dates et adultes conservée après changement de langue ; le formulaire transmet le JSON attendu au clic. Les messages WhatsApp de privatisation sont testés (bon numéro et texte). Le formulaire de contact reste un mailto honnêtement annoncé en l’absence d’endpoint d’envoi ; pas de test d’envoi réel ni de conversion `contact_submit` déclarée.

PDF restaurant/spa : réponses `application/pdf`, contenus bilingues téléchargés depuis les liens déjà présents dans le dépôt et relus. Éditeur des tarifs : chargement des valeurs et téléchargement du JSON testés.

## HotelRunner réel

Moteur public inspecté via navigateur distant Firecrawl, car les accès locaux recevaient un 403. Le composant de recherche natif a fourni les champs `search`; son sélecteur de langue utilise `fr-FR` et `en-US`. Tests de destination réalisés sans réservation :

| Langue | Arrivée → départ | Adultes | Résultat observé |
| --- | --- | --- | --- |
| FR | 10 → 13 mars 2027 | 3 | Dates, 3 adultes et interface française |
| FR | 6 → 8 avril 2027 | 2 | Dates, 2 adultes et interface française |
| EN | 4 → 8 mai 2027 | 4 | Dates, 4 adultes et interface anglaise |
| EN | 1 → 3 juin 2027 | 1 | Dates, 1 adulte et interface anglaise |

`filters[room_id]` est présent dans le code public du moteur mais n’a pas filtré la liste lors des essais. Ce paramètre non fiable a été retiré de l’adaptateur. Les CTA chambres ouvrent la recherche fonctionnelle avec langue et sélection conservées ; leur chambre d’origine est enregistrée dans l’événement. Confirmation support nécessaire pour une présélection réelle.

Le tarif réduit de 20 % est visible sur des résultats de recherche et la taxe affichée correspond à 25 DH/adulte/nuit. Les repas/enfants/annulation sont ceux du document client ; validation complète dans le back-office HotelRunner encore nécessaire.

## Mesures de performance

Lighthouse **13.9.1**, Chrome headless **161**, profil mobile simulé par défaut, serveur local de fichiers de production avec gzip. Une mesure diagnostique par route, première visite avec consentement affiché ; ce ne sont ni des médianes de trois runs ni des données terrain.

| Route | Performance | Accessibilité | Bonnes pratiques | SEO | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/fr/` | 93 | 100 | 100 | 100 | 3,2 s | 0,00005 | 100 ms |
| `/fr/chambres/` | 92 | 100 | 100 | 100 | 3,4 s | 0 | 0 ms |
| `/en/contact/` | 99 | 100 | 100 | 100 | 2,0 s | 0 | 0 ms |

JS : environ 117 Ko gzip ; CSS : 5,3 Ko gzip. Le badge PNG a été remplacé par sa variante WebP et les feuilles de polices inutilisées ont été retirées après diagnostic. L’objectif 95 en performance et LCP ≤2,5 s n’est pas atteint sur les deux premières routes dans ces mesures ; à recontrôler sur Vercel/CDN. L’audit de cache retour signale une pression mémoire locale, non une action applicative. Aucun score terrain INP revendiqué. Les scores d’accessibilité de première visite ne remplacent pas un audit de toutes les situations sans le dialogue.

## Publication et limites

- Avant publication, le pied de page public affichait encore l’ancien numéro. Les réponses de `/sitemap.xml` et `/robots.txt` étaient de type `text/html`. Recontrôler ces trois points sur le domaine public après chaque déploiement.
- Domaine actuel contrôlé indépendamment : `https://maisondaouia.com` → HTTP 307 vers `https://www.maisondaouia.com/` → HTTP 200.
- Routage et HTTP 404 testés sur le serveur de validation ; à confirmer après publication du `vercel.json` modifié sur le projet Vercel réel.
- Les outils du navigateur intégré CCode ont expiré sur snapshot ; les tests locaux ont donc utilisé Chromium/Playwright. Pas de preuve visuelle issue de CCode revendiquée.
- Accès client GitHub/Vercel/GA4, endpoint d’envoi de contact et réponse support HotelRunner : en attente de l’administrateur ou des informations nécessaires. Voir `HANDOFF.md` pour les étapes et le message support.
