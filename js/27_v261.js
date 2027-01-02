/* =====================================================================
   SCANIBOOK V2.61 – L'AIDE SUIT CHAQUE VERSION
   L'aide « ? » (js/19_v251.js) et la visite guidée (js/14_v241.js) couvrent
   désormais tout ce qui est arrivé depuis la V2.48 :
   - nouveau thème « La fiche du livre » : livre en 3D qui tourne (V2.55-2.57),
     boutons Tranche / Couverture sous le livre 3D (V2.58, V2.60), poignée de la fiche (V2.53), livre qui sort
     de l'étagère (V2.50), fenêtres plein écran et croix ✕ (V2.54) ;
   - nouveau thème « Tranches photographiées » : agrandir / ajuster, redresser une
     tranche selon son propre angle (V2.59), redresser toutes les tranches,
     rendre les tranches plus nettes (V2.50), photo d'origine, séparer ;
   - « Ajouter des livres » : confirmer le meuble et l'étagère avant l'ajout (V2.48) ;
   - « Réglages » : affichage de la pièce 3D / mode économie, appareil ancien (V2.52).
   Les sujets récents portent un badge « Nouveau » ; la recherche « nouveau » les liste.

   RÈGLE POUR LES VERSIONS SUIVANTES (voir CONTRIBUTING.md) :
   chaque sujet indique dans « v » les versions qu'il explique. helpCoverage61() vérifie
   que chaque version depuis la V2.52 (et la version en cours) est couverte par au moins
   un sujet, ou figure dans HELP_SKIP61 avec la raison. Le test SCANLY_TESTS/test_v261.js
   échoue sinon : une nouvelle fonction visible = un sujet d'aide ajouté ou mis à jour.
   Aucun calque ni animation en plus (mode économie V2.52 respecté).
   ===================================================================== */
'use strict';
const HELP_FROM61 = 2.52;
/* versions sans changement visible pour l'utilisateur (raison obligatoire) */
const HELP_SKIP61 = {
  '2.61': 'Mise à jour de l’aide elle-même (badges « Nouveau » visibles dans l’aide)',
  '3.10': 'Socle : carte du code et tests pour les prochaines versions ; traductions anglaises, espagnoles, coréennes et allemandes complétées (rien de nouveau à expliquer)',
  '3.30': 'Socle : aide, visite guidée et fiche rangées sans surcouches, tests lancés automatiquement sur GitHub (aucun changement visible)',
  '4.00': 'Préparation de l’édition vendue (serveur, codes d’accès) : rien de visible dans la bêta',
  '4.97': 'Application iPhone : essai gratuit et abonnement à l’IA par l’App Store (expliqué dans l’aide de l’application)',
  '4.90': 'Application iPhone : rappels de prêt donnés par le téléphone, LibraID fermé (expliqué dans l’aide de l’application)',
  '4.88': 'Site d’essai : l’IA fonctionne avec la clé de chacun, comme dans la bêta (rien de nouveau dans la bêta)',
  '4.87': 'Édition vendue : « Rejoindre ma famille » proposé dès la première ouverture et partout, avancement montré avant le QR code, reprise d’un gros envoi coupé (expliqué dans l’aide de l’édition vendue)',
  '4.84': 'Édition vendue : partager la bibliothèque en famille avec un QR code à viser, sans code à retaper (expliqué dans l’aide de l’édition vendue)',
  '4.85': 'Fond Zen Japonais : la table basse et ses décorations sont plus bas, la bibliothèque ne passe plus devant (image seulement)',
  '4.86': 'Fond Cabinet des Mystères : le grimoire et sa lumière sont plus bas, la bibliothèque ne passe plus devant (image seulement)',
  '4.92': 'Fonds Été, Automne et Noël : fauteuils, plantes, lampes et sapin écartés sur les côtés, la bibliothèque ne passe plus devant (image seulement)',
  '4.95': 'Fond Émeraude : table plus basse et fauteuils écartés, la bibliothèque ne passe plus devant (image seulement)',
  '4.83': 'Application iPhone : les textes propres au navigateur (écran d’accueil, protection du stockage) n’y apparaissent plus',
  '4.82': 'Saisie du code familial plus tolérante, et bon nom de la rubrique « Sauvegarde et synchronisation » dans les textes',
  '4.64': 'Synchronisation familiale sans GitHub : visible seulement dans l’édition vendue (sujet « Partager la bibliothèque en famille »)',
  '4.32': 'Page de vente illustrée : visible seulement dans l’édition vendue',
  '4.10': 'Pages de vente et paiement de l’édition vendue : rien de visible dans la bêta',
  '4.29': 'Icônes de l’en-tête centrées et dorées : aucune fonction nouvelle à expliquer',
  '4.11': 'Fiche plus simple : « Écouter le résumé » est retiré (rien de nouveau à expliquer)',
  '4.40': 'Menu Vue plus court : « Parallaxe » est retiré (rien de nouveau à expliquer)',
  '4.41': 'Menus plus courts : boutons en panne ou en double retirés, sujets d’aide corrigés (rien de nouveau à expliquer)',
  '3.49': 'Allègement : le code est regroupé en un seul fichier (js/scanibook.js), l’application s’ouvre plus vite (aucun changement visible)'
};
const H61 = {zoom: false};
const vnum61 = v => parseFloat(String(v).replace(/^V/i, '')) || 0;

/* ---------- Préparations ---------- */
async function fiche61(id, spine) {
  const ok = b => !b.wish && !b.unknown;
  const b = (spine && (books.find(x => ok(x) && hasImg360(x, 'spineImg')) || books.find(x => !x.wish && hasImg360(x, 'spineImg')))) || books.find(ok) || books.find(x => !x.wish) || books[0];
  if (!b) return;
  openBook(b.id); H51.drawer = true; await wait51(160);
  const el = id && $(id); if (!el) return; const d = el.closest('details'); if (d && !d.open) { d.open = true; H51.fsec = d; }
  el.scrollIntoView({block: 'center'}); await wait51(380);
}
async function zoom61() {
  await fiche61(null);
  if (!$('#drawer #b3v') || typeof openZoom55 !== 'function') return;
  try { openZoom55(); } catch (e) { console.warn('LibraID aide', e); }
  if (typeof Z55 !== 'undefined' && Z55.open) { H61.zoom = true; document.documentElement.classList.add('h61z'); }
  await wait51(200);
}
{ const o = closeOpened51; closeOpened51 = function () {
    if (H61.zoom) { H61.zoom = false; try { closeZoom55(); } catch (e) {} }
    document.documentElement.classList.remove('h61z');
    return o.apply(this, arguments); }; }

/* ---------- Nouveaux sujets ---------- */
function topics61() {
  const T = touch51();
  return {
    book: {k: 'book', ic: 'tome', t: 'La fiche du livre', topics: [
      {t: 'Voir le livre en 3D', s: 'Le faire tourner, voir chaque face', v: ['2.55', '2.56', '2.57', '5.09'], kw: 'zoom3d zoom 3d grand agrandir tourner volume couverture dos tranche pages livre fiche',
        steps: [{x: T ? 'Dans la fiche, touchez le livre en haut : il s’affiche en grand et en volume.' : 'Dans la fiche, cliquez sur le livre en haut : il s’affiche en grand et en volume.', prep: () => fiche61('#b3v'), sel: ['#drawer #b3v', '#drawer']},
          {x: T ? 'Glissez le doigt pour le faire tourner : couverture, tranche, dos, pages. Un simple toucher ramène à la fiche.' : 'Glissez avec la souris, sur le livre ou à côté (ou utilisez les flèches du clavier), pour le faire tourner : couverture, tranche, dos, pages. Un clic ou Échap ramène à la fiche.', prep: zoom61, sel: ['#zoom55 .z56-stage', '#drawer']}]},
      {t: 'Outils sous le livre 3D', s: 'Boutons « Tranche » et « Couverture »', v: ['2.58', '2.60'], kw: 'outils barre tranche couverture dos agrandir detourage redresser photo origine zoom 3d',
        steps: [{x: 'Sous le livre agrandi, deux boutons : « Tranche » et « Couverture ». Touchez-en un : la liste de ses outils s’ouvre (agrandir, ajuster, redresser, photo d’origine…). Touchez ailleurs ou Échap pour la refermer.', prep: zoom61, sel: ['#zoom55 .z58-tools', '#zoom55 .z56-stage', '#drawer']}]},
      {t: 'Agrandir la fiche', s: 'La poignée en haut de la fiche (iPhone, iPad)', v: ['2.53'], kw: 'poignee plein ecran fiche grande haut glisser iphone ipad',
        steps: [{x: 'Sur iPhone et iPad debout, la fiche laisse voir le livre dans la pièce au-dessus. Touchez la poignée (ou glissez vers le haut) pour la mettre en plein écran ; un second geste la remet en place.', prep: () => fiche61(null), sel: ['#grab53', '#drawer']}]},
      {t: 'Le livre sort de l’étagère', s: 'Le retrouver dans la pièce', v: ['2.50'], kw: 'sortir etagere ou range voir piece fleche suivant precedent halo',
        steps: [{x: 'En ouvrant une fiche, la pièce montre le livre sorti de son étagère, avec un halo doré. Les flèches ‹ › passent au livre suivant ; en fermant la fiche, il se range.', prep: () => fiche61(null), sel: ['#unit .book.out49', '#drawer']}]},
      {t: 'Fenêtres plein écran', s: 'La croix ✕ toujours accessible', v: ['2.54'], kw: 'croix fermer fenetre plein ecran encoche pincer zoom double',
        steps: [{x: T ? 'Agrandir la tranche, Photo d’origine, Couverture… s’ouvrent en plein écran sous l’heure : la croix ✕ en haut les ferme. Pincez pour zoomer, glissez pour déplacer, touchez deux fois pour ajuster.' : 'Agrandir la tranche, Photo d’origine, Couverture… se ferment avec la croix ✕ ou Échap. Molette pour zoomer, cliquer-glisser pour déplacer, double-clic pour ajuster.'}]}
    ]},
    spine: {k: 'spine', ic: 'books', t: 'Tranches photographiées', topics: [
      {t: 'Agrandir ou ajuster une tranche', s: 'Loupe et détourage', v: ['2.54'], kw: 'tranche agrandir loupe detourage coins ajuster cadre bords',
        steps: [{x: 'Dans la fiche, « Agrandir » montre la tranche en grand ; « Ajuster le détourage » place les 4 coins sur les vrais bords du livre.', prep: () => fiche61('#bQuad', true), sel: ['#bQuad', '#drawer [data-sec="images"]', '#drawer']}]},
      {t: 'Redresser une tranche', s: 'Selon son propre angle', v: ['2.59'], kw: 'redresser penche travers incline angle droit tranche auto',
        steps: [{x: '« Redresser auto » mesure l’inclinaison de ce livre seul, sans tenir compte de ses voisins, puis le remet droit. Un aperçu s’affiche avant d’enregistrer.', prep: () => fiche61('#bStraight', true), sel: ['#bStraight', '#drawer [data-sec="images"]', '#drawer']}]},
      {t: 'Redresser toutes les tranches', s: 'Toute la bibliothèque d’un coup', v: ['2.59'], kw: 'redresser toutes tranches bibliotheque parametres travers penche',
        steps: [{x: 'Dans les Paramètres : chaque tranche photographiée est redétourée et remise droite selon son propre angle. Pratique pour corriger d’anciens scans sans les refaire.', prep: () => settings51('#pStraight'), sel: '#pStraight'}]},
      {t: 'Rendre les tranches plus nettes', s: 'Meilleure résolution, même cadre', v: ['2.50'], kw: 'nette nettete flou floue resolution qualite tranche image',
        steps: [{x: 'Redécoupe les tranches dans les photos d’origine conservées, en meilleure résolution : même cadre, même couleur. Un point de restauration est créé avant.', prep: () => settings51('#pSharp49'), sel: ['#pSharp49', '#pStraight']}]},
      {t: 'Reprendre sur la photo d’origine', s: 'Corriger le cadre ou rescanner une zone', kw: 'photo origine reprendre corriger rescanner zone recadrer',
        steps: [{x: '« Reprendre sur la photo d’origine » rouvre la photo du scan pour corriger le cadre du livre. Sans tranche photographiée, « Rescanner une zone » analyse une nouvelle zone.', prep: () => fiche61('#bOrigPhoto', true), sel: ['#bOrigPhoto', '#bZone', '#drawer [data-sec="images"]', '#drawer']}]},
      {t: 'Séparer une tranche en plusieurs livres', s: 'Quand plusieurs livres sont collés', kw: 'separer couper plusieurs livres colles ciseaux tranche',
        steps: [{x: 'Si une tranche contient plusieurs livres, « ✂ Séparer en plusieurs livres » permet de placer les coupures : chaque livre a ensuite sa fiche.', prep: () => fiche61('#bSplit', true), sel: ['#bSplit', '#drawer [data-sec="images"]', '#drawer']}]}
    ]},
    add: [
      {t: 'Confirmer le meuble et l’étagère', s: 'Avant d’ajouter les livres scannés', v: ['2.48'], kw: 'confirmer meuble etagere destination ajouter scan ou ranger',
        steps: [{x: 'Avant d’ajouter les livres reconnus, LibraID demande de confirmer le meuble et les étagères. Ils se placent à la suite des livres déjà présents ; ↶ annule l’ajout.', prep: addSheet51, sel: ['#ad29Cam', '#fabCam', '#hScan']}]}
    ],
    set: [
      {t: 'Affichage de la pièce 3D', s: 'Mode économie, fluide sur iPhone', v: ['2.52', '3.18', '5.04'], kw: 'economie lent chauffe fluide performance batterie qualite volume 3d lenteur mac pc ordinateur opera chrome safari livres invisibles vide disparu',
        steps: [{x: '« Automatique » (recommandé) allège la pièce sur iPhone, iPad et appareils peu puissants : plus fluide, le téléphone ne chauffe plus. « Qualité maximale » dessine les livres en volume.', prep: () => settings51('#pPerf52'), sel: '#pPerf52'},
          {x: 'Depuis la version 3.18, sur ordinateur aussi (Mac, PC, Chrome, Opera, Safari…), « Automatique » dessine à plat un meuble qui montre plus de 250 livres, et la vue d’ensemble : en volume, chaque livre coûte 6 calques graphiques et chaque clic devenait lent. Les meubles plus petits restent en volume. Depuis la version 5.04, les livres d’un tel meuble restent toujours devant le fond des étagères, quel que soit le navigateur.', prep: () => settings51('#pPerf52'), sel: '#pPerf52'},
          {x: 'Si les clics restent lents (plus d’un quart de seconde, plusieurs fois de suite), l’affichage allégé s’active de lui-même sur cet appareil. Choisissez « Qualité maximale » ici pour garder les livres en volume partout.', prep: () => settings51('#pPerf52'), sel: '#pPerf52'}]},
      {t: 'Appareil ancien', s: 'iOS 14.5 au minimum', v: ['2.52'], kw: 'ancien vieux ios mise a jour version iphone android compatible',
        steps: [{x: 'LibraID fonctionne à partir d’iOS 14.5 (iPhone 6s et plus récents). Sur un appareil trop ancien, un message explique comment mettre à jour : Réglages › Général › Mise à jour logicielle.'}]}
    ]
  };
}
{  aide51(function (T51) {
    const TH = T51, N = topics61(), at = k => TH.findIndex(t => t.k === k);
    // V2.60 ajoutait un sujet « zoom3d » dans Premiers pas : il est remplacé par le thème « La fiche du livre »
    for (const th of TH) th.topics = th.topics.filter(tp => !/zoom3d/.test(tp.kw || ''));
    TH.find(t => t.k === 'add')?.topics.push(...N.add);
    TH.find(t => t.k === 'set')?.topics.push(...N.set);
    // les sujets déjà présents qui expliquent une version récente
    const tag = (k, i, v) => { const tp = TH.find(t => t.k === k)?.topics[i]; if (tp) tp.v = [...new Set([...(tp.v || []), ...v])]; };
    tag('add', 5, ['2.48']);   // Vérifier une reconnaissance : recadrer, livre oublié, ↶
    TH.splice(at('start') + 1, 0, N.book);
    TH.splice(at('add') + 1, 0, N.spine);
    for (const th of TH) for (const tp of th.topics) if (isNew61(tp)) tp.kw = (tp.kw || '') + ' nouveau nouveaute';
    return TH; }); }
/* « Nouveau » : sujet qui explique l'une des 12 dernières versions */
function isNew61(tp) { const cur = vnum61(VERSION); return (tp.v || []).some(v => cur - vnum61(v) < .115); }
{ const o = render51; render51 = function () {
    const r = o.apply(this, arguments), D = H51.data || [];
    for (const th of D) th.topics.forEach((tp, j) => { if (!isNew61(tp)) return;
      const b = document.querySelector(`#help51 [data-t51="${th.k}.${j}"] b`); if (b && !b.querySelector('.h61-new')) b.insertAdjacentHTML('beforeend', ` <span class="h61-new">${esc(T28('Nouveau'))}</span>`); });
    return r; }; }

/* ---------- Visite guidée : le livre en 3D ---------- */
{  visite41(function (S41) {
    const S = S41, i = S.findIndex(s => s.t === 'La pièce 3D');
    S.splice(i >= 0 ? i + 1 : 2, 0, {t: 'Le livre en 3D', x: 'Dans la fiche d’un livre, touchez-le : il s’affiche en grand et en volume ; glissez pour le faire tourner. Les outils de la tranche et de la couverture sont juste dessous.'});
    return S; }); }

/* ---------- Garde-fou : chaque version est expliquée dans l'aide ---------- */
function helpCoverage61(versions) {
  const cov = {};
  for (const th of themes51()) for (const tp of th.topics) for (const v of tp.v || []) (cov[v] = cov[v] || []).push(th.t + ' › ' + tp.t);
  const list = [...new Set([...(versions || []), VERSION])].filter(v => vnum61(v) >= HELP_FROM61 - 1e-9).sort((a, b) => vnum61(a) - vnum61(b));
  return list.map(v => ({v, topics: cov[v] || [], skip: HELP_SKIP61[v] || '', ok: !!(cov[v] || HELP_SKIP61[v])}));
}
