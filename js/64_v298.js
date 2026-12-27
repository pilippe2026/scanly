/* =====================================================================
   SCANIBOOK V2.98 – Vue d'ensemble sur iPhone : plus d'écran blanc ni de redémarrage (avec ou sans filtre).
   Cause mesurée (600 livres avec photos de tranche, 5 meubles aux ambiances différentes, profil iPhone) :
   1. pour faire tenir tous les meubles, la pièce était agrandie jusqu'à 6 fois (R = 6) puis réduite à l'écran.
      Les grandes surfaces (mur, cadre du meuble, fonds des meubles) atteignaient ≈ 180 Mpx, 4 fois un meuble seul ;
      Safari les dessine à la taille réelle × l'écran Retina, sans tenir compte de la réduction : mémoire graphique saturée.
   2. les 600 photos de tranche (720 px de haut) étaient toutes décodées en pleine taille pour des livres de quelques pixels.
   3. chaque filtre (type de livre, recherche…) reconstruisait les 3 600 éléments de la pièce : pendant un instant,
      l'ancienne et la nouvelle pièce occupaient la mémoire en même temps.
   Correctifs (iPhone/iPad = mode économie ou écran tactile, vue d'ensemble seulement) :
   - pièce plafonnée à RC98 = 2,5 (les livres sont réduits à la place, rendu identique à l'écran) ;
   - fonds de zone et effets d'ambiance (bougies, étincelles) non dessinés ;
   - tranches affichées en vignettes de 200 px, fabriquées une fois puis gardées sur l'appareil (base SCANIBOOK_Thumbs98) ;
   - filtre ou recherche : si la pièce ne change pas, seuls les livres estompés changent (aucune reconstruction),
     sans transition (une transition d'opacité sur des centaines de livres crée autant de calques).
   Budget vérifié par SCANLY_TESTS/test_v298.js : calques ≤ 2× un meuble seul, surface ≤ celle d'un meuble seul + 25 %.
   ===================================================================== */
'use strict';
/* V3.17 : plafond abaissé de 2,5 à 1,25 (surface graphique ÷ 2,3), et à 1 si la vue d'ensemble s'est déjà fermée brutalement
   sur cet appareil (scanly_allcap317, posé par la sécurité anti-redémarrage en boucle, voir plus bas). */
const RC98 = 1.25, RC317 = 1, TH98 = 200;
const ALL98 = {on: false, prev: '', cls: [], kids: 0, kept: 0, built: 0, dims: new Set()};
const compact98 = () => { const c = document.documentElement.classList; return c.contains('eco52') || c.contains('touch'); };
function allCap98() { return compact98() ? (localStorage.getItem('scanly_allcap317') ? RC317 : RC98) : 6; }

/* ---------- Vignettes de tranches ---------- */
const THUMB98 = {map: new Map(), q: [], qs: new Set(), busy: false, db: null, loaded: null, made: 0, active: false};
const tkey98 = b => { const s = String(imgKey360(b, 'spineImg')); return b.id + ':' + (s.length < 120 ? s : s.length + ':' + s.slice(-24)); }; // V3.60 : empreinte de l'image, la même à chaque ouverture
function thumbDB98() {
  if (THUMB98.db) return Promise.resolve(THUMB98.db);
  return new Promise(res => { let r; try { r = indexedDB.open('SCANIBOOK_Thumbs98', 1); } catch (e) { return res(null); }
    r.onupgradeneeded = () => r.result.createObjectStore('t'); r.onsuccess = () => { THUMB98.db = r.result; r.result.onversionchange = () => r.result.close(); res(r.result); }; r.onerror = () => res(null); });
}
function loadThumbs98() {
  if (THUMB98.loaded) return THUMB98.loaded;
  return THUMB98.loaded = thumbDB98().then(db => new Promise(res => { if (!db) return res();
    try { const tx = db.transaction('t', 'readwrite'), st = tx.objectStore('t'), want = new Set(books.filter(b => hasImg360(b, 'spineImg')).flatMap(b => { const k = tkey98(b); return [k, k + MID435.tag]; }));
      const rq = st.openCursor(); rq.onsuccess = () => { const c = rq.result; if (!c) return;
        if (want.has(c.key) && c.value && c.value.size) { const m = String(c.key).endsWith(MID435.tag) ? MID435.map : THUMB98.map; if (!m.has(c.key)) m.set(c.key, URL.createObjectURL(c.value)); } else c.delete(); // ménage : livres supprimés ou tranche changée
        c.continue(); };
      tx.oncomplete = () => res(); tx.onerror = () => res(); } catch (e) { res(); } })).then(() => { THUMB98.ready = true; });
}
function queueThumb98(b, k) { if (THUMB98.qs.has(k)) return; THUMB98.qs.add(k); THUMB98.q.push([b, k]); if (!THUMB98.busy) setTimeout(runThumbs98, THUMB98.active ? 400 : 1500); }
async function makeThumb98([b, k]) {
  const mid = k.endsWith(MID435.tag), src = THUMB98.full(b); if (!src) return;
  const im = new Image(); im.decoding = 'async'; im.src = src;
  try { await im.decode(); } catch (e) { return; }
  const h = Math.min(mid ? MID435.h : TH98, im.naturalHeight || TH98), w = Math.max(2, Math.round((im.naturalWidth || 2) * h / (im.naturalHeight || h)));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const cx = c.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(im, 0, 0, w, h);
  // V4.35 : photo déjà petite : gardée telle quelle, sans nouvelle compression
  const keep = mid && im.naturalHeight <= MID435.h, blob = keep ? await fetch(src).then(r => r.blob()).catch(() => null) : await new Promise(r => { try { c.toBlob(r, 'image/jpeg', mid ? .92 : .82); } catch (e) { r(null); } }); c.width = c.height = 0; im.src = '';
  if (!blob) return; (mid ? MID435.map : THUMB98.map).set(k, URL.createObjectURL(blob)); THUMB98.made++;
  const db = await thumbDB98(); if (db) try { db.transaction('t', 'readwrite').objectStore('t').put(blob, k); } catch (e) {}
}
async function runThumbs98() {
  if (THUMB98.busy) return; THUMB98.busy = true;
  try { while (THUMB98.q.length) {
      if (document.hidden || Date.now() - PAN412.last < 400) { await new Promise(r => setTimeout(r, 1000)); continue; }
      const t0 = performance.now();
      while (THUMB98.q.length && performance.now() - t0 < 40) { const b = THUMB98.q.shift(); try { await makeThumb98(b); } catch (e) {} }
      await new Promise(r => setTimeout(r, 30)); } }
  finally { THUMB98.busy = false; THUMB98.qs.clear(); }
  // une seule mise à jour de la pièce quand toutes les vignettes sont prêtes
  if (curCase === ALL && compact98() && $('#v-lib').classList.contains('on')) try { renderRoom(); } catch (e) {}
  if (curCase !== ALL) res435();
}
{ const full = spineURL; THUMB98.full = b => full(b);
  spineURL = function (b) {
    if (THUMB98.one && b && hasImg360(b, 'spineImg') && !RES435.hi.has(b.id)) { // V4.35 : un meuble seul en économie : vignette, la photo entière arrive en zoomant (js/141_v435.js)
      const k = tkey98(b) + MID435.tag, u = MID435.map.get(k); if (u) { RES435.low.add(b.id); return u; } if (THUMB98.ready) queueThumb98(b, k); }
    if (!THUMB98.active || !b || !hasImg360(b, 'spineImg')) return full.apply(this, arguments);
    const k = tkey98(b), u = THUMB98.map.get(k); if (u) return u;
    if (THUMB98.ready) queueThumb98(b, k); // pas avant d'avoir relu celles déjà gardées sur l'appareil
    return ''; // en attendant : tranche de couleur (aucune photo pleine taille décodée)
  };
}

/* ---------- Pièce : filtre sans reconstruction ---------- */
{ const bk = book3D;
  book3D = function (b, x, y, s, dimmed) { if (!ALL98.on) return bk.apply(this, arguments); if (dimmed) ALL98.dims.add(b.id); return bk.call(this, b, x, y, s, false); };
}
function unit98(u, html) {
  if (!ALL98.on) { u.innerHTML = html; ALL98.prev = ''; return; }
  const kids = u.children;
  if (html === ALL98.prev && kids.length >= ALL98.kids && ALL98.cls.length) {
    while (kids.length > ALL98.kids) u.lastElementChild.remove(); // repères ajoutés après coup (épingles…), comme après une reconstruction
    const els = u.querySelectorAll('.book'); if (els.length === ALL98.cls.length) { els.forEach((el, i) => { el.className = ALL98.cls[i]; }); }
    ALL98.kept++;
  } else { u.innerHTML = html; ALL98.prev = html; ALL98.kids = kids.length; ALL98.cls = [...u.querySelectorAll('.book')].map(el => el.className); ALL98.built++; }
  if (ALL98.dims.size) u.querySelectorAll('.book').forEach(el => { if (ALL98.dims.has(el.dataset.id)) el.classList.add('dim'); });
}
// livres plus petits dans la pièce : le zoom maximal augmente d'autant (même taille à l'écran qu'avant)
const ZMAX98 = {base: typeof ZMAX81 === 'number' ? ZMAX81 : 8, restore(on) { if (typeof ZMAX81 === 'number' && !on) ZMAX81 = this.base; }, apply(on) { if (on && typeof ZMAX81 === 'number') ZMAX81 = this.base * Math.max(1, VIEW.boost98 || 1); }};
{ const prevRR = renderRoom;
  renderRoom = function () {
    const on = curCase === ALL && compact98(); ALL98.on = on; ALL98.dims = new Set(); THUMB98.active = on; begin435(on);
    document.documentElement.classList.toggle('all98', on);
    ZMAX98.restore(on);
    if (on && !THUMB98.loaded) loadThumbs98().then(() => { if (curCase === ALL && compact98()) try { renderRoom(); } catch (e) {} });
    guard317(on);
    try { const r = prevRR.apply(this, arguments); ZMAX98.apply(on || VIEW.boost98 > 1.01); return r; }
    finally { ALL98.on = false; THUMB98.active = THUMB98.one = false; if (!on) ALL98.prev = ''; }
  };
}

/* ---------- V3.17 : plus de redémarrages en boucle sur la vue d'ensemble ----------
   Quand Safari manque de mémoire, il recharge la page… qui rouvrait la vue d'ensemble (meuble mémorisé), d'où les
   redémarrages en boucle puis « Un problème récurrent est survenu ». Tant que la vue d'ensemble est affichée sur
   iPhone/iPad, une marque scanly_all317 est posée ; elle est retirée en la quittant, en passant l'appli en arrière-plan
   ou en fermant la page normalement. Si l'appli redémarre et trouve encore la marque (CRASH317, js/01_base.js), elle
   s'ouvre sur un meuble et la vue d'ensemble passe en version encore plus légère sur cet appareil (RC317). */
const G317 = {on: false, told: false};
function guard317(on) { G317.on = on;
  try { if (on && document.visibilityState !== 'hidden') { if (!localStorage.getItem('scanly_all317')) localStorage.setItem('scanly_all317', String(Date.now())); }
    else localStorage.removeItem('scanly_all317'); } catch (e) {}
  if (CRASH317 && !G317.told && typeof toast === 'function') { G317.told = true;
    setTimeout(() => toast('La vue d’ensemble avait fait redémarrer l’application : elle s’est rouverte sur un meuble, et la vue d’ensemble est maintenant allégée sur cet appareil.'), 2500); } }
document.addEventListener('visibilitychange', () => guard317(G317.on));
addEventListener('pagehide', () => { try { localStorage.removeItem('scanly_all317'); } catch (e) {} });
addEventListener('pageshow', () => guard317(G317.on));

{ const st = document.createElement('style'); st.id = 'css98';
  st.textContent = [
    'html.all98 #unit .book{transition:none!important}',
    'html.all98 #unit .zonebg{display:none}',
    'html.all98 #fx{display:none}',
    'html.all98 #unit::before{box-shadow:none}'
  ].join('\n');
  document.head.appendChild(st); }

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    const dec = all.find(p => /^decor univers theme ambiance/.test(p.kw || ''));
    if (dec && dec.steps && !dec.steps.some(s => s.s98)) {
      dec.steps.push({s98: true, x: 'Sur iPhone et iPad, la vue d’ensemble est allégée : la pièce n’est plus agrandie (les livres sont simplement plus petits), les tranches y sont affichées en vignettes (préparées une seule fois, en couleur unie le temps de les fabriquer), les fonds de zone et effets d’ambiance n’y sont pas dessinés, et un filtre ou une recherche estompe les livres sans redessiner toute la pièce. Elle s’ouvre et se filtre sans écran blanc, même avec des centaines de livres et une ambiance par meuble.'});
      dec.v = [...new Set([...(dec.v || []), '2.98'])];
    }
    if (dec && dec.steps && !dec.steps.some(s => s.s317)) {
      dec.steps.push({s317: true, x: 'Depuis la version 3.17, la vue d’ensemble sur iPhone et iPad est encore plus légère (environ deux fois moins de mémoire graphique) : touchez une plaque de meuble ou zoomez pour lire les tranches.', prep: async () => { if (typeof view51 === 'function') await view51('lib'); }, sel: ['#caseBar', '#viewport']});
      dec.steps.push({s317: true, x: 'Si la vue d’ensemble fait malgré tout redémarrer l’application, LibraID se rouvre sur un meuble (plus de redémarrages en boucle ni de message « Un problème récurrent est survenu »), et la vue d’ensemble est ensuite dessinée en version la plus légère sur cet appareil.'});
      dec.v = [...new Set([...(dec.v || []), '3.17'])];
    }
    if (dec && dec.steps && !dec.steps.some(s => s.s364)) {
      dec.steps.push({s364: true, x: 'Vue d’ensemble : les planches et les étiquettes d’étagère sont à l’échelle des livres, et les livres « Non rangés » sont répartis sur toutes les étagères pour que tout reste lisible. Cette répartition ne change pas leur rangement.', prep: async () => { if (typeof view51 === 'function') await view51('lib'); }, sel: ['#caseBar', '#viewport']});
      dec.v = [...new Set([...(dec.v || []), '3.64'])];
    }
    return T;
  });
}
