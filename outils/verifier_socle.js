// SCANIBOOK V3.30 – garde-fou du socle, lancé par l'intégration continue (GitHub Actions) et avant chaque livraison.
// Usage : node outils/verifier_socle.js     (aucune dépendance)
// Échoue (code 1) si :
//  1. un fichier remet une surcouche sur themes51, steps41 ou openBook (utiliser aide51 / sujet51 / visite41 /
//     ficheAvant / ficheApres, voir CONTRIBUTING.md) ;
//  2. le nombre total de surcouches dépasse le plafond de outils/socle_max.json (on ne fait que baisser) ;
//  3. un script de index.html manque dans la liste CODE de sw.js, ou CACHE ne contient pas la VERSION ;
//  4. un fichier js/ ne se compile pas ;
//  5. (V3.49) js/scanibook.js ne correspond plus aux sources (lancer node outils/regrouper.js), un fichier js/NN_*.js
//     manque dans outils/regroupement.json, ou index.html charge encore une source au lieu du fichier regroupé ;
//  6. (V4.85) un lien symbolique est dans le dépôt : GitHub Pages refuse alors de publier l'application.
'use strict';
const fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const ROOT = path.resolve(__dirname, '..'), {files, layers, src} = require('./carte_du_code.js');
const MAXF = path.join(__dirname, 'socle_max.json'), max = JSON.parse(fs.readFileSync(MAXF, 'utf8'));
const errs = [], ok = m => console.log('✔ ' + m), ko = m => { errs.push(m); console.log('✘ ' + m); };
// 1
const FIGEES = ['themes51', 'steps41', 'openBook'];
const bad = FIGEES.flatMap(n => (layers[n] || []).map(x => `${n} dans ${x.f}:${x.line}`));
for (const f of files) for (const n of FIGEES) for (const m of src[f].matchAll(new RegExp(`(?:^|[;{]\\s*)(?:window\\.)?${n}\\s*=(?!=)`, 'gm')))
  { const s = `${n} dans ${f}:${src[f].slice(0, m.index).split('\n').length}`; if (!bad.some(b => b.split(':')[0] === s.split(':')[0])) bad.push(s); }
bad.length ? ko('surcouche interdite (utiliser aide51 / visite41 / ficheAvant / ficheApres) : ' + bad.join(', ')) : ok('aucune surcouche sur ' + FIGEES.join(', '));
// 2
const tot = Object.values(layers).reduce((a, L) => a + L.length, 0);
if (tot > max.surcouches) ko(`${tot} surcouches, plafond ${max.surcouches} : modifiez la fonction là où elle est déclarée au lieu d'ajouter une couche`);
else { ok(`${tot} surcouches (plafond ${max.surcouches})`); if (tot < max.surcouches) console.log(`  → vous pouvez baisser le plafond à ${tot} dans outils/socle_max.json`); }
// 3
const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const ver = (fs.readFileSync(path.join(ROOT, 'js', '01_base.js'), 'utf8').match(/const VERSION\s*=\s*'([^']+)'/) || [])[1];
const scripts = [...idx.matchAll(/<script[^>]+src="([^"?#]+)/g)].map(m => m[1].replace(/^\.\//, '')).filter(s => !/^https?:/.test(s));
const miss = scripts.filter(s => !sw.includes(s));
miss.length ? ko('scripts absents de la liste CODE de sw.js : ' + miss.join(', ')) : ok(`${scripts.length} scripts de index.html dans sw.js`);
new RegExp(`CACHE\\s*=\\s*'[^']*v${(ver || 'x').replace('.', '\\.')}'`).test(sw) ? ok(`CACHE de sw.js = version ${ver}`) : ko(`CACHE de sw.js ne correspond pas à VERSION ${ver}`);
// 4
let syn = 0; for (const f of [...fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f), 'i18n_extra.js', 'sw.js']) {
  try { execFileSync(process.execPath, ['--check', path.join(ROOT, f)], {stdio: 'pipe'}); } catch (e) { syn++; ko(`erreur de syntaxe : ${f}\n${String(e.stderr).split('\n').slice(0, 4).join('\n')}`); } }
if (!syn) ok('tous les fichiers js/, i18n_extra.js et sw.js se compilent');
// 5
const RG = require('./regrouper.js'), liste = RG.CONF.fichiers;
const oublies = fs.readdirSync(path.join(ROOT, 'js')).filter(f => /^\d+_.*\.js$/.test(f) && !/^00_/.test(f) && !liste.includes('js/' + f));
oublies.length ? ko('fichiers absents de outils/regroupement.json (donc jamais chargés) : ' + oublies.join(', ')) : ok(`${liste.length} sources dans outils/regroupement.json`);
const directs = scripts.filter(s => liste.includes(s));
directs.length ? ko('index.html charge une source au lieu de ' + RG.CONF.sortie + ' : ' + directs.join(', ')) : ok('index.html charge ' + RG.CONF.sortie);
RG.aJour() ? ok(RG.CONF.sortie + ' à jour') : ko(RG.CONF.sortie + ' périmé : lancez node outils/regrouper.js (première fois : npm install --prefix outils)');
// 6
let liens = null; try { liens = execFileSync('git', ['ls-files', '-s'], {cwd: ROOT, stdio: 'pipe', maxBuffer: 1 << 26}).toString().split('\n').filter(l => l.startsWith('120000')).map(l => l.split('\t')[1]); } catch (e) { /* copie sans git : rien à vérifier */ }
if (liens) liens.length ? ko('liens symboliques dans le dépôt (GitHub Pages ne publierait plus) : ' + liens.join(', ')) : ok('aucun lien symbolique dans le dépôt');
process.exit(errs.length ? 1 : 0);
