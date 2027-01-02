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
    try { ORIG74[v](); } catch (e) { console.warn('LibraID V2.74', v, e); } return true; };
  LAZY74.flushAll = () => { [...LAZY74.dirty].forEach(v => { const was = LAZY74.off; LAZY74.off = true; try { LAZY74.dirty.delete(v); ORIG74[v](); } catch (e) {} finally { LAZY74.off = was; } }); };
  const sv = setView; setView = function (v) { const r = sv.apply(this, arguments); LAZY74.flush(v); return r; };
  // filet de sécurité : une vue affichée par un autre chemin (visite guidée, aide…) est dessinée aussitôt
  try { const mo = new MutationObserver(recs => recs.forEach(r => { const id = r.target.id || ''; if (id.startsWith('v-')) LAZY74.flush(id.slice(2)); }));
    Object.keys(LAZY74.views).forEach(v => { const el = document.getElementById('v-' + v); if (el) mo.observe(el, {attributes: true, attributeFilter: ['class']}); }); } catch (e) {}
  // l'impression et l'export lisent parfois les vues : tout est prêt avant
  addEventListener('beforeprint', () => { if (!etiquette501()) LAZY74.flushAll(); });
}

/* ---------- 2. Images : jamais réécrites si elles sont déjà sur l'appareil ; pas de double conversion ---------- */
// V3.60 : la lecture et l'écriture (IMG74, DB.loadImgs, externImgs, DB.writeImgs) sont dans 01_base.js, spineURL aussi.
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
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    const p = all.find(x => /^economie lent chauffe/.test(x.kw || ''));
    if (p && !p.s74) {
      p.s74 = true; p.s = 'Fluide sur iPhone, iPad, Mac et PC'; p.v = [...new Set([...(p.v || []), '2.74', '3.60'])];
      p.kw += ' bloque blocage fige rame ralenti saccade memoire rapide vitesse';
      p.steps = [...(p.steps || []), {x: 'Depuis la V2.74, l’application ne travaille que pour ce qui est à l’écran : le Catalogue, la Liste, les Séries, le Tableau de bord, « À vérifier » et les Souhaits se préparent au moment où vous les ouvrez, les images déjà rangées ne sont plus réécrites à chaque modification et la flèche ▼ au-dessus du livre ouvert ne fait plus ramer la pièce. Même affichage, mêmes images : seulement plus rapide. Si un appareil reste lent, choisissez « Économie » ici.', prep: () => settings51('#pPerf52'), sel: '#pPerf52'},
        {x: 'Depuis la V3.60, l’ouverture ne lit que les fiches : chaque image est chargée au moment où elle s’affiche. Le Catalogue et la Liste s’ouvrent plus vite et l’application prend moins de mémoire. Les sauvegardes et la synchronisation contiennent toujours toutes les images.', prep: () => settings51('#pPerf52'), sel: '#pPerf52'}];
    }
    return T;
  });
}
/* ---------- Visite guidée ---------- */
if (typeof steps41 === 'function') {
  visite41(function (S41) {
    const S = S41, d = S.find(s => /paramètres|réglages/i.test(s.t || ''));
    if (d && !/V2\.74|lent/.test(d.x)) d.x += ' Si l’appareil semble lent, « Affichage de la pièce 3D » propose le mode Économie.';
    return S;
  });
}
