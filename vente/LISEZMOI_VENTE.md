# Mettre en ligne l'édition vendue de SCANIBOOK

La bêta reste sur GitHub Pages et ne change pas. L'édition vendue est une deuxième adresse, chez Cloudflare. Un seul serveur y sert l'application, l'IA et votre page de gestion.

## Avant de commencer

- Un compte Cloudflare. L'offre gratuite suffit pour essayer. Pour vendre, prenez l'offre Workers payante : l'offre gratuite limite le temps de calcul par demande (10 ms), et une grosse photo peut le dépasser.
- Un nom de domaine (il peut s'acheter chez Cloudflare).
- Une clé Claude, créée dans la [Console Anthropic](https://platform.claude.com). Fixez-y aussi une limite de dépense par mois : c'est votre dernière sécurité.

## 1. Relier Cloudflare au dépôt

Dans Cloudflare : **Workers & Pages › Create › Import a repository**, puis choisissez `scanly`.

| Champ | Valeur |
| --- | --- |
| Project name | `scanibook` |
| Production branch | `main` |
| Build command | `npm install --prefix outils && node outils/edition_vendue.js` |
| Deploy command | `npx wrangler deploy -c vente/wrangler.jsonc` |

Ensuite, chaque version fusionnée dans `main` met aussi à jour l'édition vendue. Pour choisir vous-même le moment, indiquez une autre branche, par exemple `vente`.

## 2. Saisir les deux secrets

Dans le projet : **Settings › Variables and Secrets › Add**, type **Secret**.

| Nom | Contenu |
| --- | --- |
| `ANTHROPIC_KEY` | votre clé Claude |
| `GESTION_CODE` | le mot de passe de votre page de gestion, 20 caractères ou plus |

N'écrivez jamais ces deux valeurs dans GitHub : le dépôt est public.

Réglages facultatifs, au même endroit, type **Text** :

| Nom | Rôle | Sans réglage |
| --- | --- | --- |
| `PLAFOND_CLIENT` | euros d'IA par client et par mois, pour les nouveaux codes | 2 |
| `PLAFOND_TOTAL` | euros d'IA par mois pour tous les clients | 50 |
| `EUR_PAR_USD` | valeur d'un dollar en euros | 0,92 |

## 3. Brancher votre domaine

**Settings › Domains & Routes › Add › Custom domain**, puis votre adresse, par exemple `app.votre-domaine.fr`.

## 4. Créer un premier code et essayer

1. Ouvrez `https://votre-adresse/gestion/` et entrez `GESTION_CODE`.
2. Créez un code à votre nom. Notez-le : il n'est montré qu'une fois. En cas de perte, « Nouveau code » le remplace.
3. Ouvrez l'application, puis **Paramètres › Intelligence artificielle**. Saisissez le code et photographiez une étagère.
4. Revenez sur la page de gestion : la demande et son coût y sont comptés.

L'adresse étant différente, l'application s'ouvre vide. Pour y retrouver vos livres : sauvegarde dans la bêta, puis restauration ici.

## 5. Indiquer l'éditeur

Complétez `vente/edition.json` : `editeur` (votre nom ou celui de l'entreprise) et `contact` (une adresse e-mail pour les clients). Le dépôt est public : utilisez une adresse professionnelle. Tant que ces champs sont vides, la page « Confidentialité » affiche « édition de préparation, pas encore en vente ».

## Ce qu'il reste à faire avant la première vente (V4.1)

- Choisir votre statut de vendeur, le mode de paiement (achat unique ou abonnement) et la vente ou non aux mineurs.
- Mentions légales, conditions de vente, droit de rétractation, facture.
- Lien entre le paiement et l'envoi du code. Aujourd'hui, vous créez chaque code à la main.
- Droits sur les couvertures affichées, et conditions des bases de livres pour un usage commercial.
- L'application elle-même s'ouvre sans code : le code protège l'IA, qui vous coûte de l'argent, pas l'accès à l'application.

## Pour les développeurs

- `outils/edition_vendue.js` fabrique `dist/`. `vente/serveur.mjs` est le serveur.
- Essai local : `node outils/edition_vendue.js && npx wrangler dev -c vente/wrangler.jsonc`, avec les deux secrets dans `vente/.dev.vars` (ignoré par git).
- Test : `node SCANLY_TESTS/test_v400.js .`
