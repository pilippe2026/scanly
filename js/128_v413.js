/* =====================================================================
   SCANIBOOK V4.13 – PRÊTS ET EMPRUNTS AU MÊME ENDROIT
   L'onglet « Prêts » devient « Prêts et emprunts » (iPhone : #tabs29, Mac / PC : #viewSeg, raccourci P).
   Sa fenêtre a deux parties :
   - Livres prêtés (b.loanTo…) : Relancer, ✓ Rendu ;
   - Emprunts en médiathèque (b.lib338, js/97_v338.js ; auparavant dans « Mes lectures ») : ✓ Rendu, ＋3 semaines, Nouvel emprunt.
   Toucher un livre ouvre sa fiche. La pastille rouge compte les retards des deux (updateLoanDot29, js/10_v229.js).
   Aucune donnée modifiée : mêmes champs qu'avant.
   ===================================================================== */
'use strict';
const byDue413 = f => (a, b) => (f(a) || '9999').localeCompare(f(b) || '9999');
function row413(b, late, info, btns) {
  return `<div class="loan29${late ? ' late' : ''}" data-id="${esc(b.id)}"><button type="button" class="lo413" data-l29open="${esc(b.id)}"><span class="lc">${coverHTML(b)}</span>
    <span class="lt"><b data-no-i18n>${esc(dispTitle(b))}</b><small>${info}</small></span></button><div class="la">${btns}</div></div>`;
}
function body413() {
  const P = books.filter(isLoaned).sort(byDue413(b => b.loanDue)), E = books.filter(libOn338).sort(byDue413(b => b.lib338.due));
  if (!P.length && !E.length) return vide425('Aucun prêt ni emprunt', 'Notez un livre emprunté en médiathèque. Pour prêter un des vôtres : ouvrez sa fiche et renseignez « Prêté à ».', 'loan');
  const when = (late, d) => d ? ` · ${late ? '⚠️ ' + T28('en retard depuis le') : T28('à rendre le')} ${esc(fmtD(d))}` : '';
  const pr = P.map(b => { const late = isLate(b); return row413(b, late, `<span data-no-i18n>${esc(b.loanTo || '?')}</span>${when(late, b.loanDue)}`,
    `<button type="button" class="btn ${late ? 'g' : 's'} sm" data-l29rem="${esc(b.id)}">${T28('Relancer')}</button><button type="button" class="btn s sm" data-l29ret="${esc(b.id)}">✓ ${T28('Rendu')}</button>`); }).join('');
  const em = E.map(b => { const late = libLate338(b); return row413(b, late, `<span data-no-i18n>${esc(b.lib338.n || T28('Médiathèque'))}</span>${when(late, b.lib338.due)}`,
    `<button type="button" class="btn ${late ? 'g' : 's'} sm" data-libret338="${esc(b.id)}">✓ ${T28('Rendu')}</button><button type="button" class="btn s sm" data-libext338="${esc(b.id)}">＋3 ${T28('sem.')}</button>`); }).join('');
  return `<section id="pret413"><h4>${T28('Livres prêtés')} <span class="badge">${P.length}</span></h4>${pr || `<p class="hint">${T28('Aucun livre prêté. Pour prêter un livre : ouvrez sa fiche et renseignez « Prêté à ».')}</p>`}</section>
    <section id="emp413"><h4>🏛️ ${T28('Emprunts en médiathèque')} <span class="badge">${E.length}</span></h4>${em || `<p class="hint">${T28('Notez ici les livres empruntés : ils entrent dans vos lectures sans être rangés dans vos meubles.')}</p>`}
      <button type="button" class="btn s" id="libNew413">＋ ${T28('Nouvel emprunt')}</button></section>`;
}
function openLoans29(ok) {
  if (ok !== true && kid337()) { parent337('Réservé aux parents').then(v => { if (v) openLoans29(true); }); return; } // V4.25
  openModal(`<div class="dhead"><h3>${T28('Prêts et emprunts')}</h3><button class="x" data-close>×</button></div><div class="mbody" id="loans413">${body413()}</div>`, 'sm');
}
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t || !t.closest('#loans413')) return;
  const id = k => { const el = t.closest(`[data-${k}]`); return el && books.find(x => x.id === el.dataset[k]); };
  /* la fenêtre reste ouverte à la même hauteur : on rend souvent plusieurs livres à la suite */
  const done = async (b, msg) => { await saveBook(b); try { renderAll(); } catch (er) { console.warn('SCANIBOOK V4.13', er); }
    if ($('#v-reads')?.classList.contains('on')) reads327();
    const m = $('#loans413'); if (m) m.innerHTML = body413(); toast(msg, 2500); };
  let b;
  if (t.closest('#libNew413')) { closeModal(); return openBook(newBook({caseId: null, lib338: {n: lastLib338(), d: today(), due: addDays(today(), 21)}}), true); }
  if ((b = id('l29open'))) { closeModal(); return openBook(b.id); }
  if ((b = id('l29rem'))) { closeModal(); return openLoanRemind27(b); }
  if ((b = id('l29ret'))) { returnLoan(b); return done(b, T28('Prêt rendu') + ' : ' + dispTitle(b)); }
  if ((b = id('libret338'))) { b.lib338 = {...b.lib338, ret: today()}; return done(b, T28('Emprunt rendu') + ' : ' + dispTitle(b)); }
  if ((b = id('libext338'))) { b.lib338 = {...b.lib338, due: addDays(b.lib338.due && b.lib338.due > today() ? b.lib338.due : today(), 21)}; return done(b, T28('À rendre le') + ' ' + fmtD(b.lib338.due)); }
});

/* ---------- Styles (tailles en rem) ---------- */
{ const st = document.createElement('style'); st.id = 'css413';
  st.textContent = `#loans413 h4{margin:0 0 4px;font-size:1rem}#loans413 section+section{margin-top:22px}#loans413 .loan29{gap:8px}
#loans413 .lo413{flex:1;min-width:0;display:flex;gap:12px;align-items:center;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
#loans413 .lc,#loans413 .lt{display:block}#loans413 .lt b{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}#loans413 .lt small{display:block;font-size:.8125rem}
#libNew413{margin-top:12px}#tabs29 button span{white-space:nowrap;font-size:min(.6563rem,3.3vw)}`;
  document.head.appendChild(st); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') {
  const prep = async () => { openLoans29(); if (typeof H51 !== 'undefined') H51.modal = true; await new Promise(r => setTimeout(r, 300)); };
  sujet51('read', {k413: true, v: ['4.13'], t: 'Prêts et emprunts en médiathèque', s: 'Tout ce qui est à rendre, au même endroit',
    kw: 'pret preter emprunt emprunter mediatheque bibliotheque rendre retour retard relancer prolonger semaines onglet',
    steps: [
      {x: '« Prêts et emprunts » réunit les livres que vous avez prêtés et ceux que vous avez empruntés en médiathèque. Les retards sont en rouge et comptés sur l’onglet. Touchez un livre pour ouvrir sa fiche.', prep, sel: ['#loans413', '#tabs29 [data-tab="loan"]', '[data-n355="loan"]']},
      {x: 'Livre prêté : « Relancer » prépare un message, « ✓ Rendu » termine le prêt. Emprunt : « ✓ Rendu », « ＋3 sem. » pour prolonger, « ＋ Nouvel emprunt » pour en noter un autre. Un rappel s’affiche 3 jours avant la date de retour.', prep, sel: ['#emp413', '#loans413']}]});
}
