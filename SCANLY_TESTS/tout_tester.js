// SCANIBOOK V3.10 – lance TOUS les tests test_*.js et compare au fichier echecs_connus.json.
// Usage : node tout_tester.js "<dossier de l'application>" [test_v30*]   (2e argument facultatif : filtre)
//         --noter : enregistre les échecs actuels comme « connus » (à faire seulement après les avoir examinés)
// Résultat : OK si aucun échec NOUVEAU (un échec déjà listé dans echecs_connus.json n'arrête pas la livraison,
// mais il est rappelé). Un test qui passe alors qu'il était listé est signalé : retirez-le de la liste.
// V3.30 : --part=2/4 ne lance qu'un quart des tests (intégration continue en 4 morceaux en parallèle) ;
//         un test qui a besoin d'une photo réelle d'étagère absente (non publiée sur GitHub) est ignoré.
// Les tests de fonctions remplacées depuis sont rangés dans archives/ (voir archives/LISEZMOI.txt) et ne sont plus lancés.
const {spawnSync} = require('child_process'), fs = require('fs'), path = require('path');
const NOTER = process.argv.includes('--noter'), PART = (process.argv.find(a => /^--part=\d+\/\d+$/.test(a)) || '').slice(7).split('/').map(Number);
const args = process.argv.slice(2).filter(a => a !== '--noter' && !a.startsWith('--part='));
const [app, filt] = args;
if (!app) { console.log('Usage : node tout_tester.js "<dossier SCANIBOOK>" [filtre]'); process.exit(2); }
// V3.49 : js/scanibook.js refait d'abord s'il ne correspond plus aux sources (voir outils/regrouper.js)
{ const R = path.join(path.resolve(app), 'outils', 'regrouper.js'); if (fs.existsSync(R)) { const r = spawnSync(process.execPath, [R], {encoding: 'utf8'}); process.stdout.write(r.stdout || ''); if (r.status) { console.log(r.stderr); process.exit(2); } } }
const KF = path.join(__dirname, 'echecs_connus.json'), known = fs.existsSync(KF) && !NOTER ? JSON.parse(fs.readFileSync(KF, 'utf8')) : {}, noted = {};
const NEEDS_OLD = {'test_storage.js': 'demande une ancienne version en 2e argument (lancer_tests.js)'};
const norm = s => s.replace(/\s+—.*$/, '').replace(/\d+(?:[.,]\d+)?/g, '#').trim();
let fresh = 0, stillKnown = 0, fixed = [];
const list = fs.readdirSync(__dirname).filter(f => /^test_.*\.js$/.test(f) && (!filt || f.includes(filt.replace('*', '')))).sort()
  .filter((f, i) => !PART[1] || i % PART[1] === PART[0] - 1);
const photoAbsente = f => { const s = fs.readFileSync(path.join(__dirname, f), 'utf8'); if (!/etagere\.(?:png|jpe?g)/.test(s)) return false;
  return ![...new Set(s.match(/fixtures_v\d+/g) || [])].some(d => fs.existsSync(path.join(__dirname, d)) && fs.readdirSync(path.join(__dirname, d)).some(x => /^etagere\./.test(x))); };
for (const f of list) {
  if (NEEDS_OLD[f]) { console.log(`– ${f} : ignoré, ${NEEDS_OLD[f]}`); continue; }
  if (photoAbsente(f)) { console.log(`– ${f} : ignoré, photo réelle d'étagère absente (gardée hors de GitHub)`); continue; }
  const t0 = Date.now(), r = spawnSync(process.execPath, [path.join(__dirname, f), app], {encoding: 'utf8', timeout: 15 * 60 * 1000});
  const out = (r.stdout || '') + (r.stderr || ''), fails = [...new Set(out.split('\n').filter(l => l.includes('✘')).map(l => norm(l.replace(/^\s*✘\s*/, ''))))];
  const crash = r.status !== 0 && !fails.length ? (r.error ? 'délai dépassé' : (out.match(/(\w*Error[^\n]*)/) || ['plantage'])[1].slice(0, 120)) : '';
  const k = (known[f] || []).map(norm), allFails = crash ? ['PLANTAGE'] : fails;
  const news = allFails.filter(x => !k.includes(x)), olds = allFails.filter(x => k.includes(x));
  if (k.length && !allFails.length) fixed.push(f);
  if (NOTER && allFails.length) noted[f] = crash ? ['PLANTAGE'] : fails;
  fresh += news.length; stillKnown += olds.length;
  console.log(`${news.length ? '✘' : '✔'} ${f} (${Math.round((Date.now() - t0) / 1000)} s)${olds.length ? ` — ${olds.length} échec(s) connu(s)` : ''}`);
  news.forEach(x => { console.log('     NOUVEAU : ' + (x === 'PLANTAGE' ? crash : x));
    if (x !== 'PLANTAGE') out.split('\n').filter(l => l.includes('✘') && norm(l.replace(/^\s*✘\s*/, '')) === x).forEach(l => console.log('       détail : ' + l.trim().slice(0, 1500))); });   // sans le détail, un échec vu seulement sur GitHub est introuvable
}
if (NOTER) { fs.writeFileSync(KF, JSON.stringify(noted, null, 1)); console.log('\nechecs_connus.json écrit (' + Object.keys(noted).length + ' fichiers).'); process.exit(0); }
if (fixed.length) console.log('\nRéparés (à retirer de echecs_connus.json) : ' + fixed.join(', '));
console.log(fresh ? `\n${fresh} échec(s) NOUVEAU(X) : ne pas livrer.` : `\nAucun échec nouveau (${stillKnown} échec(s) connu(s)).`);
process.exit(fresh ? 1 : 0);
