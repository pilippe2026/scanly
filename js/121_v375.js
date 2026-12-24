/* =====================================================================
   SCANIBOOK V3.75 – RANGER MA PILE (« Mes lectures »)
   Constat : 8 livres visibles à la fois sur iPhone, une place gagnée par appui sur ↑ : ordonner 40 livres était interminable.
   Maintenant : un écran de couvertures. En haut, « À lire ensuite » (numéroté) ; en bas, le reste de la pile, par série,
   par auteur ou du plus ancien au plus récent. Toucher une couverture du bas l'ajoute à la suite ; « ＋ Toute la série » ajoute
   tous ses tomes dans l'ordre ; en haut, toucher retire, glisser (appui long au doigt) déplace.
   Données : aucune nouvelle. « Choisi » = le livre a un rang (rang367 : b.pal338, ou b.pal367[prénom]) ; retiré = rang null.
   Chaque geste est enregistré aussitôt. Aucune couche 3D : seules des translations pendant un glisser.
   ===================================================================== */
'use strict';
const t375 = s => (typeof T28 === 'function' ? T28(s) : s);
const TRIS375 = {serie: 'Par série', auteur: 'Par auteur', ancien: 'Plus anciens'};
const P375 = {q: '', drag: null, quiet: 0, timer: 0, vu: ''};
const tri375 = () => { const t = localStorage.getItem('scanly_pile375'); return TRIS375[t] ? t : 'serie'; };
/* lectures choisies : les livres de la pile qui ont un rang (toujours en tête de pile338()) */
function choisis375(P = pile338()) { return P.filter(b => rang367(b) != null); }
/* nouvelle sélection complète, dans l'ordre ; seuls les livres dont le rang change sont réécrits */
async function choisir375(list) {
  const pos = new Map(list.map((b, i) => [b, i + 1])), ch = pile338().filter(b => (rang367(b) ?? null) !== (pos.get(b) ?? null));
  ch.forEach(b => { setRang367(b, pos.get(b) ?? null); b.updatedAt = Date.now(); });
  peindre375(); if (!ch.length) return; J70.hint(t375('ordre de la pile à lire'), 2);
  await DB.putMany('books', ch); clearTimeout(P375.timer); P375.timer = setTimeout(reads327, 250); // « Mes lectures », derrière l'écran
}
const ouvert375 = () => !!$('#modal.on #pile375');
/* écran ouvert : le message « Annulé » ne recouvre pas les couvertures (↶ ↷ sont dans l'en-tête et le résultat se voit) */
new MutationObserver(() => document.documentElement.classList.toggle('pile375on', ouvert375())).observe($('#modal'), {attributes: true, attributeFilter: ['class']});
const vol375 = (a, b) => (Number(a.volume) || 1e6) - (Number(b.volume) || 1e6) || dispTitle(a).localeCompare(dispTitle(b), 'fr', {numeric: true});
/* le reste de la pile, en groupes [{t: titre du groupe, s: clé de série à ajouter d'un geste, L: livres}] */
function groupes375(R) {
  const tri = tri375(), m = new Map(), put = (k, t, s, b) => { if (!m.has(k)) m.set(k, {t, s, L: []}); m.get(k).L.push(b); };
  if (tri === 'ancien') return R.length ? [{t: '', L: [...R].sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0))}] : [];
  if (tri === 'auteur') R.forEach(b => { const a = (b.author || '').split(',')[0].trim(); put(norm(a) || a, a, '', b); });
  else { const n = {}, k = b => norm(b.series) || String(b.series || '').trim(); R.forEach(b => { if (k(b)) n[k(b)] = (n[k(b)] || 0) + 1; });
    R.forEach(b => { if (n[k(b)] > 1) put('s' + k(b), b.series, k(b), b); else put('', '', '', b); }); }
  const G = [...m.values()].sort((a, b) => !a.t - !b.t || a.t.localeCompare(b.t, 'fr'));
  G.forEach(g => { g.L.sort(g.s ? vol375 : (a, b) => String(a.series || '').localeCompare(String(b.series || ''), 'fr') * (tri === 'auteur') || vol375s(a, b)); if (!g.t && (G.length > 1 || tri === 'auteur')) g.t = t375(tri === 'auteur' ? 'Auteur inconnu' : 'Autres livres'); });
  return G;
}
const vol375s = (a, b) => (a.series && norm(a.series) === norm(b.series) ? vol375(a, b) : dispTitle(a).localeCompare(dispTitle(b), 'fr', {numeric: true}));
const nom375 = b => dispTitle(b) + (b.author ? ', ' + b.author : '');
function ouvrir375() {
  P375.q = ''; const n = pile338().length;
  openModal(`<div class="dhead"><h3>${t375('Ranger ma pile')}</h3><button type="button" class="btn g" id="fin375">${t375('Terminé')}</button></div>
    <div id="pile375"><section class="sel375"><h4 id="nSel375"></h4><div class="g375" id="sel375"></div></section>
    <section class="reste375"><div class="bar375"><h4 id="nRest375"></h4><div class="tris375" role="group" aria-label="${t375('Trier la pile')}">${Object.entries(TRIS375).map(([k, v]) => `<button type="button" data-tri375="${k}">${t375(v)}</button>`).join('')}</div>
      ${n > 24 ? `<input class="fld" id="q375" type="search" autocomplete="off" placeholder="${t375('Chercher dans la pile')}" aria-label="${t375('Chercher dans la pile')}">` : ''}</div><div id="rest375"></div></section></div>`, 'pile375');
  document.documentElement.classList.add('pile375on'); peindre375();
}
/* pile changée ailleurs (↶, synchronisation) pendant que l'écran est ouvert ; appelée par reads338 (js/97_v338.js) */
const etat375 = P => P.map(b => b.id + (rang367(b) != null ? '*' : '')).join();
function suivre375() { if (!P375.drag && ouvert375() && P375.vu !== etat375(pile338())) peindre375(); }
function peindre375() {
  if (!ouvert375()) return; const P = pile338(); P375.vu = etat375(P); const S = choisis375(P), all = P.filter(b => !S.includes(b)), R = P375.q ? all.filter(b => matchQ(b, P375.q)) : all;
  const cell = (b, k, i) => `<button type="button" class="c375" data-${k}375="${esc(b.id)}" title="${esc(nom375(b))}" aria-label="${i ? i + '. ' : ''}${esc(nom375(b))} : ${t375(i ? 'retirer de « À lire ensuite »' : 'ajouter à « À lire ensuite »')}">${coverHTML(b, 'cover', true)}${i ? `<em>${i}</em>` : ''}</button>`;
  $('#nSel375').innerHTML = `${t375('À lire ensuite')} (${S.length}) ${S.length ? `<small>${vt345('Touchez pour retirer, glissez pour déplacer.', 'Touche pour retirer, glisse pour déplacer.')}</small><button type="button" class="linkbtn20" id="vide375">${t375('Tout retirer')}</button>` : ''}`;
  $('#sel375').innerHTML = S.map((b, i) => cell(b, 'ote', i + 1)).join('') || `<p class="hint">${vt345('Touchez en dessous le livre que vous voulez lire en premier, puis le suivant.', 'Touche en dessous le livre que tu veux lire en premier, puis le suivant.')}</p>`;
  $('#nRest375').textContent = `${t375('Le reste de la pile')} (${all.length})`;
  $$('#pile375 [data-tri375]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.tri375 === tri375())));
  $('#rest375').innerHTML = groupes375(R).map(g => `${g.t ? `<div class="gh375"><b data-no-i18n>${esc(g.t)}</b>${g.s && !P375.q ? `<button type="button" class="btn s sm" data-serie375="${esc(g.s)}">＋ ${t375('Toute la série')} (${g.L.length})</button>` : ''}</div>` : ''}<div class="g375">${g.L.map(b => cell(b, 'add')).join('')}</div>`).join('')
    || `<p class="hint">${t375(P375.q ? 'Aucun livre trouvé dans la pile.' : 'Toute la pile est rangée.')}</p>`;
  fillImgs360($('#sel375')); fillImgs360($('#rest375'));
}
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t) return;
  if (t.closest('#rvRange375,[data-range375]')) { e.preventDefault(); return ouvrir375(); }
  if (!t.closest('#modal') || !ouvert375()) return;
  if (t.closest('#fin375')) { closeModal(); return reads327(); }
  if (Date.now() < P375.quiet) { P375.quiet = 0; return; } // clic qui suit un glisser
  const S = choisis375(), ajoute = async L => { await choisir375([...S, ...L]); const s = $('#sel375'); if (s) s.scrollTop = s.scrollHeight; };
  let x;
  if ((x = t.closest('[data-add375]'))) { const C = $$('#rest375 [data-add375]'), i = C.indexOf(x), b = books.find(y => y.id === x.dataset.add375), clavier = e.detail === 0; if (!b) return;
    ajoute([b]); if (clavier) { const N = $$('#rest375 [data-add375]'); (N[Math.min(i, N.length - 1)] || $('#fin375')).focus({preventScroll: true}); } return; }
  if ((x = t.closest('[data-serie375]'))) { const L = pile338().filter(b => rang367(b) == null && (norm(b.series) || String(b.series || '').trim()) === x.dataset.serie375).sort(vol375); return void ajoute(L); }
  if ((x = t.closest('[data-ote375]'))) return void choisir375(S.filter(b => b.id !== x.dataset.ote375));
  if (t.closest('#vide375')) return void choisir375([]);
  if ((x = t.closest('[data-tri375]'))) { localStorage.setItem('scanly_pile375', x.dataset.tri375); peindre375(); $('.reste375').scrollTop = 0; }
});
document.addEventListener('input', e => { if (e.target && e.target.id === 'q375') { P375.q = e.target.value.trim(); peindre375(); } });
/* clavier : flèches sur une couverture choisie = déplacer */
document.addEventListener('keydown', async e => {
  const c = e.target && e.target.closest && e.target.closest('[data-ote375]'), d = {ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1}[e.key]; if (!c || !d) return;
  e.preventDefault(); e.stopImmediatePropagation(); const id = c.dataset.ote375; await deplacer375(id, choisis375().findIndex(b => b.id === id) + d);
  const n = $$('#sel375 [data-ote375]').find(x => x.dataset.ote375 === id); if (n) n.focus();
}, true);
async function deplacer375(id, j) { const S = choisis375(), i = S.findIndex(b => b.id === id); if (i < 0 || j < 0 || j >= S.length || i === j) return; S.splice(j, 0, S.splice(i, 1)[0]); await choisir375(S); }

/* ---------- Glisser une couverture choisie : souris tout de suite, doigt après un appui long (sinon la zone défile) ---------- */
function prend375(D) {
  D.on = true; D.cells = [...D.box.children]; D.i = D.j = D.cells.indexOf(D.c); D.s0 = D.box.scrollTop;
  D.R = D.cells.map(c => { const r = c.getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2}; });
  D.c.classList.add('tenu375'); D.box.classList.add('glisse375'); if (D.tactile && navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
  const pas = () => { if (P375.drag !== D) return; if (!D.c.isConnected) return lache375(false);
    const r = D.box.getBoundingClientRect(), v = D.y < r.top + 24 ? -7 : D.y > r.bottom - 24 ? 7 : 0; if (v) { D.box.scrollTop += v; suit375(D); } D.raf = requestAnimationFrame(pas); };
  D.raf = requestAnimationFrame(pas);
}
function suit375(D) {
  const ds = D.box.scrollTop - D.s0, dx = D.x - D.x0, dy = D.y - D.y0 + ds, x = D.R[D.i].x + dx, y = D.R[D.i].y + dy; let m = Infinity;
  D.R.forEach((p, k) => { const d = Math.hypot(p.x - x, p.y - y); if (d < m) { m = d; D.j = k; } });
  D.cells.forEach((c, k) => { if (k === D.i) { c.style.transform = `translate(${dx}px,${dy}px) scale(1.12)`; return; }
    const n = k > D.i && k <= D.j ? k - 1 : k < D.i && k >= D.j ? k + 1 : k; c.style.transform = n === k ? '' : `translate(${D.R[n].x - D.R[k].x}px,${D.R[n].y - D.R[k].y}px)`; });
}
function lache375(ok) {
  const D = P375.drag; if (!D) return; P375.drag = null; clearTimeout(D.t); cancelAnimationFrame(D.raf); if (!D.on) return; P375.quiet = Date.now() + 400;
  if (ok && D.j !== D.i) return void deplacer375(D.c.dataset.ote375, D.j).then(() => {});
  D.cells.forEach(c => { c.style.transform = ''; }); D.c.classList.remove('tenu375'); D.box.classList.remove('glisse375');
}
document.addEventListener('pointerdown', e => {
  const c = e.target && e.target.closest && e.target.closest('[data-ote375]'); if (!c || P375.drag || (e.pointerType === 'mouse' && e.button)) return;
  const D = P375.drag = {c, box: c.parentElement, p: e.pointerId, tactile: e.pointerType !== 'mouse', x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, on: false};
  if (D.tactile) D.t = setTimeout(() => { if (P375.drag === D) prend375(D); }, 230);
});
document.addEventListener('pointermove', e => {
  const D = P375.drag; if (!D || e.pointerId !== D.p) return; D.x = e.clientX; D.y = e.clientY;
  if (!D.on) { if (Math.hypot(D.x - D.x0, D.y - D.y0) < 7) return; if (D.tactile) return lache375(false); prend375(D); }
  suit375(D);
});
document.addEventListener('pointerup', e => { if (P375.drag && e.pointerId === P375.drag.p) lache375(true); });
document.addEventListener('pointercancel', e => { if (P375.drag && e.pointerId === P375.drag.p) lache375(false); });
document.addEventListener('touchmove', e => { if (P375.drag && P375.drag.on && e.cancelable) e.preventDefault(); }, {passive: false});
document.addEventListener('contextmenu', e => { if (e.target && e.target.closest && e.target.closest('.c375')) e.preventDefault(); });
document.addEventListener('dragstart', e => { if (e.target && e.target.closest && e.target.closest('.c375')) e.preventDefault(); });

/* ---------- Styles (rem) ---------- */
{ const st = document.createElement('style'); st.id = 'css375';
  st.textContent = `#rvRange375{width:100%;min-height:48px;margin:2px 0 6px}@media(min-width:561px){#rvRange375{width:auto;padding-inline:22px}}
html.pile375on #undo{display:none!important}
.rest375h{margin:14px 0 8px;font:700 .875rem var(--fT)}
.rest375{display:flex;gap:6px;overflow:hidden;cursor:pointer;align-items:center}.rest375 .cover{flex:none;width:44px;height:66px;margin:0}.rest375 span{flex:none;font-weight:700;padding:0 6px}
.rest375 .cover *{pointer-events:none}
.mbox.pile375{width:min(1180px,100%);max-width:none;height:min(900px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden}
#pile375{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}
#pile375 h4{margin:0;font:700 .9375rem var(--fT);display:flex;align-items:center;gap:2px 10px}#pile375 .sel375 h4{min-height:44px}#nRest375,#nSel375{flex:none}#pile375 h4 small{flex:1;font:400 .75rem var(--fB);color:var(--slate)}#pile375 h4 .linkbtn20{margin-left:auto;flex:none}
.sel375{flex:none;display:flex;flex-direction:column;max-height:36%;padding:8px 14px;border-bottom:2px solid var(--gold);background:rgba(184,145,58,.1)}
#sel375{overflow-y:auto;padding:8px 4px 4px 8px;margin:0 -4px 0 -8px}#sel375 .hint{grid-column:1/-1;margin:4px 0}
.reste375{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 14px calc(16px + env(safe-area-inset-bottom))}
.bar375{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-bottom:10px}.tris375{display:flex;flex-wrap:wrap;gap:8px}
.tris375 button{min-height:44px;padding:0 14px;border:1px solid var(--gold);border-radius:999px;background:none;color:inherit;font:600 .8125rem var(--fB);cursor:pointer}.tris375 [aria-pressed=true]{background:var(--gold);color:#0B1F44}
.bar375 .fld{flex:1;min-width:180px;max-width:360px}
.gh375{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;margin:10px 0 6px}
.g375{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:10px}#sel375{grid-template-columns:repeat(auto-fill,minmax(54px,1fr))}
@media(min-width:700px){.g375{grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:12px}#sel375{grid-template-columns:repeat(auto-fill,minmax(78px,1fr))}}
.c375{position:relative;display:block;min-width:0;padding:0;border:0;background:none;color:inherit;cursor:pointer;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.c375 .cover{display:block;box-sizing:border-box;width:100%;min-width:0;max-width:none;height:auto;aspect-ratio:2/3;object-fit:cover;margin:0;pointer-events:none;overflow:hidden}
.c375 img.cover,.rest375 img.cover{padding:0;background:none;border-radius:4px}
.c375 .phc{display:flex;padding:8px 5px!important}.c375 .pht{font-size:.6875rem;overflow-wrap:anywhere}.c375 .phv{font-size:1.75rem;padding:1px 6px;margin:3px auto}.c375 .phs{display:none}.c375 .pha{font-size:.625rem}
#sel375 .pht{font-size:.5625rem}#sel375 .phv{font-size:1.25rem}#sel375 .pha{display:none}
.rest375 .phc{padding:5px 3px!important}.rest375 .pht{font-size:.5rem;overflow-wrap:anywhere}.rest375 .phv{font-size:1rem;padding:0 4px;margin:2px auto}.rest375 :is(.phs,.pha){display:none}
.c375:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.c375 em{position:absolute;top:-7px;left:-7px;min-width:24px;height:24px;padding:0 5px;box-sizing:border-box;border-radius:12px;background:var(--gold);color:#0B1F44;font:700 .8125rem/24px var(--fB);text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.35)}
.glisse375 .c375{transition:transform .15s}.glisse375 .tenu375{transition:none;z-index:3;filter:drop-shadow(0 8px 14px rgba(0,0,0,.4))}
@media(prefers-reduced-motion:reduce){.glisse375 .c375{transition:none}}
@media(max-height:500px){#pile375{flex-direction:row}.sel375{width:38%;max-height:none;border-bottom:0;border-right:2px solid var(--gold)}.bar375{flex-wrap:nowrap;margin:0}#nRest375{display:none!important}.tris375{flex-wrap:nowrap}.bar375 .fld{min-width:90px}.gh375{margin:0}.reste375{padding-top:4px}.reste375 .g375{grid-template-columns:repeat(auto-fill,minmax(70px,1fr))}#nSel375 small{display:none}}`;
  document.head.appendChild(st); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') {
  const lect = async () => { closeModal(); setView('reads'); await new Promise(r => setTimeout(r, 300)); };
  const ecran = async () => { await lect(); if (pile338().length > 1) { ouvrir375(); H51.modal = true; await new Promise(r => setTimeout(r, 300)); } };
  sujet51('read', {k375: true, v: ['3.75'], t: 'Ranger ma pile à lire', s: 'Toucher les couvertures dans l’ordre voulu',
    kw: 'pile a lire ranger ordre reordonner prochaine lecture couverture serie choisir suivant fleche glisser',
    steps: [
      {x: '« Mes lectures » › « Ranger ma pile » ouvre toutes les couvertures de votre pile à lire.', prep: lect, sel: ['#rvRange375', '#rvPal338', '#v-reads']},
      {x: 'Touchez les livres dans l’ordre où vous voulez les lire : 1, 2, 3… « ＋ Toute la série » ajoute tous les tomes dans l’ordre. Le reste de la pile n’a pas besoin d’être rangé.', prep: ecran, sel: ['#rest375', '#rvPal338', '#v-reads']},
      {x: 'En haut, touchez un livre pour le retirer. Pour le déplacer, glissez-le (sur iPhone et iPad, gardez d’abord le doigt appuyé). Tout est enregistré aussitôt.', prep: ecran, sel: ['.sel375', '#rvPal338', '#v-reads']}]});
}
