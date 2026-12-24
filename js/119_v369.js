/* =====================================================================
   SCANIBOOK V3.69 – TOMES MANQUANTS, SOUHAITS ET VALEUR DE LA COLLECTION
   1. « En librairie » (vues Séries et Souhaits) : openShop366. Les tomes manquants de chaque série et les
      souhaits, à cocher pendant l'achat. Tout vient de l'appareil : marche sans connexion. Les coches sont
      gardées dans scanly_shop366 (cet appareil seulement) : {q: '', t: {clé: date}}, clé = « s|série|tome »
      ou « w|id du souhait ». « Ranger les livres achetés » (buy366) les ajoute à la bibliothèque, chaque tome
      à côté de sa série (place du livre fantôme), avec le prix payé si on le connaît.
   2. Partage (openWishShare27, bouton « Partager ma liste ») : souhaits, tomes manquants ou les deux, en
      texte, image JPEG, PDF ou page web. Ni notes, ni motif, ni emplacement des livres.
   3. Valeur (openValue366, tableau de bord et Paramètres › exports) : b.paid366 = prix payé (€),
      b.bought366 = date d'achat « AAAA-MM-JJ ». valOf366 (js/02_piece.js) = prix payé, sinon prix indiqué /
      public / estimé. Emprunts en médiathèque et livres numériques exclus. Export PDF et CSV pour l'assurance.
   PDF : pages A4 dessinées sur un canevas puis mises en JPEG dans un PDF écrit ici (pdf366), sans bibliothèque :
   accents et coréen s'affichent, une seule page en mémoire à la fois.
   ===================================================================== */
'use strict';
const t366 = (s, ...a) => a.reduce((r, v, i) => r.split('{' + i + '}').join(v), typeof T28 === 'function' ? T28(s) : s);
const e366 = (s, ...a) => esc(t366(s, ...a));
const S366 = {KEY: 'scanly_shop366', OWNER: 'scanly_ins366', url: '', busy: false, open: new Set(), q: ''};
const head366 = title => `<div class="dhead"><h3>${esc(title)}</h3><button class="x" data-close aria-label="${e366('Fermer')}">×</button></div>`;
const byName366 = (a, b) => norm(a.series || a.title).localeCompare(norm(b.series || b.title), 'fr', {numeric: true}) || (+a.volume || 0) - (+b.volume || 0);
/* 1,2,3,5 → « 1–3, 5 » */
function ranges366(list) {
  const L = [...list].sort((a, b) => a - b), out = [];
  for (let i = 0; i < L.length; i++) { let j = i; while (L[j + 1] === L[j] + 1) j++; out.push(j > i ? L[i] + '–' + L[j] : String(L[i])); i = j; }
  return out.join(', ');
}
const wishRank366 = b => ({high: 0, normal: 1, low: 2}[wishPriority18(b)]);
const wishes366 = () => books.filter(b => b.wish).sort((a, b) => wishRank366(a) - wishRank366(b) || byName366(a, b));
const missing366 = () => seriesGroups().filter(s => s.miss.length);

/* ---------- 1. En librairie ---------- */
function ticks366() { try { return JSON.parse(localStorage.getItem(S366.KEY) || '{}') || {}; } catch (e) { return {}; } }
function setTicks366(t) { try { Object.keys(t).length ? localStorage.setItem(S366.KEY, JSON.stringify(t)) : localStorage.removeItem(S366.KEY); } catch (e) {} }
/* séries à compléter + souhaits qui n'y sont pas déjà */
function shopData366() {
  const S = missing366(), inS = new Set();
  S.forEach(s => s.items.forEach(b => { if (b.wish && s.miss.includes(Number(b.volume))) inS.add(b.id); }));
  return {S, W: wishes366().filter(b => !inS.has(b.id))};
}
const keyS366 = (s, v) => `s|${s.key}|${v}`;
function openShop366() {
  const {S, W} = shopData366();
  if (!S.length && !W.length) return toast(t366('Aucun tome manquant ni souhait pour le moment'));
  // les coches de livres rangés depuis sont oubliées
  const T = ticks366(), ok = new Set([...S.flatMap(s => s.miss.map(v => keyS366(s, v))), ...W.map(b => 'w|' + b.id)]);
  Object.keys(T).forEach(k => { if (!ok.has(k)) delete T[k]; }); setTicks366(T); S366.q = '';
  openModal(`${head366(t366('En librairie'))}<div class="mbody shop366">
    <p class="hint">${e366('Cochez ce que vous achetez. La liste fonctionne sans connexion et vos coches sont gardées sur cet appareil.')}</p>
    <div class="top366"><input class="fld" id="shQ366" type="search" autocomplete="off" placeholder="${e366('Chercher une série, un titre, un auteur')}" aria-label="${e366('Chercher une série, un titre, un auteur')}">
      <button type="button" class="btn s" id="shShare366">${e366('Partager')}</button></div>
    <div id="shList366"></div>
    <div class="foot366"><b id="shN366" role="status"></b><button type="button" class="btn s" id="shNone366">${e366('Tout décocher')}</button><button type="button" class="btn g" id="shBuy366">${e366('Ranger les livres achetés')}</button></div></div>`);
  drawShop366(); footShop366();
  const box = $('#mbox .shop366');
  $('#shQ366').addEventListener('input', e => { S366.q = e.target.value; drawShop366(); });
  box.addEventListener('click', e => {
    const m = e.target.closest('[data-more366]'); if (m) { S366.open.add(m.dataset.more366); return drawShop366(); }
    const c = e.target.closest('[data-tick366]');
    if (c) { const t = ticks366(), k = c.dataset.tick366; if (t[k]) delete t[k]; else t[k] = Date.now(); setTicks366(t); c.setAttribute('aria-pressed', String(!!t[k])); return footShop366(); }
    if (e.target.closest('#shNone366')) { setTicks366({}); drawShop366(); return footShop366(); }
    if (e.target.closest('#shShare366')) return openWishShare27('both');
    if (e.target.closest('#shBuy366')) return buy366();
  });
}
function drawShop366() {
  const el = $('#shList366'); if (!el) return; const {S, W} = shopData366(), T = ticks366(), q = norm(S366.q.trim());
  const hit = (...x) => !q || norm(x.filter(Boolean).join(' ')).includes(q), MAX = 24;
  const sL = S.filter(s => hit(s.name, s.author)), wL = W.filter(b => hit(b.title, b.series, b.author, b.isbn));
  const ser = sL.map(s => { const all = s.miss.length <= MAX + 4 || S366.open.has(s.key), L = all ? s.miss : s.miss.filter((v, i) => i < MAX || T[keyS366(s, v)]);
    return `<section class="sr366"><b data-no-i18n>${esc(s.name)}</b><small data-no-i18n>${esc(s.author || '')}</small>
      <small>${e366('Vous avez :')} <span data-no-i18n>${esc(ranges366(s.own)) || '—'}</span>${s.meta.total ? ` · ${s.meta.total + ' ' + e366('tomes parus')}` : ''}</small>
      <div class="ch366" role="group" aria-label="${esc(s.name)}">${L.map(v => `<button type="button" class="${s.wish.has(v) ? 'w366' : ''}" data-tick366="${esc(keyS366(s, v))}" aria-pressed="${!!T[keyS366(s, v)]}" aria-label="${e366('Tome')} ${v}${s.wish.has(v) ? ', ' + e366('souhaité') : ''}">${v}</button>`).join('')}
      ${all ? '' : `<button type="button" class="more366" data-more366="${esc(s.key)}">+${s.miss.length - L.length}</button>`}</div></section>`; }).join('');
  const wi = wL.map(b => `<button type="button" class="wr366" data-tick366="w|${esc(b.id)}" aria-pressed="${!!T['w|' + b.id]}"><i aria-hidden="true"></i><span><b data-no-i18n>${esc(dispTitle(b))}${b.volume && !norm(b.title).includes(String(b.volume)) ? ' – T' + esc(b.volume) : ''}</b>
      <small><span data-no-i18n>${esc([b.author, b.isbn].filter(Boolean).join(' · '))}</span>${b.wishTarget ? ` · ${e366('budget')} ${eur(b.wishTarget)}` : ''}${wishPriority18(b) === 'high' ? ` · ★ ${e366('prioritaire')}` : ''}</small></span></button>`).join('');
  el.innerHTML = (sL.length ? `<h4>${e366('Tomes manquants')}</h4><p class="hint">${e366('Entouré de doré : déjà dans vos souhaits. Sans le nombre de tomes parus, la liste s’arrête à votre dernier tome.')}</p>${ser}` : '')
    + (wL.length ? `<h4>${e366('Souhaits')}</h4>${wi}` : '') || `<p class="hint">${e366('Aucun résultat')}</p>`;
}
function footShop366() {
  const n = Object.keys(ticks366()).length, el = $('#shN366'); if (!el) return;
  el.textContent = n ? t366(n > 1 ? '{0} livres cochés' : '{0} livre coché', n) : t366('Rien de coché');
  $('#shBuy366').disabled = $('#shNone366').disabled = !n;
}
/* achats : prix payé facultatif, puis rangement */
function buy366() {
  const T = ticks366(), {S, W} = shopData366(), L = [];
  S.forEach(s => s.miss.forEach(v => { if (T[keyS366(s, v)]) L.push({k: keyS366(s, v), s: s.key, v, t: `${s.name} – ${t366('Tome')} ${v}`}); }));
  W.forEach(b => { if (T['w|' + b.id]) L.push({k: 'w|' + b.id, id: b.id, t: dispTitle(b)}); });
  if (!L.length) return;
  openModal(`${head366(t366('Ranger les livres achetés'))}<div class="mbody shop366">
    <p class="hint">${e366('Prix payé facultatif : il sert à calculer la valeur de votre collection.')}</p>
    ${L.map((o, i) => `<div class="pay366"><label for="pay366_${i}" data-no-i18n>${esc(o.t)}</label><input class="fld" id="pay366_${i}" type="number" inputmode="decimal" min="0" step="0.01" placeholder="€"></div>`).join('')}
    <div class="btns"><button type="button" class="btn g" id="payOk366">${e366('Ajouter à ma bibliothèque')} (${L.length})</button><button type="button" class="btn s" id="payBack366">${e366('Retour à la liste')}</button></div></div>`, 'sm');
  $('#payBack366').addEventListener('click', () => openShop366());
  $('#payOk366').addEventListener('click', async e => {
    const bt = e.currentTarget; if (bt.disabled) return; bt.disabled = true; let n = 0, loose = 0;
    const prices = L.map((o, i) => $('#pay366_' + i).value.trim());
    try {
      for (const [i, o] of L.entries()) {
        const find = () => o.id ? books.find(b => b.id === o.id && b.wish) : books.find(b => b.wish && b.series && norm(b.series) === o.s && Number(b.volume) === o.v);
        let b = find(); if (!b && !o.id) { await addWish(o.s, o.v, true); b = find(); } if (!b) continue;
        bought366(b, prices[i]); b.addedAt = Date.now(); await saveBook(b);
        if (!b.caseId) await range351(b); if (!b.caseId) loose++;
        const t = ticks366(); delete t[o.k]; setTicks366(t); n++;
      }
      closeModal(); renderAll();
      toast(t366(n > 1 ? '{0} livres ajoutés à votre bibliothèque' : '{0} livre ajouté à votre bibliothèque', n) + (loose ? ' · ' + loose + ' ' + t366('à ranger') : ''), 4000);
    } catch (er) { bt.disabled = false; renderAll(); toast(er.message || String(er), 4000); }
  });
}
/* souhait → livre acheté aujourd'hui (aussi « Acheté › Ranger », js/03_fiche.js) */
function bought366(b, price) {
  b.wish = false; b.wishPurchasedAt = new Date().toISOString(); b.bought366 = today();
  const p = paidOf366(price); if (p == null) return; b.paid366 = p;
  if (b.price == null || b.price === '') { b.price = p; b.priceSource = 'Manuel'; }
}
function paidOf366(v) { const s = String(v ?? '').trim().replace(',', '.'); return s === '' || !Number.isFinite(+s) ? null : Math.round(clamp(+s, 0, 100000) * 100) / 100; }

/* ---------- 2. Dessin des pages (PDF et image) ---------- */
const F366 = 'system-ui, -apple-system, "Segoe UI", sans-serif';
/* couverture d'un livre ; dessinée si elle manque, n'arrive pas ou vient d'un site qui interdit la copie */
async function pic366(b, vrai) {
  const src = b.cover; if (!src || !vrai) return fakeCover92(b, 160, 240);
  const get = /^https?:/.test(src) ? new Promise((r, j) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = j; i.src = src; }) : srcToImg(src);
  try { return await Promise.race([get, new Promise((_, j) => setTimeout(() => j(new Error('timeout')), 4000))]); } catch (e) { return fakeCover92(b, 160, 240); }
}
function cover366(x, im, X, Y, w, h) {
  const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, s = Math.max(w / iw, h / ih);
  x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.drawImage(im, X + (w - iw * s) / 2, Y + (h - ih * s) / 2, iw * s, ih * s); x.restore();
}
function cut366(x, s, w) { s = String(s || ''); if (x.measureText(s).width <= w) return s; let a = 0, b = s.length; while (a < b) { const m = (a + b + 1) >> 1; if (x.measureText(s.slice(0, m) + '…').width <= w) a = m; else b = m - 1; } return s.slice(0, a).trimEnd() + '…'; }
function text366(x, s, X, Y, w, font, color = '#0B1F44', align = 'left') { x.font = font; x.fillStyle = color; x.textAlign = align; x.fillText(cut366(x, s, w), X, Y); x.textAlign = 'left'; }
/* blocs = [{h: hauteur, b: livre (couverture), paint(x, X, Y, w, image)}]. fixed = pages A4 ; sinon une image à la hauteur du contenu.
   each(page) reçoit chaque page JPEG {blob, w, h}, l'une après l'autre. */
async function pages366({title, sub = [], blocks, thead = null, fixed = true, vrai = partage379()}) {   // V3.79 : couvertures dessinées, sauf réglage contraire ou document personnel (inventaire)
  const W = fixed ? 1240 : 1080, M = fixed ? 80 : 56, HF = 1754, inW = W - 2 * M, top0 = 118 + sub.length * 34, top1 = 96, pages = [];
  let cur = {L: [], h: top0 + (thead ? thead.h : 0)}; pages.push(cur);
  for (const b of blocks) {
    if (fixed && cur.L.length && cur.h + b.h > HF - 2 * M - 40) { cur = {L: [], h: top1 + (thead ? thead.h : 0)}; pages.push(cur); }
    cur.L.push(b); cur.h += b.h;
  }
  const cv = document.createElement('canvas'), out = [];
  for (const [i, p] of pages.entries()) {
    cv.width = W; cv.height = fixed ? HF : Math.round(p.h + 2 * M + 40); const x = cv.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, cv.height); x.fillStyle = '#D4AF7C'; x.fillRect(M, M, 70, 5);
    let y = M;
    if (!i) { text366(x, title, M, y + 62, inW, `700 44px Georgia, serif`); sub.forEach((s, k) => text366(x, s, M, y + 104 + k * 34, inW, `400 24px ${F366}`, '#56637a')); y += top0; }
    else { text366(x, title, M, y + 48, inW, `700 28px Georgia, serif`); y += top1; }
    if (thead) { thead.paint(x, M, y, inW); y += thead.h; }
    const imgs = await Promise.all(p.L.map(b => b.b ? pic366(b.b, vrai) : null));
    p.L.forEach((b, k) => { b.paint(x, M, y, inW, imgs[k]); y += b.h; });
    text366(x, 'SCANIBOOK', M, cv.height - M + 24, 300, `700 20px Georgia, serif`, '#8a6a35');
    if (fixed) text366(x, `${i + 1} / ${pages.length}`, W - M, cv.height - M + 24, 200, `400 20px ${F366}`, '#56637a', 'right');
    const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .86)); if (!blob) throw new Error(t366('Le document n’a pas pu être créé.'));
    out.push({blob, w: W, h: cv.height});
  }
  cv.width = cv.height = 0; return out;
}
/* PDF 1.4 : une image JPEG par page A4 */
async function pdf366(pages, title) {
  const enc = new TextEncoder(), parts = [], off = []; let n = 0;
  const add = d => { const u = typeof d === 'string' ? enc.encode(d) : d; parts.push(u); n += u.length; };
  const obj = (id, ...body) => { off[id] = n; add(id + ' 0 obj\n'); body.forEach(add); add('\nendobj\n'); };
  const hex = '<FEFF' + [...Array(title.length)].map((_, i) => title.charCodeAt(i).toString(16).padStart(4, '0')).join('') + '>';
  add('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>');
  obj(2, `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => 4 + i * 3 + ' 0 R').join(' ')}]>>`); obj(3, `<</Title ${hex}/Producer(SCANIBOOK)>>`);
  for (const [i, p] of pages.entries()) {
    const id = 4 + i * 3, jpg = new Uint8Array(await p.blob.arrayBuffer()), c = 'q 595 0 0 842 0 0 cm /I Do Q';
    obj(id, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${id + 1} 0 R>>>>/Contents ${id + 2} 0 R>>`);
    obj(id + 1, `<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`, jpg, '\nendstream');
    obj(id + 2, `<</Length ${c.length}>>\nstream\n${c}\nendstream`);
  }
  const N = 4 + pages.length * 3, x0 = n;
  add(`xref\n0 ${N}\n0000000000 65535 f \n${off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${N}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x0}\n%%EOF`);
  return new Blob(parts, {type: 'application/pdf'});
}
/* aperçu, puis « Partager » / « Enregistrer » : le partage doit partir d'un appui, pas de la fin du dessin */
async function deliver366(title, name, make, back) {
  if (S366.busy) return; S366.busy = true;
  openModal(`${head366(title)}<div class="mbody img304 out366"><p class="hint" id="outMsg366"><span class="spin"></span> ${e366('Préparation…')}</p></div>`, 'sm');
  const box = $('#mbox .out366');
  try {
    const pages = await make(), pdf = /\.pdf$/.test(name), mime = pdf ? 'application/pdf' : 'image/jpeg', blob = pdf ? await pdf366(pages, title) : pages[0].blob;
    if (!box.isConnected) return;
    if (S366.url) URL.revokeObjectURL(S366.url); S366.url = URL.createObjectURL(pages[0].blob);
    let file = null; try { file = new File([blob], name, {type: mime}); } catch (e) {}
    const can = !!(file && navigator.share && navigator.canShare && navigator.canShare({files: [file]}));
    box.innerHTML = `<p class="hint" id="outMsg366">${pdf ? `PDF · ${pages.length + ' ' + e366(pages.length > 1 ? 'pages' : 'page')} · ` : ''}${e366('Vérifiez avant d’envoyer.')}</p>
      <div class="img304w"><img alt="${esc(title)}" src="${S366.url}"></div>
      <div class="btns">${can ? `<button type="button" class="btn p" id="outShare366">${e366('Partager…')}</button>` : ''}<button type="button" class="btn g" id="outSave366">${e366('Enregistrer')}</button><button type="button" class="btn s" id="outBack366">${e366('Retour')}</button></div>`;
    if (can) $('#outShare366').addEventListener('click', async () => { try { await navigator.share({files: [file], title}); } catch (e) { if (!e || e.name !== 'AbortError') toast(t366('Partage impossible : utilisez « Enregistrer ».')); } });
    $('#outSave366').addEventListener('click', async () => { const n = await saveFile(name, blob, mime, pdf ? '.pdf' : '.jpg', pdf ? 'PDF' : 'JPEG'); if (n) toast(t366('Fichier enregistré') + ' : ' + n); });
    $('#outBack366').addEventListener('click', () => back());
  } catch (e) { console.warn('SCANIBOOK 3.69', e); const m = $('#outMsg366'); if (m && box.isConnected) m.textContent = t366('Le document n’a pas pu être créé.'); }
  finally { S366.busy = false; }
}

/* ---------- 3. Partager souhaits et tomes manquants ---------- */
function listTitle366(k) { return t366(k === 'miss' ? 'Mes tomes manquants' : k === 'both' ? 'Mes souhaits et tomes manquants' : 'Ma liste de souhaits'); }
/* « les deux » : un tome déjà souhaité n'est pas répété */
function missLines366(k) { return missing366().map(s => ({s, v: k === 'both' ? s.miss.filter(v => !s.wish.has(v)) : s.miss})).filter(o => o.v.length); }
function listText366(k) {
  const M = k === 'wish' ? [] : missLines366(k), mt = M.map(o => `• ${o.s.name}${o.s.author ? ' (' + o.s.author + ')' : ''} : ${t366(o.v.length > 1 ? 'tomes' : 'tome')} ${ranges366(o.v)}`).join('\n');
  if (k === 'miss') return `${listTitle366('miss')}\n\n${mt}`;
  return [books.some(b => b.wish) ? wishText27() : '', mt ? `${listTitle366('miss')}\n\n${mt}` : ''].filter(Boolean).join('\n\n');
}
function listBlocks366(k, max = Infinity) {
  const out = [], sec = s => out.push({h: 66, paint: (x, X, Y, w) => text366(x, s, X, Y + 46, w, `700 30px Georgia, serif`, '#8a6a35')});
  const m = document.createElement('canvas').getContext('2d'), W = k === 'wish' ? [] : missLines366(k), L = k === 'miss' ? [] : wishes366(); let n = 0;
  if (L.length) { if (k === 'both') sec(t366('Souhaits'));
    L.slice(0, max).forEach(b => { n++; out.push({h: 170, b, paint: (x, X, Y, w, im) => {
      cover366(x, im, X, Y + 8, 100, 150); const tx = X + 126, tw = w - 126 - (b.wishTarget ? 190 : 0);
      text366(x, dispTitle(b), tx, Y + 46, tw, `700 30px ${F366}`); text366(x, [b.author, b.series && b.series + (b.volume ? ' T' + b.volume : '')].filter(Boolean).join(' · '), tx, Y + 84, w - 126, `400 24px ${F366}`, '#33405a');
      text366(x, [b.isbn && 'ISBN ' + b.isbn, wishPriority18(b) === 'high' && '★ ' + t366('prioritaire')].filter(Boolean).join(' · '), tx, Y + 120, w - 126, `400 22px ${F366}`, '#56637a');
      if (b.wishTarget) text366(x, '≈ ' + eur(b.wishTarget), X + w, Y + 46, 180, `700 26px ${F366}`, '#8a6a35', 'right');
      x.fillStyle = '#e4dfd3'; x.fillRect(X, Y + 167, w, 1); }}); });
  }
  if (W.length && n < max) { if (k === 'both') sec(t366('Tomes manquants'));
    W.slice(0, max - n).forEach(o => { n++; m.font = `400 26px ${F366}`; const lines = wrap92(m, `${t366(o.v.length > 1 ? 'tomes' : 'tome')} ${ranges366(o.v)}`, 960);
      out.push({h: 74 + lines.length * 36, paint: (x, X, Y, w) => { text366(x, o.s.name + (o.s.author ? ' · ' + o.s.author : ''), X, Y + 42, w, `700 28px ${F366}`);
        lines.forEach((l, i) => text366(x, l, X, Y + 80 + i * 36, w, `400 26px ${F366}`, '#33405a')); x.fillStyle = '#e4dfd3'; x.fillRect(X, Y + 71 + lines.length * 36, w, 1); }}); });
  }
  const rest = L.length + W.length - n; if (rest > 0) out.push({h: 60, paint: (x, X, Y, w) => text366(x, t366('… et {0} autres (voir le PDF)', rest), X, Y + 42, w, `400 26px ${F366}`, '#56637a')});
  return out;
}
function openWishShare27(kind) {
  const hasW = books.some(b => b.wish), hasM = missing366().length > 0;
  if (!hasW && !hasM) return toast(t366('Aucun tome manquant ni souhait pour le moment'));
  let k = ['wish', 'miss', 'both'].includes(kind) ? kind : 'wish'; if (!hasW) k = 'miss'; else if (!hasM) k = 'wish';
  const btn = (v, s) => `<button type="button" data-kind366="${v}" aria-pressed="${k === v}">${e366(s)}</button>`;
  openModal(`${head366(t366('Partager ma liste'))}<div class="mbody share366">
    <p class="hint" style="margin-top:0">${e366('Envoyez votre liste à vos proches (anniversaire, Noël…). Elle ne contient ni vos notes, ni l’emplacement de vos livres.')}</p>
    ${hasW && hasM ? `<div class="seg366" role="group" aria-label="${e366('Contenu')}">${btn('wish', 'Souhaits')}${btn('miss', 'Tomes manquants')}${btn('both', 'Les deux')}</div>` : ''}
    <div class="btns"><button type="button" class="btn p" id="wsImg366">${e366('Image')}</button><button type="button" class="btn p" id="wsPdf366">PDF</button></div>
    <textarea class="fld" id="wsTxt" rows="8" data-no-i18n aria-label="${e366('Texte de la liste')}">${esc(listText366(k))}</textarea>
    <div class="btns">${navigator.share ? `<button type="button" class="btn s" id="wsShare">${e366('Partager le texte…')}</button>` : ''}<button type="button" class="btn s" id="wsCopy">${e366('Copier le texte')}</button><button type="button" class="btn s" id="wsPage"${k === 'wish' ? '' : ' hidden'}>${e366('Page web (fichier à envoyer)')}</button></div></div>`, 'sm');
  $('#mbox .share366').addEventListener('click', async e => {
    const s = e.target.closest('[data-kind366]'); if (s) { k = s.dataset.kind366; $$('#mbox [data-kind366]').forEach(b => b.setAttribute('aria-pressed', String(b === s))); $('#wsTxt').value = listText366(k); $('#wsPage').hidden = k !== 'wish'; return; }
    const sub = [t366('Mise à jour le {0}', new Date().toLocaleDateString('fr-FR'))], title = listTitle366(k), nm = {wish: 'souhaits', miss: 'tomes_manquants', both: 'souhaits_et_manquants'}[k], back = () => openWishShare27(k);
    if (e.target.closest('#wsImg366')) return deliver366(title, `scanibook_${nm}_${today()}.jpg`, () => pages366({title, sub, blocks: listBlocks366(k, 25), fixed: false}), back);
    if (e.target.closest('#wsPdf366')) return deliver366(title, `scanibook_${nm}_${today()}.pdf`, () => pages366({title, sub, blocks: listBlocks366(k)}), back);
    if (e.target.closest('#wsShare')) { try { await navigator.share({title, text: $('#wsTxt').value}); } catch (er) {} return; }
    if (e.target.closest('#wsCopy')) { try { await navigator.clipboard.writeText($('#wsTxt').value); toast(t366('Liste copiée')); } catch (er) { $('#wsTxt').select(); } return; }
    if (e.target.closest('#wsPage')) { const n = await saveFile(`liste_de_souhaits_${today()}.html`, wishPage27(), 'text/html', '.html', 'Page web'); if (n) toast(t366('Fichier enregistré') + ' : ' + n); }
  });
}

/* ---------- 4. Valeur de la collection et assurance ---------- */
const src366 = b => b.paid366 > 0 ? 'Prix payé' : !valOf366(b) ? '' : b.priceSource === 'Estimation IA' ? 'Estimation' : b.priceSource === 'Manuel' ? 'Prix indiqué' : 'Prix public';
function value366() {
  const own = books.filter(b => !b.wish && !b.lib338), L = own.filter(b => b.format323 !== 'numerique'), r = {L, num: own.length - L.length, total: 0, paid: 0, nPaid: 0, pub: 0, nPub: 0, est: 0, nEst: 0, none: 0};
  L.forEach(b => { const v = valOf366(b); r.total += v; if (b.paid366 > 0) { r.paid += v; r.nPaid++; } else if (!v) r.none++; else if (b.priceSource === 'Estimation IA') { r.est += v; r.nEst++; } else { r.pub += v; r.nPub++; } });
  return r;
}
function sums366(L, f) { const m = {}; L.forEach(b => { const v = valOf366(b), k = f(b); if (v) m[k] = (m[k] || 0) + v; }); return Object.entries(m).map(([l, v]) => ({l, v: Math.round(v)})).filter(o => o.v).sort((a, b) => b.v - a.v); }
const nb366 = n => n + ' ' + t366(n > 1 ? 'livres' : 'livre');
function summary366() {
  const r = value366(), row = (s, n, v) => n ? `<tr><td>${e366(s)}</td><td>${esc(nb366(n))}</td><td>${v == null ? '—' : eur(v)}</td></tr>` : '';
  return `<div class="tot366"><b>${eur(r.total)}</b><span>${esc(nb366(r.L.length))}</span></div>
    <table class="mini val366">${row('Prix payé', r.nPaid, r.paid)}${row('Prix public ou indiqué', r.nPub, r.pub)}${row('Estimation', r.nEst, r.est)}${row('Sans prix', r.none, null)}</table>
    ${r.num ? `<p class="hint">${e366('Livres numériques non comptés : {0}', r.num)}</p>` : ''}`;
}
/* carte du tableau de bord (appelée par renderDash, js/02_piece.js) */
function dashValue366() {
  const r = value366(); if (!r.L.length) return '';
  return `<div class="dcard" id="dVal366"><h3>${e366('Valeur de la collection')}</h3>${summary366()}${r.total ? barsSVG(sums366(r.L, b => b.type || 'Autre').slice(0, 8), {fmt: v => v.toLocaleString('fr-FR') + ' €'}) : ''}
    <div class="btns"><button type="button" class="btn s" data-value366>${e366('Prix payés et export assurance')}</button></div></div>`;
}
function openValue366() {
  if (!value366().L.length) return toast(t366('Aucun livre à évaluer pour le moment'));
  openModal(`${head366(t366('Valeur de la collection'))}<div class="mbody value366"><div id="vSum366">${summary366()}</div>
    <p class="hint">${e366('Le prix payé compte en premier ; sinon, le prix public, indiqué ou estimé.')}</p>
    <h4>${e366('Pour l’assurance')}</h4>
    <label class="l" for="vOwn366">${e366('Nom et adresse (facultatif, gardé sur cet appareil)')}</label><input class="fld" id="vOwn366" autocomplete="off" value="${esc(localStorage.getItem(S366.OWNER) || '')}">
    <div class="btns"><button type="button" class="btn g" id="vPdf366">${e366('Inventaire PDF')}</button><button type="button" class="btn s" id="vCsv366">${e366('Tableau Excel (CSV)')}</button></div>
    <p class="hint">${e366('Gardez aussi vos factures et des photos de vos étagères : l’assureur peut les demander.')}</p>
    <h4>${e366('Renseigner les prix payés')}</h4><input class="fld" id="vQ366" type="search" autocomplete="off" placeholder="${e366('Chercher une série, un titre, un auteur')}" aria-label="${e366('Chercher une série, un titre, un auteur')}"><div id="vList366"></div></div>`, 'sm');
  const draw = () => { const q = norm($('#vQ366').value.trim());
    const L = value366().L.filter(b => q ? norm([b.title, b.series, b.author, b.isbn].join(' ')).includes(q) : !(b.paid366 > 0)).sort((a, b) => valOf366(b) - valOf366(a) || byName366(a, b));
    $('#vList366').innerHTML = L.slice(0, 30).map(b => `<div class="pay366"><label for="p366_${esc(b.id)}"><span data-no-i18n>${esc(dispTitle(b))}</span><small>${valOf366(b) ? `${e366(src366(b))} : ${eur(valOf366(b))}` : e366('Sans prix')}</small></label><input class="fld" id="p366_${esc(b.id)}" data-paid366="${esc(b.id)}" type="number" inputmode="decimal" min="0" step="0.01" placeholder="€" value="${esc(b.paid366 ?? '')}"></div>`).join('')
      + (L.length > 30 ? `<p class="hint">${e366('Encore {0} livres : cherchez un titre pour le trouver.', L.length - 30)}</p>` : L.length ? '' : `<p class="hint">${e366(q ? 'Aucun résultat' : 'Tous les prix payés sont renseignés.')}</p>`); };
  draw(); $('#vQ366').addEventListener('input', draw);
  $('#vOwn366').addEventListener('change', e => { try { const v = e.target.value.trim(); v ? localStorage.setItem(S366.OWNER, v) : localStorage.removeItem(S366.OWNER); } catch (er) {} });
  $('#vList366').addEventListener('change', async e => { const i = e.target.closest('[data-paid366]'), b = i && books.find(x => x.id === i.dataset.paid366); if (!b) return;
    const p = paidOf366(i.value); if (p == null) delete b.paid366; else b.paid366 = p; await saveBook(b);
    const s = $('#vSum366'); if (s) s.innerHTML = summary366(); renderCat(); renderDash(); });
  $('#vPdf366').addEventListener('click', () => { const o = $('#vOwn366').value.trim(); deliver366(t366('Inventaire de ma bibliothèque'), `scanibook_inventaire_${today()}.pdf`, () => insurance366(o), openValue366); });
  $('#vCsv366').addEventListener('click', insuranceCsv366);
}
const insBooks366 = () => value366().L.sort((a, b) => byName366(a, b));
async function insurance366(owner) {
  const r = value366(), L = insBooks366(), f = (n, w = 400) => `${w} ${n}px ${F366}`, C = [[70, 430], [510, 190], [710, 170], [890, 80]];   // colonnes : titre, éditeur, lieu, achat ; prix à droite
  const thead = {h: 40, paint: (x, X, Y, w) => { x.fillStyle = '#0B1F44'; x.fillRect(X, Y, w, 34); ['Titre et auteur', 'Éditeur, année, ISBN', 'Emplacement', 'Acheté le'].forEach((s, i) => text366(x, t366(s), X + (i ? C[i][0] : 8), Y + 23, C[i][1] + (i === 3 ? 20 : 0), f(17, 700), '#fff')); text366(x, t366('Valeur'), X + w - 8, Y + 23, 90, f(17, 700), '#fff', 'right'); }};
  const blocks = L.map(b => ({h: 78, b, paint: (x, X, Y, w, im) => { cover366(x, im, X + 6, Y + 5, 45, 68); const c = cases.find(k => k.id === b.caseId), g = '#56637a';
    text366(x, dispTitle(b), X + C[0][0], Y + 32, C[0][1], f(20, 700)); text366(x, [b.author, b.series && b.series + (b.volume ? ' T' + b.volume : '')].filter(Boolean).join(' · '), X + C[0][0], Y + 58, C[0][1], f(17), g);
    text366(x, [b.publisher, b.year].filter(Boolean).join(', '), X + C[1][0], Y + 32, C[1][1], f(17)); text366(x, b.isbn, X + C[1][0], Y + 58, C[1][1], f(16), g);
    text366(x, c ? c.name : t366('Non rangé'), X + C[2][0], Y + 32, C[2][1], f(17)); text366(x, c ? `${t366('Étagère')} ${b.row || 1}` : '', X + C[2][0], Y + 58, C[2][1], f(16), g);
    text366(x, b.bought366 ? fmtD(b.bought366) : '', X + C[3][0], Y + 32, 100, f(17)); const v = valOf366(b);
    text366(x, v ? eur(v) : '—', X + w - 8, Y + 32, 110, f(20, 700), '#0B1F44', 'right'); text366(x, src366(b) ? t366(src366(b)) : '', X + w - 8, Y + 58, 110, f(15), g, 'right');
    x.fillStyle = '#e4dfd3'; x.fillRect(X, Y + 77, w, 1); }}));
  const line = (s, n, v) => n ? `${t366(s)} : ${eur(v)} (${nb366(n)})` : '';
  return pages366({vrai: true, title: t366('Inventaire de ma bibliothèque'), thead, blocks, sub: [owner, `${t366('Édité le {0}', new Date().toLocaleDateString('fr-FR'))} · ${nb366(L.length)} · ${t366('Valeur totale')} : ${eur(r.total)}`,
    [line('Prix payé', r.nPaid, r.paid), line('Prix public ou indiqué', r.nPub, r.pub), line('Estimation', r.nEst, r.est)].filter(Boolean).join(' · '), r.none ? t366('Sans prix, non comptés : {0}', r.none) : ''].filter(Boolean)});
}
async function insuranceCsv366() {
  const q = v => { const s = String(v ?? ''); return '"' + (/^[=+@-]/.test(s) ? "'" + s : s).replace(/"/g, '""') + '"'; }, cn = Object.fromEntries(cases.map(c => [c.id, c.name])), num = v => v ? v.toFixed(2).replace('.', ',') : '';
  const H = ['Titre', 'Auteur', 'Série', 'Tome', 'Éditeur', 'Année', 'ISBN', 'État', 'Meuble', 'Étagère', 'Acheté le', 'Valeur (€)', 'Origine du prix'].map(s => t366(s));
  const rows = insBooks366().map(b => [dispTitle(b), b.author, b.series, b.volume, b.publisher, b.year, b.isbn, b.ed338 && b.ed338.etat, cn[b.caseId], b.caseId ? b.row || 1 : '', b.bought366 ? fmtD(b.bought366) : '', num(valOf366(b)), src366(b) && t366(src366(b))]);
  const n = await saveFile(`scanibook_assurance_${today()}.csv`, '\ufeff' + [H, ...rows].map(r => r.map(q).join(';')).join('\n'), 'text/csv', '.csv', 'CSV (Excel)'); if (n) toast(t366('Fichier enregistré') + ' : ' + n);
}
document.addEventListener('click', e => { const t = e.target && e.target.closest ? e.target : null; if (!t) return; if (t.closest('[data-value366]')) openValue366(); else if (t.closest('[data-shop366]')) openShop366(); });

/* ---------- Styles (tailles en rem) ---------- */
(function css366() { if (document.getElementById('css366')) return; const st = document.createElement('style'); st.id = 'css366';
  st.textContent = `.shop366 h4,.value366 h4{margin:18px 0 6px;font-size:1.0625rem}.shop366 .btn,.value366 .btn,.share366 .btn,.out366 .btn{min-height:44px}
.top366{display:flex;gap:8px}.top366 .fld{flex:1;min-width:0;min-height:44px}
.sr366{padding:10px 0;border-bottom:1px solid var(--line)}.sr366>b,.sr366>small{display:block}.sr366 small,.wr366 small,.pay366 small{font-size:.8125rem;opacity:.8}
.ch366{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.ch366 button{min-width:48px;height:48px;padding:0 6px;border:1px solid var(--line);border-radius:10px;background:none;color:inherit;font:700 1rem var(--fB);cursor:pointer}
.ch366 .w366{border:2px solid var(--gold)}.ch366 .more366{border-style:dashed;font-weight:500}
.ch366 [aria-pressed=true]{background:#1f7a45;border-color:#1f7a45;color:#fff}.ch366 [aria-pressed=true]::before{content:"✓ "}
.wr366{display:flex;gap:12px;align-items:center;width:100%;min-height:56px;padding:8px 0;border:0;border-bottom:1px solid var(--line);background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.wr366 i{flex:none;width:28px;height:28px;border:2px solid var(--gold);border-radius:8px;font:700 1.125rem/24px var(--fB);text-align:center}.wr366[aria-pressed=true] i{background:#1f7a45;border-color:#1f7a45;color:#fff}.wr366[aria-pressed=true] i::before{content:"✓"}
.wr366 small{display:block}
.foot366{position:sticky;bottom:-1px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px;padding:10px 0;background:#fff;border-top:1px solid var(--line)}.foot366 b{flex:1 1 7rem}
html[data-mode29=dark] .foot366{background:#0f1d3d}
.pay366{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}.pay366 label{flex:1;min-width:0;overflow-wrap:anywhere}.pay366 small{display:block}.pay366 .fld{flex:none;width:6.5rem;min-height:44px;margin:0}
.seg366{display:flex;gap:6px;margin:0 0 10px}.seg366 button{flex:1;min-height:44px;padding:4px 6px;border:1px solid var(--line);border-radius:10px;background:none;color:inherit;font:600 .875rem var(--fB);cursor:pointer}.seg366 [aria-pressed=true]{border-color:var(--gold);box-shadow:inset 0 0 0 1px var(--gold)}
.out366 .img304w img{max-height:55vh}
.tot366{display:flex;align-items:baseline;gap:10px;margin:0 0 6px}.tot366 b{font:700 1.75rem var(--fT)}
.val366{width:100%}.val366 td:nth-child(n+2){text-align:right;white-space:nowrap}`;
  document.head.appendChild(st); })();

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') {
  const go = async v => { if (typeof view51 === 'function') await view51(v); };
  sujet51('read', {k366: true, v: ['3.69'], t: 'En librairie : tomes manquants et souhaits', s: 'Une liste à cocher, même sans connexion',
    kw: 'librairie magasin achat acheter tome manquant souhait cocher liste hors connexion partager image pdf cadeau noel anniversaire',
    steps: [{x: 'Séries (ou Souhaits) › « En librairie ». Pour chaque série, les tomes que vous avez et ceux qui manquent. Touchez un numéro pour le cocher : la liste marche sans connexion.', prep: () => go('series'), sel: ['#v-series [data-shop366]', '#v-series']},
      {x: '« Ranger les livres achetés » ajoute les livres cochés à votre bibliothèque, chaque tome à côté de sa série. Le prix payé est facultatif.', prep: () => go('series'), sel: ['#v-series [data-shop366]', '#v-series']},
      {x: 'Souhaits › « Partager ma liste » : souhaits, tomes manquants ou les deux, en image, PDF ou texte. Vos notes et l’emplacement de vos livres n’y figurent pas.', prep: () => go('wish'), sel: ['#wishShare27', '#v-wish']}]});
  sujet51('read', {k366v: true, v: ['3.69'], t: 'Valeur de la collection et assurance', s: 'Prix payés, inventaire PDF ou Excel',
    kw: 'valeur prix paye achat assurance inventaire pdf excel csv sinistre collection euro',
    steps: [{x: 'Tableau de bord › « Valeur de la collection » : le prix payé compte en premier, sinon le prix public, indiqué ou estimé. Chaque total est affiché à part.', prep: () => go('dash'), sel: ['#dVal366', '#v-dash']},
      {x: '« Prix payés et export assurance » : saisissez vos prix d’achat, puis créez l’inventaire PDF ou le tableau Excel à envoyer à l’assureur.', prep: () => go('dash'), sel: ['#dVal366 [data-value366]', '#v-dash']}]});
}
if (typeof visite41 === 'function') visite41(function (S) {
  const v = S.find(s => s && s.t === 'Les vues'); if (v && !v.s366) { v.s366 = true; v.x = T28(v.x) + ' ' + t366('Séries › « En librairie » : vos tomes manquants à cocher.'); } return S;
});
