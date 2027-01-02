/* =====================================================================
   LibraID V4.33 – LA CARTE D'IDENTITÉ DU LIVRE
   1. Bouton doré « Carte d'identité » en haut de la fiche, sous le titre et l'auteur (mode lecture ; V4.56, avant : au milieu de « Ma lecture ») : une carte recto verso. Recto : couverture, « Né en … chez … »,
      signes particuliers, statut (« Adoré » = 5 étoiles, rien de plus à saisir). Verso : note, humeur en un mot, 3 citations
      choisies, dates, provenance, prêt.
      V4.57 : genre, étoiles et dates au recto, résumé au verso (4 lignes puis « Lire la suite ») ; les deux faces sont superposées
      dans la même case de grille : toujours la même taille, celle de la plus remplie. Ni genre ni résumé
      sur l'image partagée (le résumé est souvent le texte de l'éditeur).
   2. Image à partager (carrée 1080 × 1080 ou story 1080 × 1920), dessinée sur l'appareil. Jamais dessus : prêt, provenance,
      nom d'une personne, texte de la dédicace. L'avis (note, humeur, une citation) se retire d'une case. Couverture dessinée
      sauf case « Vraie couverture » (vrai472, V4.75). Coupée comme les autres partages : mode enfant, moins de 15 ans sans accord.
   3. Textes de la marque : dit433 (enregistrement), deja433 (doublon), but433 (objectif atteint).
   Stockage : carte433 = {h: humeur, q: [début des citations choisies], m: mot de l'étiquette (js/185_v501.js)}, propre à chaque lecteur (PK419, js/98_v339.js).
   ===================================================================== */
'use strict';
const t433 = (s, ...a) => a.reduce((r, v, i) => r.split('{' + i + '}').join(v), typeof T28 === 'function' ? T28(s) : s);
const e433 = (s, ...a) => esc(t433(s, ...a));
const C433 = {id: '', verso: false, lu: false, story: false, avis: true, url: '', n: 0, file: null};
const cleQ433 = q => String(q && q.t || '').slice(0, 80);

/* ---------- 1. Contenu de la carte ---------- */
function ne433(b) {
  const y = b.year ? String(b.year) : '', p = b.publisher || '';
  return y && p ? t433('Né en {0} chez {1}', y, p) : y ? t433('Né en {0}', y) : p ? t433('Né chez {0}', p) : '';
}
function signes433(b) {
  const E = b.ed338 || {}, n = timesRead338(b), L = [];
  if (E.ded) L.push(t433('Dédicacé')); if (E.first) L.push(t433('Première édition'));
  if (b.series && tome499(b)) L.push(t433('tome {0} de {1}', b.volume, b.series));
  if (n > 1) L.push(t433('lu {0} fois', n)); if (+b.pages >= 600) L.push(t433('{0} pages, un pavé', b.pages));
  const de = /^de/.test(document.documentElement.lang || ''), s = L.map((x, i) => i && !de ? x[0].toLowerCase() + x.slice(1) : x).join(', '); return s ? s[0].toUpperCase() + s.slice(1) : '';
}
/* « livre » = le vrai livre ; les champs de lecture viennent du lecteur actif */
function lire433(livre) {
  const b = vue419(livre), c = b.carte433 || {}, Q = b.quotes338 || [], note = note419(livre), choix = c.q || [];
  const pris = Q.filter(q => choix.includes(cleQ433(q))).slice(0, 3);
  return {b, note, humeur: c.h || '', Q, choix: pris.map(cleQ433), trois: pris.length ? pris : Q.slice(0, 3), statut: b.wish ? t433('Souhait') : note === 5 ? t433('Adoré') : t433(st327(b)),
    ne: ne433(b), signes: signes433(b)};
}
async function ecrire433(livre, o) {
  const c = Object.assign({}, vue419(livre).carte433, o); if (!c.h) delete c.h; if (!c.q || !c.q.length) delete c.q; if (!c.m) delete c.m;   // m : mot de l'étiquette (V5.01)
  setPerso419(livre, who339(), {carte433: Object.keys(c).length ? c : null}); await saveBook(livre);
}

/* genre dans la langue de l'application ; résumé : traduction déjà faite, sinon texte d'origine (aucun appel à l'IA) */
function genre433(b) { const g = String(b.genre || '').trim(), i = ['en', 'es', 'ko', 'de'].indexOf(lang99()), l = GENRE99[g.toLowerCase()]; return i >= 0 && l ? l[i] : g; }
const resume433 = b => String(b.description ? cachedDesc99(b, lang99()) ?? b.description : '').trim();

/* ---------- 2. La fenêtre ---------- */
const partage433 = () => !kid337() && !noc340();
const rang433 = (k, v) => v ? `<div><dt>${e433(k)}</dt><dd data-no-i18n>${v}</dd></div>` : '';
function recto433(d, livre) {
  const b = d.b, j = ms => ms ? esc(fmt327(new Date(ms).toLocaleDateString('sv-SE'))) : '';
  return `<div class="r433"><span class="cv433">${coverHTML(b)}</span><div class="tx433"><h4 data-no-i18n>${esc(dispTitle(b))}</h4>${b.author ? `<p data-no-i18n>${esc(b.author)}</p>` : ''}${genre433(b) ? `<p class="g433" data-no-i18n>${esc(genre433(b))}</p>` : ''}${b.wish ? '' : `<div class="n433"><span role="img" aria-label="${d.note}/5">${'★'.repeat(d.note)}<i>${'★'.repeat(5 - d.note)}</i></span></div>`}<span class="st433">${esc(d.statut)}</span></div></div>
    ${d.ne ? `<p class="ne433" data-no-i18n>${esc(d.ne)}</p>` : ''}
    <div class="bas501"><div><dl class="dt433">${rang433('Identifié le', j(livre.addedAt))}${rang433('Lu le', st327(b) === 'Lu' && b.readDate ? esc(fmt327(b.readDate)) : '')}</dl><dl>${rang433('Signes particuliers', esc(d.signes || ''))}${rang433('ISBN', esc(b.isbn || ''))}</dl></div>${place501(livre)}</div>`;
}
function verso433(d, livre) {
  const b = d.b, E = b.ed338 || {}, R = resume433(b);
  const Q = d.Q.map((q, i) => { const on = d.choix.includes(cleQ433(q));
    return `<button type="button" class="q433${on ? ' on' : ''}" data-q433="${i}" title="${e433('Citation préférée')}" aria-pressed="${on}"><span aria-hidden="true">${on ? '★' : '☆'}</span><span data-no-i18n>« ${esc(q.t.length > 180 ? q.t.slice(0, 180) + '…' : q.t)} »</span></button>`; }).join('');
  if (b.wish && !R && !Q && !E.prov) return `<p class="re433">${e433('Pas encore de résumé pour ce livre.')}</p>`;
  return `${R ? `<p class="lb433">${e433('Résumé')}</p><p class="re433${C433.lu ? ' lu' : ''}" id="re433" data-no-i18n>${esc(R)}</p><button type="button" class="ls433" id="ls433" aria-controls="re433" aria-expanded="${C433.lu}">${e433(C433.lu ? 'Replier' : 'Lire la suite')}</button>` : ''}
    ${b.wish ? '' : `<label for="hum433">${e433('Votre humeur en un mot')}</label><input class="fld" id="hum433" maxlength="24" autocomplete="off" value="${esc(d.humeur)}" placeholder="${e433('ex. bouleversant, trop long, cadeau parfait')}" data-no-i18n>`}
    ${Q ? `<p class="lb433">${e433('Vos citations préférées (3 au plus)')}</p>${Q}` : ''}
    <dl>${rang433('Provenance', esc(E.prov || ''))}${rang433('Prêté à', isLoaned(livre) ? esc(livre.loanTo || '?') + (livre.loanDue ? ' · ' + e433('retour le') + ' ' + esc(fmt327(livre.loanDue)) : '') : '')}</dl>`;
}
function dessine433() {
  const livre = books.find(x => x.id === C433.id), m = $('#carte433'); if (!livre || !m) return; const d = lire433(livre);
  const face = (v, l, h) => `<article class="c433${C433.verso === v ? '' : ' dos433'}"${C433.verso === v ? '' : ' aria-hidden="true"'} aria-label="${e433(l)}"><header><b>${e433('Carte d’identité')}</b><span data-no-i18n>LibraID</span></header>${h}</article>`;
  m.innerHTML = `<div class="f433">${face(false, 'Recto de la carte', recto433(d, livre))}${face(true, 'Verso de la carte', verso433(d, livre))}</div>
    <div class="btns"><button type="button" class="btn s" id="tour433">↻ ${e433(C433.verso ? 'Voir le recto' : 'Voir le verso')}</button>${partage433() ? `<button type="button" class="btn g" id="part433">${I424('cam')} ${e433('Partager la carte')}</button>` : ''}</div>`;
  const r = $('#re433'); if (r && !C433.lu && r.scrollHeight <= r.clientHeight + 1) $('#ls433').remove();   // résumé court : déjà entier
  pose501(livre);
}
function tete433(t) { return `<div class="dhead"><h3 id="h433">${e433(t)}</h3><button class="x" data-close aria-label="${e433('Fermer')}">×</button></div>`; }
function openCarte433(id) {
  C433.id = id; C433.verso = false; C433.lu = false; openModal(tete433('Carte d’identité') + '<div class="mbody" id="carte433"></div>', 'sm'); dessine433();
}

/* ---------- 3. L'image à partager ---------- */
/* V4.75 : vraie couverture. Carrée = envoi à un proche (envoi472) ; story = publication, dessinée sauf demande, le temps de la session */
const vrai472 = (story = C433.story) => story ? (C433.pub == null ? partage379() : C433.pub) : envoi472();
async function dessin433(livre, {story, avis, vrai = vrai472(story)}) {
  const d = lire433(livre), b = d.b, W = 1080, H = story ? 1920 : 1080, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  let im = vrai && b.cover && !/^§img:/.test(b.cover) ? await loadImg92(b.cover) : null;
  const S = 'Georgia, serif', F = 'system-ui, sans-serif';
  /* écrit t sur n lignes au plus (la dernière finit par …) et rend l'ordonnée suivante */
  const texte = (t, X, Y, larg, n, font, lh, col) => { x.font = font; x.fillStyle = col; let L = wrap92(x, t, larg);
    L = L.map(l => { if (x.measureText(l).width <= larg) return l; while (l.length > 2 && x.measureText(l + '…').width > larg) l = l.slice(0, -1); return l + '…'; });
    if (L.length > n) { L = L.slice(0, n); let l = L[n - 1]; while (l.length > 2 && x.measureText(l + '…').width > larg) l = l.slice(0, -1); L[n - 1] = l.replace(/[ ,.;:…]+$/, '') + '…'; }
    L.forEach((l, i) => x.fillText(l, X, Y + i * lh)); return Y + L.length * lh; };
  let ch = story ? 1330 : 880;   // story : hauteur ajustée au contenu (deux passes)
  const peindre = () => {
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#13213f'); g.addColorStop(1, '#2e4166'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const cx = 60, cw = W - 120, cy = story ? Math.round((H - 130 - ch) / 2) : 60;
    x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 40; x.shadowOffsetY = 14; x.fillStyle = '#f8f3e7'; rr340(x, cx, cy, cw, ch, 36); x.fill(); x.restore();
    x.strokeStyle = '#c9a24b'; x.lineWidth = 3; rr340(x, cx + 18, cy + 18, cw - 36, ch - 36, 24); x.stroke();
    x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillStyle = '#8f6829'; x.font = `700 32px ${F}`; x.fillText(t433('Carte d’identité').toUpperCase(), cx + 60, cy + 88);
    x.fillStyle = '#c9a24b'; x.fillRect(cx + 60, cy + 108, cw - 120, 3);
    const top = cy + 150, vh = story ? 640 : 400, r = im ? clamp(im.naturalWidth / im.naturalHeight, .5, 1.1) : .68, vw = Math.min(vh * r, story ? 440 : 300), hh = vw / r;
    const I2 = im || fakeCover92(b, Math.round(vw * 1.5), Math.round(hh * 1.5));
    x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 20; x.shadowOffsetY = 8; x.drawImage(I2, cx + 60, top, vw, hh); x.restore();
    const X = cx + 60 + vw + 44, L = cx + cw - 60 - X; let y = top + 44;
    y = texte(dispTitle(b), X, y, L, story ? 5 : 3, `700 50px ${S}`, 58, '#13213f') + 6;
    if (b.author) y = texte(b.author, X, y, L, 2, `500 34px ${F}`, 42, '#3d4a66') + 12;
    if (d.ne) y = texte(d.ne, X, y, L, 3, `italic 500 32px ${S}`, 40, '#13213f') + 14;
    if (!b.wish) { x.font = `700 28px ${F}`; const w = x.measureText(d.statut).width + 44; x.fillStyle = '#13213f'; rr340(x, X, y - 24, w, 50, 25); x.fill(); x.fillStyle = '#ffd75a'; x.fillText(d.statut, X + 22, y + 11); }
    y = top + Math.max(hh, story ? 560 : 380) + (story ? 76 : 54); const LL = cw - 120, bas = cy + ch - 60;
    if (d.signes) { x.fillStyle = '#8f6829'; x.font = `700 26px ${F}`; x.fillText(t433('Signes particuliers').toUpperCase(), cx + 60, y); y += story ? 52 : 42;
    y = texte(d.signes, cx + 60, y, LL, story ? 3 : 1, `600 ${story ? 42 : 34}px ${S}`, story ? 54 : 44, '#13213f') + (story ? 34 : 14); } // V4.48 : pas de ligne vide
    if (avis && !b.wish) {
      if (d.note || d.humeur) { let X2 = cx + 60; x.font = `400 44px ${F}`;
        if (d.note) { x.fillStyle = '#b07d22'; const s = '★'.repeat(d.note); x.fillText(s, X2, y + 14); X2 += x.measureText(s).width + 24; }
        if (d.humeur) texte('« ' + d.humeur + ' »', X2, y + 12, cx + cw - 60 - X2, 1, `italic 600 38px ${S}`, 44, '#13213f'); y += story ? 84 : 58; }
      const q = d.trois[0], n = Math.min(story ? 7 : 3, Math.floor((bas - y) / (story ? 52 : 42)) + 1); if (q && n > 0) y = texte('« ' + q.t.replace(/\s+/g, ' ') + ' »', cx + 60, y + 4, LL, n, `italic 500 ${story ? 40 : 32}px ${S}`, story ? 52 : 42, '#3d4a66');
    }
    const fin = y + 30 - cy;
    const by = story ? cy + ch + 110 : H - 62; x.textAlign = 'left'; x.fillStyle = '#eef2f8'; x.font = `italic 500 34px ${S}`; x.fillText(t433('Chaque livre a une identité.'), cx + 8, by);
    x.textAlign = 'right'; x.fillStyle = '#e0c08f'; x.font = `700 46px ${S}`; x.fillText('LibraID', W - 68, by); return fin;
  };
  const sortie = () => new Promise(res => { try { cv.toBlob(res, 'image/jpeg', .9); } catch (e) { res(null); } });
  const h = peindre(); if (story) { ch = clamp(Math.round(h), 960, 1330); peindre(); }
  let bl = await sortie();
  if (!bl && im) { im = null; cv.width = W; peindre(); bl = await sortie(); }   // image d'Internet illisible : couverture dessinée
  cv.width = cv.height = 0; if (!bl) return null;
  const nom = dispTitle(b).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'livre';
  return new File([bl], `libraid_carte_${nom}.jpg`, {type: 'image/jpeg'});
}
const peut433 = f => !!(navigator.share && navigator.canShare && navigator.canShare({files: [f]}));
async function apercu433() {
  const livre = books.find(x => x.id === C433.id), m = $('#pcarte433'); if (!livre || !m) return; const n = ++C433.n; C433.file = null; $('#go433').disabled = true;
  let f = null; try { f = await dessin433(livre, C433); } catch (e) { console.warn('LibraID V4.33 carte', e); }
  if (n !== C433.n || !m.isConnected) return; const box = m.querySelector('.img304w');
  if (!f) { box.textContent = t433('L’image n’a pas pu être créée.'); return; }
  if (C433.url) URL.revokeObjectURL(C433.url); C433.url = URL.createObjectURL(f); C433.file = f;
  box.innerHTML = `<img id="img433" alt="${e433('Carte d’identité')}" src="${C433.url}">`; const go = $('#go433'); go.disabled = false; go.textContent = t433(peut433(f) ? 'Partager / Enregistrer' : 'Enregistrer');
}
function openPartage433() {
  if (!partage433()) return;
  const seg = (k, l) => `<button type="button" class="btn ${C433.story === k ? 'p' : 's'} sm" role="radio" aria-checked="${C433.story === k}" data-f433="${k ? 1 : 0}">${e433(l)}</button>`, livre = books.find(x => x.id === C433.id); if (!livre) return;
  openModal(`${tete433('Partager la carte')}<div class="mbody" id="pcarte433"><div class="btns" role="radiogroup" aria-label="${e433('Format de l’image')}">${seg(false, 'Carrée')}${seg(true, 'Story')}</div>
    ${livre.wish ? '' : `<label class="chk"><input type="checkbox" id="avis433" ${C433.avis ? 'checked' : ''}> ${e433('Montrer mon avis (note, humeur, une citation)')}</label>`}
    ${hasImg360(livre, 'cover') ? `<label class="chk"><input type="checkbox" id="vrai472" ${vrai472() ? 'checked' : ''}> ${e433('Vraie couverture (usage privé)')}</label>` : ''}
    <div class="img304w" aria-live="polite"><span class="spin"></span></div><p class="hint">${e433('Ni prêt, ni provenance, ni nom de personne sur l’image. Vérifiez-la avant de l’envoyer.')}</p>
    <div class="btns"><button type="button" class="btn s" id="ret433">${e433('Retour')}</button><button type="button" class="btn g" id="go433" disabled>${e433('Enregistrer')}</button></div></div>`, 'sm');
  apercu433();
}
async function envoie433() {
  const f = C433.file; if (!f) return;
  if (peut433(f)) { try { await navigator.share({files: [f]}); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = C433.url; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
}
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t) return;
  if (t.closest('#drawer #id433')) { e.preventDefault(); if (NAV.cur) openCarte433(NAV.cur); return; }
  if (t.closest('#tour433')) { C433.verso = !C433.verso; C433.lu = false; dessine433(); const b = $('#tour433'), m = $('#carte433'); if (b) b.focus({preventScroll: true}); if (m) m.scrollTop = 0; return; }
  if (t.closest('#ls433')) { C433.lu = !C433.lu; dessine433(); const b = $('#ls433'); if (b) b.focus({preventScroll: true}); return; }
  if (t.closest('#part433')) return openPartage433();
  if (t.closest('#ret433')) return openCarte433(C433.id);
  if (t.closest('#go433')) return envoie433();
  const f = t.closest('[data-f433]'); if (f) { C433.story = f.dataset.f433 === '1'; $$('[data-f433]').forEach(x => { const on = x === f; x.className = `btn ${on ? 'p' : 's'} sm`; x.setAttribute('aria-checked', on); }); const v = $('#vrai472'); if (v) v.checked = vrai472(); return apercu433(); }
  const q = t.closest('#carte433 [data-q433]'); if (q) { const livre = books.find(x => x.id === C433.id); if (!livre) return; const d = lire433(livre), k = cleQ433(d.Q[+q.dataset.q433]), L = d.choix.includes(k) ? d.choix.filter(x => x !== k) : [...d.choix, k];
    if (L.length > 3) return toast(t433('Trois citations au plus : retirez-en une d’abord.'), 3000);
    const i = q.dataset.q433; await ecrire433(livre, {q: L}); dessine433(); const n = $(`#carte433 [data-q433="${i}"]`); if (n) n.focus(); }
});
document.addEventListener('change', e => {
  const t = e.target; if (!t) return;
  if (t.id === 'avis433') { C433.avis = t.checked; apercu433(); }
  else if (t.id === 'vrai472') { if (C433.story) C433.pub = t.checked; else regle379('scanly_envoi472', t.checked); apercu433(); }
  else if (t.id === 'hum433') { const livre = books.find(x => x.id === C433.id); if (livre) ecrire433(livre, {h: t.value.trim().slice(0, 24)}); }
});

/* ---------- 4. Fiche : le bouton, et l'état du livre à l'ouverture (pour dit433) ---------- */
const DIT433 = {id: '', pret: '', ok: false, t: 0};
const complet433 = b => !!(b && !b.unknown && b.title && b.author && b.publisher && b.year && b.isbn && b.description && hasImg360(b, 'cover'));
ficheApres(function (idOrBook, isNew = false) {
  const b = isNew ? idOrBook : books.find(x => x.id === idOrBook); if (!b) return;
  Object.assign(DIT433, {id: b.id, pret: b.loanTo || '', ok: complet433(b)});
  const auteur = $('#dBody .det-top h2+div'); if (isNew || b.unknown || !$('#rd327') || !auteur || $('#id433')) return;
  auteur.insertAdjacentHTML('afterend', `<button type="button" class="btn" id="id433">${I424('idcard')} <span>${e433('Carte d’identité')}</span></button>`);
});

/* ---------- 5. Textes de la marque ---------- */
/* message après « Enregistrer » (js/03_fiche.js) ; '' = message habituel */
function dit433(b, isNew) {
  let m = '';
  if (isNew && !b.wish && books.filter(x => !x.wish).length === 1) m = t433('Premier livre identifié. Votre bibliothèque commence ici.');
  else if (b.loanTo && b.loanTo !== (DIT433.id === b.id ? DIT433.pret : '')) m = t433('Bon voyage à lui.') + (b.loanDue ? ' ' + t433('Retour prévu le {0}.', fmt327(b.loanDue)) : '');
  else if (!isNew && DIT433.id === b.id && !DIT433.ok && complet433(b)) m = t433('Identité complète.');
  if (m) DIT433.t = Date.now(); return m;
}
/* livre déjà dans la bibliothèque */
function deja433(b) {
  return [t433('Celui-ci vous suivait déjà.'), b.addedAt ? t433('Vous l’aviez identifié le {0}.', fmt327(new Date(b.addedAt).toLocaleDateString('sv-SE'))) : '', b.caseId ? t433('Il est ici : {0}.', locOf(b)) : ''].filter(Boolean).join(' ');
}
const but433 = n => n > 1 ? t433('{0} livres, {0} identités. Votre étagère est fière de vous.', n) : t433('Objectif atteint !');

/* ---------- 6. Style, aide, visite ---------- */
(function () { const s = document.createElement('style'); s.id = 'css433'; s.textContent = `
#id433{display:flex;gap:8px;width:100%;max-width:320px;min-height:44px;margin:10px 0;padding:8px 12px;background:linear-gradient(180deg,#e6c796,#d4af7c);color:#0b1f44;font-weight:700;line-height:1.2;box-shadow:0 3px 12px rgba(0,0,0,.35)}
#id433 .ico{flex:none;width:1.375rem;height:1.375rem;color:#0b1f44}#id433:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media (hover:hover){#id433:hover{background:#ecd2a6}}
#drawer:not(.rd327) #id433{display:none}
@media (max-width:900px){.det-top.hero29:not(html.c53 *) #id433{margin-left:auto;margin-right:auto}}
/* résumé long : le livre reste en haut, à côté du titre et de la carte (avant : centré, donc sous le bas de l'écran) */
html.c53:not(.kid337) .det-top.hero29{align-items:flex-start}
/* iPhone couché : le livre à gauche, le texte à droite, sinon le titre et la carte sont sous le bas de l'écran */
@media (max-height:500px) and (orientation:landscape){html:not(.kid337) .det-top.hero29{flex-direction:row;align-items:flex-start;text-align:left;padding:8px 12px;gap:6px}html:not(.kid337) .det-top.hero29 .b3v{transform:scale(.56);margin:-50px -36px}
html:not(.kid337) .det-top.hero29 .bk78{width:104px}html:not(.kid337) .det-top.hero29 .tap78{font-size:.6875rem;max-width:104px}html:not(.kid337) .det-top.hero29 #id433{margin-left:0}}
.c433{background:#f8f3e7;color:#13213f;border:2px solid #c9a24b;border-radius:16px;padding:16px;box-shadow:0 6px 20px rgba(0,0,0,.18);margin-bottom:14px}
/* l'autre face reste en place, invisible et hors du clavier : elle donne sa hauteur à la carte */
.f433{display:grid;margin-bottom:14px}.f433>.c433{grid-area:1/1;min-width:0;margin:0}.f433>.dos433{visibility:hidden}
.c433 .dt433{display:flex;flex-wrap:wrap;gap:0 24px}.tx433 .n433{font-size:1.25rem;line-height:1.2;white-space:nowrap}
.c433 header{all:unset;display:flex;justify-content:space-between;align-items:baseline;gap:10px;border-bottom:2px solid #c9a24b;padding-bottom:6px;margin-bottom:12px;color:#7a5720}
.c433 header b{font-size:.875rem;text-transform:uppercase;letter-spacing:.06em}.c433 header span{font:700 1rem Georgia,serif}
.r433{display:flex;gap:14px;align-items:flex-start}.cv433{flex:0 0 104px;width:104px}.cv433>*{width:104px!important;max-width:none}
.tx433{min-width:0;overflow-wrap:anywhere}.tx433 h4{margin:0 0 4px;font:700 1.25rem/1.2 Georgia,serif;color:#13213f}.tx433 p{margin:0 0 8px;color:#3d4a66}
.tx433 .g433{margin-top:-4px;color:#7a5720;font-weight:600;font-size:.9375rem}
.re433{margin:2px 0 0;font-size:.9375rem;line-height:1.5;overflow-wrap:anywhere;color:#13213f}.re433:not(.lu){display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}
.ls433{display:inline-flex;align-items:center;min-height:44px;padding:0 4px 0 0;background:none;border:0;color:#7a5720;font-weight:700;font-size:.9375rem;text-decoration:underline;cursor:pointer}.c433 .re433+label,.re433+.lb433{margin-top:12px}
.st433{display:inline-block;background:#13213f;color:#ffd75a;border-radius:99px;padding:3px 12px;font-weight:700;font-size:.875rem}
.ne433{font:italic 500 1.0625rem Georgia,serif;margin:14px 0 6px;color:#13213f}
.c433 dl{margin:10px 0 0}.c433 dl>div{margin-top:8px}.c433 dt,.c433 label,.lb433{display:block;font-size:.8125rem;font-weight:700;color:#7a5720;margin:0}.c433 dd{margin:0;overflow-wrap:anywhere}
.c433 .fld{background:#fff;color:#13213f;border-color:#b9a77c;margin:4px 0 12px;font-size:1rem}.c433 .fld::placeholder{color:#6b7280;opacity:1}
.n433{font-size:1.5rem;color:#946514;margin-bottom:8px}.n433 i{font-style:normal;color:#d9ceb2}
.q433{display:flex;gap:8px;width:100%;min-height:44px;align-items:flex-start;text-align:left;background:none;border:0;border-radius:8px;padding:8px 4px;color:#13213f;font:italic 500 1rem Georgia,serif;cursor:pointer}.q433>span:first-child{color:#946514;font-size:1.25rem;line-height:1}.q433.on{background:#efe4c6}
#pcarte433 .img304w img{max-height:46vh}#pcarte433 .chk{display:flex;gap:8px;align-items:center;min-height:44px}
`; document.head.appendChild(s); })();
if (typeof sujet51 === 'function') sujet51('read', {k433: true, v: ['4.33', '4.56', '4.57'], t: 'La carte d’identité d’un livre', s: 'Recto, verso et image à partager',
  kw: 'carte identite card recto verso partager image instagram story humeur citation signes particuliers adore dedicace',
  steps: [
    {x: 'En haut de la fiche d’un livre, le bouton doré « Carte d’identité » montre sa carte : son genre, vos étoiles, où et quand il est né, et ses signes particuliers (dédicace, première édition, relectures).', prep: () => fiche51('#id433'), sel: ['#id433', '#drawer']},
    {x: '« Voir le verso » : le résumé, votre humeur en un mot et vos trois citations préférées. Cinq étoiles, et le livre devient « Adoré ».'},
    {x: '« Partager la carte » prépare une image carrée ou une story. Ni prêt, ni provenance, ni nom de personne n’y figurent, et vous pouvez retirer votre avis.'}]});
if (typeof visite41 === 'function') visite41(function (S) {
  const s = S.find(x => x && x.s327); if (s && !s.s433) { s.s433 = true; s.x = (s.x || '') + ' Chaque livre a aussi sa carte d’identité : le bouton doré, en haut de sa fiche.';   /* texte français entier : c’est la clé de traduction */ } return S; });
