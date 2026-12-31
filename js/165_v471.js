/* LibraID V4.71 – Annuler un souhait : depuis l'onglet Séries (toucher le tome doré) et depuis la fiche du souhait.
   Le souhait va dans la corbeille et ↶ le remet : pas de fenêtre de confirmation pour un seul souhait. */
const retirer471 = ids => deleteBooks(ids, T28('Souhait retiré'), false);
function souhait471(id) {
  const b = books.find(x => x.id === id); if (!b || !b.wish) return;
  const k = norm(b.series), serie = books.filter(x => x.wish && x.series && norm(x.series) === k);
  const meme = serie.filter(x => Number(x.volume) === Number(b.volume)).map(x => x.id);   // souhaité deux fois : la case doit redevenir grise
  const tous = serie.length > meme.length ? 'Retirer les {0} souhaits de cette série' : '', dit = t => T28(t).replace('{0}', serie.length);
  openModal(`<div class="dhead"><h3>${esc(T28('Votre souhait'))}</h3><button class="x" data-close>×</button></div><div class="mbody" id="m471">
    <b data-no-i18n>${esc(dispTitle(b))}</b>${b.author ? `<div class="hint" data-no-i18n>${esc(b.author)}</div>` : ''}
    <button type="button" class="btn p" data-a471="moins">${esc(T28('Retirer des souhaits'))}</button>
    <button type="button" class="btn s" data-a471="fiche">${esc(T28('Voir la fiche'))}</button>
    <button type="button" class="btn s" data-a471="achat">${esc(T28("Je l'ai acheté"))}</button>
    ${tous ? `<button type="button" class="lnk" data-a471="serie">${esc(dit(tous))}</button>` : ''}</div>`, 'sm');
  $('#m471').onclick = async e => {
    const a = e.target.closest('[data-a471]'); if (!a) return; const q = a.dataset.a471;
    if (q === 'achat') return openWishPurchase18(b);
    if (q === 'serie' && !await ask312(dit(tous + ' ?'), {danger: false, ok: 'Retirer'})) return;
    closeModal();
    if (q === 'fiche') return openBook(id);
    await retirer471(q === 'serie' ? serie.map(x => x.id) : meme);
  };
}
/* fiche d'un souhait : « Je l'ai acheté » et « Retirer des souhaits » tout de suite sous le livre, sans faire défiler */
ficheApres((b, isNew) => { const x = typeof b === 'object' ? b : books.find(o => o.id === b), q = $('#dBody .fiche-quick20'), top = $('#dBody .det-top'); if (!isNew && x && x.wish && q && top) top.after(q); });
{ const s = document.createElement('style'); s.id = 'css471'; s.textContent = '#m471{display:grid;gap:10px;align-content:start}#m471 button{min-height:44px;justify-content:center}'; document.head.appendChild(s); }

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') sujet51('read', {k471: true, v: ['4.71'], t: 'Annuler un souhait', s: 'Depuis l’onglet Séries ou la fiche',
  kw: 'souhait annuler enlever retirer supprimer deselectionner liste envie serie tome', steps: [
    {x: 'Onglet Séries : touchez un tome doré, puis « Retirer des souhaits ». Le tome redevient gris, « manquant », et le livre fantôme quitte l’étagère.', prep: () => view51('series'), sel: ['#v-series .vol.wish', '#v-series']},
    {x: 'Dans la fiche d’un souhait, le bouton « Retirer des souhaits » fait la même chose. Un geste de trop ? ↶ le remet, et il reste 30 jours dans la corbeille.', prep: () => view51('wish'), sel: ['#v-wish']}]});
if (typeof visite41 === 'function') visite41(S => { const v = S.find(s => s && s.s366); if (v && !v.s471) { v.s471 = true; v.x = T28(v.x) + ' ' + T28('Un souhait se retire en touchant son tome doré.'); } return S; });
