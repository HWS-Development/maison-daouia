# Maison Daouia — cadre des modifications

Le document client du 27 décembre 2026 demande explicitement de garder le design. La palette olive/beige, la typographie effectivement utilisée (pile système définie par Tailwind), les photographies et les compositions existantes sont le point de départ. Les feuilles Google Fonts inutilisées ont été supprimées sans changer les familles CSS appliquées.

Les ajouts suivent les boutons, sections claires et cartes blanches existants : bénéfices directs, repas, FAQ, privatisation, consentement. Pas de nouvelle bibliothèque d’animation. Les transitions existantes sont neutralisées si `prefers-reduced-motion` est actif.

## Parcours et attention

- Accueil : nom de la maison, proposition 4 étoiles aux portes de Marrakech, puis arrivée/départ/adultes. Les dates sont placées sous le titre comme demandé.
- Comparaison : chambre, surface/capacité, lits, description exacte puis bouton de disponibilité. Photographies existantes et ordre conservés.
- Décision : remise de 20 % en premier, petit-déjeuner, équipe WhatsApp et préparation des services. Tarifs et conditions visibles sur Chambres ; FAQ sur Chambres et Contact.
- Groupe : titre jusqu’à 20 personnes, avantages confirmés et demande de devis WhatsApp préremplie.
- Contact : garder la carte blanche d’origine ; afficher la vérification antispam au-dessus de l’action au moment de l’envoi uniquement. Sur écran court, centrer le contrôle et annoncer le résultat sans effacer la demande en cas d’erreur. En cas d’indisponibilité, l’indiquer avant la saisie et proposer explicitement les autres moyens de contact. Le composant `@marsidev/react-turnstile` 1.8.0 est sous licence MIT (voir `public/third-party-notices.txt`).
- Téléphone : barre fixe avec Réserver et WhatsApp, marge de zone sûre et espace bas réservé. Bulle et badge desktop sont masqués sur petit écran pour éviter les collisions.
- Ordinateur : badge de disponibilité et bulle WhatsApp accessibles en permanence. Menus à six liens sur grand écran ; menu déroulant et scrollable sur écrans intermédiaires/étroits.

La géométrie hero existante est conservée plutôt que d’imposer les ratios des modèles de création HWS. L’ajout du formulaire est dimensionné au contenu sur téléphone. La direction artistique client prime sur les références générales ; aucune nouvelle animation n’est attribuée à La Mamounia, Elbergo ou Luxra.

## Médias

126 sources existantes, variantes WebP 320/640/1024/1600 px et taille source limitée à 1920 px, sans agrandissement. Manifeste `src/data/media.json`, génération `npm run images`. Total des plus grandes variantes : 14,9 Mo contre 75,4 Mo de sources. Les originaux restent disponibles dans le dépôt. Le hero est prioritaire, les images suivantes différées ; taille intrinsèque réservée. Les documents bilingues du restaurant et du spa sont hébergés localement.
