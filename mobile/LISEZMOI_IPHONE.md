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
- Relire `ios/App/App/PrivacyInfo.xcprivacy` et recopier les mêmes réponses dans App Store Connect (« Confidentialité de l'app »). Aujourd'hui : photos et autres contenus, pour le fonctionnement de l'application (reconnaissance par l'IA), sans lien avec l'identité ni suivi publicitaire. La bibliothèque familiale n'y est pas : elle est chiffrée sur l'appareil et illisible pour nous. L'abonnement Apple ajoutera l'historique des achats.
- Chiffrement : `ITSAppUsesNonExemptEncryption` vaut « non », car LibraID n'utilise que le chiffrement fourni par iOS (HTTPS et WebCrypto). À revoir si une bibliothèque de chiffrement est ajoutée. Règle : [documentation d'Apple](https://developer.apple.com/help/app-store-connect/reference/app-information/export-compliance-documentation-for-encryption/).

## Rappels de prêt

L'extension `@capacitor/local-notifications` les confie au téléphone (`js/176_v490.js`). Aucun serveur n'envoie de notification.

À essayer sur un vrai iPhone avant la vente : accepter les rappels, recevoir un rappel LibraID fermé, le toucher pour ouvrir la fiche. Le simulateur ne le prouve pas : sur le Mac de GitHub (iOS 27), la première demande au service de notifications reste sans réponse et l'essai se bloque, 5 fois sur 6. LibraID n'attend jamais plus de 15 secondes et n'interroge ce service qu'une fois les rappels acceptés.
