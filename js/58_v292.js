/* =====================================================================
   SCANIBOOK V2.92 – « CONSEILLER » EN UN APPUI, AVEC UNE IMAGE 3D DU LIVRE
   1. Un appui sur « Conseiller » (sous le livre de la fiche, ou livre 3D › Notice) ouvre
      directement la feuille de partage de l'appareil : on choisit Messages ou Mail, puis le
      destinataire dans Messages / Mail. Plus de fenêtre intermédiaire.
   2. Le message envoyé contient le petit mot (retenu d'une fois sur l'autre), un résumé du
      livre, l'éditeur / ISBN, un lien, et une IMAGE du livre en 3D en perspective
      (couverture + tranche + pages, dessinée dans un canvas à partir des photos du livre).
      L'image est préparée dès l'ouverture de la fiche, pour que le partage parte tout de suite.
   3. Appui long sur « Conseiller » (ou Notice › « Conseiller… (choisir, petit mot) ») = la
      fenêtre V2.85 : personne, téléphone, e-mail, petit mot, vouvoiement, aperçu de l'image,
      et la case « Envoi direct » pour revenir à l'ancien fonctionnement.
   4. Sans partage de fichiers (Firefox, Chrome sous Linux…) : repli SMS (téléphone) ou e-mail
      (ordinateur) avec le texte ; si une seule personne est enregistrée avec un numéro /
      une adresse, elle est préremplie (on la change dans Messages / Mail).
   Aucun calque ni animation en plus (mode économie V2.52), aucun gestionnaire on* qui renvoie
   false (V2.73). Le dessin 3D se fait une fois, hors écran, et est mis en cache par livre.
   ===================================================================== */
'use strict';
const R92 = {
  get o() { try { const o = JSON.parse(localStorage.getItem('scanly_reco92') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } },
  set(k, v) { const o = this.o; o[k] = v; localStorage.setItem('scanly_reco92', JSON.stringify(o)); },
  get direct() { return this.o.direct !== false; },
  get img() { return this.o.img !== false; },
  cache: new Map(),      // id -> {key, p: Promise<File|null>}
  last: null             // dernier envoi direct (tests / diagnostic)
};
const canFiles92 = () => { try { return !!(navigator.share && navigator.canShare && typeof File !== 'undefined' && navigator.canShare({files: [new File(['x'], 'x.jpg', {type: 'image/jpeg'})]})); } catch (e) { return false; } };

/* ---------- 1. Image 3D en perspective (canvas 2D, mappage par petits triangles) ---------- */
function loadImg92(src) {
  return new Promise(res => { if (!src) return res(null); const im = new Image(); let done = false;
    const end = v => { if (!done) { done = true; res(v); } };
    if (/^https?:/.test(src)) im.crossOrigin = 'anonymous';
    im.onload = () => end(im.naturalWidth > 2 && im.naturalHeight > 2 ? im : null); im.onerror = () => end(null);
    setTimeout(() => end(null), 6000); im.src = src; });
}
function wrap92(ctx, text, maxW) { const words = String(text || '').split(/\s+/).filter(Boolean), L = []; let cur = '';
  words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { L.push(cur); cur = w; } else cur = t; }); if (cur) L.push(cur); return L; }
/* couverture dessinée quand il n'y a pas de photo (ou qu'elle n'est pas lisible) */
function fakeCover92(b, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), col = colOf(b), tc = txtCol(col);
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, col); g.addColorStop(1, shade(col, .62)); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = tc; x.globalAlpha = .35; x.lineWidth = w * .012; x.strokeRect(w * .07, w * .07, w * .86, h - w * .14); x.globalAlpha = 1;
  x.fillStyle = tc; x.textAlign = 'center'; let fs = Math.round(w * .11); x.font = `700 ${fs}px Georgia, serif`;
  let L = wrap92(x, dispTitle(b), w * .78); if (L.length > 4) { fs = Math.round(fs * .75); x.font = `700 ${fs}px Georgia, serif`; L = wrap92(x, dispTitle(b), w * .78).slice(0, 6); }
  L.forEach((l, i) => x.fillText(l, w / 2, h * .3 + i * fs * 1.2));
  if (b.author) { x.font = `500 ${Math.round(w * .06)}px system-ui, sans-serif`; x.globalAlpha = .85; x.fillText(b.author, w / 2, h * .86); }
  return c;
}
function fakeSpine92(b, w, h) {
  const c = document.createElement('canvas'); c.width = Math.max(8, Math.round(w)); c.height = h; const x = c.getContext('2d'), col = colOf(b), tc = txtCol(col);
  const g = x.createLinearGradient(0, 0, c.width, 0); g.addColorStop(0, shade(col, .7)); g.addColorStop(.5, shade(col, 1.08)); g.addColorStop(1, shade(col, .72));
  x.fillStyle = g; x.fillRect(0, 0, c.width, h);
  const fs = Math.max(8, Math.min(c.width * .5, 40)); x.save(); x.translate(c.width / 2, h / 2); x.rotate(Math.PI / 2); x.fillStyle = tc; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `700 ${fs}px Georgia, serif`; let t = b.series && b.volume ? b.series + ' ' + b.volume : dispTitle(b); while (t.length > 3 && x.measureText(t).width > h * .9) t = t.slice(0, -2);
  x.fillText(t, 0, 0); x.restore(); return c;
}
function pagesTex92(w, h, vertical) {
  const c = document.createElement('canvas'); c.width = Math.max(4, Math.round(w)); c.height = Math.max(4, Math.round(h)); const x = c.getContext('2d');
  x.fillStyle = '#f3ead6'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#d9cbac';
  if (vertical) for (let i = 0; i < c.width; i += 3) x.fillRect(i, 0, 1, c.height); else for (let i = 0; i < c.height; i += 3) x.fillRect(0, i, c.width, 1);
  return c;
}
/* dessine le triangle source (s0,s1,s2) de l'image sur le triangle écran (d0,d1,d2) */
function tri92(ctx, img, s, d) {
  const [x0, y0] = s[0], [x1, y1] = s[1], [x2, y2] = s[2], [u0, v0] = d[0], [u1, v1] = d[1], [u2, v2] = d[2];
  const cx = (u0 + u1 + u2) / 3, cy = (v0 + v1 + v2) / 3, grow = p => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * 1.3, p[1] + dy / l * 1.3]; };
  const D = d.map(grow);
  ctx.save(); ctx.beginPath(); ctx.moveTo(D[0][0], D[0][1]); ctx.lineTo(D[1][0], D[1][1]); ctx.lineTo(D[2][0], D[2][1]); ctx.closePath(); ctx.clip();
  const sx1 = x1 - x0, sy1 = y1 - y0, sx2 = x2 - x0, sy2 = y2 - y0, det = sx1 * sy2 - sx2 * sy1; if (Math.abs(det) < 1e-9) { ctx.restore(); return; }
  const du1 = u1 - u0, dv1 = v1 - v0, du2 = u2 - u0, dv2 = v2 - v0;
  const a = (du1 * sy2 - du2 * sy1) / det, c = (du2 * sx1 - du1 * sx2) / det, b2 = (dv1 * sy2 - dv2 * sy1) / det, d2 = (dv2 * sx1 - dv1 * sx2) / det;
  const e = u0 - a * x0 - c * y0, f = v0 - b2 * x0 - d2 * y0;
  ctx.transform(a, b2, c, d2, e, f); ctx.drawImage(img, 0, 0); ctx.restore();
}
/* une face = image + 4 coins 3D (haut-gauche, haut-droit, bas-droit, bas-gauche), découpée en grille */
function face92(ctx, img, P, proj, n) {
  const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height, lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const at = (u, v) => proj(lerp(lerp(P[0], P[1], u), lerp(P[3], P[2], u), v));
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n, v0 = j / n, v1 = (j + 1) / n;
    const a = at(u0, v0), b = at(u1, v0), c = at(u1, v1), d = at(u0, v1);
    const sa = [u0 * W, v0 * H], sb = [u1 * W, v0 * H], sc = [u1 * W, v1 * H], sd = [u0 * W, v1 * H];
    tri92(ctx, img, [sa, sb, sc], [a, b, c]); tri92(ctx, img, [sa, sc, sd], [a, c, d]);
  }
}
function poly92(ctx, pts, fill) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
async function render92(b, opt = {}) {
  const S = opt.size || 1080, cv = document.createElement('canvas'); cv.width = S; cv.height = S; const ctx = cv.getContext('2d');
  const vrai = partage379();   // V3.79 : sinon couverture et tranche dessinées
  let cov = vrai && b.cover && !/^§img:/.test(b.cover) ? await loadImg92(b.cover) : null;
  const spSrc = vrai && b.spineImg && !/^§img:/.test(b.spineImg) ? (typeof spineURL === 'function' ? spineURL(b) || b.spineImg : b.spineImg) : '';
  let sp = spSrc ? await loadImg92(spSrc) : null;
  // proportions : couverture d'après sa photo, épaisseur d'après la photo de tranche (comme le livre 3D V2.64)
  const cr = cov ? clamp(cov.naturalWidth / cov.naturalHeight, .45, 1.6) : (b.type === 'Manga' ? .66 : .68);
  let H = S * .62, Wc = H * cr; if (Wc > S * .52) { Wc = S * .52; H = Wc / cr; }
  let D = sp ? H * sp.naturalWidth / sp.naturalHeight : H * clamp((typeof bookDims === 'function' ? bookDims(b).w : 26) / 190, .05, .22);
  D = clamp(D, H * .035, Wc * .55);
  const draw = (covI, spI) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, S, S);
    const bg = ctx.createRadialGradient(S * .5, S * .42, S * .05, S * .5, S * .5, S * .75); bg.addColorStop(0, '#2e4166'); bg.addColorStop(1, '#0e1628'); ctx.fillStyle = bg; ctx.fillRect(0, 0, S, S);
    const yaw = 30 * Math.PI / 180, pit = -11 * Math.PI / 180, F = S * 2.3, Z0 = S * 2.6, cx = S * .5, cy = S * .45;
    const rot = ([x, y, z]) => { const x1 = x * Math.cos(yaw) + z * Math.sin(yaw), z1 = -x * Math.sin(yaw) + z * Math.cos(yaw);
      return [x1, y * Math.cos(pit) - z1 * Math.sin(pit), y * Math.sin(pit) + z1 * Math.cos(pit)]; };
    const proj = p => { const [x, y, z] = rot(p), k = F / (Z0 - z); return [cx + x * k, cy + y * k]; };
    const w = Wc / 2, h = H / 2, d = D / 2;
    // ombre portée au sol
    const c0 = proj([0, h, 0]), rx = Wc * .75 * F / Z0;   // ellipse floue (ctx.filter n'existe pas dans Safari)
    ctx.save(); ctx.translate(c0[0] + rx * .08, c0[1] + S * .01); ctx.scale(1, .16); const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    sg.addColorStop(0, 'rgba(0,0,0,.6)'); sg.addColorStop(.6, 'rgba(0,0,0,.3)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    const n = 10;
    // tranche (à gauche), dessus (pages), couverture (devant)
    face92(ctx, spI, [[-w, -h, -d], [-w, -h, d], [-w, h, d], [-w, h, -d]], proj, n);
    poly92(ctx, [[-w, -h, -d], [-w, -h, d], [-w, h, d], [-w, h, -d]].map(proj), 'rgba(0,0,0,.22)');
    const ins = Math.min(D * .12, S * .006);
    face92(ctx, pagesTex92(256, Math.max(8, D / Wc * 256), false), [[-w + ins, -h, -d + ins], [w - ins, -h, -d + ins], [w - ins, -h, d], [-w + ins, -h, d]], proj, 6);
    face92(ctx, covI, [[-w, -h, d], [w, -h, d], [w, h, d], [-w, h, d]], proj, n);
    // reflet doux sur la couverture
    const q = [[-w, -h, d], [w, -h, d], [w, h, d], [-w, h, d]].map(proj), lg = ctx.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]);
    lg.addColorStop(0, 'rgba(255,255,255,.16)'); lg.addColorStop(.45, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.12)'); poly92(ctx, q, lg);
    // légende
    ctx.fillStyle = '#eef2f8'; ctx.textAlign = 'center'; ctx.font = `700 ${Math.round(S * .036)}px Georgia, serif`;
    const tl = wrap92(ctx, dispTitle(b), S * .86).slice(0, 2); tl.forEach((l, i) => ctx.fillText(l, S / 2, S * .875 + i * S * .042));
    if (b.author) { ctx.globalAlpha = .75; ctx.font = `500 ${Math.round(S * .026)}px system-ui, sans-serif`; ctx.fillText(b.author, S / 2, S * .875 + tl.length * S * .042 + S * .005); ctx.globalAlpha = 1; }
  };
  const covI = () => cov || fakeCover92(b, 600, Math.round(600 / cr)), spI = () => sp || fakeSpine92(b, Math.max(24, 600 / cr * D / H), Math.round(600 / cr));
  draw(covI(), spI());
  const out = () => new Promise(res => { try { cv.toBlob(bl => res(bl), 'image/jpeg', .88); } catch (e) { res('taint'); } });
  let bl = await out();
  if (bl === 'taint' || !bl) { cov = /^https?:/.test(b.cover || '') ? null : cov; sp = /^https?:/.test(spSrc) ? null : sp; draw(covI(), spI()); bl = await out(); }   // image Internet sans CORS : couverture dessinée
  if (!bl || bl === 'taint') return null;
  const name = (dispTitle(b) || 'livre').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'livre';
  return new File([bl], name + '-3d.jpg', {type: 'image/jpeg'});
}
const key92 = b => [partage379(), b.id, b.updatedAt || '', imgKey360(b, 'cover') || '', imgKey360(b, 'spineImg') || '', b.title, b.author].join('|');
function image92(b) {
  if (!b) return Promise.resolve(null);
  const k = key92(b), c = R92.cache.get(b.id); if (c && c.key === k) return c.p;
  const p = render92(b).catch(e => { console.warn('SCANIBOOK V2.92 image 3D', e); return null; });
  R92.cache.set(b.id, {key: k, p}); if (R92.cache.size > 12) R92.cache.delete(R92.cache.keys().next().value);
  return p;
}

/* ---------- 2. Message et envoi direct ---------- */
function text92(b, o = {}) {
  const P = R92.o, vous = o.vous != null ? o.vous : !!P.vous, note = o.note != null ? o.note : (P.note || '');
  return text85(b, {to: o.to || '', vous, note, desc: o.desc != null ? o.desc : true, link: true, cover: o.cover != null ? o.cover : false});
}
const subj92 = (b, vous) => `${t85(vous ? 'Un livre pour vous' : 'Un livre pour toi')} : ${dispTitle(b)}`;
async function hist92(b, via, to) { if (!books.some(x => x.id === b.id)) return; b.reco85 = [...(b.reco85 || []), {to: to || '', d: today(), via}].slice(-20); try { await saveBook(b); } catch (e) {} }
function go92(url) { const a = document.createElement('a'); a.href = url; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
/* seul contact enregistré avec un numéro / une adresse : prérempli dans le repli SMS / e-mail */
function only92(field) { const A = CT85.all, L = Object.keys(A).filter(k => A[k] && A[k][field]); return L.length === 1 ? A[L[0]][field] : ''; }
function fallback92(b, text) {
  const vous = !!R92.o.vous;
  if (DEV85.phone) { const tel = tel85(only92('tel')); R92.last = {via: 'sms', tel}; go92('sms:' + tel + (DEV85.apple ? '&' : '?') + 'body=' + encodeURIComponent(text)); hist92(b, 'sms'); toast(t85('Message prêt dans Messages'), 3000); }
  else { const m = only92('mail'); R92.last = {via: 'mail', mail: m}; go92('mailto:' + encodeURIComponent(m).replace(/%40/g, '@') + '?subject=' + encodeURIComponent(subj92(b, vous)) + '&body=' + encodeURIComponent(text)); hist92(b, 'mail'); }
}
/* partage en deux temps si le navigateur a perdu le « geste » pendant la préparation de l'image */
function confirm92(b, data) {
  openModal(`<div class="dhead"><h3>${esc(t85('Conseiller ce livre'))}</h3><button class="x" data-close>×</button></div><div class="mbody r92c">
    ${data.files ? `<img class="pv92" alt="" src="${URL.createObjectURL(data.files[0])}">` : ''}<p class="hint">${esc(t85('L’image du livre est prête.'))}</p>
    <div class="btns"><button type="button" class="btn p" id="go92">${esc(t85('Envoyer…'))}</button></div></div>`, 'sm');
  $('#mbox #go92').addEventListener('click', async () => { try { await navigator.share(data); closeModal(); hist92(b, 'share'); } catch (e) { if (e && e.name === 'AbortError') return; closeModal(); fallback92(b, data.text); } });
}
async function quick92(b) {
  if (!b) return;
  const text = text92(b), vous = !!R92.o.vous, data = {title: subj92(b, vous), text};
  if (!navigator.share) return fallback92(b, text);
  let f = null;
  if (R92.img && canFiles92()) { const c = R92.cache.get(b.id), fresh = c && c.key === key92(b);
    if (!fresh) toast(t85('Préparation de l’image 3D…'), 1500);
    f = await image92(b); if (f && navigator.canShare({files: [f]})) data.files = [f]; }
  R92.last = {via: 'share', files: data.files ? data.files.length : 0, text};
  try { await navigator.share(data); hist92(b, 'share'); }
  catch (e) {
    if (e && e.name === 'AbortError') return;
    if (e && e.name === 'NotAllowedError') return confirm92(b, data);
    if (data.files) { try { delete data.files; await navigator.share(data); hist92(b, 'share'); return; } catch (e2) { if (e2 && e2.name === 'AbortError') return; } }
    fallback92(b, text);
  }
}

/* ---------- 3. Appui = envoi direct ; appui long = fenêtre de réglages ---------- */
const win92 = openReco85;
openReco85 = function (b, force) {
  if (!force && R92.direct) return quick92(b);
  const r = win92.apply(this, arguments);
  try { extendWin92(b); } catch (e) { console.warn('SCANIBOOK V2.92 fenêtre', e); }
  return r;
};
/* la fenêtre V2.85 reçoit : aperçu 3D, image jointe au partage, envoi direct, petit mot retenu */
function extendWin92(b) {
  const box = $('#mbox .r85'); if (!box || box.dataset.v92) return; box.dataset.v92 = '1';
  const P = R92.o, o85 = box.querySelector('.o85'), note = box.querySelector('#note85');
  // « Déjà conseillé à » : seulement les envois nommés (un envoi direct n'a pas de destinataire connu)
  const h = box.querySelector('.h85'); if (h) { const L = (b.reco85 || []).filter(r => r.to).slice(-3).reverse(), nd = (b.reco85 || []).filter(r => !r.to).length;
    h.innerHTML = (L.length ? `${esc(t85('Déjà conseillé à'))} ${L.map(r => `<b data-no-i18n>${esc(r.to)}</b> (${fmtD(r.d)})`).join(', ')}` : '') + (nd ? `${L.length ? ' · ' : ''}${esc(t85('Envois directs'))} : ${nd}` : ''); }
  if (note && P.note && !note.value) { note.value = P.note; note.dispatchEvent(new Event('input')); }
  if (o85) o85.insertAdjacentHTML('beforeend', `<label><input type="checkbox" id="img92" ${R92.img ? 'checked' : ''}> ${esc(t85('Image 3D du livre'))}</label><label><input type="checkbox" id="vrai379" ${partage379() ? 'checked' : ''}> ${esc(t85('Vraie couverture (usage privé)'))}</label><label><input type="checkbox" id="dir92" ${R92.direct ? 'checked' : ''}> ${esc(t85('Envoi direct au prochain appui'))}</label>`);
  const pv = document.createElement('div'); pv.className = 'pvw92'; pv.innerHTML = `<img class="pv92" id="pv92" alt=""><p class="s92">${esc(t85('Appui sur « Conseiller » : la feuille de partage s’ouvre directement (Messages, Mail…) avec le petit mot, le résumé et cette image. Appui long : cette fenêtre.'))}</p>`;
  const lab = [...box.querySelectorAll('label')].find(l => /Message/.test(l.textContent) && !l.querySelector('input')); (lab || box.querySelector('#txt85')).before(pv);
  const voir = () => image92(b).then(f => { const im = $('#mbox #pv92'); if (im && f) im.src = URL.createObjectURL(f); else if (im) im.remove(); }); voir();
  box.addEventListener('change', e => { if (e.target && e.target.id === 'vrai379') { regle379('scanly_partage379', e.target.checked); voir(); } });
  const save = () => { const n = $('#mbox #note85'), v = $('#mbox #vous85'), i = $('#mbox #img92'), d = $('#mbox #dir92');
    if (n) R92.set('note', n.value.trim()); if (v) R92.set('vous', v.checked); if (i) R92.set('img', i.checked); if (d) R92.set('direct', d.checked); };
  box.addEventListener('change', save); box.addEventListener('input', e => { if (e.target && e.target.id === 'note85') save(); });
  // « Partager… » joint l'image 3D (au lieu de la photo de couverture seule)
  const bx = box.querySelector('#b85');
  if (bx) bx.addEventListener('click', async e => {
    const btn = e.target.closest('button'); if (!btn || btn.id !== 'sh85' || !R92.img || !canFiles92()) return;
    e.stopImmediatePropagation(); const on = box.querySelector('.c85.on'), to = on ? on.dataset.p85 : $('#mbox #who85').value.trim();
    const v = $('#mbox #vous85').checked, data = {title: subj92(b, v), text: $('#mbox #txt85').value}, f = await image92(b);
    if (f && navigator.canShare({files: [f]})) data.files = [f];
    if (to) CT85.put(to, {tel: $('#mbox #tel85').value.trim(), mail: mailOk85($('#mbox #mail85').value) ? $('#mbox #mail85').value.trim() : '', vous: v});
    try { await navigator.share(data); hist92(b, 'share', to); } catch (err) { if (err && err.name === 'NotAllowedError') confirm92(b, data); }
  }, true);
}
function press92(el, b) {
  if (!el || el.dataset.p92) return; el.dataset.p92 = '1';
  let tm = 0, long = false, sx = 0, sy = 0;
  el.addEventListener('pointerdown', e => { long = false; sx = e.clientX; sy = e.clientY; clearTimeout(tm);
    tm = setTimeout(() => { long = true; try { navigator.vibrate && navigator.vibrate(15); } catch (x) {} openReco85(books.find(x => x.id === b.id) || b, true); }, 550); });
  const stop = () => clearTimeout(tm);
  el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop); el.addEventListener('pointerleave', stop);
  el.addEventListener('pointermove', e => { if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 12) stop(); });
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('click', e => { if (long) { e.preventDefault(); e.stopImmediatePropagation(); long = false; } }, true);
}
function fiche92(b) {
  const pill = $('#dBody #reco85'); if (pill) { press92(pill, b); pill.title = t85('Appui : envoyer avec l’image 3D · appui long : choisir la personne, petit mot'); } // V3.73 : plus de « … » après « Conseiller » (il faisait croire à un mot coupé)
  const bt = $('#dBody #bReco85');
  if (bt) { bt.textContent = t85('Conseiller (envoi direct, image 3D)');
    if (!$('#dBody #bReco92')) { const w = document.createElement('button'); w.type = 'button'; w.className = 'btn s sm'; w.id = 'bReco92'; w.textContent = t85('Conseiller… (choisir, petit mot)');
      w.addEventListener('click', () => openReco85(books.find(x => x.id === b.id) || b, true)); bt.after(w); } }
  // l'image est préparée en avance : le partage part sans attendre (et garde le « geste » sur iPhone)
  if (R92.direct && R92.img && canFiles92()) setTimeout(() => { const cur = books.find(x => x.id === b.id); if (cur && $('#dBody')) image92(cur); }, 900);
}
{
  ficheApres(function (idOrBook, isNew) {
  try { const b = isNew ? null : books.find(x => x.id === (idOrBook && idOrBook.id || idOrBook)); if (b) fiche92(b); } catch (e) { console.warn('SCANIBOOK V2.92 fiche', e); }
}); }
if (typeof TOOLS58 !== 'undefined' && !TOOLS58.notice.includes('#bReco92')) TOOLS58.notice.push('#bReco92');
if (typeof NOTICE78 !== 'undefined' && !NOTICE78.includes('#bReco92')) NOTICE78.push('#bReco92');
if (typeof LAB78 !== 'undefined') { LAB78.bReco85 = 'Conseiller (envoi direct, image 3D)'; LAB78.bReco92 = 'Conseiller… (choisir, petit mot)'; }
if (typeof IC60 !== 'undefined') IC60.bReco92 = 'reco85';

/* ---------- Styles ---------- */
(function () { const s = document.createElement('style'); s.id = 'css92';
  s.textContent = '.reco85{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}'
    + '.pvw92{display:-webkit-box;display:flex;gap:10px;align-items:center;margin:10px 0 2px}.pv92{width:96px;height:96px;border-radius:10px;-o-object-fit:cover;object-fit:cover;-webkit-box-flex:0;flex:0 0 auto;background:#16213a}.pvw92 .s92{margin:0;font-size:.7813rem;line-height:1.35;opacity:.8}'
    + '.r92c{text-align:center}.r92c .pv92{width:200px;height:200px;margin:6px auto}';
  document.head.appendChild(s); })();

/* ---------- Aide intégrée et visite guidée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []), p = all.find(x => x.k85);
    if (p && !p.k92) { p.k92 = true; p.v = [...(p.v || []), '2.92'];
      p.t = 'Conseiller un livre (Messages, Mail) avec une image 3D'; p.s = 'Un appui : partage direct · appui long : choisir, petit mot';
      p.kw += ' image 3d photo perspective partage direct appui long';
      p.steps.splice(1, 0,
        {x: 'Un appui sur « Conseiller » ouvre directement la feuille de partage de votre appareil : choisissez Messages ou Mail, puis le destinataire. Le message contient votre petit mot, un résumé du livre et une image du livre en 3D (couverture et tranche en perspective).'},
        {x: 'Appui long sur « Conseiller » (ou livre 3D › Notice › « Conseiller… (choisir, petit mot) ») : la fenêtre s’ouvre pour choisir la personne, écrire le petit mot (il est retenu pour les envois directs), vouvoyer, voir l’aperçu de l’image 3D, ou décocher « Envoi direct ».', prep: () => zoomMenu62('notice'), sel: ['#zoom55 .z60-item[data-t58="bReco92"]', '#zoom55 .z60-menu']});
    }
    return T;
  });
}
if (typeof steps41 === 'function') {
  visite41(function (S41) {
    const S = S41;
    const d = S.find(s => /fiche/i.test(s.t || '') || /fiche/i.test(s.x || ''));
    if (d && !/Conseiller/.test(d.x)) d.x += ' « Conseiller » envoie le livre (avec son image 3D) par Messages ou Mail en un appui.';
    return S;
  });
}
