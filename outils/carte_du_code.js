// SCANIBOOK – génère CARTE_DU_CODE.md : pour chaque fichier js/, son sujet, sa taille, les fonctions qu'il
// déclare et celles d'autres fichiers qu'il enveloppe (surcouche qui appelle l'ancienne) ou remplace.
// Usage : node outils/carte_du_code.js   (depuis le dossier de l'application ; aucune dépendance)
// Sert à trouver vite où vit une fonction et toutes les couches qui la modifient, sans lire les 70 fichiers.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), JS = path.join(ROOT, 'js');
const files = fs.readdirSync(JS).filter(f => /^\d\d_.*\.js$/.test(f)).sort();
const src = Object.fromEntries(files.map(f => [f, fs.readFileSync(path.join(JS, f), 'utf8')]));
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// 1. déclarations de premier niveau
const decl = {};
for (const f of files) for (const m of src[f].matchAll(/^(?:async\s+)?function\s+([A-Za-z0-9_$]+)/gm)) if (!decl[m[1]]) decl[m[1]] = f;
for (const f of files) for (const m of src[f].matchAll(/^(?:const|let|var)\s+([A-Za-z0-9_$]+)\s*=/gm)) if (!decl[m[1]]) decl[m[1]] = f;
// 2. surcouches : « nom = function / => » dans un autre fichier que celui qui déclare
const layers = {};
for (const f of files) {
  const s = src[f];
  for (const m of s.matchAll(/^\s*(?:window\.)?([A-Za-z0-9_$]+)\s*=\s*(?:async\s+)?(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/gm)) {
    const n = m[1]; if (!decl[n] || decl[n] === f) continue;
    const before = s.slice(Math.max(0, m.index - 500), m.index);
    const wrap = new RegExp('=\\s*(?:window\\.)?' + esc(n) + '\\s*[;,)]').test(before);
    (layers[n] = layers[n] || []).push({f, line: s.slice(0, m.index).split('\n').length + 1, kind: wrap ? 'enveloppe' : 'REMPLACE'});
  }
}
// 3. crochets du socle V3.30 (aide51, visite41, ficheAvant, ficheApres) : des enregistrements, pas des surcouches
const hooks = {};
for (const f of files.filter(f => !/^(03|14|19)_/.test(f))) for (const m of src[f].matchAll(/\b(aide51|sujet51|visite41|ficheAvant|ficheApres)\(/g))
  if (!/function\s*$/.test(src[f].slice(Math.max(0, m.index - 9), m.index))) (hooks[f] = hooks[f] || []).push(m[1]);
module.exports = {files, decl, layers, hooks, src};
if (require.main !== module) return;
const title = f => {
  const head = src[f].slice(0, 1500).split('\n').slice(0, 6).join(' ');
  const m = head.match(/V\d\.\d\d\s*[–-]\s*([^\n*]+?)(?:\s{2,}|\s*\*|$)/) || head.match(/\/\*\s*([^\n*]{6,120})/);
  return m ? m[1].trim().replace(/\s+/g, ' ').slice(0, 110) : '';
};
const kb = n => (n / 1024).toFixed(1) + ' Ko';
let out = '# Carte du code SCANIBOOK\n\n';
out += `Générée par \`node outils/carte_du_code.js\` (${files.length} fichiers js/, ${kb(files.reduce((a, f) => a + src[f].length, 0))}). ` +
  'À régénérer à chaque version. Une « surcouche » est un fichier plus récent qui redéfinit une fonction d’un autre fichier : ' +
  '« enveloppe » = elle appelle l’ancienne version, « REMPLACE » = l’ancienne n’est plus utilisée.\n\n';
out += '## Fonctions les plus modifiées\n\nPour changer l’une d’elles, lire TOUTES ses couches dans l’ordre.\n\n| Fonction | Déclarée dans | Couches (ordre de chargement) |\n|---|---|---|\n';
for (const [n, L] of Object.entries(layers).sort((a, b) => b[1].length - a[1].length).filter(([, L]) => L.length >= 2))
  out += `| \`${n}\` | ${decl[n]} | ${L.map(x => `${x.f}:${x.line}${x.kind === 'REMPLACE' ? ' (REMPLACE)' : ''}`).join(' → ')} |\n`;
const nh = Object.values(hooks).flat();
out += `\n## Crochets (socle V3.30)\n\nL’aide, la visite guidée et la fiche ne se modifient plus par surcouche : chaque version s’enregistre avec \`aide51(fn)\` / \`sujet51(thème, sujet)\` (js/19_v251.js), \`visite41(fn)\` (js/14_v241.js), \`ficheAvant(fn)\` / \`ficheApres(fn)\` (js/03_fiche.js). ${nh.filter(x => /aide|sujet/.test(x)).length} compléments d’aide, ${nh.filter(x => x === 'visite41').length} de visite guidée, ${nh.filter(x => /fiche/.test(x)).length} crochets de fiche.\n`;
out += '\n## Fichiers\n\n| Fichier | Taille | Sujet | Surcouches posées |\n|---|---|---|---|\n';
for (const f of files) {
  const mine = Object.entries(layers).flatMap(([n, L]) => L.filter(x => x.f === f).map(x => n + (x.kind === 'REMPLACE' ? ' (remplace)' : '')));
  out += `| ${f} | ${kb(src[f].length)} | ${title(f).replace(/\|/g, '/')} | ${mine.length ? mine.join(', ') : '–'} |\n`;
}
const tot = Object.values(layers).reduce((a, L) => a + L.length, 0), rep = Object.values(layers).flat().filter(x => x.kind === 'REMPLACE').length;
out += `\nTotal : ${tot} surcouches sur ${Object.keys(layers).length} fonctions, dont ${rep} remplacements complets.\n`;
fs.writeFileSync(path.join(ROOT, 'CARTE_DU_CODE.md'), out);
console.log('CARTE_DU_CODE.md :', tot, 'surcouches,', Object.keys(layers).length, 'fonctions');
