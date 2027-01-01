/* =====================================================================
   SCANIBOOK V2.52 – FLUIDITÉ ET COMPATIBILITÉ (iPhone, iPad, anciens iOS)
   1. Mode économie (automatique sur iPhone, iPad, téléphones et ordinateurs modestes) :
      la pièce 3D est dessinée en « bas-relief » : chaque livre n'est plus un volume de 5 faces,
      mais une seule face avant. Pour 400 livres : ~2 600 calques graphiques -> ~150.
      Moins de calques = moins de mémoire graphique, moins de calcul, téléphone qui ne chauffe plus.
      Réglable dans Paramètres › Confort et sécurité › Affichage de la pièce 3D.
   2. Les animations décoratives (bougies, étincelles, poussières) s'arrêtent après 20 s sans
      toucher l'écran, et dès que l'app passe en arrière-plan. Elles repartent au premier geste.
   3. Liste « À vérifier » : la recherche des doublons comparait chaque livre à tous les autres
      à chaque modification (300 ms pour 400 livres, 3 s pour 1 500). Elle passe par un index.
   4. Anciens Safari : solution de repli pour :has() (menus des barres), décompression ZIP
      (import Excel/Word avant iOS 16.4) – voir aussi index.html (message si iOS trop ancien).
   ===================================================================== */
'use strict';

/* ---------- 1. Mode économie ---------- */
const PERF52 = {mode: 'auto', eco: false, why: '', shown: 0};
/* V3.18 : en volume, chaque livre = 5 faces = 6 calques graphiques. Au-delà de ~250 livres affichés (≈1 500 calques),
   chaque geste (clic, survol, déplacement, fiche) coûte 2 à 5 fois plus, même sur un Mac récent. En Automatique,
   le meuble (ou la vue d'ensemble) passe alors en économie ; les meubles plus petits restent en volume. */
const SHOWN318 = 250;
function perfAuto52() {
  const ua = navigator.userAgent || '', mm = q => { try { return matchMedia(q).matches; } catch (e) { return false; } };
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const coarse = mm('(pointer:coarse)') || (navigator.maxTouchPoints > 0 && !mm('(pointer:fine)'));
  const cores = navigator.hardwareConcurrency || 0, mem = navigator.deviceMemory || 0;
  const many = typeof books !== 'undefined' && books.length > 900;
  const shown = PERF52.shown > SHOWN318; // V3.18 : beaucoup de livres à l'écran = des milliers de calques en volume (lent même sur Mac)
  let slow = false; try { slow = localStorage.getItem('scanly_slow52') === '1'; } catch (e) {}
  const android = /Android/.test(ua);
  const why = ios ? 'iPhone / iPad' : android ? 'téléphone ou tablette Android' : coarse ? 'écran tactile' : mm('(prefers-reduced-motion: reduce)') ? 'animations réduites (réglage du système)'
    : (cores && cores <= 4) || (mem && mem <= 4) ? 'ordinateur peu puissant' : slow ? 'affichage lent mesuré sur cet appareil' : many ? 'très grande bibliothèque' : shown ? 'beaucoup de livres affichés' : '';
  return {eco: !!why, why};
}
function applyPerf52() {
  let m = 'auto'; try { m = localStorage.getItem('scanly_perf52') || 'auto'; } catch (e) {}
  if (!['auto', 'eco', 'full'].includes(m)) m = 'auto';
  const a = perfAuto52(), was = PERF52.eco; PERF52.mode = m; PERF52.why = a.why; PERF52.eco = m === 'eco' || (m === 'auto' && a.eco);
  document.documentElement.classList.toggle('eco52', PERF52.eco);
  if (was === PERF52.eco) return false;
  return true;
}
applyPerf52();

/* ---------- 1 bis. Garde-fou : appareil lent repéré en mesurant la fluidité (tout navigateur, tout système) ----------
   En mode Automatique, si la pièce se déplace à moins de ~25 images/seconde (médiane mesurée pendant les gestes),
   l'économie s'active d'elle-même, une fois pour toutes sur cet appareil (réglable dans les Paramètres). */
{ let ts = [], last = 0, raf = 0, on = false, stop = 0;
  const loop = t => { if (last) ts.push(t - last); last = t; if (on) raf = requestAnimationFrame(loop); else { raf = 0; last = 0; } };
  const judge = () => { if (ts.length < 45) return; const s = ts.slice().sort((a, b) => a - b), med = s[s.length >> 1]; ts = [];
    if (med > 40 && PERF52.mode === 'auto' && !PERF52.eco) { try { localStorage.setItem('scanly_slow52', '1'); } catch (e) {} applyPerf52();
      toast(T28('Affichage allégé activé : cet appareil peinait à animer la pièce 3D (réglable dans les Paramètres).'), 6000); } };
  const move = () => { if (PERF52.mode !== 'auto' || PERF52.eco || document.visibilityState === 'hidden') return; on = true; clearTimeout(stop);
    stop = setTimeout(() => { on = false; judge(); }, 250); if (!raf) raf = requestAnimationFrame(loop); };
  const vp = $('#viewport'); if (vp) ['pointermove', 'wheel', 'touchmove'].forEach(ev => vp.addEventListener(ev, move, {passive: true}));
  /* V3.18 : garde-fou de réactivité (Chrome, Opera, Edge, Firefox ; Safari ne mesure pas encore) :
     si au moins 5 des 12 derniers clics ou touches mettent plus de 250 ms à s'afficher alors que la pièce est en volume,
     l'économie s'active (une fois pour toutes sur cet appareil, réglable dans les Paramètres). */
  try { const last = [];
    new PerformanceObserver(l => { for (const e of l.getEntries()) { if (!e.interactionId || !/^(pointerup|click|keydown|pointerdown)$/.test(e.name)) continue;
        if (PERF52.mode !== 'auto' || PERF52.eco || document.visibilityState === 'hidden') { last.length = 0; continue; }
        if (last.length && last[last.length - 1].id === e.interactionId) { last[last.length - 1].d = Math.max(last[last.length - 1].d, e.duration); continue; }
        last.push({id: e.interactionId, d: e.duration}); if (last.length > 12) last.shift(); }
      if (last.filter(x => x.d > 250).length >= 5) { last.length = 0; SLOW318.hit = Date.now(); try { localStorage.setItem('scanly_slow52', '1'); } catch (e) {}
        if (applyPerf52()) { try { renderRoom(); } catch (e) {} } toast(T28('Affichage allégé activé : l\'application répondait lentement sur cet appareil (réglable dans les Paramètres).'), 6000); } })
      .observe({type: 'event', durationThreshold: 104, buffered: false});
  } catch (e) {} }
const SLOW318 = {hit: 0};

/* ---------- 2. Animations en pause quand personne ne regarde ---------- */
{ const H = document.documentElement; let t = 0;
  const wake = () => { if (H.classList.contains('calm52')) H.classList.remove('calm52'); clearTimeout(t); t = setTimeout(() => H.classList.add('calm52'), 20000); };
  ['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach(ev => addEventListener(ev, wake, {passive: true, capture: true}));
  document.addEventListener('visibilitychange', () => { H.classList.toggle('hid52', document.visibilityState === 'hidden'); if (document.visibilityState === 'visible') wake(); });
  wake(); }

/* ---------- 3. « À vérifier » : doublons via un index (même résultat, sans tout comparer à tout) ---------- */
const RV52 = {cache: null, len: -1, idx: null, norm: new Map()};
const tn52 = s => { s = String(s || ''); let v = RV52.norm.get(s); if (v === undefined) { v = textNorm18(s); RV52.norm.set(s, v); } return v; };
const isbnKey52 = b => { const i = String(b.isbn || '').replace(/[^0-9X]/gi, ''); return i ? 'i:' + String(SCANLY_SOURCES.isbn13(i)) : ''; };
const serKey52 = b => b.series && b.volume ? 's:' + tn52(b.series) + '|' + (+b.volume) : '';
/* Un livre est rangé sous son ISBN, sa série+tome et son titre normalisé. sameEdition18 ne peut répondre « oui »
   que si l'une de ces trois clés est identique : on ne compare donc qu'aux livres qui partagent une clé. */
function rvIndex52(force) {
  if (!force && RV52.cache === reviewCache18 && RV52.len === books.length && RV52.idx) return RV52.idx;
  RV52.norm = new Map(); const idx = new Map(), add = (k, b) => { if (!k) return; const L = idx.get(k); if (L) L.push(b); else idx.set(k, [b]); };
  for (const b of books) { if (b.wish) continue; add(isbnKey52(b), b); add(serKey52(b), b); if (b.title) add('t:' + tn52(b.title), b); }
  RV52.cache = reviewCache18; RV52.len = books.length; RV52.idx = idx; return idx;
}
function dupCount52(b, force) {
  const idx = rvIndex52(force), seen = new Set(); let n = 0;
  for (const k of [isbnKey52(b), serKey52(b), 't:' + tn52(b.title)]) { const L = k && idx.get(k); if (!L) continue;
    for (const o of L) { if (o.id === b.id || seen.has(o)) continue; seen.add(o); if (sameEdition18(o, b)) n++; } }
  return n;
}
// V3.60 : une couverture rangée sur l'appareil compte par sa taille (« img:12345 »), sans être lue ; les validations d'avant contenaient l'image entière
const cov360 = b => refOf360(b, 'cover') || (typeof b.cover === 'string' && b.cover.startsWith('data:')) ? 'img:' + (imgLen360(b, 'cover') || 0) : b.cover;
const fp52 = (b, force) => JSON.stringify([b.title, b.author, b.isbn, cov360(b), b.scanConfidence ?? b.confidence, b.series, b.volume, imgLen360(b, 'spineImg'), dupCount52(b, force)]);
const OLDFP360 = new Map();
function oldFp360(s) { if (typeof s !== 'string' || !s.includes('"data:')) return s; let r = OLDFP360.get(s);
  if (r === undefined) { r = s; try { const a = JSON.parse(s); if (typeof a[3] === 'string' && a[3].startsWith('data:')) { a[3] = 'img:' + a[3].length; r = JSON.stringify(a); } } catch (e) {} OLDFP360.set(s, r); } return r; }
// V3.74 : une image enregistrée ou une tranche dessinée en arrière-plan ne fait plus revenir une alerte validée ; une couverture perdue, oui
const sameBut374 = (s, t) => { if (s === t) return true; try { const a = JSON.parse(s), b = JSON.parse(t); if (a[3] && !b[3]) return false; a[3] = b[3] = a[7] = b[7] = 0; return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return false; } };
const validated360 = b => !!b.reviewValidated && sameBut374(oldFp360(b.reviewValidated), fp52(masquee494(b) ? {...b, cover: b.cov494.u} : b));
const masquee494 = b => !!b.cov494 && !hasImg360(b, 'cover');
/* V4.96 : fiche validée avec une couverture qui ne s'affiche plus : seule la couverture est à revoir */
const perdue494 = b => { if (!masquee494(b)) return false; try { return !!JSON.parse(oldFp360(b.reviewValidated))[3]; } catch (e) { return true; } };
reviewFingerprint18 = function (b) { return fp52(b, true); }; // « Valider » : index reconstruit (la fiche vient peut-être d'être modifiée)
reviewReasons18 = function (b) {
  if (reviewCache18.has(b.id)) return reviewCache18.get(b.id); if (b.wish) return [];
  const reasons = [], conf = b.scanConfidence ?? b.confidence;
  if (b.unknown || !b.title) reasons.push('unknown'); if (conf != null && +conf < .75) reasons.push('uncertain'); if (!hasImg360(b, 'cover')) reasons.push('cover');
  if (dupCount52(b)) reasons.push('duplicate');
  if (validated360(b)) { const r = perdue494(b) ? ['cover'] : []; reviewCache18.set(b.id, r); return r; }
  reviewCache18.set(b.id, reasons); return reasons;
};

/* ---------- 4. Anciens Safari ---------- */
// :has() n'existe qu'à partir d'iOS 15.4 : la barre dont un menu est ouvert passe devant les autres grâce à une classe.
{ let has = false; try { has = CSS.supports('selector(:has(a))'); } catch (e) {}
  if (!has) { const upd = () => ['#camBar', '#caseBar', '#themeBar'].forEach(s => { const b = $(s); if (b) b.classList.toggle('dd52', !!b.querySelector('.ddw.open')); });
    document.addEventListener('click', () => setTimeout(upd, 0), true); } }

/* Décompression « deflate » en JavaScript pur, pour les iPhone/iPad sans DecompressionStream (avant iOS 16.4).
   Sert à lire les fichiers Excel, Word, Numbers, Pages, OpenDocument (ce sont des ZIP) – appelée par unzip33. */
function inflateRaw52(src) {
  let pos = 0, cur = 0, cnt = 0, op = 0, out = new Uint8Array(Math.max(1024, src.length * 4));
  const grow = n => { if (op + n > out.length) { const m = new Uint8Array(Math.max(out.length * 2, op + n)); m.set(out.subarray(0, op)); out = m; } };
  const bit = () => { if (!cnt) { if (pos >= src.length) throw new Error('deflate'); cur = src[pos++]; cnt = 8; } const b = cur & 1; cur >>>= 1; cnt--; return b; };
  const bits = n => { let v = 0; for (let i = 0; i < n; i++) v |= bit() << i; return v; };
  const tree = (L, off, num) => { const c = new Uint16Array(16), o = new Uint16Array(16), s = new Uint16Array(num);
    for (let i = 0; i < num; i++) c[L[off + i]]++; c[0] = 0;
    for (let i = 0, t = 0; i < 16; i++) { o[i] = t; t += c[i]; }
    for (let i = 0; i < num; i++) if (L[off + i]) s[o[L[off + i]]++] = i;
    return {c, s}; };
  const sym = t => { let sum = 0, v = 0, len = 0; do { v = 2 * v + bit(); len++; sum += t.c[len]; v -= t.c[len]; if (len > 15) throw new Error('deflate'); } while (v >= 0); return t.s[sum + v]; };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  const FL = new Uint8Array(288), FD = new Uint8Array(30).fill(5);
  for (let i = 0; i < 288; i++) FL[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8;
  const fixedL = tree(FL, 0, 288), fixedD = tree(FD, 0, 30), ORD = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  let last;
  do {
    last = bit(); const type = bits(2);
    if (type === 0) { cnt = 0; if (pos + 4 > src.length) throw new Error('deflate'); const len = src[pos] | src[pos + 1] << 8; pos += 4;
      grow(len); out.set(src.subarray(pos, pos + len), op); op += len; pos += len; continue; }
    let lt, dt;
    if (type === 1) { lt = fixedL; dt = fixedD; }
    else if (type === 2) {
      const hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, CL = new Uint8Array(19);
      for (let i = 0; i < hc; i++) CL[ORD[i]] = bits(3);
      const ct = tree(CL, 0, 19), L = new Uint8Array(hl + hd);
      for (let n = 0; n < hl + hd;) { const s = sym(ct);
        if (s < 16) L[n++] = s;
        else { let r, v = 0; if (s === 16) { if (!n) throw new Error('deflate'); v = L[n - 1]; r = 3 + bits(2); } else if (s === 17) r = 3 + bits(3); else r = 11 + bits(7);
          if (n + r > hl + hd) throw new Error('deflate'); while (r--) L[n++] = v; } }
      lt = tree(L, 0, hl); dt = tree(L, hl, hd);
    } else throw new Error('deflate');
    for (;;) { const s = sym(lt);
      if (s < 256) { grow(1); out[op++] = s; }
      else if (s === 256) break;
      else { const k = s - 257; if (k > 28) throw new Error('deflate'); const len = LB[k] + bits(LX[k]), d = sym(dt); if (d > 29) throw new Error('deflate');
        const dist = DB[d] + bits(DX[d]); if (dist > op) throw new Error('deflate'); grow(len);
        for (let i = 0; i < len; i++, op++) out[op] = out[op - dist]; } }
  } while (!last);
  return out.slice(0, op);
}

/* ---------- Réglage dans les Paramètres ---------- */
{ const o = openSettings; openSettings = function () { const r = o.apply(this, arguments);
    const hold = document.querySelector('#mbox #pHoldDelay');
    if (hold && !document.querySelector('#pPerf52')) {
      const auto = perfAuto52();
      hold.insertAdjacentHTML('afterend', `<label class="l" for="pPerf52">Affichage de la pièce 3D</label><select class="fld" id="pPerf52">
        <option value="auto" ${PERF52.mode === 'auto' ? 'selected' : ''}>Automatique (recommandé)</option>
        <option value="eco" ${PERF52.mode === 'eco' ? 'selected' : ''}>Économie : fluide, ne chauffe pas</option>
        <option value="full" ${PERF52.mode === 'full' ? 'selected' : ''}>Qualité maximale : livres en volume</option></select>
        <p class="hint" id="pPerf52h"></p>`);
      const hint = () => { const h = $('#pPerf52h'); if (!h) return;
        h.textContent = PERF52.mode === 'auto' ? (auto.eco ? T28('Sur cet appareil ({0}), l\'économie est active.').replace('{0}', T28(auto.why)) : T28('Sur cet appareil, la qualité maximale est active.'))
          : PERF52.mode === 'eco' ? T28('Livres dessinés à plat, animations réduites : idéal pour les téléphones et les grandes bibliothèques.')
          : T28('Livres en volume : plus beau, mais plus gourmand. Sur iPhone, le téléphone peut chauffer avec beaucoup de livres.'); };
      hint();
      $('#pPerf52').onchange = e => { try { localStorage.setItem('scanly_perf52', e.target.value); localStorage.removeItem('scanly_cap435'); } catch (er) {} applyPerf52(); // V4.35 : choisir un réglage annule l'allègement décidé après un redémarrage
        hint(); renderRoom(); };
    }
    return r; }; }
