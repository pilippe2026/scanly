/* =====================================================================
   SCANIBOOK V2.78 – TOUS LES OUTILS DANS LE LIVRE 3D, FICHE PLUS CLAIRE
   1. Sous le livre, en haut de la fiche, un texte discret indique qu'il faut toucher le livre
      pour ses outils (le texte lui-même ouvre aussi le livre 3D).
   2. Un 3e bouton « Notice » rejoint « Tranche » et « Couverture » sous le livre 3D :
      Scanner le code-barres, Mettre à jour depuis l'ISBN, Compléter depuis les bases de livres,
      Choisir une édition, Vérifier avec la BnF, Compléter avec l'IA.
      Ces boutons disparaissent de la fiche (ils restent dans la page, invisibles, pour garder
      exactement leur fonctionnement). Après un outil de notice, on reste sur la fiche pour
      vérifier puis Enregistrer. Sur téléphone, les 3 boutons passent en « icône au-dessus
      du texte » : même hauteur qu'avant, le livre garde sa taille.
   3. Les informations du livre sont regroupées plus logiquement :
      Identification (titre, auteur, série, tome, ISBN) · Édition et classement (type, genre,
      éditeur, année, pages, prix) · Lecture (statut, lu le, suivi, étiquettes) ·
      Rangement (meuble, étagère, position, format, couleur de tranche) · Prêt · Notes.
      Les champs gardent leurs identifiants : lecture et enregistrement inchangés.
   Aucun calque ni animation en plus (mode économie V2.52 respecté).
   ===================================================================== */
'use strict';
const NOTICE78 = ['#bScanIsbn', '#bIsbnUpd', '#bGB', '#bEdition', '#bBnf', '#bAI'];
const LAB78 = {bScanIsbn: 'Scanner le code-barres', bIsbnUpd: 'Mettre à jour depuis l’ISBN', bGB: 'Compléter depuis les bases de livres', bEdition: 'Choisir une édition', bBnf: 'Vérifier avec la BnF', bAI: 'Compléter avec l’IA (résumé, prix…)'};
TOOLS58.notice = NOTICE78.slice();
Object.assign(ICON60, {
  notice: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 12h6M9 15h4"/>',
  isbn: '<path d="M4 5v14M7 5v14M10 5v14M14 5v14M16 5v14M20 5v14"/>',
  upd: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>',
  gb: '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
  edition: '<path d="M12 3l9 5l-9 5l-9-5z"/><path d="M3 13l9 5l9-5"/>',
  bnf: '<path d="M3 10l9-6l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
});
Object.assign(IC60, {bScanIsbn: 'isbn', bIsbnUpd: 'upd', bGB: 'gb', bEdition: 'edition', bBnf: 'bnf', bAI: 'ident'});

/* ---------- 2. Trois boutons sous le livre 3D : Tranche, Couverture, Notice ---------- */
toolsHTML58 = function () {
  const ry = ((Z56.ry % 360) + 360) % 360, side = Math.sin(ry * Math.PI / 180) > .7;
  const tab = (key, title, icon) => ids60(key).length
    ? `<button type="button" class="z60-tab${key !== 'notice' && (key === 'spine') === side ? ' face60' : ''}" data-grp60="${key}" aria-haspopup="menu" aria-expanded="false">${svg60(icon)}<span>${esc(T28(title))}</span><b class="z60-car" aria-hidden="true">▾</b></button>` : '';
  const t = tab('spine', 'Tranche', 'spine') + tab('cover', 'Couverture', 'cover') + tab('notice', 'Notice', 'notice');
  const n = (t.match(/z60-tab/g) || []).length;
  return t ? `<div class="z58-tools z60-tools${n > 2 ? ' z78-3' : ''}" role="toolbar" aria-label="Outils"><div class="z60-menu" role="menu" hidden></div><div class="z60-tabs">${t}</div></div>` : '';
};
{ const before = openMenu60;
  openMenu60 = function (tabBtn) {
    const r = before.apply(this, arguments);
    if (tabBtn && tabBtn.dataset.grp60 === 'notice') {
      const m = $('#zoom55 .z60-menu'), mt = m && m.querySelector('.z60-mt');
      if (mt) mt.textContent = T28('Compléter ou vérifier la notice');
      if (m) m.querySelectorAll('.z60-item').forEach(it => { const s = it.querySelector('span'), l = LAB78[it.dataset.t58]; if (s && l) s.textContent = T28(l); });
    }
    return r;
  }; }
/* outil de notice : on reste ensuite sur la fiche (vérifier puis Enregistrer), sans revenir au livre 3D.
   Enregistré après celui de la V2.63 : il annule son « retour au livre 3D ». */
window.addEventListener('click', e => {
  const it = Z55.open && e.target.closest && e.target.closest('#zoom55 .z60-item'); if (!it) return;
  const id = it.dataset.t58; if (!NOTICE78.includes('#' + id)) return;
  if (typeof Z63 !== 'undefined') { Z63.ret = false; Z63.rot = null; }
  const msg = {bGB: 'Recherche dans les bases de livres…', bAI: 'Demande à l’IA…', bIsbnUpd: 'Recherche avec l’ISBN…'}[id];
  if (msg) toast(T28(msg), 3500);
  if (id === 'bIsbnUpd') setTimeout(() => { const f = $('#dBody #eIsbn'); if (f) { const d = f.closest('details'); if (d) d.open = true; f.scrollIntoView({block: 'center', behavior: 'smooth'}); } }, 80);
}, true);

/* ---------- 1. Texte discret sous le livre de la fiche ---------- */
function hint78() {
  const v = $('#dBody #b3v'); if (!v || (v.parentNode && v.parentNode.classList.contains('bk78'))) return;
  const w = document.createElement('div'); w.className = 'bk78';
  v.parentNode.insertBefore(w, v); w.appendChild(v);
  const p = document.createElement('p'); p.className = 'tap78'; p.id = 'tap78';
  p.setAttribute('role', 'button'); p.tabIndex = 0;
  p.title = T28('Outils tranche, couverture et notice');
  p.textContent = T28(IS_TOUCH ? 'Touchez le livre pour ses outils' : 'Cliquez sur le livre pour ses outils');
  p.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (!Z55.open) openZoom55(); });
  p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!Z55.open) openZoom55(); } });
  w.appendChild(p);
}

/* ---------- 3. Informations du livre regroupées ---------- */
function cell78(id) {
  const el = $('#dBody #' + id); if (!el) return null;
  const c = el.parentElement;
  if (c && c.parentElement && /\bg[23]\b/.test(c.parentElement.className)) return c;
  const lab = el.previousElementSibling, d = document.createElement('div');   // Titre, Auteur : label + champ directement dans la rubrique
  el.parentNode.insertBefore(d, el); if (lab && lab.tagName === 'LABEL') d.appendChild(lab); d.appendChild(el);
  return d;
}
function grid78(cls, ids) {
  const g = document.createElement('div'); g.className = cls;
  ids.forEach(id => { const c = cell78(id); if (c) g.appendChild(c); });
  return g.children.length ? g : null;
}
function sec78(key, title, def) {
  const d = document.createElement('details'); d.className = 'fsec20'; d.dataset.sec = key; d.open = ficheSecOpen20(key, def);
  d.innerHTML = `<summary>${esc(T28(title))}</summary><div class="fsec20-body"></div>`;
  d.addEventListener('toggle', () => { FICHE_SEC20[key] = d.open; localStorage.setItem('scanly_fiche_sections', JSON.stringify(FICHE_SEC20)); });
  return d;
}
function reorg78() {
  const body = $('#dBody'), info = body && body.querySelector('details.fsec20[data-sec="info"]');
  if (!info || info.dataset.r78 || !$('#dBody #eTitle')) return; info.dataset.r78 = '1';
  const ib = info.querySelector('.fsec20-body'), place = body.querySelector('details.fsec20[data-sec="place"]'), pb = place && place.querySelector('.fsec20-body');
  const notice = ib.querySelector('.fsub20'), isbnBox = ib.querySelector('.isbnbox'), status = $('#dBody #isbnStatus19');
  /* Identification */
  const idn = [grid78('g1-78', ['eTitle']), grid78('g1-78', ['eAuthor']), grid78('g2', ['eSeries', 'eVol']), grid78('g2', ['eFormat323'])];
  /* Édition et classement */
  const ed = sec78('edit78', 'Édition et classement', true), eb = ed.querySelector('.fsec20-body');
  [grid78('g2', ['eType', 'eGenre']), grid78('g2', ['ePub', 'eYear']), grid78('g2', ['ePages', 'ePrice']), grid78('g3 dim313', ['eDimH', 'eDimL', 'eDimE'])].forEach(g => g && eb.appendChild(g));
  /* Lecture */
  let rd = body.querySelector('details.fsec20[data-sec="reading27"]');
  const st = grid78('g2', ['eStatus', 'eRead']);
  if (rd) {
    const s = rd.querySelector('summary'); if (s) s.textContent = T28('Lecture, suivi et étiquettes');
    let saved = {}; try { saved = JSON.parse(localStorage.getItem('scanly_fiche_sections') || '{}'); } catch (e) {}
    if (!('reading27' in saved)) rd.open = true;   // le statut y est maintenant : ouverte par défaut
  } else { rd = sec78('read78', 'Lecture', true); }
  if (st) rd.querySelector('.fsec20-body').prepend(st);
  /* Rangement */
  if (pb) {
    const g = [grid78('g3', ['eCase', 'eRow', 'ePos']), grid78('g2', ['eFmt', 'eColor'])];
    const s = place.querySelector('summary'); if (s) s.textContent = T28('Rangement');
    g.forEach(x => x && pb.appendChild(x));
  }
  /* rubrique Identification : l'ordre final */
  idn.forEach(g => g && ib.appendChild(g));
  if (status) ib.appendChild(status);
  if (isbnBox) {
    isbnBox.classList.add('ib78'); ib.appendChild(isbnBox);
    isbnBox.querySelectorAll('#bScanIsbn, #bIsbnUpd').forEach(b => b.classList.add('h78'));
    const h = isbnBox.querySelector('p.hint'); if (h) h.textContent = T28('Un ISBN valide lance tout seul la recherche (Google Books, Open Library, BnF). Pour scanner le code-barres, compléter ou vérifier la notice : touchez le livre en haut, puis « Notice ».');
  }
  if (notice) {
    const ref = notice.querySelector('p.hint'); if (ref) { ref.classList.add('ref78'); ib.appendChild(ref); }
    notice.classList.add('h78'); ib.appendChild(notice);   // boutons gardés, invisibles
  }
  const s = info.querySelector('summary'); if (s) s.textContent = T28('Identification');
  /* rubriques vides ou grilles laissées vides */
  [ib, pb].forEach(b => b && b.querySelectorAll('.g2, .g3').forEach(g => { if (!g.children.length) g.remove(); }));
  info.after(ed); ed.after(rd);
  if (place && rd !== place) rd.after(place);
}

{ const before = openBook;
  openBook = function () {
    const r = before.apply(this, arguments);
    try { reorg78(); } catch (e) { console.warn('SCANIBOOK V2.78 fiche', e); }
    try { hint78(); } catch (e) { console.warn('SCANIBOOK V2.78 aide livre', e); }
    return r;
  }; }

/* ---------- Styles ---------- */
(function () {
  const s = document.createElement('style'); s.id = 'css78';
  s.textContent = `
.bk78{display:flex;flex-direction:column;align-items:center;flex:none}
.tap78{margin:8px 0 0;max-width:170px;font:500 12px/1.3 var(--fB);color:var(--slate);opacity:.8;text-align:center;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.det-top.hero29 .tap78{color:#d9dfeb}
@media (min-width:901px){.det-top.hero29 .tap78{margin-top:14px}}
html.c53 .det-top.hero29 .bk78{width:104px}
html.c53 .det-top.hero29 .tap78{margin-top:2px;font-size:11px;max-width:104px}
.h78{display:none!important}
.ib78{margin-top:10px}
.fsub20.h78{display:none!important}
.ref78{margin:6px 0 0}
#isbnStatus19:empty{display:none}
@media (min-width:901px){.tap78{max-width:200px}}
#zoom55 .z58-tools.z60-tools.z78-3{max-width:580px}
#zoom55 .z78-3 .z60-tabs{gap:8px}
@media (max-width:520px){
  #zoom55 .z78-3 .z60-tab{flex-direction:column;gap:3px;min-height:56px;padding:6px 4px;font-size:13.5px}
  #zoom55 .z78-3 .z60-tab .z60-car{display:none}
  #zoom55 .z78-3 .z60-tab span{max-width:100%}
}
@media (max-height:500px){#zoom55 .z78-3 .z60-tab{flex-direction:row;min-height:44px;font-size:13.5px;padding:0 8px;gap:6px}#zoom55 .z78-3 .z60-tab .z60-car{display:none}}
`;
  document.head.appendChild(s);
})();

/* ---------- Aide intégrée ---------- */
const HIDN78 = NOTICE78.slice();
if (typeof themes51 === 'function') {
  const themesBefore78 = themes51;
  themes51 = function () {
    const T = themesBefore78(), all = T.flatMap(t => t.topics || []);
    /* les sujets qui montraient un bouton de notice dans la fiche ouvrent le livre 3D, liste « Notice » */
    for (const tp of all) for (const st of tp.steps || []) {
      const first = [].concat(st.sel || [])[0] || ''; if (!HIDN78.includes(first) || st.z78) continue;
      st.z78 = true; st.prep = () => zoomMenu62('notice'); st.sel = ['#zoom55 .z60-menu', '#zoom55 .z58-tools'];
      st.x = 'Touchez le livre en haut de la fiche, puis « Notice » : ' + String(st.x || '').replace(/^Dans la fiche, /, '');
      tp.v = [...new Set([...(tp.v || []), '2.78'])];
    }
    const st0 = T.find(t => t.k === 'start') || T[0];
    if (st0 && st0.topics && !all.some(p => p.k78)) {
      const i = st0.topics.findIndex(p => /zoom3d/.test(p.kw || ''));
      st0.topics.splice(i < 0 ? st0.topics.length : i + 1, 0, {k78: true, t: 'La fiche d’un livre', s: 'Outils dans le livre 3D, informations regroupées', v: ['2.78'],
        kw: 'fiche ouvrage notice outils livre 3d toucher isbn code barres scanner completer bases edition bnf ia identification edition classement lecture rangement statut',
        steps: [
          {x: 'Sous le livre, en haut de la fiche, un petit texte le rappelle : touchez le livre pour ouvrir ses outils (le texte l’ouvre aussi).', prep: () => fiche51('#tap78'), sel: ['#tap78', '#b3v']},
          {x: 'Sous le livre 3D, trois boutons : « Tranche », « Couverture » et « Notice ». « Notice » réunit Scanner le code-barres, Mettre à jour depuis l’ISBN, Compléter depuis les bases de livres, Choisir une édition, Vérifier avec la BnF et Compléter avec l’IA. Après ces outils, vous restez sur la fiche pour vérifier puis Enregistrer.', prep: () => zoomMenu62('notice'), sel: ['#zoom55 .z60-menu', '#zoom55 .z58-tools']},
          {x: 'Les informations sont regroupées : Identification (titre, auteur, série, tome, ISBN), Édition et classement (type, genre, éditeur, année, pages, prix), Lecture (statut, date de lecture, suivi, étiquettes), Rangement (meuble, étagère, position, format, couleur), puis Prêt et Notes.', prep: async () => { if (typeof Z55 !== 'undefined' && Z55.open) closeZoom55(); await fiche51('#eTitle'); }, sel: ['#dBody details[data-sec="info"]', '#drawer']}]});
    }
    return T;
  };
}
if (typeof steps41 === 'function') {
  const stepsBefore78 = steps41;
  steps41 = function () {
    const S = stepsBefore78.apply(this, arguments);
    const d = S.find(s => /fiche/i.test(s.t || '') || /fiche/i.test(s.x || ''));
    if (d && !/« Notice »/.test(d.x)) d.x += ' Dans la fiche, touchez le livre : ses outils « Tranche », « Couverture » et « Notice » (code-barres, compléter, BnF, IA) s’affichent dessous.';
    return S;
  };
}
