/* =====================================================================
   SCANIBOOK V3.00 – LE DOS DES LIVRES (4e DE COUVERTURE) ENFIN AJOUTÉ
   Constat (bibliothèque de 594 livres, 6 déc. 2026) : 1 seul dos, photographié à la main.
   Causes :
   1. la recherche du dos (V2.89) ne partait QUE du bouton « Chercher la couverture sur Internet »,
      or ce bouton n'existe que pour un livre SANS couverture : les 294 livres qui ont une
      couverture ne pouvaient jamais recevoir de dos ;
   2. elle exigeait une clé Gemini et un clic livre par livre ;
   3. elle demandait à l'IA de recopier l'adresse exacte d'une image vue sur une page :
      l'IA invente souvent l'adresse, l'image est alors refusée ;
   4. rien en arrière-plan, rien dans la recherche en masse (V2.95, Paramètres V2.69).
   Correctifs :
   - DOS300.find : pour un livre qui a un ISBN, les vues supplémentaires des fiches produit
     (Amazon « PT01… », E.Leclerc « _2 ») sont essayées directement, sans IA ;
   - chaque image est VÉRIFIÉE : format de livre, différente de la couverture, et surtout le
     code-barres imprimé au dos est lu sur l'appareil (lecteur V2.79) : EAN = ISBN du livre
     → dos certain ; autre ISBN → refusé ; pas de code lisible → l'IA (clé Gemini) confirme,
     sinon le dos est mis « à confirmer » (l'utilisateur dit oui / non) ;
   - le dos est enregistré sur l'appareil (JPEG ≤ 900 px) : visible hors ligne, synchronisé ;
   - en arrière-plan, au repos, un livre à la fois (comme les couvertures V2.75), réglable ;
   - livre 3D › Couverture › « Chercher le dos sur Internet » pour CE livre (avec ou sans
     couverture), puis recherche web IA V2.89 si rien n'est trouvé ;
   - Paramètres : compteur, « Chercher les dos manquants », « Dos à confirmer » (grille oui/non).
   Un dos photographié ou déjà présent n'est jamais remplacé. Aucun calque ni animation.
   ===================================================================== */
'use strict';
const t300 = s => (typeof T28 === 'function' ? T28(s) : s);
const DOS300 = {busy: false, stop: false, timer: 0, done: 0, cand: 0, fail: 0, tries: 0, last: null, MAXH: 900,
  FAILKEY: 'scanly_back300fail', ONKEY: 'scanly_back300', RETRY: 20 * 864e5, hosts: {get amazon() { return shopOn325(); }, get leclerc() { return shopOn325(); }}}; /* V3.25 : sites marchands désactivés par défaut */
DOS300.on = () => localStorage.getItem(DOS300.ONKEY) !== '0';

/* ---------- ISBN ---------- */
function i13of300(b) { try { return typeof isbnOf79 === 'function' ? isbnOf79(b && b.isbn) : null; } catch (e) { return null; } }
function i10of300(i13) {
  if (!i13 || !/^978\d{10}$/.test(i13)) return null;
  const c = i13.slice(3, 12); let s = 0; for (let k = 0; k < 9; k++) s += (10 - k) * +c[k];
  const r = (11 - s % 11) % 11; return c + (r === 10 ? 'X' : String(r));
}
/* adresses à essayer : vues supplémentaires des fiches produit (le dos est presque toujours la 2e photo) */
function cands300(b) {
  const i13 = i13of300(b), i10 = i10of300(i13), L = [];
  if (i10 && DOS300.hosts.amazon) for (let k = 1; k <= 3; k++) L.push({url: `https://m.media-amazon.com/images/P/${i10}.01.PT0${k}._SL1500_.jpg`, alt: `https://m.media-amazon.com/images/P/${i10}.01.PT0${k}.LZZZZZZZ.jpg`, src: 'Amazon', seq: 'amz'});
  if (i13 && DOS300.hosts.leclerc) for (let k = 2; k <= 3; k++) L.push({url: `https://media.e.leclerc/${i13}_${k}`, src: 'E.Leclerc', seq: 'lec'});
  const no = new Set(b.backNo300 || []); return L.filter(c => !no.has(c.url));
}

/* ---------- Images ---------- */
async function fetchImg300(url, ms = 15000) {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null, to = setTimeout(() => ctl && ctl.abort(), ms);
  const h = act332('Quatrième de couverture');   // V3.32
  let blob; try { const r = await fetch(url, {mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', signal: ctl ? ctl.signal : undefined}); if (!r.ok) return {miss: true}; blob = await r.blob(); }
  catch (e) { return {err: true}; } finally { clearTimeout(to); h.end(); }
  if (!blob || blob.size < 600 || (blob.type && !/^image\//.test(blob.type))) return {miss: true};   // image vide d'Amazon (43 octets)
  const ou = URL.createObjectURL(blob), img = new Image();
  try { img.src = ou; await img.decode(); } catch (e) { URL.revokeObjectURL(ou); return {miss: true}; }
  if (img.naturalWidth < 40 || img.naturalHeight < 40) { URL.revokeObjectURL(ou); return {miss: true}; }
  return {img, ou, w: img.naturalWidth, h: img.naturalHeight, size: blob.size};
}
function loadImg300(src) {
  return new Promise(res => { if (!src) return res(null); const im = new Image(); im.crossOrigin = /^https?:/i.test(src) ? 'anonymous' : null;
    im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
}
/* empreinte 8×8 (moyenne) pour reconnaître la même image que la couverture */
function hash300(img) {
  try { const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(img, 0, 0, 8, 8);
    const d = x.getImageData(0, 0, 8, 8).data, g = []; for (let i = 0; i < 64; i++) g.push(d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11);
    const m = g.reduce((a, v) => a + v, 0) / 64; return g.map(v => v > m ? 1 : 0); } catch (e) { return null; }
}
const dist300 = (a, b) => (a && b ? a.reduce((s, v, i) => s + (v !== b[i] ? 1 : 0), 0) : 99);
function jpeg300(img, maxH = DOS300.MAXH) {
  const w = img.naturalWidth, h = img.naturalHeight, s = Math.min(1, maxH / h), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .82);
}
async function coverHash300(b) {
  const srcs = [b.cover, b.coverUrl75].filter(Boolean), out = [];
  for (const s of srcs) { const im = await loadImg300(s); const h = im && hash300(im); if (h) out.push(h); }
  return out;
}

/* ---------- Vérification : est-ce bien le dos de CE livre ? ---------- */
async function barcodes300(img) {
  if (typeof detect79 !== 'function') return [];
  try { return (await detect79(img, {photo: true, formats: ['ean_13', 'upc_a']})).map(c => typeof isbnOf79 === 'function' ? isbnOf79(c.rawValue) : null).filter(Boolean); }
  catch (e) { return []; }
}
async function aiCheck300(b, img) {
  if (!cfg.key || typeof gemini !== 'function') return null;
  const data = jpeg300(img, 1100).split(',')[1];
  const prompt = `Voici une image trouvée sur une fiche produit. Le livre recherché : ${JSON.stringify({titre: b.title || null, auteur: b.author || null, editeur: b.publisher || null, tome: b.volume || null, isbn: i13of300(b)})}.
Cette image montre-t-elle la QUATRIÈME DE COUVERTURE (le dos, la face arrière : résumé, code-barres, prix…) de CE livre ? Une première de couverture, une page intérieure, une tranche ou un autre livre = non.
JSON : {"dos":true|false,"meme_livre":true|false|null}`;
  try { const o = await gemini([{text: prompt}, {inlineData: {mimeType: 'image/jpeg', data}}], {task: 'dos.verif', json: true, think: 'off', timeout: 60000, limit: 90000}); return o && typeof o === 'object' ? o : null; }
  catch (e) { return null; }
}
/* renvoie {state:'ok'|'maybe'|'no', why} */
async function verify300(b, F, fronts, opt) {
  const r = F.h / F.w;
  if (F.w < 200 || r < 1.05 || r > 2.3) return {state: 'no', why: 'format'};
  const h = hash300(F.img); if (fronts.some(f => dist300(f, h) <= 10)) return {state: 'no', why: 'couverture'};
  const i13 = i13of300(b), codes = await barcodes300(F.img);
  if (i13 && codes.includes(i13)) return {state: 'ok', why: 'code-barres'};
  if (codes.length) return {state: 'no', why: 'autre livre'};
  if (opt.ai) { const o = await aiCheck300(b, F.img); if (o) return o.dos === true && o.meme_livre !== false ? {state: 'ok', why: 'IA'} : {state: 'no', why: 'IA'}; }
  return {state: 'maybe', why: 'à confirmer'};
}

/* ---------- Recherche pour un livre ---------- */
/* opt.ai : confirmation par l'IA si le code-barres est illisible ; renvoie {state, url, src, data?} ou null */
async function find300(b, opt = {}) {
  if (!b || b.backCover) return null;
  const C = cands300(b); if (!C.length) return null;
  /* V3.70 : la 1re vue de chaque site est demandée tout de suite, ensemble, pendant le calcul de l'empreinte de la couverture */
  const W = new Map(), first = new Set(); for (const c of C) if (!first.has(c.seq)) { first.add(c.seq); W.set(c.url, fetchImg300(c.url)); }
  const take = u => { const p = W.get(u); if (p) { W.delete(u); return p; } return fetchImg300(u); };
  const fronts = await coverHash300(b), deadSeq = new Set(); let maybe = null;
  DOS300.tries++;
  try { for (const c of C) {
    if (DOS300.stop && opt.bulk) break;
    if (deadSeq.has(c.seq)) continue;
    let F = await take(c.url);
    if (!F.img && c.alt) F = await fetchImg300(c.alt);
    if (!F.img) { if (F.miss || F.err) deadSeq.add(c.seq); continue; }   // vues numérotées : la suivante n'existe pas non plus
    try {
      const v = await verify300(b, F, fronts, opt);
      if (v.state === 'ok') { const data = jpeg300(F.img); return (DOS300.last = {state: 'ok', url: c.url, src: c.src, why: v.why, data}); }
      if (v.state === 'maybe' && !maybe) maybe = {state: 'maybe', url: c.url, src: c.src, why: v.why};
    } finally { URL.revokeObjectURL(F.ou); }
  } } finally { W.forEach(p => p.then(F => { if (F.ou) URL.revokeObjectURL(F.ou); }).catch(() => {})); }
  return (DOS300.last = maybe);
}
/* enregistre un dos trouvé (pas d'étape ↶ en arrière-plan, comme les couvertures V2.75) */
async function apply300(b, r, {undoable = false} = {}) {
  if (!b || b.backCover || !r) return false;
  if (r.state === 'ok') { b.backCover = r.data; b.backSrc89 = r.src; b.backUrl300 = r.url; delete b.backCand300; }
  else if (r.state === 'maybe') { if (b.backCand300 && b.backCand300.url === r.url) return false; b.backCand300 = {url: r.url, src: r.src}; }
  else return false;
  const J = !undoable && typeof J70 !== 'undefined' ? J70.J : null; if (J) J.tait(b.id);
  try { await DB.put('books', b); } finally { if (J) J.rend(b.id); }
  r.state === 'ok' ? DOS300.done++ : DOS300.cand++;
  return true;
}
const fails300 = () => { try { return JSON.parse(localStorage.getItem(DOS300.FAILKEY) || '{}'); } catch (e) { return {}; } };
function setFail300(id, t) { const f = fails300(); if (t) f[id] = t; else delete f[id]; const k = Object.keys(f); if (k.length > 3000) k.slice(0, k.length - 3000).forEach(x => delete f[x]); try { localStorage.setItem(DOS300.FAILKEY, JSON.stringify(f)); } catch (e) {} }
/* livres à traiter : ISBN connu, pas de dos, pas de proposition en attente, pas d'échec récent */
function todo300(all = false) {
  const f = fails300(), now = Date.now();
  return (all ? books : pasAutre461(books)).filter(b => !b.wish && !hasImg360(b, 'backCover') && !b.backCand300 && i13of300(b) && (all || !(f[b.id] && now - f[b.id] < DOS300.RETRY)));
}
const pending300 = () => books.filter(b => !hasImg360(b, 'backCover') && b.backCand300 && b.backCand300.url);

/* ---------- File d'attente en arrière-plan ---------- */
const idle300 = () => document.visibilityState !== 'hidden' && navigator.onLine !== false && !(typeof COV75 !== 'undefined' && (COV75.busy || Date.now() - COV75.lastInput < 2000));
async function run300({bulk = false, ai = false, onStep = null, all = false} = {}) {
  if (DOS300.busy || typeof books === 'undefined' || !DB.db) return false;
  if (!shopOn325()) return false;   // V3.25 : sans sites marchands, aucune source de dos : ne rien marquer « échoué »
  if (!bulk) { await pret461(); if (DOS300.busy) return false; }   // V4.61 : d'abord recevoir ce que la famille a déjà trouvé
  DOS300.busy = true; DOS300.stop = false; let n = 0;
  const L = todo300(all), tot = L.length;
  try {
    for (const b of L) {
      if (DOS300.stop || (!bulk && !DOS300.on())) break;
      if (!bulk) while (!idle300()) { await sleep(1500); if (document.visibilityState === 'hidden' || navigator.onLine === false || DOS300.stop) return false; }
      if (b.backCover || !books.includes(b)) continue;
      n++; if (onStep) onStep(n, tot, b);
      let r = null; try { r = await find300(b, {ai, bulk}); } catch (e) { r = null; }
      if (r && await apply300(b, r)) { setFail300(b.id, 0); if (r.state === 'ok') refresh300(b); }
      else if (navigator.onLine !== false) { setFail300(b.id, Date.now()); DOS300.fail++; }
      await sleep(bulk ? 200 : 1200);
    }
  } catch (e) { console.warn('LibraID V3.00 dos', e); }
  finally { DOS300.busy = false; noter461(); }
  return true;
}
DOS300.run = run300;
function refresh300(b) {
  try { if (NAV.cur === b.id && $('#drawer').classList.contains('on') && !bookDirty) openBook(b.id, false, true); } catch (e) {}
}
DOS300.schedule = (ms = 20000) => { clearTimeout(DOS300.timer); if (navigator.webdriver) return; DOS300.timer = setTimeout(() => IA.inBg(() => run300()), ms); };   // V3.28 : fond
{ const o = DB.putMany.bind(DB); DB.putMany = async function (st) { const r = await o(...arguments); if (st === 'books' && !DOS300.busy) DOS300.schedule(30000); return r; }; }
addEventListener('online', () => DOS300.schedule(20000));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') DOS300.schedule(25000); });
{ const boot = () => { if (typeof books !== 'undefined' && books.length && DB.db) DOS300.schedule(25000); else setTimeout(boot, 3000); }; setTimeout(boot, 2000); }

/* ---------- Confirmer un dos proposé ---------- */
function confirmHTML300(b) {
  const c = b.backCand300 || {};
  return `<div class="c300" data-id="${esc(b.id)}"><img src="${esc(c.url)}" alt="" referrerpolicy="no-referrer" loading="lazy"><div class="c300t" data-no-i18n><b>${esc(dispTitle(b))}</b>${b.author ? `<span>${esc(b.author)}</span>` : ''}<small>${esc(c.src || '')}</small></div>
    <div class="c300b"><button type="button" class="btn s sm" data-c300="yes">${t300('C’est le dos')}</button><button type="button" class="btn g sm" data-c300="no">${t300('Non')}</button></div></div>`;
}
async function decide300(b, yes) {
  const c = b.backCand300; if (!c) return false;
  if (yes) {
    let data = null; const F = await fetchImg300(c.url); if (F.img) { try { data = jpeg300(F.img); } finally { URL.revokeObjectURL(F.ou); } }
    b.backCover = data || c.url; b.backSrc89 = c.src; b.backUrl300 = c.url; delete b.backCand300;
    await saveBook(b);   // geste de l'utilisateur : une étape ↶
  } else {
    b.backNo300 = [...new Set([...(b.backNo300 || []), c.url])].slice(-8); delete b.backCand300; await saveBook(b);
  }
  try { renderAll(); } catch (e) {}
  return true;
}
function openConfirm300(list) {
  const L = (list || pending300()).slice(0, 60);
  if (!L.length) { toast(t300('Aucun dos à confirmer.')); return; }
  openModal(`<div class="dhead"><h3>${t300('Dos à confirmer')} (<span id="c300n" data-no-i18n>${L.length}</span>)</h3><button class="x" data-close>×</button></div>
    <div class="mbody"><p class="hint">${t300('Ces images ont été trouvées sur des fiches produit, mais aucun code-barres lisible ne prouve que c’est le dos du livre. Touchez « C’est le dos » ou « Non ».')}</p>
    <div class="g300">${L.map(confirmHTML300).join('')}</div></div>`);
  $('#mbox').addEventListener('click', async e => {
    const bt = e.target.closest('[data-c300]'); if (!bt) return; const card = bt.closest('.c300'), b = books.find(x => x.id === card.dataset.id); if (!b) return;
    card.querySelectorAll('button').forEach(x => { x.disabled = true; });
    await decide300(b, bt.dataset.c300 === 'yes'); card.remove();
    const n = $('#c300n'), left = $$('#mbox .c300').length; if (n) n.textContent = left;
    if (!left) { try { closeModal(); } catch (er) {} toast(t300('Tous les dos proposés ont été vérifiés.')); }
  });
}
DOS300.confirm = openConfirm300;

/* ---------- Fiche / livre 3D › Couverture : « Chercher le dos sur Internet » ---------- */
if (typeof TOOLS58 !== 'undefined' && !TOOLS58.cover.includes('#bBackFind300')) TOOLS58.cover.push('#bBackFind300');
if (typeof HID62 !== 'undefined' && !HID62.cover.includes('#bBackFind300')) HID62.cover.push('#bBackFind300');
if (typeof IC60 !== 'undefined') IC60.bBackFind300 = 'back';
function label300(b) { return b.backCand300 ? t300('Dos trouvé : à confirmer') : t300('Chercher le dos sur Internet'); }
{
  ficheApres(function () {
  try { const b = books.find(x => x.id === NAV.cur), anchor = $('#dBody #bBackOpen');
      if (b && anchor && !b.backCover && !b.wish && (i13of300(b) || b.backCand300 || (cfg.key && b.title)) && !$('#dBody #bBackFind300')) {
        anchor.insertAdjacentHTML('afterend', `<button type="button" class="btn s sm" id="bBackFind300" title="${esc(t300('Cherche la 4e de couverture de ce livre sur les fiches produit (vérifiée par son code-barres)'))}">${esc(label300(b))}</button>`);
      } } catch (e) {}
}); }
async function ficheFind300(b, btn) {
  if (b.backCand300) { openConfirm300([b]); return; }
  btn.disabled = true; const old = btn.textContent; btn.innerHTML = '<span class="spin"></span> ' + t300('Recherche…');
  toast(t300('Recherche du dos du livre (fiches produit, code-barres)…'), 7000);
  let r = null; try { r = await find300(b, {ai: !!cfg.key}); } catch (e) { r = null; }
  if (r && r.state === 'ok') { await apply300(b, r, {undoable: true}); b.updatedAt = Date.now();
    try { renderAll(); } catch (e) {} openBook(b.id, false, true);
    showUndo(t300('Dos du livre ajouté') + ` (${r.src}, ${r.why})`, async () => { delete b.backCover; delete b.backSrc89; delete b.backUrl300; await saveBook(b); renderAll(); openBook(b.id, false, true); });
    return; }
  if (r && r.state === 'maybe') { await apply300(b, r, {undoable: true}); openConfirm300([b]); btn.disabled = false; btn.textContent = label300(b); return; }
  // rien sur les fiches produit : recherche web de l'IA (V2.89)
  if (cfg.key && typeof backWeb89 === 'function') {
    let w = null; try { w = await backWeb89(b, {onStep: m => toast(m, 7000)}); } catch (e) { w = null; }
    if (w && w.url && !b.backCover) {
      let data = null; const F = await fetchImg300(w.url); if (F.img) { try { data = jpeg300(F.img); } finally { URL.revokeObjectURL(F.ou); } }
      b.backCover = data || w.url; b.backSrc89 = w.src; b.backUrl300 = w.url; await saveBook(b);
      try { renderAll(); } catch (e) {} openBook(b.id, false, true); toast(t300('Dos du livre ajouté') + ` (${w.src})`, 6000); return; }
  }
  btn.disabled = false; btn.textContent = old;
  toast(t300('Aucun dos trouvé pour ce livre.') + ' ' + (shopOn325() ? '' : t300('Les images d’Amazon et d’E.Leclerc sont désactivées (Paramètres › Confidentialité et sécurité).') + ' ') + (i13of300(b) ? '' : t300('Ajoutez son ISBN (Notice › Scanner le code-barres) pour chercher sur les fiches produit.') + ' ') + t300('Vous pouvez aussi photographier le dos (« Ajouter le dos du livre »).'), 10000);
}
document.addEventListener('click', async e => {
  const btn = e.target.closest && e.target.closest('#bBackFind300'); if (!btn || btn.disabled) return;
  e.preventDefault(); e.stopPropagation();
  const b = books.find(x => x.id === NAV.cur); if (!b) return;
  if (typeof prepareToolBook === 'function' && !await prepareToolBook()) return;
  if (typeof Z63 !== 'undefined') Z63.ret = false;
  await ficheFind300(b, btn);
}, true);

/* ---------- Paramètres : compteur, recherche en masse, dos à confirmer ---------- */
function settingsHTML300() {
  const have = books.filter(b => hasImg360(b, 'backCover')).length, wait = pending300().length, miss = todo300(true).length;
  return `<div id="pBack300" class="p300"><p class="hint">${t300('Dos des livres (4e de couverture)')} : <b data-no-i18n>${have}</b>${wait ? ` · ${t300('à confirmer')} : <b data-no-i18n>${wait}</b>` : ''}${miss ? ` · ${t300('à chercher')} : <b data-no-i18n>${miss}</b>` : ''}</p>
    <label class="chk"><input type="checkbox" id="pBackAuto300" ${DOS300.on() ? 'checked' : ''}> ${t300('Chercher automatiquement le dos des livres qui ont un ISBN (en arrière-plan)')}</label>
    ${shopOn325() || VENTE379 ? '' : `<p class="hint" id="pBackOff325">${t300('La recherche du dos utilise les photos des sites marchands (Amazon, E.Leclerc), désactivées par défaut. Pour l’activer : Paramètres › Confidentialité et sécurité. Sinon, photographiez le dos (fiche › Couverture).')}</p>`}
    <div class="btns">${miss && shopOn325() ? `<button type="button" class="btn g" id="pBackRun300">${t300('Chercher les dos manquants')} (${miss})</button>` : ''}${wait ? `<button type="button" class="btn g" id="pBackOk300">${t300('Dos à confirmer')} (${wait})</button>` : ''}</div>
    <p class="hint" id="pBackMsg300"></p></div>`;
}
function wire300() {
  const a = $('#pBackAuto300'); if (a) a.addEventListener('change', () => { localStorage.setItem(DOS300.ONKEY, a.checked ? '1' : '0'); if (a.checked) DOS300.schedule(3000); else DOS300.stop = true; });
  const ok = $('#pBackOk300'); if (ok) ok.addEventListener('click', () => { try { closeModal(); } catch (e) {} openConfirm300(); });
  const run = $('#pBackRun300'); if (run) run.addEventListener('click', async () => {
    const m = $('#pBackMsg300');
    if (DOS300.busy) { DOS300.stop = true; if (m) m.textContent = t300('Arrêt…'); return; }
    const d0 = DOS300.done, c0 = DOS300.cand; run.textContent = t300('Arrêter');
    await run300({bulk: true, all: true, ai: !!cfg.key, onStep: (n, tot, b) => { if (m && m.isConnected) m.innerHTML = `<span class="spin"></span> ${n} / ${tot} · <span data-no-i18n>${esc(dispTitle(b))}</span>`; }});
    const msg = `${t300('Dos ajoutés')} : ${DOS300.done - d0} · ${t300('à confirmer')} : ${DOS300.cand - c0}`;
    if (m && m.isConnected) { m.textContent = msg; const p = $('#pBack300'); if (p) { p.outerHTML = settingsHTML300(); wire300(); $('#pBackMsg300').textContent = msg; } } else toast(msg, 8000);
    try { renderAll(); } catch (e) {}
  });
}
{ const o = openSettings; openSettings = function () { const r = o.apply(this, arguments);
    try { const after = $('#pCov75') || $('#pCov'); if (after && !$('#pBack300')) { after.insertAdjacentHTML('afterend', settingsHTML300()); wire300(); } } catch (e) { console.warn('LibraID V3.00 paramètres', e); }
    return r; }; }

{ const st = document.createElement('style'); st.id = 'st300';
  st.textContent = '.g300{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}' +
    '.c300{display:flex;flex-direction:column;gap:6px;background:rgba(127,127,127,.08);border-radius:10px;padding:8px}' +
    '.c300 img{width:100%;aspect-ratio:2/3;object-fit:contain;background:#fff;border-radius:6px}' +
    '.c300t{display:flex;flex-direction:column;font-size:.8125rem;line-height:1.25}.c300t span,.c300t small{opacity:.75}' +
    '.c300b{display:flex;gap:6px}.c300b .btn{flex:1;min-height:40px}' +
    '#pBack300 .chk{display:flex;gap:8px;align-items:flex-start;margin:6px 0}' +
    '@media (max-width:520px){.g300{grid-template-columns:repeat(2,1fr)}}';
  document.head.appendChild(st); }

/* ---------- Aide intégrée + visite guidée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51;
    if (T.some(t => (t.topics || []).some(p => p.k300))) return T;
    const th = T.find(t => (t.topics || []).some(p => p.k86)) || T.find(t => t.k === 'add') || T[0];
    if (th && th.topics) {
      const k = th.topics.findIndex(p => p.k86);
      th.topics.splice(k >= 0 ? k + 1 : th.topics.length, 0, {k300: true, v: ['3.00'], t: 'Le dos des livres (4e de couverture)', s: 'Trouvé tout seul grâce à l’ISBN, vérifié par le code-barres',
        kw: 'dos verso quatrieme 4e de couverture arriere resume code barres confirmer automatique isbn',
        steps: [
          {x: 'Pour chaque livre qui a un ISBN, LibraID cherche son dos (4e de couverture) en arrière-plan, quand vous ne touchez pas l’écran, sur les photos des fiches produit (Amazon, E.Leclerc). Le code-barres imprimé au dos est lu sur l’appareil : s’il correspond à l’ISBN du livre, le dos est ajouté. Il est enregistré sur l’appareil et s’affiche au verso du livre 3D.'},
          {x: 'Pour un seul livre : livre 3D › Couverture › « Chercher le dos sur Internet ». Avec une clé Gemini, l’IA confirme les images sans code-barres lisible, puis cherche sur les sites des éditeurs et libraires si besoin.', prep: () => (typeof zoomMenu62 === 'function' ? zoomMenu62('cover') : null), sel: ['#zoom55 .z60-menu', '#zoom55 .z58-tools']},
          {x: 'Dans les Paramètres : le nombre de dos, la case « Chercher automatiquement », « Chercher les dos manquants » pour tous les livres d’un coup, et « Dos à confirmer » : une grille où vous répondez « C’est le dos » ou « Non » pour les images sans code-barres lisible. Un dos photographié par vous n’est jamais remplacé.', prep: () => (typeof settings51 === 'function' ? settings51('#pBack300') : null), sel: '#pBack300'}
        ]});
    }
    return T;
  });
}
if (typeof steps41 === 'function') {
  visite41(function (S41) {
    const S = S41, d = S.find(s => s.t === 'Les vues') || S.find(s => /couverture/i.test(s.x || ''));
    if (d && !/dos des livres/.test(d.x)) d.x += ' Le dos des livres (4e de couverture) est aussi cherché tout seul pour les livres qui ont un ISBN.';
    return S;
  });
}
