/* V3.25 : test de syntaxe moderne (?. et ??). Un navigateur trop ancien ne sait pas lire ce fichier :
   SCANLY_MODERN reste vide et js/00_ancien.js affiche le message. (Remplace new Function, interdit par la CSP.) */
window.SCANLY_MODERN = ({a: {b: 1}}).a?.b ?? 0;
