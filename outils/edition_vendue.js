// SCANIBOOK V4.0 – fabrique l'ÉDITION VENDUE dans dist/, à partir du même code que la bêta (qui ne change pas).
// Usage : node outils/edition_vendue.js [dossier de sortie]      (première fois : npm install --prefix outils)
//   1. vente/edition.json remplace la ligne EDITION400 de js/01_base.js : Claude par le serveur, ni Gemini ni Google Books ;
//   2. les textes qui parlent de « clé Gemini » deviennent « code d’accès IA » dans les 5 langues (TEXTES ci-dessous) :
//      la même règle change la phrase française ET sa clé de traduction, qui restent donc reliées ;
//   3. seuls les fichiers utiles à l'application sont copiés (ni tests, ni outils, ni sources), avec la page de gestion.
// Mise en ligne : vente/LISEZMOI_VENTE.md. Test : SCANLY_TESTS/test_v400.js.
'use strict';
const fs = require('fs'), path = require('path'), RG = require('./regrouper.js');
const ROOT = path.resolve(__dirname, '..');
const TEXTES = [
  // français
  [/ Vous pouvez aussi y ajouter une clé Google Books pour que les couvertures soient trouvées automatiquement\./g, ''],
  [/ ?\(gratuite, ⚙ Paramètres\)/g, ' (⚙ Paramètres)'],
  [/clé Gemini manquante/g, 'code d’accès IA manquant'], [/une clé (?:Google )?Gemini/g, 'un code d’accès IA'], [/([Ll])a clé (?:API |IA )?(?:Google )?Gemini/g, '$1e code d’accès IA'],
  [/Clé (?:API |IA )?(?:Google )?Gemini/g, 'Code d’accès IA'], [/clé (?:API |IA )?(?:Google )?Gemini/g, 'code d’accès IA'],
  [/Il faut un code d’accès IA ; sans elle/g, 'Il faut un code d’accès IA ; sans lui'],
  [/la clé IA est demandée à ce moment-là/g, 'le code d’accès IA est demandé à ce moment-là'], [/la clé n’est demandée qu’à/g, 'le code n’est demandé qu’à'], [/La clé IA \(Gemini ou Claude\) n’est demandée qu’en/g, 'Le code d’accès IA n’est demandé qu’en'], [/collez-la dans la fenêtre/g, 'collez-le dans la fenêtre'], [/clé IA/g, 'code d’accès IA'],
  [/l’IA Gemini \(avec votre clé\)/g, 'l’IA'], [/quota Gemini du jour (?:est )?atteint/g, 'forfait IA épuisé'], [/\(Gemini, plus lent\)/g, '(IA, plus lent)'],
  // anglais
  [/ ?\((?:Gemini (?:or|o|oder) Claude|Gemini 또는 Claude)\)/g, ''],
  [/an? Gemini (?:API |AI )?key/g, 'an AI access code'], [/A Gemini key/g, 'An AI access code'], [/(?:Google )?Gemini (?:API |AI )?key/g, 'AI access code'], [/AI key/g, 'AI access code'], [/today’s Gemini quota/g, 'the AI allowance'], [/\(Gemini, slower\)/g, '(AI, slower)'],
  // espagnol
  [/La clave de IA solo/g, 'El código de acceso IA solo'], [/: péguela en la ventana/g, ': péguelo en la ventana'],
  [/una clave (?:de )?(?:Google )?Gemini/g, 'un código de acceso IA'], [/la clave (?:API )?(?:de )?(?:Google )?Gemini/g, 'el código de acceso IA'], [/Clave (?:API |IA )?(?:de )?(?:Google )?Gemini/g, 'Código de acceso IA'], [/clave (?:API |IA )?(?:de )?(?:Google )?Gemini/g, 'código de acceso IA'], [/cuota diaria de Gemini/g, 'cuota de IA'], [/\(Gemini, más lento\)/g, '(IA, más lento)'],
  // coréen
  [/(?:Google )?Gemini (?:API |AI )?키/g, 'AI 이용 코드'], [/AI 키/g, 'AI 이용 코드'], [/오늘의 Gemini 할당량/g, 'AI 할당량'], [/\(Gemini, 더 느림\)/g, '(AI, 더 느림)'],
  // allemand
  [/(?:Google-)?Gemini-(?:API-|KI-)?Schlüssel/g, 'KI-Zugangscode'], [/KI-Schlüssel/g, 'KI-Zugangscode'], [/Gemini-Tageskontingent/g, 'KI-Kontingent'], [/\(Gemini, langsamer\)/g, '(KI, langsamer)'],
  // Google Books : absent de cette édition
  [/Google Books et Open Library restent les sources principales/g, 'Open Library reste la source principale'],
  [/Google Books and Open Library remain the main sources/g, 'Open Library remains the main source'], [/Google Books y Open Library siguen siendo las fuentes principales/g, 'Open Library sigue siendo la fuente principal'], [/Google Books und Open Library bleiben die Hauptquellen/g, 'Open Library bleibt die Hauptquelle'],
  [/Open Library, Google Books/g, 'Open Library'], [/Google Books(?:, |와 | \/ | \+ | et | and | y | und )(?=Open Library|ISBN|Wikidata|la BnF|the BnF|BnF)/g, ''],
  [/\(Google Books(?=\$|,|\))/g, '(Open Library'], [/· Google Books/g, '· Open Library'], [/Intelligence artificielle – Google Gemini/g, 'Intelligence artificielle'], [/Artificial intelligence – Google Gemini/g, 'Artificial intelligence'],
  [/Inteligencia artificial – Google Gemini/g, 'Inteligencia artificial'], [/인공지능 – Google Gemini/g, '인공지능'], [/Künstliche Intelligenz – Google Gemini/g, 'Künstliche Intelligenz']
];
const retoucher = s => TEXTES.reduce((t, [a, b]) => t.replace(a, b), s);

async function fabriquer(sortie = path.join(ROOT, 'dist'), reglages) {
  const E = reglages || JSON.parse(fs.readFileSync(path.join(ROOT, 'vente', 'edition.json'), 'utf8'));
  if (E.vente !== true || !/^\/[a-z]+$/.test(E.relais || '')) throw new Error('vente/edition.json : « vente » doit valoir true et « relais » ressembler à "/ia"');
  sortie = path.resolve(sortie);
  // on n'efface qu'un dossier vide ou fabriqué par cet outil
  const MARQUE = '.edition_vendue';
  if (fs.existsSync(sortie) && fs.readdirSync(sortie).length && !fs.existsSync(path.join(sortie, MARQUE))) throw new Error(`le dossier ${sortie} contient autre chose : choisissez-en un autre`);
  fs.rmSync(sortie, {recursive: true, force: true}); fs.mkdirSync(path.join(sortie, 'js'), {recursive: true}); fs.writeFileSync(path.join(sortie, MARQUE), '');
  const copier = (de, vers = de) => fs.cpSync(path.join(ROOT, de), path.join(sortie, vers), {recursive: true});
  ['index.html', 'scanly.css', 'manifest.webmanifest', 'sw.js', 'LICENSE', 'assets', 'js/vendor'].forEach(f => copier(f));
  fs.readdirSync(path.join(ROOT, 'js')).filter(f => /^00_.*\.js$/.test(f)).forEach(f => copier('js/' + f));
  copier('vente/gestion', 'gestion'); copier('vente/_headers', '_headers');
  fs.writeFileSync(path.join(sortie, '.assetsignore'), MARQUE + '\n.assetsignore\n');
  fs.writeFileSync(path.join(sortie, 'i18n_extra.js'), retoucher(fs.readFileSync(path.join(ROOT, 'i18n_extra.js'), 'utf8')));
  let n = 0;
  await RG.construire({sortie: path.join(sortie, 'js', 'scanibook.js'), retouche: retoucher,
    source: (f, c) => f !== 'js/01_base.js' ? c : c.replace(/^const EDITION400 = \{vente: false\};$/m, () => { n++; return `const EDITION400 = ${JSON.stringify(E)};`; })});
  if (n !== 1) throw new Error('ligne EDITION400 introuvable dans js/01_base.js');
  // le cache de l'application change aussi quand les réglages de vente changent
  const sw = path.join(sortie, 'sw.js'), id = require('crypto').createHash('sha1').update(JSON.stringify(E) + fs.readFileSync(path.join(sortie, 'js', 'scanibook.js'))).digest('hex').slice(0, 8);
  fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE='([^']+)'/, `const CACHE='$1-${id}'`));
  return {sortie, E};
}
module.exports = {fabriquer, retoucher};
if (require.main === module) fabriquer(process.argv[2]).then(({sortie, E}) => {
  console.log('✔ édition vendue fabriquée : ' + sortie);
  const m = ['editeur', 'contact'].filter(k => !E[k]); if (m.length) console.log('  → à compléter dans vente/edition.json avant la première vente : ' + m.join(', '));
}).catch(e => { console.error('✘ ' + e.message); process.exit(1); });
