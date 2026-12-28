/* =====================================================================
   LibraID V4.49 – « IDENTIFIER AVEC L'IA » : UNE RÉPONSE EN QUELQUES SECONDES, TOUJOURS VISIBLE
   Constat (V4.48, mesuré avec une IA simulée au niveau du réseau) :
   - modèle Gemini saturé (503) : 4 essais espacés de 3 s sur chaque modèle, 45 s avant un titre ;
   - modèle Gemini lent : aucune limite avant 150 s par essai, aucun moyen d'arrêter ;
   - proposition douteuse ou tranche illisible : le message s'écrivait dans une partie masquée de la fiche ;
   - livre changé pendant la lecture : la réponse remplissait la fiche du livre suivant.
   Maintenant :
   - IA.vite (js/01_ia.js) : 20 s au plus ; un second modèle lit la même tranche si le premier tarde ;
   - « Arrêter » pendant la lecture ; sinon « Réessayer », « Saisir le titre », « Scanner le code-barres » ;
   - le résultat s'affiche en haut de la fiche et dans le livre 3D (bindIdent49, js/17_v249.js) ;
   - un livre quitté pendant la lecture est complété à part ;
   - les images de la tranche se préparent dès que la liste « Tranche » s'ouvre ; le fond laisse passer.
   ===================================================================== */
'use strict';
const t449 = s => T28(s);
/* relais : délai avant le second modèle ; limite : durée totale (ms) */
const VITE449 = {fiche: {relais: 5000, limite: 20000}, fond: {relais: 15000, limite: 60000}, lot: {relais: 25000, limite: 90000}};
let LIT449 = {id: null};   // lecture demandée en cours
const sig449 = b => JSON.stringify([b.quad || null, b.srcRef || null]);
/* cadre du résultat, en haut de la fiche (repris par le livre 3D : msgHTML63) */
function box449(html) {
  $$('#dBody #ident49').forEach(x => x.remove());
  const box = document.createElement('div'); box.id = 'ident49'; box.className = 'ident49'; box.setAttribute('aria-live', 'polite'); box.innerHTML = html;
  const top = $('#dBody .det-top'), old = $('#bIdent') && $('#bIdent').closest('.fiche-tools20'); if (top) top.after(box); else if (old) old.after(box);
  return box;
}
/* pas de lecture sûre : il y a toujours une suite */
function suite449(b, html, plus) {
  const box = box449(`${html}<div class="fiche-tools20">${plus}<button type="button" class="btn s sm" data-i49="photo">${esc(t449('Photographier la tranche'))}</button><button type="button" class="btn s sm" data-i49="titre">${esc(t449('Saisir le titre'))}</button><button type="button" class="btn s sm" data-i49="code">${esc(t449('Scanner le code-barres'))}</button></div>`);
  box.onclick = ev => { const k = ev.target.closest('[data-i49]'), q = k && k.dataset.i49; if (!q) return;
    if (q === 'again') { const x = $('#dBody #bIdent'); if (x) x.click(); return; }
    if (Z55.open) closeZoom55();
    if (q === 'titre') { const d = $('#drawer'); if (d.classList.contains('rd327')) edit327(false); const t = $('#dBody #eTitle'); if (t) { t.scrollIntoView({block: 'center'}); t.focus(); } }
    if (q === 'photo') { prepareToolBook().then(ok => { if (ok) openSpine321(b); }); }
    if (q === 'code') { const x = $('#dBody #bScanIsbn'); if (x) x.click(); } };
  return box;
}
/* l'utilisateur est passé à un autre livre : même suite que la lecture en fond (js/50_v284.js) */
async function ailleurs449(b, r) {
  if (!books.includes(b) || !(b.unknown || !b.title) || !r.trust) return;
  await IA.inBg(() => take84(b, r)); if (!books.includes(b)) return; await save84(b); try { renderAll(); } catch (e) {}
  toast(`${t449('Livre reconnu')} : « ${b.title} »`, 4000);
}
/* fiche rouverte sur le même livre pendant la lecture : le message revient */
ficheApres(function () { if (LIT449.id && LIT449.id === NAV.cur && LIT449.montre) LIT449.montre(); });
/* liste « Tranche » ouverte : les images se préparent avant le choix (1 à 2 s gagnées quand la photo d'origine est grande) */
document.addEventListener('click', e => {
  if (!e.target.closest || !e.target.closest('#zoom55 .z60-tab[data-grp60="spine"]') || !IA.ready()) return;
  const b = books.find(x => x.id === NAV.cur); if (b && (b.unknown || !b.title)) { PREP365.delete(b.id); setTimeout(() => prep365([b.id]), 60); }
}, true);

{ const s = document.createElement('style'); s.id = 'css449'; s.textContent = `
#dBody>#ident49{margin:10px 0;padding:10px 12px;border:1px solid var(--gold);border-radius:12px}#dBody>#ident49:empty{display:none}
#dBody>#ident49 .top365{border:0;padding:0}#dBody>#ident49 p{margin:0 0 8px}
#dBody>#ident49 .btn,#zoom55 .z63-msg [data-i49]{min-height:44px;font-size:.875rem}
.lu449{display:flex;align-items:center;gap:8px}.lu449 .spin{flex:none}`; document.head.appendChild(s); }
if (typeof sujet51 === 'function') sujet51('add', {k449: true, v: ['4.49'], t: 'Identifier un livre par sa tranche', s: 'Une réponse en 20 secondes au plus',
  kw: 'identifier ia tranche lent long attente arreter reessayer sature verifier illisible titre code barres',
  steps: [
    {x: 'Touchez le livre 3D, puis Tranche › « Identifier avec l’IA ». La réponse arrive en 20 secondes au plus : si la première IA tarde, une seconde lit aussi la tranche. « Arrêter » met fin à la lecture à tout moment.'},
    {x: 'Pas besoin d’attendre devant l’écran : passez au livre suivant, celui que vous quittez se complète tout seul si son titre a été bien lu.'},
    {x: 'Tranche illisible ou IA indisponible : la fiche vous propose de réessayer, de saisir le titre ou de scanner le code-barres, le plus sûr des trois.'}]});
if (typeof visite41 === 'function') visite41(function (S) {
  const s = S.find(x => x && x.s365); if (s && !s.s449) { s.s449 = true; s.x = 'Une tranche se lit en 20 secondes au plus. La fiche, la couverture et le dos se cherchent ensuite en arrière-plan : vous pouvez enregistrer sans attendre.'; }
  return S;
});
