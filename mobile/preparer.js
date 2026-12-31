// Fabrique mobile/www : l'édition vendue (outils/edition_vendue.js), dans l'application iPhone.
//   - réglages : vente/edition.json, complétés par mobile/edition.json (« serveur » : l'adresse du serveur de LibraID) ;
//   - sans les pages de vente, la page de gestion ni sw.js : ils n'ont rien à faire dans une application de l'App Store ;
//   - « --essai » ajoute mobile/essai/essai.js, le parcours automatique lancé sur l'iPhone simulé (jamais dans l'application publiée).
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), W = path.join(__dirname, 'www'), lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
(async () => {
  const E = {...lire('vente/edition.json'), ...lire('mobile/edition.json')};
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(E.serveur || '')) throw new Error('mobile/edition.json : « serveur » doit être une adresse https sans barre à la fin');
  await require('../outils/edition_vendue.js').fabriquer(W, E);
  for (const f of ['vente', 'gestion', '_headers', 'sw.js', '.assetsignore']) fs.rmSync(path.join(W, f), {recursive: true, force: true});
  if (process.argv.includes('--essai')) {
    fs.copyFileSync(path.join(__dirname, 'essai', 'essai.js'), path.join(W, 'js', 'essai.js'));
    const f = path.join(W, 'index.html'), h = fs.readFileSync(f, 'utf8'); if (!h.includes('</body>')) throw new Error('index.html : </body> introuvable');
    fs.writeFileSync(f, h.replace('</body>', '<script src="js/essai.js"></script></body>'));
  }
  console.log('✔ mobile/www prêt, serveur : ' + E.serveur + (process.argv.includes('--essai') ? ' (essai automatique)' : ''));
})().catch(e => { console.error('✘ ' + e.message); process.exit(1); });
