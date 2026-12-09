/* =====================================================================
   SCANIBOOK V3.21 – TRANCHE DESSINÉE + PHOTOS PROPOSÉES APRÈS UN AJOUT PAR ISBN
   Demande (9 déc. 2026) : un livre ajouté par son ISBN n'a que la couverture ; il manque la tranche et le dos.
   Constat : la recherche du dos (V3.00/V3.01) part déjà dès l'ajout, mais les sites n'ont souvent pas de vue du dos
   (petits éditeurs, autoédition KDP) et AUCUN site ne publie de tranches.
   1. Tranche dessinée d'après la couverture (gen321) : bande de couleurs prise sur le bord gauche de la couverture,
      titre (de bas en haut), auteur, numéro de tome ; proportions d'après les dimensions (cm), le nombre de pages
      ou le format. Enregistrée dans b.spineImg, marquée b.spineGen321 = empreinte de l'image (isGen321) : une vraie
      photo (scan d'étagère, re-scan, outil ci-dessous) la remplace et la marque disparaît d'elle-même.
      Dès l'ajout d'un livre avec couverture (crochet DB.putMany) + rattrapage en arrière-plan des livres existants.
      Réglage scanly_spine321 (Paramètres › dos).
   2. Fiche : pastille « Photographier : le dos · la tranche » sous le livre tant que la tranche est dessinée
      (le dos seulement s'il manque) ; outil openSpine321 (photo → 4 coins → tranche redressée).
   ===================================================================== */
'use strict';
const t321 = s => (typeof T28 === 'function' ? T28(s) : s);
const SP321 = {KEY: 'scanly_spine321', q: new Set(), busy: false, timer: 0, done: 0, fresh: new Map()};
SP321.on = () => localStorage.getItem(SP321.KEY) !== '0';
/* empreinte rapide (FNV-1a) de l'image : sert à savoir si la tranche est encore celle qu'on a dessinée */
function fp321(s) { s = String(s || ''); let h = 2166136261; const st = Math.max(1, Math.floor(s.length / 4000)); for (let i = 0; i < s.length; i += st) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return s.length + ':' + (h >>> 0).toString(36); }
const isGen321 = b => !!(b && b.spineImg && b.spineGen321 && fp321(b.spineImg) === b.spineGen321);
const need321 = b => b && !b.wish && b.cover && !b.spineImg && SP321.on();

/* proportions de la tranche : épaisseur / hauteur */
function ratio321(b) {
  const H = +b.dimH, E = +b.dimE;
  if (H > 5 && E > 0) return Math.min(.35, Math.max(.025, E / H));
  if (+b.wU > 0 && +b.hU > 0 && !(+b.wU === 25 && +b.hU === 170)) return Math.min(.35, Math.max(.025, b.wU / b.hU));
  const bd = /bd|manga|comics|album/i.test(String(b.type || '') + ' ' + String(b.genre || ''));
  const p = +b.pages || (bd ? 48 : 280), h = bd ? 30 : 21, e = Math.min(6, Math.max(bd ? .9 : .5, .25 + p * (bd ? .011 : .0058)));
  return Math.min(.35, Math.max(.025, e / h));
}
async function img321(src) {
  if (!src) return null;
  try { if (/^data:|^blob:/.test(src)) return await srcToImg(src);
    const r = await fetch(src, {mode: 'cors'}); if (!r.ok) return null; const u = URL.createObjectURL(await r.blob());
    try { const im = await srcToImg(u); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); return await srcToImg(c.toDataURL('image/jpeg', .9)); }
    finally { URL.revokeObjectURL(u); } } catch (e) { return null; }
}
const lum321 = ([r, g, b]) => .2126 * r + .7152 * g + .0722 * b;
const hex321 = h => { const m = /^#?([0-9a-f]{6})$/i.exec(String(h || '')); if (!m) return [110, 90, 70]; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
function fit321(x, text, maxW, size, min, weight, fam) {
  let s = size; x.font = `${weight} ${s}px ${fam}`;
  while (s > min && x.measureText(text).width > maxW) { s -= 1; x.font = `${weight} ${s}px ${fam}`; }
  if (x.measureText(text).width <= maxW) return text;
  let t = text; while (t.length > 3 && x.measureText(t + '…').width > maxW) t = t.slice(0, -1); return t.trim() + '…';
}
/* dessine la tranche ; renvoie {data, color} */
async function gen321(b) {
  const H = 720, W = Math.max(24, Math.min(250, Math.round(H * ratio321(b))));
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const im = await img321(b.cover); let avg = hex321(b.color);
  if (im) {
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, sw = Math.max(2, Math.round(iw * .06));
    x.drawImage(im, 0, 0, sw, ih, 0, 0, W, H);   // bord gauche de la couverture, étiré sur la largeur de la tranche
    try { const d = x.getImageData(0, 0, W, H).data; let r = 0, g = 0, bl = 0, n = 0; for (let i = 0; i < d.length; i += 4 * 7) { r += d[i]; g += d[i + 1]; bl += d[i + 2]; n++; } avg = [r / n, g / n, bl / n].map(Math.round); } catch (e) {}
    x.fillStyle = `rgba(${avg.join(',')},.45)`; x.fillRect(0, 0, W, H);   // adoucit l'image pour garder le texte lisible
  } else { x.fillStyle = `rgb(${avg.join(',')})`; x.fillRect(0, 0, W, H); }
  const dark = lum321(avg) < 140, ink = dark ? '#f4efe4' : '#1d1a16';
  /* arrondi du dos : ombres sur les bords */
  const gr = x.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(0,0,0,.28)'); gr.addColorStop(.18, 'rgba(0,0,0,0)'); gr.addColorStop(.55, 'rgba(255,255,255,.07)'); gr.addColorStop(.85, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.3)');
  x.fillStyle = gr; x.fillRect(0, 0, W, H);
  const fam = 'Georgia, "Times New Roman", serif', sans = '-apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  const vol = b.series && b.volume ? String(b.volume) : '';
  const title = String((b.series && b.volume && !norm(b.title || '').includes(norm(b.series)) ? b.title : '') || b.title || b.series || '').trim();
  const author = String(b.author || '').split(/[,;&/]| et | - /)[0].trim();
  x.fillStyle = ink; x.textBaseline = 'middle'; x.textAlign = 'center';
  const top = vol ? Math.min(W * .9, 52) + 14 : 18, bottom = author ? H * .24 : 18;
  /* texte de bas en haut (usage français) */
  x.save(); x.translate(W / 2, H); x.rotate(-Math.PI / 2);
  const T = fit321(x, title || '—', H - top - bottom - 14, Math.min(Math.round(W * .52), 46), 9, 700, fam);
  x.fillText(T, bottom + (H - top - bottom) / 2, 0);
  if (author) { const A = fit321(x, author, bottom - 20, Math.min(Math.round(W * .38), 24), 8, 500, sans); x.globalAlpha = .9; x.fillText(A, bottom / 2 + 4, 0); x.globalAlpha = 1; }
  x.restore();
  if (vol) { x.font = `700 ${Math.max(10, Math.min(Math.round(W * .5), 34))}px ${sans}`; x.fillText(fit321(x, vol, W - 6, Math.max(10, Math.min(Math.round(W * .5), 34)), 8, 700, sans), W / 2, top / 2 + 4);
    x.globalAlpha = .45; x.fillRect(W * .2, top, W * .6, 2); x.globalAlpha = 1; }
  return {data: c.toDataURL('image/jpeg', .86), color: '#' + avg.map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')};
}
async function apply321(b, {save = true, undoable = false} = {}) {
  if (!b || b.spineImg || !b.cover || b.wish) return false;
  const r = await gen321(b); if (!r || !r.data || b.spineImg) return false;
  b.spineImg = r.data; b.spineGen321 = fp321(r.data); if (!b.color || b.color === '#8b6f47') b.color = r.color;
  SP321.done++;
  if (save && books.some(o => o.id === b.id)) { const J = !undoable && typeof J70 !== 'undefined' ? J70.J : null; if (J) J.suspend++;
    try { b.updatedAt = Date.now(); await DB.put('books', b); } finally { if (J) J.suspend--; } }
  return true;
}
async function run321() {
  if (SP321.busy) return; SP321.busy = true;
  try {
    while (SP321.q.size) {
      const id = SP321.q.values().next().value; SP321.q.delete(id);
      const b = books.find(o => o.id === id); if (!need321(b)) continue;
      try { if (await apply321(b)) { if (typeof renderAll === 'function') renderAll(); if (typeof NAV !== 'undefined' && NAV.cur === b.id && $('#dBody')) mark321(b); } } catch (e) { console.warn('SCANIBOOK V3.21 tranche', e); }
      await new Promise(r => setTimeout(r, 250));
    }
  } finally { SP321.busy = false; }
}
SP321.run = run321;
SP321.schedule = (ms = 900) => { clearTimeout(SP321.timer); SP321.timer = setTimeout(run321, ms); };
SP321.backfill = () => { books.filter(need321).forEach(b => SP321.q.add(b.id)); if (SP321.q.size) SP321.schedule(400); return SP321.q.size; };
/* dès qu'un livre reçoit une couverture sans avoir de tranche (ajout par ISBN, couverture trouvée plus tard…) */
{ const pm = DB.putMany.bind(DB);
  DB.putMany = async function (st, a) {
    const r = await pm(st, a);
    try { if (st === 'books' && Array.isArray(a)) { let n = 0; for (const o of a) { const b = o && books.find(x => x.id === o.id) || o;
          if (need321(b)) { SP321.q.add(b.id); n++; if (Date.now() - (+b.addedAt || 0) < 180000) SP321.fresh.set(b.id, Date.now()); } }
        if (n) SP321.schedule(); } } catch (e) {}
    return r;
  }; }
{ const boot = () => { if (typeof books !== 'undefined' && books.length && DB.db) setTimeout(() => SP321.backfill(), navigator.webdriver ? 600000 : 20000); else setTimeout(boot, 3000); }; setTimeout(boot, 2500); }

/* ---------- Photo de la tranche ---------- */
function openSpine321(b) {
  openModal(`<div class="dhead"><h3 data-no-i18n>${esc(t321('Tranche du livre'))} – ${esc(dispTitle(b))}</h3><button class="x" data-close>×</button></div><div class="mbody"><p class="hint">${esc(t321('Photographiez la tranche du livre (de face, bien éclairée), puis placez les 4 coins sur ses angles : la tranche est redressée et remplace la tranche dessinée.'))}</p>
    <div class="btns"><label class="btn p" style="cursor:pointer">${esc(t321('Prendre une photo'))}<input type="file" accept="image/*" capture="environment" id="sp321Cam" hidden></label><label class="btn s" style="cursor:pointer">${esc(t321('Choisir une photo'))}<input type="file" accept="image/*" id="sp321Pick" hidden></label></div></div>`);
  const start = src => openRectCrop({src, b, kind: 'back', title: t321('Rogner la tranche') + ' – ' + dispTitle(b), label: t321('Enregistrer la tranche'), onApply: async result => {
    let im = await srcToImg(result.src);
    if ((im.naturalWidth || im.width) > (im.naturalHeight || im.height)) { const c = document.createElement('canvas'); c.width = im.naturalHeight; c.height = im.naturalWidth; const x = c.getContext('2d'); x.translate(c.width, 0); x.rotate(Math.PI / 2); x.drawImage(im, 0, 0); im = await srcToImg(c.toDataURL('image/jpeg', .92)); }
    b.spineImg = resize(im, typeof SPINE_H !== 'undefined' ? SPINE_H : 720, .88); delete b.spineGen321; b.spinePhoto321 = Date.now();
    try { const c = document.createElement('canvas'); c.width = 8; c.height = 32; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 8, 32); const d = x.getImageData(0, 0, 8, 32).data; let r = 0, g = 0, bl = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; bl += d[i + 2]; } const n = d.length / 4; b.color = '#' + [r, g, bl].map(v => Math.round(v / n).toString(16).padStart(2, '0')).join(''); } catch (e) {}
    if (books.some(o => o.id === b.id)) await saveBook(b);
    closeModal(); renderAll(); openBook(b.id, false, true); toast(t321('Tranche enregistrée'));
  }});
  const pick = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const u = URL.createObjectURL(f);
    try { const im = await srcToImg(u); const c = document.createElement('canvas'), k = Math.min(1, 3200 / Math.max(imgW(im), imgH(im))); c.width = Math.round(imgW(im) * k); c.height = Math.round(imgH(im) * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); await start(c.toDataURL('image/jpeg', .94)); }
    catch (err) { toast(t321('Image non lisible') + ' : ' + err.message); } finally { URL.revokeObjectURL(u); } };
  $('#sp321Cam').onchange = pick; $('#sp321Pick').onchange = pick;
}

/* ---------- Fiche : tranche dessinée + pastille « Photographier » ---------- */
function mark321(b) {
  const body = $('#dBody'); if (!body || !b || b.wish) return;
  const gen = isGen321(b);
  const box = body.querySelector('.spinebox');
  if (box && gen && !box.classList.contains('g321')) { box.classList.add('g321');
    const t = box.querySelector('b'); if (t) t.textContent = t321('Tranche dessinée d’après la couverture');
    const p = box.querySelector('p.hint'); if (p) p.textContent = t321('Aucun site ne publie de tranches : celle-ci est dessinée en attendant une photo.');
    box.querySelectorAll('#bIdent,#bQuad,#bStraight,#bSplit,#bSpineEdit').forEach(x => x.hidden = true);
    const tools = box.querySelector('.fiche-tools20') || box; if (!box.querySelector('#bSpine321')) { const k = document.createElement('button'); k.type = 'button'; k.className = 'btn g sm'; k.id = 'bSpine321'; k.textContent = t321('Photographier la tranche'); k.addEventListener('click', async () => { if (await prepareToolBook()) openSpine321(b); }); tools.prepend(k); } }
  const host = $('#dBody .bk78') || ($('#dBody #b3v') && $('#dBody #b3v').parentNode);
  const want = gen || (!b.spineImg && b.cover);
  const old = $('#dBody #ph321'); if (old) old.remove();
  if (!host || !want || !books.some(o => o.id === b.id)) return;
  const v = document.createElement('div'); v.id = 'ph321'; v.className = 'ph321' + (SP321.fresh.has(b.id) ? ' new321' : '');
  v.innerHTML = `<span>📷 ${esc(t321('Photographier :'))}</span>${b.backCover ? '' : `<button type="button" data-p321="back">${esc(t321('le dos'))}</button>`}<button type="button" data-p321="spine">${esc(t321('la tranche'))}</button>`;
  v.addEventListener('click', async e => { const k = e.target.closest('[data-p321]'); if (!k) return; e.preventDefault(); e.stopPropagation();
    const B = books.find(o => o.id === b.id) || b; if (!await prepareToolBook()) return; k.dataset.p321 === 'back' ? openBackTool22(B) : openSpine321(B); });
  host.appendChild(v);
}
{ const before = openBook;
  openBook = function (idOrBook, isNew) {
    const r = before.apply(this, arguments);
    try { if (!isNew) { const b = books.find(x => x.id === (idOrBook && idOrBook.id || idOrBook)); if (b) mark321(b); } } catch (e) { console.warn('SCANIBOOK V3.21 fiche', e); }
    return r;
  }; }
{ const s = document.createElement('style');
  s.textContent = '.ph321{display:-webkit-box;display:flex;-webkit-box-pack:center;justify-content:center;-webkit-box-align:center;align-items:center;flex-wrap:wrap;gap:6px;margin:6px auto 0;font:600 12px/1.2 var(--fB, system-ui)}'
    + '.ph321 button{min-height:32px;padding:5px 12px;border-radius:999px;border:1px solid rgba(127,127,127,.4);background:rgba(255,255,255,.12);color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '.ph321.new321 button{border-color:var(--gold, #c9a24a);box-shadow:0 0 0 2px rgba(201,162,74,.25)}.det-top.hero29 .ph321{color:#eef2f8}'
    + 'html.c53 .det-top.hero29 .ph321{margin-top:3px;font-size:11px}html.c53 .det-top.hero29 .ph321 button{min-height:28px;padding:4px 9px}';
  document.head.appendChild(s); }

/* ---------- Paramètres › dos ---------- */
if (typeof settingsHTML300 === 'function') {
  const sh0 = settingsHTML300;
  settingsHTML300 = function () {
    let h = sh0.apply(this, arguments);
    try { const g = books.filter(isGen321).length;
      h = h.replace('</p>', `</p><label class="chk"><input type="checkbox" id="pSpine321" ${SP321.on() ? 'checked' : ''}> ${t321('Dessiner une tranche d’après la couverture quand aucune photo de tranche n’existe')}</label>${g ? `<p class="hint" id="pSpineN321">${t321('Tranches dessinées')} : <b data-no-i18n>${g}</b></p>` : ''}`); } catch (e) {}
    return h;
  };
}
document.addEventListener('change', e => { if (e.target && e.target.id === 'pSpine321') { localStorage.setItem(SP321.KEY, e.target.checked ? '1' : '0'); if (e.target.checked) SP321.backfill(); } });

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  const themesBefore321 = themes51;
  themes51 = function () {
    const T = themesBefore321.apply(this, arguments), all = T.flatMap(t => t.topics || []);
    const p300 = all.find(p => p.k300);
    if (p300 && !p300.k321) { p300.k321 = true; p300.v = [...new Set([...(p300.v || []), '3.21'])]; p300.kw += ' tranche dessinee generee isbn photographier la tranche';
      p300.steps.push({x: 'Livre ajouté par son ISBN : le dos est cherché tout de suite, mais aucun site ne publie de tranches. SCANIBOOK dessine donc une tranche d’après la couverture (couleurs, titre, auteur, tome). Sous le livre, « Photographier : le dos · la tranche » remplace le dessin par vos photos (4 coins, image redressée). Réglage dans Paramètres.', sel: ['#ph321', '#b3v']}); }
    return T;
  };
}
