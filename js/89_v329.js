/* =====================================================================
   SCANIBOOK V3.29 — NAVIGATION UNIFIÉE
   1. iPhone / téléphone (et iPad en portrait) : une seule navigation.
      - En bas : Bibliothèque, Lectures, Ajouter, Prêts et emprunts, Plus (js/10_v229.js).
      - En haut, dans l'onglet Bibliothèque : Pièce 3D · Catalogue · Liste · Séries
        (boutons #viewSeg, plus de menu déroulant à 7 entrées).
      - Les autres vues (Souhaits, Tableau de bord, À vérifier, Mes lectures)
        affichent leur titre en haut ; l'onglet du bas reste allumé.
      - « Plus » : Suggestions, Souhaits, Tableau de bord, À vérifier,
        Sauvegarder, Paramètres (V3.53 : Assistant IA, Synchroniser et Aide
        retirés, ils sont déjà en icônes en haut de l'écran).
   2. Une seule porte « Ajouter » : sur Mac / PC, le bouton doré « Ajouter » en
      haut ouvre le même menu que l'onglet Ajouter de l'iPhone ; les 3 boutons
      flottants disparaissent (js/06_demarrage.js, scanly.css).
   3. Liste en cartes sous 600 px de large (renderList, js/02_piece.js).
   4. Cadrage automatique de la pièce 3D sur téléphone et tablette en portrait :
      le meuble remplit l'écran au lieu d'un tiers (applyView, js/02_piece.js).
   Noms internes en « 325 » (numéro de développement), indépendants du numéro de version.
   ===================================================================== */
'use strict';
const LIBV325 = ['lib', 'cat', 'list', 'series'];
const NAV325 = {lib: 'lib', from: ''};
const VTITLE325 = {dash: 'Tableau de bord', review: 'À vérifier', wish: 'Souhaits', reads: 'Mes lectures', sug: 'Suggestions'};
/* Onglet du bas correspondant à une vue */
function navTab325(v) {
  if (LIBV325.includes(v)) { NAV325.lib = v; return 'lib'; }
  if (v === 'reads' || (v === 'dash' && NAV325.from === 'reads')) return 'reads';
  return 'more';
}
/* Onglet « Lectures » : la vue « Mes lectures » si elle existe, sinon le tableau de bord (objectif et bilan de lecture) */
function openReads325() {
  if (document.getElementById('v-reads')) { NAV325.from = ''; setView('reads'); return; }
  NAV325.from = 'reads'; setView('dash'); NAV325.from = '';
  requestAnimationFrame(() => { const g = document.querySelector('#v-dash .read27')?.closest('.dcard'); if (g) g.scrollIntoView({block: 'start'}); });
}
/* Onglet « Plus » */
function openMore325() {
  const wish = books.filter(b => b.wish).length; let rv = 0;
  let cv = 0; try { const A = books.filter(b => reviewReasons18(b).length); rv = A.filter(b => reviewReasons18(b).some(k => k !== 'cover')).length; cv = A.filter(b => reviewReasons18(b).includes('cover')).length; } catch (e) {} // V3.35
  openModal(`<div class="dhead"><h3>Plus</h3><button class="x" data-close>×</button></div><div class="mbody sheet29 more325">
    <h4 class="g493">Mes livres</h4>
    ${sheetBtn29('mo341Sug', '✧', 'Suggestions', 'Des livres choisis d’après votre bibliothèque')}
    ${sheetBtn29('mo325Wish', '♡', 'Souhaits', wish ? `${wish} livre${wish > 1 ? 's' : ''} à acquérir` : 'Les livres que vous voulez')}
    ${sheetBtn29('mo325Dash', '▤', 'Tableau de bord', 'Statistiques, valeur, séries, prêts')}
    ${sheetBtn29('mo325Rev', '⚑', 'À vérifier', rv ? `${rv} livre${rv > 1 ? 's' : ''} : doublons, non reconnus, incertains${cv ? ` · ${cv} sans couverture` : ''}` : cv ? `${cv} livre${cv > 1 ? 's' : ''} sans couverture` : 'Rien à vérifier pour l’instant')}
    <h4 class="g493 b493">Ma famille et mes réglages</h4>
    ${kid337() ? '' : sheetBtn29('mo484Fam', '', 'Ma famille', 'Lecteurs, enfants, partage entre appareils')}
    ${sheetBtn29('mo325Save', '⬇︎', 'Sauvegarder', typeof saveSub97 === 'function' ? saveSub97() : 'Enregistrer une copie de la bibliothèque')}
    ${sheetBtn29('mo325Set', '⚙︎', 'Paramètres', VENTEIA488 ? 'Apparence, langue, couvertures, sauvegarde…' : 'Apparence, langue, clé IA, sauvegarde…')}
    <p class="hint v325">LibraID V${esc(String(VERSION))}</p>
  </div>`, 'sm');
  /* V4.55 : iPhone couché, le ✕ arrive exactement sous « Plus » : un second toucher trop rapide refermait la fenêtre aussitôt */
  const t455 = Date.now(); $('#mbox .dhead .x').addEventListener('click', e => { if (Date.now() - t455 < 600) e.stopPropagation(); });
  const go = f => () => { closeModal(); f(); };
  $('#mo341Sug').onclick = go(() => setView('sug')); $('#mo325Wish').onclick = go(() => setView('wish')); $('#mo325Dash').onclick = go(() => setView('dash')); $('#mo325Rev').onclick = go(() => setView('review'));
  /* V3.53 : Assistant IA (✦), Synchroniser (☁) et Aide (?) ne sont plus ici : ils sont déjà en haut de l'écran */
  $('#mo325Save').onclick = go(() => backupNow()); $('#mo325Set').onclick = go(() => openSettings()); const fam = $('#mo484Fam'); if (fam) fam.onclick = go(() => openFamille493());
  more352();
}
/* Titre de la vue en haut (téléphone) quand la vue n'est pas une vue de la bibliothèque */
function bar325(v) {
  const tb = $('.toolbar'); if (!tb) return;
  let t = $('#vtitle325');
  if (!t) { t = document.createElement('div'); t.id = 'vtitle325'; t.innerHTML = '<button type="button" class="back325" aria-label="Retour à la bibliothèque">‹</button><h2></h2>';
    tb.insertBefore(t, tb.firstChild); t.querySelector('.back325').onclick = () => setView(NAV325.lib); }
  const lib = LIBV325.includes(v); document.body.classList.toggle('navu325', !lib);
  t.querySelector('h2').textContent = lib ? '' : v === 'dash' && NAV325.from === 'reads' ? 'Lectures' : (VTITLE325[v] || ($(`#viewSeg [data-v="${v}"]`)?.textContent || ''));
}
{ const o = setView; setView = function (v) { const r = o.apply(this, arguments); try { bar325(v); if (typeof BARS425 !== 'undefined') BARS425.show(); } catch (e) { console.warn('LibraID nav', e); } return r; }; }
/* Liste : cartes sous 600 px ; on redessine quand on passe d'un format à l'autre (rotation, fenêtre redimensionnée) */
const CARDS325 = matchMedia('(max-width:599px)');
CARDS325.addEventListener?.('change', () => { if ($('#v-list')?.classList.contains('on')) renderList(); });
{ const t = () => { try { bar325(($('.view.on')?.id || 'v-lib').slice(2)); } catch (e) {} }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', t); else t(); }

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    if (all.some(p => p.knav329)) return T;
    const th = T.find(t => t.k === 'start') || T[0];
    const more = async () => { if (typeof tabs51 === 'function' && tabs51()) { openMore325(); await new Promise(r => setTimeout(r, 300)); } };
    th.topics.unshift({knav329: true, v: ['3.29', '3.53', '4.31', '4.93'], t: 'Se repérer : une seule navigation', s: 'Onglets du bas, vues en haut, bouton Ajouter',
      kw: 'navigation onglets menu vues liste catalogue series plus ajouter lectures prets souhaits tableau bord verifier cadrage',
      steps: [
        {x: 'Sur iPhone, cinq onglets en bas : Bibliothèque, Lectures, Ajouter, Prêts et emprunts, et « Plus ».', sel: ['#tabs29', '#viewSeg']},
        {x: 'iPhone couché : « Ajouter » (doré) et « Plus » sont en haut à droite. La petite flèche ▾, en haut au milieu, ouvre les vues.', sel: ['#hMenu', '#tabs29 [data-tab="more"]', '#viewSeg .b355[data-n355="more"]']},
        {x: 'Dans Bibliothèque, choisissez la vue en haut : Pièce 3D, Catalogue, Liste ou Séries. Sur iPhone, la Liste s’affiche en cartes (couverture, titre, auteur, statut).', sel: '#viewSeg'},
        {x: '« Plus » a deux groupes. « Mes livres » : Suggestions, Souhaits, Tableau de bord, À vérifier. « Ma famille et mes réglages » : Ma famille, Sauvegarder, Paramètres.', prep: more, sel: ['#mbox .more325', '#tabs29 [data-tab="more"]', '#hMenu', '#viewSeg']},
        {x: 'L’Assistant IA (✦), la synchronisation (☁︎) et l’aide (?) restent en haut de l’écran : ils ne sont plus répétés dans « Plus ».', prep: () => { try { closeModal(); } catch (e) {} }, sel: ['#hAI', '#hHelp41', '#hSync']},
        {x: 'Pour ajouter des livres, une seule porte : l’onglet « Ajouter » sur iPhone, le bouton doré « Ajouter » en haut sur iPad, Mac et PC. Le même menu partout : photo d’étagère, photos, codes-barres, saisie, liste.', prep: () => { try { closeModal(); } catch (e) {} }, sel: ['#tabs29 [data-tab="add"]', '#hScan', '#hMenu']},
        {x: 'Sur téléphone, la pièce 3D se cadre toute seule sur le meuble : les tranches sont lisibles sans zoomer. Pincez pour zoomer davantage ; « Tout voir » (menu Vue) montre la pièce entière.', prep: async () => { try { setView('lib'); } catch (e) {} }, sel: ['#unit', '#viewport']}
      ]});
    return T;
  });
}
