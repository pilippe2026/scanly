# Mettre en ligne l'édition vendue de LibraID

La bêta reste sur GitHub Pages et ne change pas. L'édition vendue est une deuxième adresse, chez Cloudflare. Un seul serveur y sert l'application, l'IA et votre page de gestion.

## D'abord, un serveur d'essai

Il sert à essayer la synchronisation familiale sur de vrais appareils : ni vente, ni IA, aucun secret à saisir, 5 bibliothèques au plus. L'offre gratuite suffit.

Dans Cloudflare : **Workers & Pages › Create application › GitHub**, puis choisissez `scanly`.

| Champ | Valeur |
| --- | --- |
| Project name | `libraid-essai` (exactement ce nom, sinon l'installation échoue) |
| Production branch | `main` |
| Build command | `npm install --prefix outils && node outils/edition_vendue.js` |
| Deploy command | `npx wrangler@4 deploy -c vente/wrangler.essai.jsonc` |

**IA sur le site d'essai (V4.88)** : tant que `vente/edition.json` n'est pas rempli, l'application fabriquée par cette commande demande à chacun sa clé Gemini ou Claude, comme la bêta. La clé reste sur l'appareil : ni dans le dépôt, ni sur le serveur, ni dans la bibliothèque familiale. Dès que tous les renseignements de vente sont remplis, l'IA repasse par le serveur, avec un code d'accès. L'application iPhone n'a jamais ce réglage.

L'adresse obtenue ressemble à `https://libraid-essai.votre-nom.workers.dev`. Les autres serveurs du compte ne sont pas touchés. Toute personne qui connaît l'adresse peut y créer une bibliothèque : ne la publiez pas, et supprimez ce serveur une fois l'essai terminé.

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
| `FAMILLE_MO` | place en ligne par famille, en Mo | 1000 |
| `FAMILLES_MAX` | nombre de bibliothèques familiales | 200 |
| `FAMILLE_OUVERTE` | `1` : créer une bibliothèque familiale sans code d'accès | code exigé, à la création seulement |

## 3. Brancher votre domaine

**Settings › Domains & Routes › Add › Custom domain**, puis votre adresse, par exemple `app.votre-domaine.fr`.

## 4. Créer un premier code et essayer

1. Ouvrez `https://votre-adresse/gestion/` et entrez `GESTION_CODE`.
2. Créez un code à votre nom. Notez-le : il n'est montré qu'une fois. En cas de perte, « Nouveau code » le remplace.
3. Ouvrez l'application, puis **Paramètres › Intelligence artificielle**. Saisissez le code et photographiez une étagère.
4. Revenez sur la page de gestion : la demande et son coût y sont comptés.

L'adresse étant différente, l'application s'ouvre vide. Pour y retrouver vos livres : sauvegarde dans la bêta, puis restauration ici.

## Les bibliothèques familiales

Les clients synchronisent leurs appareils sans GitHub : **Plus › Ma famille › Partager avec ma famille**. Rien à régler ici, le rangement est créé à la première mise en ligne.

- Tout est chiffré sur l'appareil. Vous ne pouvez ni lire une bibliothèque, ni retrouver un code de secours perdu.
- L'offre gratuite de Cloudflare range 5 Go en tout, pour toutes les familles réunies. Au-delà, l'offre payante compte environ 0,20 $ par Go et par mois (tarif lu le 28 décembre 2026).
- Une bibliothèque déjà créée continue de se synchroniser après la fin d'un abonnement.
- Pour faire effacer sa copie, le client touche « Supprimer la copie en ligne ». Vous ne pouvez pas savoir laquelle est la sienne.

## 5. Indiquer qui vend

Complétez `vente/edition.json`. **Tant qu'un champ obligatoire est vide, la vente reste fermée** : la page d'offre l'indique et le bouton de commande est désactivé.

| Champ | Contenu |
| --- | --- |
| `editeur` | votre nom suivi de « EI », ou le nom de la société |
| `contact`, `telephone`, `adresse` | coordonnées professionnelles des clients vers vous |
| `immatriculation` | numéro RNE ou RCS |
| `tva` | la mention fournie convient à la franchise de TVA ; sinon, votre numéro de TVA |
| `mediateur`, `mediateur_adresse`, `mediateur_site` | le médiateur de la consommation auquel vous adhérez (obligatoire et payant) |
| `site` | adresse du site, par exemple `https://votre-adresse` : sert à l’aperçu du lien partagé |
| `serveur` | seulement pour fabriquer l’application iPhone ou Android : adresse du serveur, par exemple `https://app.votre-domaine.fr`. À laisser absent pour le site |
| `prix` | prix TTC **par mois** en euros, par exemple `4.9` |
| `conditions` | date de la version des conditions ; changez-la à chaque modification |

Le dépôt est public et ces informations sont affichées aux clients : évitez votre adresse personnelle si vous le pouvez (une domiciliation est possible).

**Fixer le prix.** Un client qui utilise tout son forfait coûte jusqu'à 2 € d'IA par mois civil, donc jusqu'à 4 € pendant son premier mois d'abonnement s'il est à cheval sur deux mois. S'y ajoutent les frais de Stripe (la part fixe pèse lourd sur un petit prix), les cotisations et le médiateur. Changer `prix` ne concerne que les nouveaux abonnés.

## 6. Brancher le paiement (Stripe)

Commencez en **mode test** : aucun argent réel, et Stripe n'envoie pas d'e-mail aux clients.

1. Créez un compte [Stripe](https://dashboard.stripe.com).
2. **Developers › Webhooks** : ajoutez l'adresse `https://votre-adresse/ia/vente/stripe` avec ces cinq événements : `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `invoice.paid`, `customer.subscription.updated`, `customer.subscription.deleted`. Gardez la version d'API la plus récente. Sans `invoice.paid`, les clients perdraient l'accès au bout d'un mois.
3. Dans Cloudflare, ajoutez deux secrets, comme à l'étape 2 :

| Nom | Contenu |
| --- | --- |
| `STRIPE_KEY` | la clé secrète Stripe (`sk_test_…`, puis `sk_live_…`) |
| `STRIPE_WEBHOOK` | le secret de signature du webhook (`whsec_…`) |

4. **Settings › Customer emails** : activez les e-mails de paiement réussi **et** de remboursement, avec le français comme langue par défaut. La facture envoyée par e-mail remet au client son code et le résumé du contrat : sans elle, la vente n'est pas en règle.
5. **Settings › Billing** : après plusieurs paiements refusés, choisissez d'**annuler l'abonnement**, et faites prévenir le client par e-mail. Pour un paiement contesté, choisissez l'annulation immédiate.
6. Abonnez-vous avec la carte de test `4242 4242 4242 4242`, activez le code dans l'application, puis résiliez. Recommencez avec une autre commande et renoncez au contrat : le remboursement doit apparaître dans Stripe. Les « test clocks » de Stripe permettent d'avancer d'un mois pour vérifier le renouvellement.
7. Passez en mode réel : recréez le webhook, puis remplacez les deux secrets. Ne changez plus `STRIPE_WEBHOOK` ensuite : les codes remontrés sur la page « Merci » en dépendent. Les codes déjà activés continuent de fonctionner.

Stripe facture les abonnements en plus du paiement : vérifiez le [tarif](https://stripe.com/fr/pricing).

## 7. Suivre les ventes

- Chaque commande payée crée son code toute seule. Il apparaît dans la page de gestion sous le numéro de commande `CMD-…`.
- Chaque mois payé prolonge l'accès. Sans paiement, l'IA s'arrête 2 jours après la fin du mois payé et revient dès que le paiement passe.
- **Résiliation.** Si le numéro et l'e-mail correspondent, l'abonnement s'arrête à la fin du mois payé, sans action de votre part.
- **Rétractation.** Dans les 14 jours, le client est remboursé en entier, l'abonnement est arrêté et le code est coupé.
- **Confirmez chaque demande par e-mail.** Le client peut enregistrer sa confirmation à l'écran, mais la loi demande de la lui remettre sur un support durable : dans la page de gestion, « Répondre par e-mail » ouvre un message à compléter. Touchez ensuite « Traitée ».
- **À traiter vous-même**, dans la même liste : e-mail différent, délai dépassé, ou demande refusée par Stripe. Regardez-la souvent : un remboursement est dû sous 14 jours.
- Pour arrêter vous-même un abonnement, faites-le dans Stripe : « immédiatement » coupe le code, « à la fin de la période » le laisse jusque-là. Un remboursement seul ne coupe rien.

## 8. Avant la première vente

- Choisir votre statut et immatriculer l'activité.
- **Faire relire les textes par un professionnel du droit.** Ils ont été rédigés à partir de fiches publiques, pas par un avocat. Comparez en particulier l'encadré sur la garantie de conformité, dans `vente/pages/conditions.html`, avec le modèle officiel (annexe de l'article D. 211-4 du code de la consommation) : ce modèle n'a pas pu être consulté pendant la rédaction. Faites aussi confirmer que le contrat, à durée indéterminée et résiliable à tout moment, n'a pas à suivre les règles d'information de la reconduction tacite (article L. 215-1).
- Vérifier vos droits sur les couvertures affichées et les conditions des bases de livres pour un usage commercial.
- Savoir que l'application s'ouvre sans code : l'abonnement vend les fonctions d'IA, pas l'accès à l'application.

## Pour les développeurs

- `outils/edition_vendue.js` fabrique `dist/`. `vente/serveur.mjs` est le serveur.
- Essai local : `node outils/edition_vendue.js && npx wrangler dev -c vente/wrangler.jsonc`, avec les deux secrets dans `vente/.dev.vars` (ignoré par git).
- `vente/familles.mjs` range les bibliothèques familiales chiffrées.
- `vente/commandes.mjs` gère les commandes, Stripe, les résiliations et les rétractations. Les pages sont dans `vente/pages/`.
- Tests : `node SCANLY_TESTS/test_v400.js .` , `node SCANLY_TESTS/test_v410.js .` et `node SCANLY_TESTS/test_v464.js .`
