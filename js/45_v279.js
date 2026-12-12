/* =====================================================================
   SCANIBOOK V2.79 – CODES-BARRES EN PHOTO (1 OU PLUSIEURS) + RECHERCHE EN FOND
   1. Lecteur de codes-barres partout : EAN-13, EAN-8, UPC-A/E, QR Code, Code 128, Code 39/93,
      ITF, Codabar, Data Matrix, PDF417, Aztec (+ petit code prix à 5 chiffres collé à l'EAN).
      Le lecteur du navigateur (BarcodeDetector) est utilisé s'il existe ; sinon (iPhone, iPad,
      Firefox, PC) un lecteur intégré (ZXing, js/vendor/zxing.min.js) est chargé à la demande.
      Les anciennes fenêtres (Scanner le code-barres, Scanner plusieurs livres) détectent donc
      maintenant les codes toutes seules sur iPhone aussi.
   2. Fiche › livre 3D › Notice › « Photographier les codes-barres » : plusieurs photos à la suite
      du même livre (dos : code-barres, prix, âge ; page des mentions : ISBN, dépôt légal).
      Les codes sont lus sur l'appareil ; avec la clé Gemini, l'IA lit le texte imprimé
      (ISBN, prix, âge conseillé, dépôt légal, édition, collection, résumé) ; les bases de livres
      (Google Books, Open Library, BnF) sont interrogées avec l'ISBN trouvé, en fond de tâche.
      L'EAN-13 et l'ISBN sont couplés sur une seule photo (EAN magasin + ISBN imprimé).
   3. « Scanner plusieurs livres » : boutons « Photographier » et « Photos… » : une photo peut
      contenir plusieurs codes (pile de livres) ; chaque ISBN s'ajoute à la liste, et les
      informations lues (prix imprimé, âge, dépôt légal…) sont ajoutées aux livres rangés,
      même si l'analyse finit après « Ranger ».
   4. Fiche › Édition et classement : nouveaux champs Âge conseillé, Dépôt légal / parution,
      Édition / collection, Autre code (EAN).
   Aucun calque ni animation ajoutés (mode économie V2.52 respecté).
   ===================================================================== */
'use strict';
const FMT79 = {EAN_13: 'ean_13', EAN_8: 'ean_8', UPC_A: 'upc_a', UPC_E: 'upc_e', QR_CODE: 'qr_code', CODE_128: 'code_128', CODE_39: 'code_39', CODE_93: 'code_93', ITF: 'itf', CODABAR: 'codabar', DATA_MATRIX: 'data_matrix', PDF_417: 'pdf417', AZTEC: 'aztec'};
const ALLF79 = Object.values(FMT79);
const NAME79 = {ean_13: 'EAN-13', ean_8: 'EAN-8', upc_a: 'UPC-A', upc_e: 'UPC-E', qr_code: 'QR Code', code_128: 'Code 128', code_39: 'Code 39', code_93: 'Code 93', itf: 'ITF', codabar: 'Codabar', data_matrix: 'Data Matrix', pdf417: 'PDF417', aztec: 'Aztec'};
const ZX79 = {p: null, nat: undefined, readers: new Map(), NativeBD: window.BarcodeDetector || null, last: null};
const t79 = s => (typeof T28 === 'function' ? T28(s) : s);

/* ---------- 1. Lecteur : natif si possible, sinon ZXing chargé à la demande ---------- */
function loadZX79() {
  if (window.ZXing && window.ZXing.MultiFormatReader) return Promise.resolve(window.ZXing);
  if (ZX79.p) return ZX79.p;
  if (ZX79.fail && Date.now() - ZX79.fail < 20000) return Promise.reject(new Error(t79('Lecteur de codes-barres non chargé (hors ligne ?)')));
  ZX79.p = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'js/vendor/zxing.min.js'; s.async = true;
    s.addEventListener('load', () => { if (window.ZXing && window.ZXing.MultiFormatReader) res(window.ZXing); else rej(new Error(t79('Lecteur de codes-barres indisponible'))); });
    s.addEventListener('error', () => { ZX79.p = null; ZX79.fail = Date.now(); s.remove(); rej(new Error(t79('Lecteur de codes-barres non chargé (hors ligne ?)'))); });
    document.head.appendChild(s);
  });
  return ZX79.p;
}
async function native79() {
  if (ZX79.nat !== undefined) return ZX79.nat;
  ZX79.nat = null;
  const N = ZX79.NativeBD;
  if (N && !N.poly79) { try { const f = await N.getSupportedFormats(); if (f && f.includes('ean_13')) ZX79.nat = new N({formats: ALLF79.filter(x => f.includes(x))}); } catch (e) {} }
  return ZX79.nat;
}
function dims79(src) { return [src.naturalWidth || src.videoWidth || src.width || 0, src.naturalHeight || src.videoHeight || src.height || 0]; }
function gray79(src, max) {
  const [w0, h0] = dims79(src); if (!w0 || !h0) return null;
  const s = Math.min(1, max / Math.max(w0, h0)), w = Math.max(1, Math.round(w0 * s)), h = Math.max(1, Math.round(h0 * s));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(src, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, L = new Uint8ClampedArray(w * h);
  for (let i = 0, j = 0; j < L.length; i += 4, j++) L[j] = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
  return {L, w, h};
}
function rot79(G) {   // 90° : codes photographiés de côté
  const {L, w, h} = G, R = new Uint8ClampedArray(w * h);
  for (let y = 0; y < h; y++) { const o = y * w; for (let x = 0; x < w; x++) R[x * h + (h - 1 - y)] = L[o + x]; }
  return {L: R, w: h, h: w};
}
function reader79(Z, formats, hard) {
  const key = formats.join() + (hard ? '+' : ''); let r = ZX79.readers.get(key); if (r) return r;
  const hints = new Map(), F = formats.map(f => Z.BarcodeFormat[Object.keys(FMT79).find(k => FMT79[k] === f)]).filter(v => v != null);
  hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, F); if (hard) hints.set(Z.DecodeHintType.TRY_HARDER, true);
  r = new Z.MultiFormatReader(); r.setHints(hints); ZX79.readers.set(key, r); return r;
}
function once79(Z, G, formats, hard) {
  try {
    const bmp = new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.RGBLuminanceSource(G.L, G.w, G.h)));
    const res = reader79(Z, formats, hard).decodeWithState(bmp); if (!res) return null;
    const name = Z.BarcodeFormat[res.getBarcodeFormat()], format = FMT79[name] || String(name || '').toLowerCase();
    let ext = null; try { const md = res.getResultMetadata(); ext = md && md.get(Z.ResultMetadataType.UPC_EAN_EXTENSION) || null; } catch (e) {}
    const pts = (res.getResultPoints() || []).filter(Boolean).map(p => [p.getX(), p.getY()]);
    return {rawValue: res.getText(), format, ext: ext ? String(ext) : null, pts};
  } catch (e) { return null; }
}
function blank79(G, pts, oneD) {   // efface le code trouvé pour chercher le suivant sur la même photo
  if (!pts.length) return false;
  let x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0])), y0 = Math.min(...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1]));
  const w = Math.max(12, x1 - x0, y1 - y0);
  if (oneD) { x0 -= w * .14; x1 += w * .5; y0 -= w * .55; y1 += w * .55; } else { const m = w * .2; x0 -= m; x1 += m; y0 -= m; y1 += m; }
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(G.w, Math.ceil(x1)); y1 = Math.min(G.h, Math.ceil(y1));
  for (let y = y0; y < y1; y++) G.L.fill(255, y * G.w + x0, y * G.w + x1);
  return true;
}
const ONED79 = new Set(['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'code_93', 'itf', 'codabar']);
async function zxDecode79(src, {formats = ALLF79, max = 1400, hard = true, multi = 4} = {}) {
  const Z = await loadZX79(), out = [];
  const run = G => { if (!G) return; for (let k = 0; k < multi; k++) { const c = once79(Z, G, formats, hard); if (!c) break;
    const o = out.find(x => x.rawValue === c.rawValue); if (o) { if (c.ext && !o.ext) o.ext = c.ext; } else out.push(c);
    if (!blank79(G, c.pts, ONED79.has(c.format))) break; } };
  run(gray79(src, max));
  if (!out.length && hard) { const G = gray79(src, Math.round(max * .6)); run(G); if (!out.length && G) run(rot79(gray79(src, max))); }
  return out.map(c => ({rawValue: c.rawValue, format: c.format, ext: c.ext}));
}
/* lecture d'une image ou d'une vidéo : photo = recherche complète (plusieurs codes, code prix) */
async function detect79(src, {photo = false, formats = ALLF79} = {}) {
  const nat = await native79(); let res = [];
  if (nat) { try { res = (await nat.detect(src)).filter(c => formats.includes(c.format)).map(c => ({rawValue: c.rawValue, format: c.format, ext: null})); } catch (e) {} }
  if (!nat || photo) {
    try { (await zxDecode79(src, {formats, hard: photo, max: photo ? 1600 : 900, multi: photo ? 6 : 1})).forEach(c => { const o = res.find(x => x.rawValue === c.rawValue); if (o) { if (c.ext) o.ext = c.ext; } else res.push(c); }); }
    catch (e) { if (!nat) throw e; }
  }
  ZX79.last = res; return res;
}
/* BarcodeDetector de remplacement : les fenêtres existantes détectent toutes seules sur iPhone */
class PolyBD79 {
  constructor(o) { this.f = (o && o.formats && o.formats.length) ? o.formats.filter(f => ALLF79.includes(f)) : ALLF79.slice(); }
  static async getSupportedFormats() { return ALLF79.slice(); }
  async detect(src) {
    const still = !(typeof HTMLVideoElement !== 'undefined' && src instanceof HTMLVideoElement);
    const z = await zxDecode79(src, {formats: this.f, hard: still, max: still ? 1600 : 900, multi: still ? 4 : 1});
    return z.map(c => ({rawValue: c.rawValue, format: c.format, boundingBox: null, cornerPoints: []}));
  }
}
PolyBD79.poly79 = true;
if (!ZX79.NativeBD) window.BarcodeDetector = PolyBD79;
else native79().then(n => { if (!n) window.BarcodeDetector = PolyBD79; });   // présent mais sans EAN (certains PC/Mac)

/* ---------- 2. Couplage EAN-13 / ISBN, code prix ---------- */
function isbnOf79(s) {
  let c = cleanIsbn(s || ''); if (c.length === 10 && isbnValid(c)) c = SCANLY_SOURCES.isbn13(c);
  return c.length === 13 && /^97[89]/.test(c) && isbnValid(c) ? c : null;
}
function ext5Price79(e) {   // code à 5 chiffres collé à l'EAN : 1er chiffre = monnaie
  if (!/^\d{5}$/.test(e || '')) return null; const cur = {0: '£', 1: '£', 3: '$ AU', 4: '$ NZ', 5: '$ US', 6: '$ CA'}[e[0]];
  const v = parseInt(e.slice(1), 10); if (!cur || !v || v >= 9999) return null;
  return (v / 100).toFixed(2).replace('.', ',') + ' ' + cur;
}
function pair79(codes, t) {
  t = t || {}; const o = {codes: []};
  for (const c of codes || []) {
    const v = String(c.rawValue || '').trim(), d = v.replace(/\s/g, '');
    if (!o.codes.some(x => x.v === v)) o.codes.push({f: c.format, v, ext: c.ext || null});
    if (/^97[89]\d{10}$/.test(d) && isbnValid(d)) { if (!o.isbn) o.isbn = d; }
    else if (/^(ean_13|ean_8|upc_a|upc_e)$/.test(c.format)) { if (!o.ean) o.ean = d; }
    else { const m = v.match(/97[89][\d -]{10,17}/); const i = m && isbnOf79(m[0]); if (i && !o.isbn) o.isbn = i; }
    if (c.ext && !o.ext) o.ext = c.ext;
  }
  const ti = isbnOf79(t.isbn);
  if (ti) { if (!o.isbn) { o.isbn = ti; o.isbnFrom = 'texte'; } else if (ti !== o.isbn) o.isbnOther = ti; }
  const te = cleanIsbn(t.ean || '').replace(/X/g, '');
  if (!o.ean && /^\d{8,14}$/.test(te) && te !== o.isbn && !isbnOf79(te)) o.ean = te;
  if (o.ext) o.extPrice = ext5Price79(o.ext);
  return o;
}

/* ---------- 3. Lecture du texte imprimé par l'IA (clé Gemini de l'utilisateur) ---------- */
async function aiRead79(dataUrl, codes) {
  const prompt = `Photo d'un livre (souvent la 4e de couverture, ou la page des mentions légales). Codes-barres déjà décodés sur l'appareil : ${JSON.stringify((codes || []).map(c => c.rawValue + (c.ext ? ' +' + c.ext : '')))}.
Lis le texte imprimé et identifie l'ouvrage (marché français en priorité). N'invente rien : null si absent, illisible ou incertain.
JSON : {"isbn":"ISBN imprimé (chiffres, X possible) ou null","ean":"code EAN imprimé sous le code-barres s'il diffère de l'ISBN, ou null","titre":"… ou null","auteur":"Prénom Nom ou null","serie":"… ou null","tome":nombre ou null,"editeur":"… ou null","collection":"… ou null","prix_eur":prix imprimé en euros (15,90 € → 15.9) ou null,"prix_texte":"mention de prix telle qu'imprimée ou null","age":"âge conseillé tel qu'imprimé (Dès 8 ans, 9-12 ans…) ou null","depot_legal":"dépôt légal tel qu'imprimé (mars 2023…) ou null","annee":année de parution ou null,"edition":"mention d'édition ou d'impression (2e édition, achevé d'imprimer en 2022…) ou null","resume":"résumé du texte de 4e de couverture en 1 à 2 phrases sans spoiler, ou null","genre":"genre court ou null","type":"un parmi ${TYPES.join(', ')}, ou null","livre_cadre":[ymin,xmin,ymax,xmax] cadre de la 4e de couverture ENTIÈRE du livre sur la photo, en millièmes (0-1000) de la hauteur et de la largeur de la photo, ou null si le livre n'est pas entièrement visible}`;
  const o = await gemini([{text: prompt}, {inlineData: {mimeType: 'image/jpeg', data: dataUrl.split(',')[1]}}], {task: 'photo.livre', json: true, think: 'off', timeout: 90000});
  return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
}
const KEYS79 = ['isbn', 'ean', 'titre', 'auteur', 'serie', 'tome', 'editeur', 'collection', 'prix_eur', 'prix_texte', 'age', 'depot_legal', 'annee', 'edition', 'resume', 'genre', 'type'];
function mergeText79(a, b) { for (const k of KEYS79) { const v = b && b[k]; if (v != null && v !== '' && v !== 'null' && (a[k] == null || a[k] === '')) a[k] = v; } return a; }
/* ce que la photo apporte au livre : on ne remplace jamais ce qui est déjà rempli (sauf prix estimé) */
function fields79(P, t) {
  const f = {}, n = v => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : null; };
  if (P.isbn) f.isbn = P.isbn;
  if (t.titre) f.title = String(t.titre); if (t.auteur) f.author = String(t.auteur);
  if (t.serie) f.series = String(t.serie); if (t.tome != null && n(t.tome)) f.volume = Math.round(n(t.tome));
  if (t.editeur) f.publisher = String(t.editeur);
  const y = n(t.annee) || (String(t.depot_legal || '').match(/\b(1[89]\d\d|20\d\d)\b/) || [])[1]; if (y) f.year = parseInt(y, 10);
  if (t.prix_eur != null && n(t.prix_eur) > 0 && n(t.prix_eur) < 1000) f.price = n(t.prix_eur);
  if (t.resume) f.description = String(t.resume); if (t.genre) f.genre = String(t.genre);
  if (TYPES.includes(t.type)) f.type = t.type;
  const x = {};
  if (t.age) x.age79 = String(t.age); if (t.depot_legal) x.dl79 = String(t.depot_legal);
  const ed = [t.edition, t.collection].filter(Boolean).map(String).join(' · '); if (ed) x.edition79 = ed;
  if (P.ean) x.ean79 = P.ean; if (P.extPrice) x.priceExt79 = P.extPrice; if (t.prix_texte) x.priceText79 = String(t.prix_texte);
  if (P.codes && P.codes.length) x.codes79 = P.codes.slice(0, 12);
  return {f, x};
}
function applyTo79(b, F) {   // F = fields79 ; renvoie les libellés remplis
  const done = [];
  for (const [k, v] of Object.entries(F.f)) {
    if (k === 'price') { if (b.price == null || b.price === '' || /IA|Google/.test(b.priceSource || '')) { if (b.price !== v) done.push('prix'); b.price = v; b.priceSource = 'Prix imprimé'; } continue; }
    if (k === 'type') { if (!b.type || b.type === 'Autre') { b.type = v; done.push('type'); } continue; }
    if (b[k] == null || b[k] === '') { b[k] = v; done.push(META_FIELDS[k] || k); }
  }
  for (const [k, v] of Object.entries(F.x)) {
    if (k === 'codes79') { const old = b.codes79 || []; const all = old.concat(v.filter(c => !old.some(o => o.v === c.v))); if (all.length !== old.length) b.codes79 = all.slice(0, 12); continue; }
    if (!b[k]) { b[k] = v; done.push({age79: 'âge', dl79: 'dépôt légal', edition79: 'édition', ean79: 'EAN', priceExt79: 'code prix', priceText79: 'prix imprimé'}[k] || k); }
  }
  if (b.title) b.unknown = false;
  return [...new Set(done)];
}
function codesHTML79(codes) {
  return (codes || []).map(c => `<span class="ch79" data-no-i18n><b>${esc(NAME79[c.f] || c.f || '?')}</b> ${esc(String(c.v).slice(0, 60))}${c.ext ? ' <i>+' + esc(c.ext) + '</i>' : ''}</span>`).join('');
}
function shotOf79(src, max = 1600) { return resize(src, max, .9); }

/* ---------- 4. Fiche : plusieurs photos du même livre ---------- */
const FX79 = {job: null};
function ficheShows79(b) { const d = $('#dBody'); return !!(d && $('#drawer').classList.contains('on') && d.dataset.bid79 === b.id && $('#dBody #eTitle')); }
function openCodes79(b, isNew) {
  const J = {b, isNew, shots: [], seen: new Set(), text: {}, P: {codes: []}, look: null, lookIsbn: null, pend: 0, back: null, closed: false, applied: false};
  FX79.job = J;
  openModal(`<div class="dhead"><h3>${esc(t79('Photographier les codes-barres'))}</h3><button class="x" data-close>×</button></div><div class="mbody c79">
    <p class="hint" style="margin-top:0">${esc(t79('Photographiez le dos du livre (code-barres, prix, âge), puis si besoin la page des mentions (ISBN, dépôt légal). Plusieurs photos à la suite : tout est réuni pour ce livre.'))}</p>
    <div class="camwrap" style="aspect-ratio:16/9"><video id="c79Vid" autoplay playsinline muted></video><div class="camframe" style="top:18%;right:10%;bottom:18%;left:10%;inset:18% 10%"><i></i><i></i><i></i><i></i></div>
      <div class="camoff" id="c79Off">${I('isbn')}<div>${esc(t79('Activation de la caméra…'))}</div></div></div>
    <div class="btns"><button class="btn p" id="c79Shot">📸 ${esc(t79('Prendre la photo'))}</button><label class="btn s" style="cursor:pointer">${I('img')} ${esc(t79('Photos…'))}<input type="file" id="c79File" accept="image/*" multiple hidden></label></div>
    <p class="hint" id="c79Msg" aria-live="polite">${esc(t79('Les codes-barres sont lus tout seuls dans le cadre.'))}</p>
    <div id="c79Sum" class="sum79"></div>
    <label class="hint ck79" id="c79BackL" hidden><input type="checkbox" id="c79Back"><img alt="" class="bk81"> ${esc(t79('Garder le dos détouré comme 4e de couverture'))}</label>
    <div class="btns"><button class="btn p" id="c79Ok" disabled>${esc(t79('Appliquer à la fiche'))}</button></div></div>`, 'sm');
  const msg = s => { const m = $('#c79Msg'); if (m) m.textContent = s; };
  const draw = () => {
    const el = $('#c79Sum'); if (!el) return; const P = J.P, t = J.text, r = J.look && J.look.r;
    const row = (l, v) => v ? `<div class="r79"><span>${esc(t79(l))}</span><b data-no-i18n>${esc(String(v))}</b></div>` : '';
    el.innerHTML = (P.codes.length ? `<div class="chs79">${codesHTML79(P.codes)}</div>` : '')
      + row('ISBN', P.isbn ? P.isbn + (P.isbnFrom ? ' (' + t79('lu dans le texte') + ')' : '') : '') + row('EAN (autre code)', P.ean)
      + (P.isbn && b.isbn && !sameIsbn313(b.isbn, P.isbn) ? `<div class="hint bad79">${esc(t79('Attention : la fiche a déjà un autre ISBN'))} (${esc(b.isbn)}). ${esc(t79('Il sera remplacé après votre confirmation.'))}</div>` : '')
      + row('Titre', (r && r.title) || t.titre) + row('Auteur', (r && r.author) || t.auteur) + row('Éditeur', t.editeur || (r && r.publisher))
      + row('Prix imprimé', t.prix_eur != null && isFinite(parseFloat(t.prix_eur)) ? parseFloat(t.prix_eur).toFixed(2).replace('.', ',') + ' €' : t.prix_texte) + row('Code prix', P.extPrice)
      + row('Âge conseillé', t.age) + row('Dépôt légal', t.depot_legal) + row('Édition / collection', [t.edition, t.collection].filter(Boolean).join(' · '))
      + (J.pend ? `<div class="hint"><span class="spin"></span> ${esc(t79('Recherche en cours (bases de livres, IA)… vous pouvez déjà appliquer : la suite arrivera en fond.'))}</div>` : '');
    const ok = $('#c79Ok'); if (ok) ok.disabled = !P.codes.length && !Object.keys(t).length && !J.shots.length;
  };
  J.draw = draw;
  const recompute = () => { J.P = pair79(J.shots.flatMap(s => s.codes), J.text); startLookup79(J); draw(); };
  const addShot = async (src, isPhoto) => {
    const s = {codes: [], url: null}; J.shots.push(s); J.pend++; draw();
    try {
      s.codes = await detect79(src, {photo: true});
      const fresh = s.codes.filter(c => !J.seen.has(c.rawValue)); fresh.forEach(c => J.seen.add(c.rawValue));
      if (s.codes.length) beep27(true);
      msg(s.codes.length ? `${s.codes.length} ${t79('code(s) lu(s)')} : ${s.codes.map(c => NAME79[c.format] || c.format).join(', ')}` : t79('Aucun code-barres lu sur cette photo : le texte sera lu par l’IA.'));
      if (isPhoto) { s.url = shotOf79(src); if (s.codes.some(c => /^97[89]/.test(c.rawValue) || /^(ean|upc)/.test(c.format)) || !J.backShot) J.backShot = s; }   /* V2.81 : la photo n'est gardée comme dos qu'une fois le livre détouré */
      recompute();
      if (isPhoto && cfg.key) { J.pend++; draw();
        try { const tx = await aiRead79(s.url, s.codes); mergeText79(J.text, tx);
          if (J.backShot === s && tx && tx.livre_cadre && typeof crop81 === 'function') { const u = await crop81(s.url, tx.livre_cadre);
            if (u) { J.back = u; const lab = $('#c79BackL'); if (lab) { lab.hidden = false; const im = lab.querySelector('img'); if (im) im.src = u; } const ck = $('#c79Back'); if (ck && !b.backCover) ck.checked = true; if (J.closed && !b.backCover) J.keepBack = true; } } }
        catch (e) { msg('IA : ' + e.message); }
        finally { J.pend--; recompute(); if (J.closed) finish79(J); } }
      else if (isPhoto && !s.codes.length) msg(t79('Aucun code lu. Ajoutez la clé Gemini (Paramètres) pour lire aussi le texte imprimé.'));
    } catch (e) { msg(e.message); }
    finally { J.pend--; draw(); if (J.closed) finish79(J); }
  };
  J.addShot = addShot;
  $('#c79Shot').onclick = () => { const v = $('#c79Vid'); if (!v || !v.videoWidth) { toast(t79('Caméra non disponible : utilisez « Photos… »')); return; } addShot(v, true); };
  $('#c79File').onchange = async e => { const fs = [...(e.target.files || [])]; e.target.value = '';
    for (const f of fs) { const u = URL.createObjectURL(f); try { const img = await srcToImg(u); await addShot(img, true); } catch (er) { msg(er.message); } finally { URL.revokeObjectURL(u); } } };
  $('#c79Ok').onclick = async () => { const ok = $('#c79Ok'); if (ok && ok.disabled) return;
    /* V3.13 : un ISBN déjà présent (même mis automatiquement) peut être remplacé, après confirmation */
    const nw = J.P.isbn, cur = ficheShows79(b) ? $('#dBody #eIsbn').value : b.isbn;
    if (nw && !sameIsbn313(cur, nw)) { if (cleanIsbn(cur || '')) { if (ok) ok.disabled = true; const yes = await askIsbnChange313(cur, nw); if (ok && ok.isConnected) ok.disabled = false; if (!yes) return; } J.newIsbn = nw; }
    J.closed = true; J.keepBack = !!($('#c79Back') && $('#c79Back').checked); closeModal(); finish79(J); };
  draw();
  live79('c79Vid', 'c79Off', () => FX79.job === J && !J.closed && $('#c79Vid'), codes => {
    const fresh = codes.filter(c => !J.seen.has(c.rawValue)); if (!fresh.length) return;
    fresh.forEach(c => J.seen.add(c.rawValue)); beep27(true);
    J.shots.push({codes: fresh, url: null}); msg(`${t79('Code lu')} : ${fresh.map(c => (NAME79[c.format] || c.format) + ' ' + c.rawValue).join(', ')} — ${t79('prenez la photo pour lire aussi le prix, l’âge…')}`);
    recompute();
  });
}
/* caméra + détection continue (tous formats) */
function live79(vidId, offId, alive, onCodes) {
  (async () => {
    try { stopCam(); stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: 'environment'}, width: {ideal: 1920}, height: {ideal: 1080}}, audio: false});
      const v = $('#' + vidId); if (!v) return stopCam(); v.srcObject = stream; const off = $('#' + offId); if (off) off.style.display = 'none'; }
    catch (e) { const off = $('#' + offId); if (off) off.innerHTML = `${I('isbn')}<div>${esc(t79('Caméra indisponible : utilisez « Photos… ».'))}</div>`; return; }
    const loop = async () => { if (!alive() || !stream) return; const v = $('#' + vidId);
      try { if (v && v.videoWidth) { const r = await detect79(v); if (r.length) onCodes(r); } } catch (e) {}
      setTimeout(loop, 450); };
    loop();
  })();
}
function startLookup79(J) {
  const isbn = J.P.isbn; if (!isbn || J.lookIsbn === isbn) return; J.lookIsbn = isbn;
  const L = {isbn, r: null}; J.look = L; J.pend++;
  isbnLookup(isbn, null, {useAI: false}).then(r => { L.r = r; }).catch(() => {}).finally(() => { J.pend--; if (J.draw) J.draw(); if (J.closed) finish79(J); });
}
/* applique à la fiche (si elle est toujours ouverte) ou directement au livre enregistré */
async function finish79(J) {
  const b = J.b, t = J.text, F = fields79(J.P, t), done = [];
  if (J.newIsbn && !J.isbnDone) { J.isbnDone = true; isbnChange313(b, J.newIsbn); done.push('ISBN'); }
  if (J.keepBack && J.back && !b.backCover && !J.backDone) { b.backCover = J.back; J.backDone = true; done.push('4e de couverture'); }
  const r = J.look && J.look.r;
  if (r && r.found && !J.lookDone) { J.lookDone = true; const hadPrice = b.price != null && b.price !== '';
    for (const k of Object.keys(META_FIELDS)) { const v = r[k]; if (v == null || v === '' || k === 'isbn') continue; if (k === 'cover' && b.coverManual) continue; if (b[k] == null || b[k] === '') { b[k] = v; done.push(META_FIELDS[k]); } }
    if (!hadPrice && r.price != null) b.priceSource = r.priceSource; if (r.bnfRef && !b.bnfRef) b.bnfRef = r.bnfRef; }
  done.push(...applyTo79(b, F));
  const shown = ficheShows79(b);
  if (shown) {   // champs du formulaire : on ne remplit que les cases vides (sauf prix estimé remplacé par le prix imprimé)
    const map = {title: '#eTitle', author: '#eAuthor', series: '#eSeries', volume: '#eVol', publisher: '#ePub', year: '#eYear', pages: '#ePages', genre: '#eGenre', isbn: '#eIsbn', price: '#ePrice'};
    for (const [k, sel] of Object.entries(map)) { const el = $('#dBody ' + sel); if (!el || b[k] == null || b[k] === '') continue;
      if (el.value === '' || (k === 'price' && b.priceSource === 'Prix imprimé')) { el.value = String(b[k]); bookDirty = true; } }
    const ty = $('#dBody #eType'); if (ty && b.type && [...ty.options].some(o => o.value === b.type) && (!ty.value || ty.value === 'Autre')) ty.value = b.type;
    fill79(b);
  }
  if (!J.isNew && books.some(x => x.id === b.id)) await saveBook(b);
  const uniq = [...new Set(done)].filter(Boolean);
  if (J.pend > 0) { if (!J.toastWait) { J.toastWait = true; toast(t79('Codes appliqués. La recherche continue en fond…'), 3500); } return; }
  if (J.applied && !uniq.length) return; J.applied = true;
  toast(uniq.length ? `${t79('Ajouté à la fiche')} : ${uniq.slice(0, 7).map(t79).join(', ')}${shown ? ' — ' + t79('vérifiez puis Enregistrer') : ''}` : t79('Rien de nouveau trouvé pour ce livre.'), 6000);
  if (shown && J.backDone && typeof initViewer === 'function') { /* le livre 3D montrera le dos à la prochaine ouverture */ }
}

/* champs supplémentaires dans « Édition et classement » */
const XF79 = [['eAge79', 'age79', 'Âge conseillé', 'Dès 8 ans'], ['eDl79', 'dl79', 'Dépôt légal / parution', 'mars 2023'], ['eEd79', 'edition79', 'Édition / collection', '2e édition · Folio'], ['eEan79', 'ean79', 'Autre code (EAN)', '']];
function fill79(b) { XF79.forEach(([id, k]) => { const el = $('#dBody #' + id); if (el && !el.value && b[k]) el.value = b[k]; }); const c = $('#dBody #codes79'); if (c) c.innerHTML = codesHTML79(b.codes79); }
function fiche79(b) {
  const body = $('#dBody'); if (!body || !$('#dBody #eTitle')) return; body.dataset.bid79 = b.id;
  /* bouton (invisible) de la liste Notice du livre 3D */
  if (!$('#dBody #bCodes79')) { const box = body.querySelector('.fsub20 .btns') || body.querySelector('.fsub20'); if (box) { const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn s sm'; bt.id = 'bCodes79'; bt.textContent = t79('Photographier les codes-barres'); bt.addEventListener('click', () => openCodes79(b, !books.some(x => x.id === b.id))); box.appendChild(bt); } }
  const ed = body.querySelector('details[data-sec="edit78"] .fsec20-body') || ($('#dBody #ePrice') && $('#dBody #ePrice').closest('.fsec20-body'));
  if (ed && !$('#dBody #eAge79')) {
    const g = document.createElement('div'); g.className = 'g2 x79';
    g.innerHTML = XF79.map(([id, k, l, ph]) => `<div><label class="l">${esc(t79(l))}</label><input class="fld" id="${id}" value="${esc(b[k] || '')}" placeholder="${esc(ph)}" data-no-i18n></div>`).join('');
    ed.appendChild(g);
    const c = document.createElement('div'); c.id = 'codes79'; c.className = 'chs79'; c.innerHTML = codesHTML79(b.codes79); ed.appendChild(c);
  }
  const save = $('#bSave'); if (save && !save.dataset.s79) { save.dataset.s79 = '1'; const prev = save.onclick;
    save.onclick = function () { XF79.forEach(([id, k]) => { const el = $('#dBody #' + id); if (!el) return; const v = el.value.trim(); if (v) b[k] = v; else delete b[k]; }); return prev ? prev.apply(this, arguments) : undefined; }; }
}
{ const before = openBook;
  openBook = function (idOrBook, isNew) {
    const r = before.apply(this, arguments);
    try { const b = isNew ? idOrBook : books.find(x => x.id === idOrBook); if (b) fiche79(b); } catch (e) { console.warn('SCANIBOOK V2.79 fiche', e); }
    return r;
  }; }
if (!TOOLS58.notice.includes('#bCodes79')) TOOLS58.notice.splice(1, 0, '#bCodes79');
if (!NOTICE78.includes('#bCodes79')) NOTICE78.splice(1, 0, '#bCodes79');
LAB78.bCodes79 = 'Photographier les codes-barres (1 ou plusieurs)';
ICON60.cam79 = '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>';
IC60.bCodes79 = 'cam79';

/* ---------- 5. Scanner plusieurs livres : photos (plusieurs codes par photo) ---------- */
const RF79 = {extra: new Map(), t0: 0, hook: 0, pend: 0, saved: false};
function rfStatus79() { const s = $('#rf79St'); if (s) s.innerHTML = RF79.pend ? `<span class="spin"></span> ${RF79.pend} ${esc(t79('photo(s) en analyse (codes, texte, IA)…'))}` : ''; }
function rfAddIsbn79(isbn) { const inp = $('#rfIn'), add = $('#rfAdd'); if (!inp || !add) return false; inp.value = isbn; add.click(); inp.blur(); return true; }
async function rfShot79(src) {
  RF79.pend++; rfStatus79();
  try {
    const codes = await detect79(src, {photo: true}), url = cfg.key ? shotOf79(src, 1400) : null;
    const isb = [...new Set(codes.map(c => isbnOf79(c.rawValue)).filter(Boolean))];
    if (codes.length) beep27(true);
    const put = (i, F) => { F.f.isbn = i; RF79.extra.set(i, F); if (RF79.saved || !rfAddIsbn79(i)) late79(i, F); };
    /* 1) les ISBN lus sur l'appareil entrent tout de suite dans la liste */
    isb.forEach(i => put(i, fields79(pair79(codes.filter(c => isbnOf79(c.rawValue) === i), {}), {})));
    /* 2) une photo d'un seul livre : l'IA lit le texte (ISBN imprimé, prix, âge…) en fond */
    let text = {};
    if (cfg.key && isb.length <= 1) { try { text = await aiRead79(url, codes); } catch (e) { toast('IA : ' + e.message, 4000); } }
    const P = pair79(codes, text);
    if (P.isbn && (isb.length <= 1)) put(P.isbn, fields79(P, text));
    if (!P.isbn && !isb.length) { const m = $('#rfMsg'); if (m) m.textContent = codes.length ? `${t79('Code non-livre')} (${codes.map(c => NAME79[c.format] || c.format).join(', ')}) : ${t79('photographiez le dos avec l’ISBN imprimé.')}` : t79('Aucun code lu sur la photo : rapprochez-vous ou évitez les reflets.'); }
  } catch (e) { const m = $('#rfMsg'); if (m) m.textContent = e.message; }
  finally { RF79.pend--; rfStatus79(); }
}
/* infos arrivées après « Ranger » : ajoutées au livre déjà rangé */
async function late79(isbn, F) {
  const b = books.filter(x => x.isbn && cleanIsbn(x.isbn) === isbn && (x.addedAt || 0) >= RF79.t0).pop(); if (!b) return;
  if (applyTo79(b, F).length) { await saveBook(b); if (typeof renderAll === 'function') renderAll(); }
}
{ const putMany0 = DB.putMany.bind(DB);
  DB.putMany = function (store, list) {
    if (store === 'books' && RF79.hook > Date.now() && Array.isArray(list)) list.forEach(b => { const F = b && b.isbn && RF79.extra.get(cleanIsbn(b.isbn)); if (F) applyTo79(b, F); });
    return putMany0.apply(this, arguments);
  }; }
if (typeof openRafale27 === 'function') {
  const rf0 = openRafale27;
  openRafale27 = function () {
    const r = rf0.apply(this, arguments);
    RF79.extra = new Map(); RF79.t0 = Date.now(); RF79.saved = false; RF79.pend = 0;
    const read = $('#rfRead'); if (read && !$('#rf79Shot')) {
      read.insertAdjacentHTML('beforebegin', `<button class="btn p" id="rf79Shot" type="button">📸 ${esc(t79('Photographier'))}</button><label class="btn s" style="cursor:pointer" id="rf79Lab">${I('img')} ${esc(t79('Photos…'))}<input type="file" id="rf79File" accept="image/*" multiple hidden></label>`);
      read.classList.remove('p'); read.classList.add('s');
      const st = document.createElement('p'); st.id = 'rf79St'; st.className = 'hint'; st.setAttribute('aria-live', 'polite'); read.parentElement.after(st);
      const h = $('#mbox .mbody > p.hint'); if (h) h.textContent = t79('Présentez les codes-barres l’un après l’autre (lecture automatique, bip à chaque livre), ou photographiez-en un ou plusieurs d’un coup : une photo du dos permet aussi de lire le prix, l’âge conseillé et le dépôt légal. Rangez tout à la fin.');
      $('#rf79Shot').onclick = () => { const v = $('#bcVid'); if (!v || !v.videoWidth) { toast(t79('Caméra non disponible : utilisez « Photos… »')); return; } rfShot79(v); };
      $('#rf79File').onchange = async e => { const fs = [...(e.target.files || [])]; e.target.value = '';
        for (const f of fs) { const u = URL.createObjectURL(f); try { await rfShot79(await srcToImg(u)); } catch (er) { toast(er.message); } finally { URL.revokeObjectURL(u); } } };
      const sv = $('#rfSave'); if (sv) sv.addEventListener('click', () => { RF79.hook = Date.now() + 5000; RF79.saved = true; if (RF79.pend) toast(t79('Livres rangés. Les photos encore en analyse compléteront les fiches en fond.'), 5000); }, true);
    }
    return r;
  };
}

/* ---------- Styles ---------- */
(function () {
  const s = document.createElement('style'); s.id = 'css79';
  s.textContent = `
.c79 .btns{flex-wrap:wrap}
#c79Msg{min-height:1.2em;margin:8px 0 0}
.sum79{margin-top:8px;display:flex;flex-direction:column;gap:4px}
.sum79 .r79{display:flex;gap:8px;font-size:13.5px;line-height:1.3}
.sum79 .r79 span{color:var(--slate);flex:0 0 42%;max-width:180px}
.sum79 .r79 b{flex:1;min-width:0;overflow-wrap:anywhere;font-weight:600}
.chs79{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}
.chs79:empty{display:none}
.ch79{display:inline-block;max-width:100%;padding:3px 8px;border-radius:12px;background:rgba(40,60,110,.09);font-size:12px;overflow-wrap:anywhere}
.ch79 b{font-weight:700;margin-right:3px}
html[data-mode29=dark] .ch79{background:rgba(255,255,255,.1)}
.ck79{display:flex;gap:8px;align-items:center;margin-top:10px}
#rf79St{min-height:0;margin:6px 0 0}
.bad79{color:#b3412e}html[data-mode29=dark] .bad79{color:#ff9d8a}
#rf79St:empty{display:none}
.x79 input{font-size:16px}
@media (max-width:480px){.c79 .btns .btn,.c79 .btns label.btn{flex:1 1 auto}}
`;
  document.head.appendChild(s);
})();

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  const themesBefore79 = themes51;
  themes51 = function () {
    const T = themesBefore79(), all = T.flatMap(t => t.topics || []);
    if (!all.some(p => p.k79)) {
      const add = T.find(t => t.k === 'add') || T[0];
      const i = add.topics.findIndex(p => /rafale/.test(p.kw || ''));
      add.topics.splice(i < 0 ? add.topics.length : i + 1, 0, {k79: true, t: 'Photographier les codes-barres', s: 'Un ou plusieurs, avec prix, âge, dépôt légal', v: ['2.79'],
        kw: 'code barre codes-barres ean ean13 ean-8 upc qr code 128 photo plusieurs isbn prix age depot legal edition collection dos 4e couverture rafale fond',
        steps: [
          {x: 'Dans la fiche d’un livre : touchez le livre, puis « Notice » › « Photographier les codes-barres ». Prenez une ou plusieurs photos à la suite (le dos, puis la page des mentions) : les codes (EAN-13, EAN-8, UPC, QR Code, Code 128…) sont lus sur l’appareil, et avec la clé Gemini l’IA lit aussi le prix imprimé, l’âge conseillé, le dépôt légal et l’édition. L’EAN et l’ISBN sont couplés sur une seule photo.', prep: () => zoomMenu62('notice'), sel: ['#zoom55 .z60-item[data-t58="bCodes79"]', '#zoom55 .z60-menu', '#zoom55 .z58-tools']},
          {x: '« Appliquer à la fiche » remplit seulement les cases vides (le prix imprimé remplace un prix estimé). La recherche dans les bases de livres continue en fond : vous pouvez fermer, la suite arrive toute seule. Les nouvelles cases Âge conseillé, Dépôt légal, Édition / collection et Autre code sont dans « Édition et classement ».', prep: async () => { if (typeof Z55 !== 'undefined' && Z55.open) closeZoom55(); await fiche51('#eAge79'); }, sel: ['#dBody #eAge79', '#dBody details[data-sec="edit78"]', '#drawer']},
          {x: 'Dans « Scanner plusieurs livres », « 📸 Photographier » ou « Photos… » : une seule photo peut contenir plusieurs codes (une pile de livres). Chaque ISBN s’ajoute à la liste, et ce qui est lu sur la photo complète les livres rangés, même après « Ranger ».', prep: async () => { if (typeof Z55 !== 'undefined' && Z55.open) closeZoom55(); if (typeof closeDrawer === 'function') closeDrawer(); openRafale27(); H51.modal = true; await wait51(300); }, sel: ['#rf79Shot', '#mbox']}]});
    }
    /* l'ancien sujet « Scanner des codes-barres » le signale */
    const old = all.find(p => /rafale/.test(p.kw || '') && !p.k79);
    if (old && old.steps && old.steps[0] && !/V2\.79|Photographier/.test(old.steps[0].x)) { old.steps[0].x += ' Sur iPhone et iPad aussi, la lecture est maintenant automatique ; « 📸 Photographier » lit plusieurs codes d’un coup.'; old.v = [...new Set([...(old.v || []), '2.79'])]; }
    return T;
  };
}
if (typeof steps41 === 'function') {
  const stepsBefore79 = steps41;
  steps41 = function () {
    const S = stepsBefore79.apply(this, arguments);
    const d = S.find(s => /« Notice »/.test(s.x || ''));
    if (d && !/Photographier les codes-barres/.test(d.x)) d.x += ' « Notice » › « Photographier les codes-barres » lit un ou plusieurs codes et le texte imprimé (prix, âge, dépôt légal).';
    return S;
  };
}
