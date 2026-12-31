// Refait l'icône (1024 px, sans transparence : exigé par l'App Store) et l'écran de lancement à partir de icone.svg.
// Usage : NODE_PATH=<dossier de playwright> node mobile/images/dessiner.js
const {chromium} = require('playwright'), fs = require('fs'), path = require('path');
const S = fs.readFileSync(path.join(__dirname, 'icone.svg'), 'utf8'), A = path.join(__dirname, '..', 'ios', 'App', 'App', 'Assets.xcassets');
(async () => { const br = await chromium.launch(), p = await br.newPage();
  const faire = async (n, taille, f) => { await p.setViewportSize({width: n, height: n}); await p.setContent(`<body style="margin:0;background:#0b1f44;display:grid;place-items:center;height:100vh"><div style="width:${taille}px;height:${taille}px">${S}</div>`); await p.screenshot({path: f}); };
  await faire(1024, 1024, path.join(A, 'AppIcon.appiconset', 'AppIcon-512@2x.png'));
  for (const s of ['', '-1', '-2']) await faire(2732, 620, path.join(A, 'Splash.imageset', `splash-2732x2732${s}.png`));
  await br.close(); })();
