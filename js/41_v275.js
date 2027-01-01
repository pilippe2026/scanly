/* =====================================================================
   SCANIBOOK V2.75 – Les couvertures trouvées sur Internet sont enregistrées sur l'appareil.
   Avant : une couverture trouvée automatiquement (Google Books, Open Library, BnF…) n'était
   qu'une ADRESSE internet : l'image était rechargée depuis le site à chaque affichage
   (petit délai), et sans réseau, ou si le site était en panne / bloqué, elle n'apparaissait pas.
   Maintenant :
   - chaque couverture est copiée UNE fois sur l'appareil, comme les tranches (magasin d'images
     de la V2.26, chaque image n'est rangée qu'une seule fois, même partagée) ;
   - poids maîtrisé : une couverture déjà légère est gardée telle quelle (aucune perte de qualité) ;
     une grande image est ramenée à 480 px de haut (bien plus que ce qu'affiche l'écran) en JPEG
     de bonne qualité : ~10 à 40 Ko par couverture ;
   - en arrière-plan, une couverture à la fois, pendant que l'application est au repos (jamais
     pendant un geste, ni hors connexion, ni appli en arrière-plan) : aucun blocage ;
   - l'adresse d'origine est gardée (coverUrl75) : comparaison des couvertures, doublons, revérification
     et validations « À vérifier » restent identiques ;
   - un site qui interdit la copie de ses images : l'adresse est gardée (comme avant), nouvel essai
     dans 3 jours ;
   - ces enregistrements automatiques ne remplissent pas l'historique ↶.
   ===================================================================== */
'use strict';
const COV75 = {src: new Map(), busy: false, done: 0, fail: 0, timer: 0, lastInput: 0, MAXH: 480, KEEP: 60000};
{
  const isWeb = u => typeof u === 'string' && /^https?:\/\//i.test(u);
  const FAILKEY = 'scanly_cov75fail', RETRY = 3 * 864e5;
  const attente = u => /^https?:\/\/books\.google\./i.test(u) ? 30 * 864e5 : RETRY; // V4.61 : Google Books n'autorise jamais la copie (vérifié le 29/12/2026, aucun en-tête CORS) : un essai par mois au lieu d'un tous les 3 jours
  const fails = () => { try { return JSON.parse(localStorage.getItem(FAILKEY) || '{}'); } catch (e) { return {}; } };
  const setFail = (u, t) => { const f = fails(); if (t) f[u] = t; else delete f[u]; const k = Object.keys(f); if (k.length > 2000) k.slice(0, k.length - 2000).forEach(x => delete f[x]); try { localStorage.setItem(FAILKEY, JSON.stringify(f)); } catch (e) {} };
  /* couverture enregistrée -> son adresse d'origine (pour les comparaisons) */
  const isLoc360 = u => isDataImg(u) || (typeof u === 'string' && u.startsWith(IMG_TAG));
  let built = 0; const rebuild = () => { built = Date.now(); COV75.src = new Map(); books.forEach(x => { if (!x.coverUrl75) return; const k = imgKey360(x, 'cover'); if (isLoc360(k)) COV75.src.set(k, x.coverUrl75); }); };
  // V3.60 : une même image a une seule clé, qu'elle soit neuve (data URL), rangée (« §img:… ») ou affichée (« blob: »)
  const origOf = u => { if (HASHOF.has(u)) u = IMG_TAG + HASHOF.get(u); if (!isLoc360(u)) return u; let o = COV75.src.get(u); if (o === undefined && Date.now() - built > 500) { rebuild(); o = COV75.src.get(u); } return o || u; };
  COV75.origOf = origOf;
  const ck = ckey; ckey = u => ck(origOf(u));
  sharedCovers = function () {
    const m = new Map(); books.forEach(b => { if (!b.series || !b.volume || !hasImg360(b, 'cover')) return; const k = ckey(imgKey360(b, 'cover')); if (!m.has(k)) m.set(k, new Set()); m.get(k).add(norm(b.series) + '#' + b.volume); });
    const bad = new Set(); m.forEach((v, k) => { if (v.size > 1) { bad.add(k); } }); return bad;
  };
  /* télécharge et prépare l'image : renvoie une data URL ou null (site qui refuse la copie, hors ligne…) */
  async function grab(url) {
    const ctl = typeof AbortController === 'function' ? new AbortController() : null, to = setTimeout(() => ctl && ctl.abort(), 15000);
    let blob; try { const r = await fetch(url, {mode: 'cors', credentials: 'omit', signal: ctl ? ctl.signal : undefined}); if (!r.ok) return null; blob = await r.blob(); } finally { clearTimeout(to); }
    if (!blob || !/^image\//.test(blob.type || 'image/') || blob.size < 300) return null;
    const ou = URL.createObjectURL(blob);
    try {
      const img = new Image(); img.src = ou; await img.decode(); const w = img.naturalWidth, h = img.naturalHeight;
      if (w < 20 || h < 20) return null; // image vide (« pas de couverture » de certains sites)
      if (h <= COV75.MAXH && blob.size <= COV75.KEEP && /jpe?g|png|webp|gif/i.test(blob.type)) { // déjà légère : gardée telle quelle
        return await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => rej(fr.error); fr.readAsDataURL(blob); }); }
      const s = Math.min(1, COV75.MAXH / h), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
      /* V4.96 : compression hors du fil principal (toBlob) : l'écran ne se fige plus */
      const jpg = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .86)); const d = jpg ? await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => rej(fr.error); fr.readAsDataURL(jpg); }) : ''; return d.length > 600 ? d : null;
    } finally { URL.revokeObjectURL(ou); }
  }
  COV75.grab = grab;
  const todo = () => { const f = fails(), now = Date.now(); return pasAutre461(books).filter(b => !refOf360(b, 'cover') && isWeb(b.cover) && srcOk379(b.cover) && !(f[b.cover] && now - f[b.cover] < attente(b.cover))); };
  COV75.todo = todo;
  /* enregistre la couverture d'un livre ; true si c'est fait */
  async function one(b) {
    const url = b.cover; if (!isWeb(url)) return false;
    let d = null; try { d = await grab(url); } catch (e) { d = null; }
    if (!d) { if (navigator.onLine !== false) { setFail(url, Date.now()); COV75.fail++; await sonde494(url); } return false; }
    if (b.cover !== url || !books.includes(b)) return false; // la fiche a changé entre-temps
    const validated = typeof fp52 === 'function' && validated360(b);
    b.coverUrl75 = url; b.cover = d; COV75.src.set(d, url);
    if (validated) { try { reviewCache18.delete(b.id); b.reviewValidated = fp52(b); } catch (e) {} }
    const J = typeof J70 !== 'undefined' ? J70.J : null; if (J) J.tait(b.id); // pas une action de l'utilisateur : rien dans ↶
    try { await DB.put('books', b); } finally { if (J) J.rend(b.id); }
    setFail(url, 0); COV75.done++; return true;
  }
  COV75.one = one;
  const idle = () => document.visibilityState !== 'hidden' && navigator.onLine !== false && Date.now() - COV75.lastInput > 1500 && !COV75.paused;
  ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'wheel'].forEach(ev => addEventListener(ev, () => { COV75.lastInput = Date.now(); }, {passive: true, capture: true}));
  /* file d'attente en arrière-plan : une couverture à la fois, seulement au repos */
  async function run() {
    if (COV75.busy || typeof books === 'undefined' || !DB.db) return; COV75.busy = true;
    try {
      for (let guard = 0; guard < 5000; guard++) {
        const L = todo(); if (!L.length) break;
        while (!idle()) { await new Promise(r => setTimeout(r, 1500)); if (document.visibilityState === 'hidden' || navigator.onLine === false) return; }
        await one(L[0]);
        await new Promise(r => setTimeout(r, 250)); // laisse respirer l'écran
      }
    } catch (e) { console.warn('LibraID V2.75', e); }
    finally { COV75.busy = false; }
  }
  COV75.run = run;
  COV75.schedule = (ms = 4000) => { clearTimeout(COV75.timer); COV75.timer = setTimeout(run, ms); };
  // au démarrage (après l'affichage), après chaque enregistrement de fiche, au retour du réseau ou de l'appli
  { const o = DB.putMany.bind(DB); DB.putMany = async function (st) { const r = await o(...arguments); if (st === 'books' && !COV75.busy) COV75.schedule(); return r; }; }
  addEventListener('online', () => COV75.schedule(2000));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') COV75.schedule(3000); });
  const boot = () => { if (typeof books !== 'undefined' && books.length && DB.db) COV75.schedule(8000); else setTimeout(boot, 2000); };
  setTimeout(boot, 1000);
}

/* ---------- Paramètres : où en sont les couvertures ---------- */
{ const o = openSettings; openSettings = function () { const r = o.apply(this, arguments);
    try { const after = $('#pCov'); if (after && !$('#pCov75')) {
      const non = books.filter(bloquee487).length, web = books.filter(b => !refOf360(b, 'cover') && !bloquee487(b) && /^https?:/i.test(b.cover || '')).length, loc = books.filter(b => b.coverUrl75 && (refOf360(b, 'cover') || isDataImg(b.cover))).length;
      after.insertAdjacentHTML('afterend', `<p class="hint" id="pCov75">${T28('Couvertures enregistrées sur l’appareil')} : <b data-no-i18n>${loc}</b>${web ? ` · ${T28('encore sur Internet')} : <b data-no-i18n>${web}</b>` : ''}. ${T28('Elles restent visibles sans connexion.')}${web ? ' ' + T28('Pour les autres, l’adresse est partagée entre vos appareils : aucune recherche n’est refaite.') : ''}${non ? ` <b id="non487"><span data-no-i18n>${non}</span> ${T28('couverture(s) viennent de sites que cette version n’a pas le droit d’afficher. LibraID en cherche d’autres, seul, sur les sites autorisés.')}</b>` : ''}</p>`); } } catch (e) {}
    return r; }; }

/* ---------- Aide (V2.61 : chaque version est expliquée) ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, p = T.flatMap(t => t.topics || []).find(x => x.k69);
    if (p && !p.s75) { p.s75 = true; p.v = [...new Set([...(p.v || []), '2.75'])]; p.kw += ' enregistree hors ligne connexion internet site panne lente apparition';
      p.steps = [...p.steps, {x: 'Depuis la V2.75, chaque couverture trouvée sur Internet est enregistrée une fois sur l’appareil (compressée, 10 à 40 Ko) : elle s’affiche tout de suite, même sans connexion ou si le site d’origine est en panne. Les couvertures déjà présentes sont récupérées peu à peu, en arrière-plan, quand vous ne touchez pas l’écran. Ce compteur indique où on en est.', prep: () => settings51('#pCov75'), sel: '#pCov75'}]; }
    return T;
  });
}
/* ---------- Visite guidée ---------- */
if (typeof steps41 === 'function') {
  visite41(function (S41) {
    const S = S41, d = S.find(s => s.t === 'Ajouter des livres');
    if (d && !/sans connexion/.test(d.x)) d.x += ' Les couvertures trouvées sont enregistrées sur l’appareil : elles restent visibles sans connexion.';
    return S;
  });
}
