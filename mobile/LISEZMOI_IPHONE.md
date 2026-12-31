# L'application iPhone et iPad

C'est l'édition vendue de LibraID, placée dans une vraie application avec [Capacitor](https://capacitorjs.com/docs). Le code reste le même que celui du site : rien n'est écrit en double.

| Fichier | Rôle |
| --- | --- |
| `edition.json` | l'adresse du serveur de LibraID (aujourd'hui, le serveur d'essai) |
| `preparer.js` | fabrique `www/`, sans les pages de vente ni la page de gestion |
| `capacitor.config.json` | nom et identifiant de l'application (`fr.libraid.app`) |
| `ios/` | le projet Xcode : icône, écran de lancement, textes des autorisations |
| `images/icone.svg` | l'icône ; `images/dessiner.js` refait les images |
| `essai/` | le parcours automatique, lancé par GitHub dans un iPhone simulé |

## L'ouvrir sur un Mac

Il faut Xcode 27 et Node 24.

1. `npm install --prefix outils`
2. Dans `mobile` : `npm ci`, puis `npm run preparer`
3. `npx cap open ios`

## Avant l'App Store

- L'identifiant `fr.libraid.app` devient définitif au premier envoi à Apple.
- Remplacer le serveur d'essai par le vrai serveur dans `edition.json`.
- Retirer la saisie du code d'accès « SB-… » et la remplacer par l'abonnement Apple (règle 3.1.1).
- Ajouter la déclaration de confidentialité d'Apple (`PrivacyInfo.xcprivacy`) et répondre à la question sur le chiffrement.
