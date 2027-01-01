/* =====================================================================
   LibraID V4.93 – DES MENUS RANGÉS
   Demande : « rationaliser le menu Plus », réunir « Ma famille » et « Famille et âge », et trouver un réglage facilement.
   1. « Ma famille » (menu Plus) = tout ce qui touche à la famille, à un seul endroit : lecteurs et âges, enfants et code parent
      (mode simple ou enfant, étagères masquées), partage entre appareils (avant : Famille et âge, Bibliothèque, Sauvegarde et synchronisation).
   2. Paramètres : 9 thèmes au lieu de 12, en groupes (SEC97, js/63_v297.js), et un champ « Chercher un réglage ».
   3. « Couvertures et fiches » : boutons rangés par sujet, et toutes les sources au même endroit (avant : trois thèmes différents).
   Les deux écrans sont UNE SEULE fenêtre (openSettings) : tous les réglages y sont toujours, avec leurs identifiants ; page493 montre l'un ou l'autre.
   RÈGLE : pour montrer un réglage depuis du code, page493(élément, true) ou settings51('#id') ; jamais « details.open = true » seul.
   ===================================================================== */
'use strict';
const t493 = s => (typeof T28 === 'function' ? T28(s) : s);
const P493 = {suite: 'set', retour: false};
const IC493 = (k, L) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${L[k]}</svg>`;

/* ---------- 1. Deux écrans : Paramètres et Ma famille ---------- */
/* montre l'écran qui contient cet élément ; ouvre = ouvre aussi son thème */
function page493(el, ouvre) {
  const d = el && el.closest && el.closest('details.sec29'), body = d && d.closest('.mbody'); if (!body || body.dataset.p493 === undefined) return;
  const p = d.classList.contains('fam97') ? 'fam' : 'set';
  if (ouvre && !d.open) d.open = true;
  if (body.dataset.p493 !== p) { body.dataset.p493 = p; const h = $('#mbox .dhead h3'); if (h) h.textContent = t493(p === 'fam' ? 'Ma famille' : 'Paramètres'); }
}
/* k : thème à ouvrir (mode, kids, share) ; sans k, les trois thèmes sont repliés et visibles d'un coup */
function openFamille493(k) {
  P493.suite = 'fam'; if (k !== undefined) localStorage.setItem('scanly_setsec97', 'v97' + k); else localStorage.removeItem('scanly_setsec97');
  if (k !== undefined) localStorage.setItem('scanly_setsec97t', String(Date.now()));
  try { openSettings(); } finally { P493.suite = 'set'; }
}
/* appelée à la fin d'openSettings (js/108_v352.js), quand tous les réglages sont en place */
function range493(body) {
  if (body.dataset.p493 !== undefined || !body.querySelector('.sec97')) return;
  sources493(body);
  const sec = k => body.querySelector(`details[data-k=v97${k}]`);
  // titres de groupes
  let g = ''; for (const d of SEC97) { const s = sec(d.k); if (!s || d.p === 'fam') continue; if (d.g && d.g !== g) { g = d.g; const h = document.createElement('h4'); h.className = 'g493'; h.textContent = t493(g); s.before(h); } }
  // « Ma famille » dans la liste des Paramètres : une porte vers le même écran, pas une copie
  const f = document.createElement('button'); f.type = 'button'; f.id = 'pFam493'; f.className = 'fam493';
  f.innerHTML = `<span class="i97">${IC493('mode', ICO97)}</span><span class="t97"><span class="step">${esc(t493('Ma famille'))}</span><small class="s97">${esc(t493('Lecteurs, enfants, partage entre appareils'))}</small></span><span class="ch493" aria-hidden="true">›</span>`;
  f.onclick = () => va493(body, 'fam'); sec('look').after(f);
  const r = document.createElement('button'); r.type = 'button'; r.id = 'pRet493'; r.className = 'lnk ret493'; r.hidden = true; r.textContent = '‹ ' + t493('Paramètres'); r.onclick = () => va493(body, 'set'); body.prepend(r);
  cherche493(body);
  // « Sauvegarde » : qui cherche ses livres sur un autre appareil trouve le chemin
  const sv = sec('save'); if (sv) { const p = document.createElement('p'); p.className = 'hint'; p.innerHTML = `${esc(t493('Pour retrouver la même bibliothèque sur un autre appareil :'))} <button type="button" class="lnk" id="pVers493">${esc(t493('Ma famille › Partager entre appareils'))}</button>`; sv.appendChild(p);
    p.querySelector('button').onclick = () => { va493(body, 'fam'); montre493(sec('share')); }; }
  const sh = sec('share'), pj = sh && sh.querySelector('#pJoin346'); if (pj && VENTE379) sh.querySelector('summary').nextElementSibling.after(pj);   // les deux boutons d'abord, le nom de l'appareil ensuite
  if (sh && typeof syncOn === 'function' && syncOn()) sh.querySelector('.s97').textContent = t493('Cet appareil est relié');
  body.dataset.p493 = P493.suite; if (P493.suite === 'fam') { const h = $('#mbox .dhead h3'); if (h) h.textContent = t493('Ma famille'); }
}
function va493(body, p) {
  body.querySelectorAll('details.sec29').forEach(d => { d.open = false; }); localStorage.removeItem('scanly_setsec97');
  body.dataset.p493 = p; const h = $('#mbox .dhead h3'); if (h) h.textContent = t493(p === 'fam' ? 'Ma famille' : 'Paramètres');
  const r = body.querySelector('#pRet493'); r.hidden = p !== 'fam'; body.scrollTop = 0; (p === 'fam' ? r : body.querySelector('#pFam493')).focus({preventScroll: p === 'fam'});
}
function montre493(d) { if (!d) return; page493(d); d.closest('.mbody').querySelectorAll('details.sec29').forEach(x => { if (x !== d) x.open = false; }); d.open = true; top455(d); }

/* ---------- 2. « Couvertures et fiches » : par sujet, puis les sources ---------- */
function sources493(body) {
  const S = body.querySelector('details[data-k=v97tools]'); if (!S) return;
  const q = s => body.querySelector(s), lab = s => q(s)?.closest('label'), bt = L => { const d = document.createElement('div'); d.className = 'btns'; L.filter(Boolean).forEach(x => d.appendChild(x)); return d; };
  const vieux = [...S.children].filter(c => c.tagName !== 'SUMMARY');
  const pose = (t, L) => { L = L.filter(x => x && (x.tagName !== 'DIV' || x.children.length)); if (!L.length) return; const h = document.createElement('div'); h.className = 'sub97'; h.textContent = t; S.append(h, ...L); };
  pose('Couvertures', [bt([q('#pCov'), q('#pCov21'), q('#pWeb80')]), q('#pCov75')]);
  pose('Fiches', [bt([q('#pEnr'), q('#pBib84')]), lab('#pIsbn322')]);
  pose('Tranches', [bt([q('#pStraight'), q('#pSharp49'), q('#pSize363')])]);
  pose('Dos et ISBN', [q('#pBack300')]);
  pose('Sources', [...(S.bnf493 || []), q('#gb69'), ...body.querySelectorAll('.src493')]); delete S.bnf493;
  // un bouton ajouté plus tard par une autre version n'est jamais perdu : il reste à la fin
  vieux.forEach(v => { if (v.children.length) S.appendChild(v); else v.remove(); });
}

/* ---------- 3. Chercher un réglage ---------- */
function cherche493(body) {
  const w = document.createElement('div'); w.id = 'rech493';
  w.innerHTML = `<input type="search" class="fld" id="rq493" placeholder="${esc(t493('Chercher un réglage'))}" aria-label="${esc(t493('Chercher un réglage'))}" autocomplete="off" autocapitalize="off" autocorrect="off" enterkeyhint="search"><div id="rr493" role="status"></div>`;
  body.prepend(w); const inp = w.firstChild, out = w.lastChild; let T = null;
  const texte = e => e.textContent.replace(/\s+/g, ' ').trim().replace(/^[^\p{L}\d«]+/u, '').replace(/[\s:…]+$/, '');
  const index = () => { const L = [];
    for (const d of SEC97) { const s = body.querySelector(`details[data-k=v97${d.k}]`); if (!s) continue; const nom = texte(s.querySelector('.step')), base = norm51(`${nom} ${texte(s.querySelector('.s97'))} ${d.kw || ''}`), vus = new Set();
      L.push({t: nom, nom: '', c: base, el: s, s, r: 0});
      s.querySelectorAll('.sub97,h4,button,label').forEach(e => { if (e.closest('summary,[hidden],[data-no-i18n],.famr339,.m491,#pCases,#pTheme,#pTrash') || e.style.display === 'none') return;
        const t = texte(e.querySelector(':scope b') && e.tagName === 'BUTTON' ? e.querySelector('b') : e); if (t.length < 4 || t.length > 110 || vus.has(t)) return; vus.add(t); L.push({t, nom, c: norm51(t), el: e, s, r: 1}); }); }
    return L; };
  const va = x => { inp.value = ''; dessine(); montre493(x.s); if (x.r) { for (let d = x.el.parentElement.closest('details'); d && d !== x.s; d = d.parentElement.closest('details')) d.open = true; x.el.scrollIntoView({block: 'center'}); x.el.classList.add('vu493'); setTimeout(() => x.el.classList.remove('vu493'), 2600); }
    const r = body.querySelector('#pRet493'); r.hidden = body.dataset.p493 !== 'fam'; };
  const dessine = () => { const m = norm51(inp.value).split(/\s+/).filter(Boolean); body.classList.toggle('ch493on', !!m.length); out.textContent = ''; if (!m.length) return;
    T = T || index(); const R = T.filter(x => m.every(k => (x.r ? x.c : ' ' + x.c).includes(x.r ? k : ' ' + k))).slice(0, 12);
    if (!R.length) { const p = document.createElement('p'); p.className = 'hint'; p.textContent = t493('Aucun réglage trouvé. Essayez un autre mot.'); out.appendChild(p); return; }
    R.forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.className = 'res493'; const n = document.createElement('b'), s = document.createElement('small'); n.textContent = x.t; s.textContent = x.nom; b.append(n, s); b.onclick = () => va(x); out.appendChild(b); }); };
  inp.addEventListener('input', dessine);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); out.querySelector('.res493')?.click(); } else if (e.key === 'Escape' && inp.value) { e.stopPropagation(); e.preventDefault(); inp.value = ''; dessine(); } });
}

/* ---------- Styles ---------- */
{ const s = document.createElement('style'); s.id = 'css493'; s.textContent = `
.g493{margin:10px 2px 0;font:700 .8125rem var(--fT);letter-spacing:.02em;color:var(--gold2)}.more325 .g493:first-child{margin-top:0}
.set97>.g493{margin:18px 2px 8px}
.set97[data-p493=set]>.fam97,.set97[data-p493=fam]>:not(.fam97):not(.ret493),.set97.ch493on>:not(#rech493){display:none!important}
.fam493{display:flex;align-items:center;gap:12px;width:100%;min-height:44px;margin:0 0 10px;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:var(--white);color:var(--navy);text-align:left;cursor:pointer;font:inherit}
.fam493:hover{border-color:var(--gold)}.fam493 .i97{width:34px;height:34px;flex:none;border-radius:10px;background:rgba(212,175,124,.18);color:var(--gold2);display:flex;align-items:center;justify-content:center}.fam493 .i97 .ico{width:21px;height:21px}
.fam493 .t97{flex:1;min-width:0}.fam493 .step{display:block;margin:0;font:700 .9375rem var(--fT)}.fam493 .s97{display:block;color:var(--slate);font-size:.7813rem;margin-top:1px}.fam493 .ch493{font-size:1.375rem;color:var(--gold2)}
html[data-mode29=dark] .fam493{background:#13244b}
.ret493{display:inline-flex;align-items:center;min-height:44px;margin:0 0 6px;padding:0 4px}.ret493[hidden]{display:none}
#rech493{margin:0 0 12px}#rech493 .fld{width:100%;min-height:44px;margin:0;font-size:1rem}
.res493{display:flex;flex-direction:column;align-items:flex-start;gap:1px;width:100%;min-height:48px;justify-content:center;margin-top:8px;padding:8px 14px;border:1px solid var(--line);border-radius:12px;background:var(--white);color:var(--navy);text-align:left;font:inherit;cursor:pointer}
.res493 b{font-size:.9375rem;font-weight:600}.res493 small{color:var(--slate);font-size:.7813rem}.res493:hover{border-color:var(--gold)}html[data-mode29=dark] .res493{background:#13244b}
.vu493{outline:3px solid var(--gold);outline-offset:3px;border-radius:8px}
/* iPhone couché : un groupe par colonne, tout visible sans défiler */
@media (orientation:landscape) and (max-height:500px){#mbox>.mbody.more325{grid-auto-flow:row dense;gap:6px 10px}.more325 .g493{margin:0 2px}.more325 :is(.g493,.sheet29-b){grid-column:1}.more325 :is(.b493,.b493~.sheet29-b){grid-column:2}
  .more325 .sheet29-b{padding:5px 12px;min-height:48px}.more325 .sheet29-b .si{width:34px;height:34px}.more325 .sheet29-b>span:last-child{min-width:0}.more325 .sheet29-b small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
html.kid337 .b493,html.ex444 .b493,html.ex444 #mo484Fam{display:none!important}`; document.head.appendChild(s); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('set', {k493: true, v: ['4.93'], t: 'Trouver un réglage', s: '« Ma famille », Paramètres en groupes, recherche',
  kw: 'chercher trouver reglage option menu plus parametres famille rangement recherche ou est', steps: [
    {x: 'Menu « Plus » › « Ma famille » : les lecteurs et leurs âges, les enfants et le code parent, et le partage entre appareils.', prep: async () => { if (kid337()) return; openFamille493(); H51.modal = true; await wait51(300); }, sel: ['#mbox', '#tabs29 [data-tab="more"]']},
    {x: 'Dans les Paramètres, tapez un mot dans « Chercher un réglage » (« sombre », « corbeille », « code »…), puis touchez le résultat : le réglage s’affiche, entouré.', prep: () => settings51('#rq493'), sel: ['#rech493', '#mbox']},
    {x: '« Couvertures et fiches » réunit ce qui corrige les couvertures, les fiches et les tranches, et les sources où LibraID cherche.', prep: () => settings51('#pCov'), sel: ['#pCov', '#mbox']}]});
