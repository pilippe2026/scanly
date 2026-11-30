/* =====================================================================
   SCANIBOOK V2.74 – Plus de lenteurs ni de blocages d'écran.
   Mesuré avant correction (600 livres, iPhone simulé, processeur ralenti ×4 comme un vieil iPhone) :
   - fiche ouverte : la flèche dorée ▼ au-dessus du livre sorti montait et descendait en changeant
     sa marge : TOUTE la pièce 3D était recalculée 60 fois par seconde (≈ 80 % du processeur
     occupé tant que la fiche restait ouverte) -> écran qui rame, téléphone qui chauffe.
     Même défaut pour les bougies de l'univers « Magie » (sur ordinateur).
   - chaque enregistrement (fiche, déplacement, ajout…) redessinait AUSSI les vues cachées :
     Catalogue, Liste, Séries, Tableau de bord, À vérifier, Souhaits (≈ 18 000 éléments pour
     600 livres, dont les couvertures). Elles ne sont plus dessinées qu'au moment où on les ouvre
     (même contenu, même ordre), et une seule fois tant que rien ne change.
   - chaque enregistrement réécrivait toutes les images des livres touchés (déplacer un livre
     réécrivait les tranches et couvertures de toute l'étagère) : une image déjà rangée sur
     l'appareil n'est plus réécrite (vérification dans la même transaction : rien ne peut manquer).
   - au démarrage, chaque tranche était convertie deux fois (image -> texte -> image) : l'image
     rangée sert directement.
   - la traduction automatique de l'écran examinait chaque élément ajouté, même en français.
   - ↶ (annuler) redessinait la pièce deux fois.
   Qualité : identique (mêmes images, mêmes volumes 3D, mêmes animations, qui passent par la carte
   graphique au lieu du processeur). Données : aucune modification.
   ===================================================================== */
'use strict';

/* ---------- 1. Vues cachées : dessinées seulement quand on les ouvre ---------- */
const LAZY74 = {views: {cat: 'renderCat', list: 'renderList', series: 'renderSeries', dash: 'renderDash', review: 'renderReviewQueue18', wish: 'renderWishlist18'},
  dirty: new Set(), skipped: 0, drawn: 0, off: false};
{ const isOn = v => { const el = document.getElementById('v-' + v); return !el || el.classList.contains('on'); };
  const ORIG74 = {};
  Object.entries(LAZY74.views).forEach(([v, fn]) => {
    const o = window[fn]; if (typeof o !== 'function') return; ORIG74[v] = o;
    const w = function () {
      if (!LAZY74.off && !isOn(v)) { LAZY74.dirty.add(v); LAZY74.skipped++; return; }
      LAZY74.dirty.delete(v); LAZY74.drawn++; return o.apply(this, arguments);
    };
    w.lazy74 = true; window[fn] = w; // fonctions globales : même liaison que « renderCat = … »
  });
  /* dessine une vue en retard, tout de suite (appelée dès qu'elle s'affiche) */
  LAZY74.flush = v => { if (!LAZY74.dirty.has(v) || !isOn(v)) return false; LAZY74.dirty.delete(v); LAZY74.drawn++;
    try { ORIG74[v](); } catch (e) { console.warn('SCANIBOOK V2.74', v, e); } return true; };
  LAZY74.flushAll = () => { [...LAZY74.dirty].forEach(v => { const was = LAZY74.off; LAZY74.off = true; try { LAZY74.dirty.delete(v); ORIG74[v](); } catch (e) {} finally { LAZY74.off = was; } }); };
  const sv = setView; setView = function (v) { const r = sv.apply(this, arguments); LAZY74.flush(v); return r; };
  // filet de sécurité : une vue affichée par un autre chemin (visite guidée, aide…) est dessinée aussitôt
  try { const mo = new MutationObserver(recs => recs.forEach(r => { const id = r.target.id || ''; if (id.startsWith('v-')) LAZY74.flush(id.slice(2)); }));
    Object.keys(LAZY74.views).forEach(v => { const el = document.getElementById('v-' + v); if (el) mo.observe(el, {attributes: true, attributeFilter: ['class']}); }); } catch (e) {}
  // l'impression et l'export lisent parfois les vues : tout est prêt avant
  addEventListener('beforeprint', () => LAZY74.flushAll());
}

/* ---------- 2. Images : jamais réécrites si elles sont déjà sur l'appareil ; pas de double conversion ---------- */
const IMG74 = {stored: new Set(), blob: new Map(), skipped: 0, written: 0};
{ // lecture : on garde l'image d'origine (Blob) et son empreinte
  DB.loadImgs = async function (hs) {
    const need = [...hs].filter(h => !IMGCACHE.has(h)); if (!need.length) return IMGCACHE;
    const recs = []; await this.tx('imgs', 'readonly', t => { const s = t.objectStore('imgs'); need.forEach(h => { const q = s.get(h); q.onsuccess = () => q.result && recs.push(q.result); }); });
    for (const r of recs) { try { const u = await blobToDataURL(r); IMGCACHE.set(r.h, u); HASHOF.set(u, r.h); IMG74.stored.add(r.h); if (r.blob instanceof Blob) IMG74.blob.set(r.h, r.blob); }
      catch (e) { console.warn('SCANIBOOK image illisible', r.h, e); } }
    need.filter(h => !IMGCACHE.has(h)).forEach(h => console.warn('SCANIBOOK : image introuvable', h)); return IMGCACHE;
  };
  // écriture : une image déjà rangée n'est pas reconvertie ; dans la transaction on vérifie qu'elle est bien là
  externImgs = async function ext74(o, out) {
    if (Array.isArray(o)) { const r = []; for (const v of o) r.push(await ext74(v, out)); return r; }
    if (isDataImg(o)) { const h = await imgHash(o);
      if (!out.has(h)) { if (IMG74.stored.has(h)) out.set(h, {h, lazy74: o}); else { const b = dataURLToBlob(o); out.set(h, b ? {h, head: b.head, blob: b.blob} : {h, data: o}); } }
      IMGCACHE.set(h, o); return IMG_TAG + h; }
    if (o && typeof o === 'object' && !(o instanceof Blob)) { const r = {}; for (const k of Object.keys(o)) r[k] = await ext74(o[k], out); return r; }
    return o;
  };
  DB.writeImgs = function (t, imgs) {
    if (!imgs.size) return; const s = t.objectStore('imgs');
    imgs.forEach(r => {
      if (r.lazy74 === undefined) { s.put(r); IMG74.written++; IMG74.stored.add(r.h); if (r.blob) IMG74.blob.set(r.h, r.blob); return; }
      const q = s.count(r.h); // même transaction : rien ne peut l'effacer entre-temps
      q.onsuccess = () => { if (q.result) { IMG74.skipped++; return; }
        const b = dataURLToBlob(r.lazy74); s.put(b ? {h: r.h, head: b.head, blob: b.blob} : {h: r.h, data: r.lazy74}); IMG74.written++; };
    });
  };
  // ménage des images : ce qui est effacé n'est plus « rangé »
  const gc = DB.gcImgs.bind(DB);
  DB.gcImgs = async function () { const n = await gc(...arguments); [...IMG74.stored].forEach(h => { if (!IMGCACHE.has(h)) { IMG74.stored.delete(h); IMG74.blob.delete(h); } }); return n; };
  // tranche dans la pièce : l'image rangée sert directement (au lieu de texte -> image)
  const sp = spineURL;
  spineURL = function (b) {
    if (!b || !b.spineImg) return '';
    const k = b.id + ':' + b.spineImg.length; if (SPURL.has(k)) return SPURL.get(k);
    const h = HASHOF.get(b.spineImg), bl = h && IMG74.blob.get(h);
    if (bl && bl.size) { try { const u = URL.createObjectURL(bl); SPURL.set(k, u); return u; } catch (e) {} }
    return sp.apply(this, arguments);
  };
}
/* Après le ménage, une image encore en mémoire peut avoir été effacée de l'appareil : c'est sans risque,
   la vérification « count » dans la transaction la réécrit si besoin. */

/* ---------- 2 bis. Mode économie : les faces cachées des livres ne sont plus créées (02_piece.js book3D) ----------
   En quittant l'économie (Paramètres), la pièce est redessinée pour retrouver les livres en volume. */
if (typeof applyPerf52 === 'function') { const o = applyPerf52;
  applyPerf52 = function () { const was = document.documentElement.classList.contains('eco52'), r = o.apply(this, arguments);
    if (was !== document.documentElement.classList.contains('eco52') && typeof books !== 'undefined' && books.length) { try { renderRoom(); } catch (e) {} }
    return r; }; }

/* ---------- 3. Animations sans recalcul de la page (carte graphique) ---------- */
{ const st = document.createElement('style'); st.id = 'v274css';
  // la flèche ▼ du livre sorti et les bougies flottantes bougeaient en changeant « margin-top » (recalcul de toute la pièce à chaque image).
  // « translate » donne exactement le même mouvement, calculé par la carte graphique.
  st.textContent = `@keyframes locpin74{50%{translate:0 -12px}}@keyframes bob74{50%{translate:0 -12px}}
.locpin20{animation-name:locpin74}
.fcandle{animation-name:bob74}`;
  document.head.appendChild(st); }

/* ---------- Aide (V2.61 : chaque version est expliquée) ---------- */
if (typeof themes51 === 'function') {
  const themesBefore74 = themes51;
  themes51 = function () {
    const T = themesBefore74(), all = T.flatMap(t => t.topics || []);
    const p = all.find(x => /^economie lent chauffe/.test(x.kw || ''));
    if (p && !p.s74) {
      p.s74 = true; p.s = 'Fluide sur iPhone, iPad, Mac et PC'; p.v = [...new Set([...(p.v || []), '2.74'])];
      p.kw += ' bloque blocage fige rame ralenti saccade memoire rapide vitesse';
      p.steps = [...(p.steps || []), {x: 'Depuis la V2.74, l’application ne travaille que pour ce qui est à l’écran : le Catalogue, la Liste, les Séries, le Tableau de bord, « À vérifier » et les Souhaits se préparent au moment où vous les ouvrez, les images déjà rangées ne sont plus réécrites à chaque modification et la flèche ▼ au-dessus du livre ouvert ne fait plus ramer la pièce. Même affichage, mêmes images : seulement plus rapide. Si un appareil reste lent, choisissez « Économie » ici.', prep: () => settings51('#pPerf52'), sel: '#pPerf52'}];
    }
    return T;
  };
}
/* ---------- Visite guidée ---------- */
if (typeof steps41 === 'function') {
  const stepsBefore74 = steps41;
  steps41 = function () {
    const S = stepsBefore74.apply(this, arguments), d = S.find(s => /paramètres|réglages/i.test(s.t || ''));
    if (d && !/V2\.74|lent/.test(d.x)) d.x += ' Si l’appareil semble lent, « Affichage de la pièce 3D » propose le mode Économie.';
    return S;
  };
}
