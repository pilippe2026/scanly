// SCANIBOOK V3.49 – regroupe les fichiers js/ en UN seul fichier chargé par l'application : js/scanibook.js.
// Avant : index.html chargeait 112 fichiers (1,9 Mo de code + commentaires) ; après : 5 petits fichiers + js/scanibook.js
// (commentaires et blancs retirés, ~1,45 Mo, ~480 Ko compressé). Le code n'est PAS réécrit : ni renommage, ni optimisation.
//
// Usage (depuis n'importe quel dossier) :
//   node outils/regrouper.js              refait js/scanibook.js (+ js/scanibook.js.map) s'il n'est plus à jour
//   node outils/regrouper.js --force      le refait dans tous les cas
//   node outils/regrouper.js --verifier   ne refait rien : code 1 si js/scanibook.js ne correspond plus aux sources
// Première fois sur une machine : npm install --prefix outils   (installe terser, l'outil qui retire les commentaires)
//
// Règles :
//  - l'ordre est celui de outils/regroupement.json (= l'ancien ordre des <script> de index.html) ;
//  - le fichier regroupé est en mode strict (« use strict ») : les sources l'étaient presque toutes, les autres ont été
//    vérifiées (ESLint, V3.49) ; une nouvelle source doit commencer par 'use strict'; comme les autres ;
//  - une source ne doit pas déclarer au premier niveau un nom déjà déclaré par une autre (const/let/function) :
//    dans un seul fichier, ce serait une erreur de syntaxe (le regroupement échoue et le dit) ;
//  - js/scanibook.js porte l'empreinte des sources : node outils/verifier_socle.js (et donc GitHub) échoue s'il est périmé.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const CONF = JSON.parse(fs.readFileSync(path.join(__dirname, 'regroupement.json'), 'utf8'));
const OUT = path.join(ROOT, CONF.sortie), MAP = OUT + '.map';
const FORMAT = 'regrouper-1';   // à changer si la façon de fabriquer le fichier change (force une reconstruction)

function sources(root = ROOT) {
  return CONF.fichiers.map(f => { const p = path.join(root, f);
    if (!fs.existsSync(p)) throw new Error(`outils/regroupement.json : fichier introuvable ${f}`);
    return [f, fs.readFileSync(p, 'utf8')]; });
}
function empreinte(src) {
  const h = crypto.createHash('sha1'); h.update(FORMAT + '\n');
  for (const [f, c] of src) h.update(f + '\n' + c.length + '\n' + c);
  return h.digest('hex').slice(0, 16);
}
const lireEmpreinte = () => { try { return (fs.readFileSync(OUT, 'utf8').slice(0, 600).match(/empreinte ([0-9a-f]{16})/) || [])[1] || null; } catch (e) { return null; } };
const aJour = () => lireEmpreinte() === empreinte(sources());

function terser() {
  for (const d of [path.join(__dirname, 'node_modules'), path.join(ROOT, 'SCANLY_TESTS', 'node_modules')]) {
    try { return require(require.resolve('terser', {paths: [d]})); } catch (e) {} }
  try { return require('terser'); } catch (e) {}
  throw new Error('terser manquant : lancez une fois « npm install --prefix outils » (dossier de l’application)');
}

/* V4.0 : outils/edition_vendue.js fabrique une autre édition du même code : opts.source(f, code) change une source,
   opts.retouche(code) le résultat, opts.sortie = fichier écrit (sans carte). Sans opts : js/scanibook.js, comme toujours. */
async function construire(opts = {}) {
  const src = opts.source ? sources().map(([f, c]) => [f, opts.source(f, c)]) : sources(), id = empreinte(src), rel = f => path.relative(path.dirname(OUT), path.join(ROOT, f)).split(path.sep).join('/');
  // le premier morceau rend tout le fichier strict ; chaque source est lue à part (pas de collage de lignes hasardeux)
  const input = {'(strict)': "'use strict';"};
  for (const [f, c] of src) input[rel(f)] = c;
  const t = terser(), r = await t.minify(input, {compress: false, mangle: false, ecma: 2020,
    format: {comments: false, ascii_only: false, semicolons: true, max_line_len: 2000},
    sourceMap: {filename: path.basename(OUT), url: path.basename(MAP)}});
  if (!/^["']use strict["'];/.test(r.code)) throw new Error('le fichier regroupé ne commence pas par "use strict"');
  const kb = n => Math.round(n / 1024) + ' Ko', avant = src.reduce((a, [, c]) => a + Buffer.byteLength(c), 0);
  const tete = `/* SCANIBOOK – FICHIER FABRIQUÉ par « node outils/regrouper.js » : NE PAS MODIFIER À LA MAIN.\n` +
    `   Sources : ${src.length} fichiers (js/01_base.js … i18n.js), ordre dans outils/regroupement.json. empreinte ${id} */\n`;
  // la tête est un commentaire : 'use strict' reste la première instruction ; la carte (source map) est décalée de 2 lignes
  if (opts.sortie) { fs.writeFileSync(opts.sortie, tete + (opts.retouche ? opts.retouche(r.code) : r.code).replace(/\n?\/\/# sourceMappingURL=.*$/, '') + '\n'); return id; }
  const map = JSON.parse(r.map); map.mappings = ';;' + map.mappings; delete map.sourcesContent;
  fs.writeFileSync(OUT, tete + r.code + '\n');
  fs.writeFileSync(MAP, JSON.stringify(map));
  console.log(`✔ ${CONF.sortie} refait : ${src.length} fichiers, ${kb(avant)} → ${kb(Buffer.byteLength(tete + r.code))} (empreinte ${id})`);
  return id;
}

async function assurer() { if (aJour()) return false; await construire(); return true; }
module.exports = {assurer, construire, aJour, empreinte, sources, CONF};

if (require.main === module) (async () => {
  const a = process.argv.slice(2);
  if (a.includes('--verifier')) {
    const ok = aJour();
    console.log(ok ? `✔ ${CONF.sortie} à jour (${CONF.fichiers.length} fichiers sources)` : `✘ ${CONF.sortie} périmé : lancez node outils/regrouper.js`);
    process.exit(ok ? 0 : 1);
  }
  if (!a.includes('--force') && aJour()) return console.log(`✔ ${CONF.sortie} déjà à jour`);
  await construire();
})().catch(e => { console.error('✘ ' + e.message); process.exit(1); });
