/* =====================================================================
   SCANIBOOK V2.51 – BIBLIOTHÈQUE D'AIDE PAR THÈME
   Le bouton « ? » ouvre l'aide : une barre de recherche (filtre en direct,
   sans accents ni majuscules), des thèmes (puces de filtre) et des sujets.
   Toucher un sujet le MONTRE dans l'application : le même halo doré que la
   visite guidée (js/14_v241.js) se pose sur le vrai bouton, la vraie fiche ou
   le vrai réglage, en ouvrant au besoin le menu, la fiche ou les Paramètres.
   « Retour à l'aide » revient à la liste (recherche conservée) ; tout ce qui
   a été ouvert pour la démonstration est refermé, la vue d'origine remise.
   Léger pour l'iPhone : quelques boutons, pas de flou ni d'ombre géante.
   ===================================================================== */
'use strict';
const H51 = {q: '', theme: '', open: false, save: null, modal: false, drawer: false, fsec: null};
const wait51 = ms => new Promise(r => setTimeout(r, ms));
const tabs51 = () => !!vis41('#tabs29');
const touch51 = () => typeof IS_TOUCH !== 'undefined' && IS_TOUCH;
const norm51 = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ');

/* ---------- Préparations : ouvrir ce qu'il faut pour montrer le sujet ---------- */
async function settings51(id) {
  if (!$('#modal.on') || !$(id)) { try { closeModal(); } catch (e) {} openSettings(); H51.modal = true; await wait51(60); }
  const el = $(id); if (!el) return; for (let d = el.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) if (!d.open) d.open = true;
  page493(el); el.scrollIntoView({block: 'center'}); await wait51(380);
}
async function addSheet51() {
  if (typeof openAdd29 === 'function') { openAdd29(); H51.modal = true; await wait51(380); return; } // V3.74 : la même fenêtre « Ajouter » partout (iPhone à l'horizontale, iPad, Mac et PC aussi)
}
async function tb51() { // barre des vues repliée (iPhone à l'horizontale) : on la déplie
  if (vis41(['#viewCompact19', '#viewSeg']) || !vis41('#tbToggle')) return;
  document.body.classList.add('tbopen'); $('#tbToggle').textContent = '▴'; H51.tb = true; await wait51(260);
}
async function fiche51(id) {
  const b = books.find(x => !x.wish && !x.unknown) || books.find(x => !x.wish) || books[0]; if (!b) return;
  openBook(b.id); H51.drawer = true; await wait51(120);
  const el = $(id); if (!el) { await wait51(380); return; } const d = el.closest('details'); if (d && !d.open) { d.open = true; H51.fsec = d; }
  el.scrollIntoView({block: 'center'}); await wait51(380);
}
async function dd51(sel) {
  const el = typeof sel === 'function' ? sel() : $(sel), w = el && el.closest('.ddw'); if (!w) return;
  $$('.ddw.open').forEach(x => x !== w && x.classList.remove('open')); w.classList.add('open'); try { fitDD(w); } catch (e) {} await wait51(120);
}
async function view51(v) { try { setView(v); } catch (e) {} await wait51(150); }
function closeOpened51() {
  $$('.ddw.open').forEach(w => w.classList.remove('open'));
  if (H51.fiche312) { localStorage.setItem('scanly_fiche312', H51.fiche312); H51.fiche312 = null; apply312(); if (typeof RD327 !== 'undefined') RD327.edit = null; }
  if (H51.tb) { H51.tb = false; document.body.classList.remove('tbopen'); $('#tbToggle').textContent = '▾'; }
  if (H51.fsec) { H51.fsec.open = false; H51.fsec = null; }
  // V3.74 : une fiche, une fenêtre ou le livre 3D ouverts par une étape se referment aussi (avant, la fiche restait devant les sujets suivants)
  const S = H51.save; try { if (S && !S.zoom && typeof Z55 !== 'undefined' && Z55.open) closeZoom55(); } catch (e) {}
  if (S && !S.drawer && $('#drawer').classList.contains('on')) H51.drawer = true;
  if (S && !S.modal && $('#modal').classList.contains('on')) H51.modal = true;
  if (H51.drawer) { H51.drawer = false; try { bookDirty = false; closeDrawer(); } catch (e) {} }
  if (H51.modal) { H51.modal = false; try { closeModal(); } catch (e) {} }
}
async function prep51(s) { await wait51(0);
  const el = !s.prep && s.sel && vis41(s.sel); if (el && el.closest('#drawer.on, #modal.on, #zoom55.on, .ddw.open')) return; // V3.74 : étape suivante au même endroit : il reste ouvert
  closeOpened51();
  if (s.prep) return s.prep();
  const L = [].concat(s.sel || []), f = L.includes('#dBody') ? L[0] : L.find(x => typeof x === 'string' && x.startsWith('#dBody ')); if (f && !vis41(s.sel)) await fiche51(f); // V3.74 : l'étape parle de la fiche : on l'ouvre
  if (s.sel && !vis41(s.sel) && L.some(x => /viewSeg|viewCompact19|filtersOpen19/.test(x))) await tb51(); // V3.74 : cible dans la barre des vues repliée
} // hors du clic en cours (qui refermerait menus et barres)

/* ---------- Les sujets, par thème ---------- */
const DD51 = {
  tools: () => $('#camBar [data-cam="select"]'),
  view: () => $('#camBar [data-cam="left"]')
};
/* Socle V3.30 : l'aide des versions suivantes s'ajoute par aide51(fn) (plus de surcouche de themes51, il y en
   avait 60). fn(T) reçoit la liste des thèmes, la complète et peut la renvoyer. Ordre = ordre de chargement.
   Pour un simple nouveau sujet : sujet51('order', {k330: true, v: ['3.30'], t: …, s: …, kw: …, steps: […]}). */
const AIDE51 = [];
function aide51(fn) { AIDE51.push(fn); }
function sujet51(theme, tp, fin) {
  aide51(T => { const k = Object.keys(tp).find(x => /^k\d/.test(x)), all = T.flatMap(t => t.topics || []);
    if (k && all.some(p => p[k])) return; const th = T.find(t => t.k === theme) || T[0]; th.topics[fin ? 'push' : 'unshift'](tp); });
}
function themes51() {
  let T = themesBase51.apply(this, arguments);
  for (const f of AIDE51) try { const r = f.call(this, T); if (Array.isArray(r)) T = r; } catch (e) { console.warn('LibraID aide', e); }
  return T;
}
function themesBase51() {
  const T = touch51();
  return [
    {k: 'start', ic: 'compass', t: 'Premiers pas', topics: [
      {t: 'Se déplacer dans la pièce 3D', s: 'Zoomer, glisser, ouvrir un livre', kw: 'zoom molette pincer deplacer naviguer bouger',
        steps: [{x: T ? 'Pincez avec deux doigts pour zoomer, glissez pour vous déplacer, touchez un livre pour ouvrir sa fiche.' : 'Molette pour zoomer, cliquer-glisser pour vous déplacer, clic sur un livre pour ouvrir sa fiche.', room: true, sel: ['#unit .book', '#viewport']}]},
      {t: 'Ouvrir la fiche d’un livre', s: 'Couverture, résumé, rangement', kw: 'fiche detail livre informations modifier editer',
        steps: [{x: 'Touchez (ou cliquez) un livre dans la pièce : sa fiche s’ouvre.', room: true, sel: ['#unit .book', '#viewport']},
          {x: 'Voici la fiche : couverture, résumé, emplacement. Tout se modifie directement, puis « Enregistrer ».', prep: () => fiche51('#drawer .det-top'), sel: ['#drawer .det-top', '#drawer']}]},
      {t: 'Changer de vue', s: 'Pièce 3D, catalogue, liste, séries…', kw: 'vue catalogue liste tableau affichage grille',
        steps: [{x: 'Passez de la pièce 3D au catalogue, à la liste, aux séries ou au tableau de bord.', prep: tb51, sel: ['#viewCompact19', '#viewSeg']}]}
    ]},
    {k: 'add', ic: 'cam', t: 'Ajouter des livres', topics: [
      {t: 'Photographier une étagère', s: 'Reconnaissance automatique des tranches', kw: 'photo scanner scan camera appareil tranche reconnaissance ia',
        steps: [{x: 'Prenez l’étagère de face, bien éclairée : LibraID reconnaît chaque tranche et range les livres dans l’ordre. Vous vérifiez le résultat avant de l’ajouter.', prep: addSheet51, sel: ['#ad29Cam', '#fabCam', '#hScan']}]},
      {t: 'Importer des photos', s: 'Depuis la photothèque ou l’ordinateur', kw: 'photo image galerie phototheque fichier glisser deposer',
        steps: [{x: 'Choisissez une ou plusieurs photos d’étagères déjà prises. Sur ordinateur, vous pouvez aussi les glisser-déposer dans la fenêtre.', prep: addSheet51, sel: ['#ad29Imp', '#fabImp']}]},
      {t: 'Scanner des codes-barres', s: 'En série : bip, pile, Terminer', v: ['3.43'], kw: 'isbn code barre rafale pile ean serie suite enchainer terminer webcam compteur',
        steps: [{x: 'Touchez « ＋ Ajouter » › « Scanner des codes-barres ». Passez les livres l’un après l’autre devant la caméra : la lecture est automatique. Chaque livre fait un bip, s’ajoute à la pile en bas à gauche de l’image et le compteur augmente. « Photographier » lit plusieurs codes d’un coup.', prep: async () => { if (tabs51()) return addSheet51(); addManual(); H51.modal = true; await wait51(120); $('#aRafale27')?.scrollIntoView({block: 'center'}); await wait51(300); }, sel: ['#ad29Rf', '#aRafale27']},
          {x: '« Terminer » reste en bas de la fenêtre : choisissez le meuble, l’étagère et le statut, puis touchez-le. Les fiches encore en recherche se complètent toutes seules ensuite.', prep: async () => { if (typeof closeDrawer === 'function') closeDrawer(); openRafale27(); H51.modal = true; await wait51(300); }, sel: ['#rfSave', '#mbox']},
          {x: 'Depuis « Ajouter un livre › Webcam », c’est le même scanner : avec un seul livre, « Terminer » ouvre directement sa fiche ; avec plusieurs, vous les rangez ensemble.', prep: async () => { addManual(); H51.modal = true; await wait51(200); $('#aCam')?.scrollIntoView({block: 'center'}); await wait51(250); }, sel: ['#aCam', '#mbox']}]},
      {t: 'Ajouter un livre à la main', s: 'Par titre, auteur ou ISBN', kw: 'manuel saisie ajouter nouveau livre titre isbn',
        steps: [{x: 'Tapez un titre ou un ISBN : LibraID cherche la fiche (couverture, éditeur, année), il ne reste qu’à choisir où ranger le livre.', prep: addSheet51, sel: ['#ad29Man', '#fabAdd']}]},
      {t: 'Importer une liste', s: 'Excel, Word, PDF, CSV, Goodreads…', kw: 'import liste excel csv word pdf pages goodreads babelio tableur fichier',
        steps: [{x: 'Importez une liste existante : tableur, document, PDF, export Goodreads / Babelio, ou même la photo d’une liste.', prep: () => tabs51() ? addSheet51() : settings51('#pImport27'), sel: ['#ad29Csv', '#pImport27']}]},
      {t: 'Vérifier une reconnaissance', s: 'Livres à identifier, recadrer, livre oublié', kw: 'verifier identifier erreur corriger recadrer oublie annuler import',
        steps: [{x: 'Les tranches mal lues arrivent dans « À vérifier ». Après un scan, la fenêtre de reconnaissance permet aussi de recadrer une tranche ou d’ajouter un livre oublié ; ↶ annule l’ajout.', prep: async () => { await view51('review'); await tb51(); }, sel: ['#viewSeg [data-v="review"]', '#viewCompact19']}]}
    ]},
    {k: 'order', ic: 'shelfI', t: 'Ranger et organiser', topics: [
      {t: 'Numéros et menu d’étagère', s: 'Menu de l’étagère, déplacer une étagère', kw: 'etagere numero rond menu deplacer rangee',
        steps: [{x: 'Chaque étagère porte son numéro, 1 = en haut. Touchez le rond pour son menu ; maintenez-le pour déplacer toute l’étagère.', grip: true, sel: '#unit .shgrip'}]},
      {t: 'Déplacer un livre', s: 'Glisser vers une autre place', kw: 'deplacer glisser bouger ranger livre place',
        steps: [{x: T ? 'Maintenez le doigt sur un livre puis glissez-le vers sa nouvelle place, même sur un autre meuble.' : 'Cliquez-glissez un livre vers sa nouvelle place, même sur un autre meuble.', room: true, sel: ['#unit .book', '#viewport']}]},
      {t: 'Sélectionner plusieurs livres', s: 'Déplacer ou supprimer d’un coup', kw: 'selection cocher plusieurs supprimer deplacer groupe',
        steps: [{x: 'Le mode Sélection permet de cocher des livres ou des étagères entières, puis de les déplacer ou de les supprimer d’un coup.', prep: () => dd51(DD51.tools), sel: '#camBar [data-cam="select"]'}]},
      {t: 'Ranger automatiquement', s: 'Par auteur, série, titre…', kw: 'ranger trier automatique auteur serie ordre',
        steps: [{x: 'Rangez un meuble par auteur, par série, par titre… ou remettez l’ordre des photos d’origine.', prep: () => dd51(DD51.tools), sel: '#camBar [data-act="sort"]'}]},
      {t: 'Annuler et rétablir', s: '↶ ↷ dans la barre du bas de la pièce', kw: 'annuler retablir erreur origine photo',
        steps: [{x: '↶ annule, ↷ rétablit, le pourcentage règle le zoom (touchez-le pour tout voir). Pour remettre les livres comme sur les photos d’origine : Paramètres › Bibliothèque.', sel: ['#bUndo', '#camBar']}]},
      {t: 'Choisir un meuble', s: 'Un meuble ou la vue d’ensemble', kw: 'meuble bibliotheque ensemble etagere ajouter',
        steps: [{x: 'Choisissez le meuble affiché ou la vue d’ensemble ; ce menu permet aussi d’ajouter un meuble ou une étagère.', prep: () => dd51('#caseBar [data-dd]'), sel: ['#caseBar .ddw.open .dd', '#caseBar']}]},
      {t: 'Renommer ou réordonner les meubles', s: 'Dans les Paramètres', v: ['4.55'], kw: 'univers etageres supprimer renommer meuble ordre nouveau nom',
        steps: [{x: 'Paramètres › Bibliothèque : chaque meuble a son nom, son univers et son nombre d’étagères. ▲ le fait monter dans l’ordre, ✕ le supprime, « Nouveau meuble » en crée un.', prep: () => settings51('#pCases'), sel: '#pCases'}]},
      {t: 'Historique des imports', s: 'Déplacer ou remettre un import entier', kw: 'imports historique photo deplacer remettre',
        steps: [{x: 'Retrouvez chaque import : déplacez-le en entier vers un autre meuble ou remettez-le comme sur la photo.', prep: () => dd51(DD51.tools), sel: '#camBar [data-act="imports"]'}]}
    ]},
    {k: 'find', ic: 'search', t: 'Rechercher', topics: [
      {t: 'Rechercher un livre', s: 'Titre, auteur, tome, étiquette', v: ['3.72', '4.20'], kw: 'faute frappe approchant initiales orthographe chercher trouver ou est recherche loupe mots ordre tome etiquette citation isbn',
        steps: [{x: 'Tapez un ou plusieurs mots, dans n’importe quel ordre : « camus etranger », « asterix 3 »… Titre, auteur, série, tome, éditeur, ISBN, étiquettes et citations sont cherchés. La pièce montre aussitôt où se trouve le livre.', sel: '.hsearch'},
          {x: 'Une faute de frappe ne bloque plus : si aucun livre ne correspond exactement, les titres et auteurs les plus proches s’affichent (« hary potter », « rowlling »). Les initiales s’écrivent avec ou sans points : « JK Rowling » trouve « J. K. Rowling ».', sel: '.hsearch'}]},
      {t: 'Recherche vocale', s: '« Où est Le Petit Prince ? »', kw: 'voix vocale micro parler dicter',
        steps: [{x: 'Touchez le micro et dites par exemple « Où est Le Petit Prince ? ».', sel: ['#qMic', '.hsearch']}]},
      {t: 'Filtrer et trier', s: 'Statut, auteur, genre, ordre', kw: 'filtre filtrer trier tri statut auteur genre',
        steps: [{x: 'Filtrez par statut (à lire, lu, prêté…), auteur ou genre, et choisissez l’ordre de tri. Les filtres ne modifient jamais vos livres.', prep: tb51, sel: ['#filtersOpen19', '#fStatus']},
          {x: 'Un livre prêté garde son statut de lecture : il reste dans « Lu » et dans vos totaux. Avec plusieurs lecteurs, le filtre et les totaux suivent le lecteur actif.', prep: tb51, sel: ['#filtersOpen19', '#fStatus']}]},
      {t: 'Assistant IA', s: 'Recommandations, tomes manquants…', kw: 'ia intelligence artificielle assistant question gemini recommandation',
        steps: [{x: 'Posez une question sur votre bibliothèque : recommandations, tomes manquants, où se trouve un livre… L’assistant peut ensuite montrer les livres dans la pièce.', sel: '#hAI'}]}
    ]},
    {k: 'read', ic: 'book', t: 'Lecture, prêts et souhaits', topics: [
      {t: 'Statut de lecture et note', s: 'À lire, en cours, lu, étoiles', kw: 'statut lu lire en cours note etoile lecture',
        steps: [{x: 'Dans la fiche d’un livre : À lire, En cours, Lu… Les étoiles en haut de la fiche donnent votre note.', prep: () => fiche51('#eStatus'), sel: '#eStatus'}]},
      {t: 'Prêter un livre', s: 'À qui, jusqu’à quand, rappels', kw: 'pret preter emprunt rendre retard rappel ami',
        steps: [{x: 'Indiquez à qui vous prêtez le livre et la date de retour : LibraID vous rappelle les prêts en retard.', prep: () => fiche51('#eLoan'), sel: '#eLoan'},
          {x: 'L’onglet « Prêts et emprunts » liste les livres que vous avez prêtés et ceux que vous avez empruntés ; un point rouge signale un retard.', sel: ['#tabs29 [data-tab="loan"]', '[data-n355="loan"]'], need: true},
          {x: 'Au démarrage, un message signale les prêts en retard : ouvrez l’onglet « Prêts et emprunts » pour les relancer.', sel: ['#tabs29 [data-tab="loan"]', '[data-n355="loan"]']}]},
      {t: 'Liste de souhaits', s: 'Les livres que vous voulez', kw: 'souhait envie acheter cadeau wishlist fantome',
        steps: [{x: 'Notez les livres que vous voulez, avec une priorité. Dans la pièce, le menu Vue › Souhaits les montre en livres fantômes.', prep: async () => { await view51('wish'); if (!tabs51()) await tb51(); }, sel: ['#tabs29 [data-tab="wish"]', '#viewSeg [data-v="wish"]', '#viewCompact19', '#v-wish']}]},
      {t: 'Séries et tomes manquants', s: 'Compléter vos collections', kw: 'serie tome manquant collection bd manga parution',
        steps: [{x: 'La vue Séries regroupe les tomes et signale ceux qui manquent. L’IA peut aussi vérifier chaque semaine les nouveaux tomes parus.', prep: async () => { await view51('series'); await tb51(); }, sel: ['#viewSeg [data-v="series"]', '#viewCompact19']}]},
      {t: 'Tableau de bord', s: 'Statistiques de la bibliothèque', kw: 'statistiques tableau bord chiffres valeur doublons',
        steps: [{x: 'Les chiffres de votre bibliothèque : nombre de livres, valeur estimée, lectures par année, prêts, doublons…', prep: async () => { await view51('dash'); await tb51(); }, sel: ['#viewSeg [data-v="dash"]', '#viewCompact19', '#v-dash']}]}
    ]},
    {k: 'look', ic: 'palette', t: 'Apparence', topics: [
      {t: 'Changer de décor', s: 'Salon, loft, grande bibliothèque…', kw: 'decor univers theme ambiance piece fond',
        steps: [{x: 'Changez l’ambiance de la pièce : salon, loft, grande bibliothèque…', prep: () => dd51('#themeBar [data-dd]'), sel: ['#themeBar .ddw.open .dd', '#themeBar']}]},
      {t: 'Angle de vue et ambiance', s: 'Face, 3D, nuit, tranches photo', kw: 'angle vue face 3d nuit tranches photo fantome',
        steps: [{x: 'Vue de face ou en 3D, vraies tranches photographiées, ambiance nuit, souhaits en livres fantômes.', prep: () => dd51(DD51.view), sel: [() => DD51.view()?.closest('.dd'), '#camBar']}]},
      {t: 'Mode sombre', s: 'Clair, sombre ou automatique', kw: 'sombre clair nuit dark theme couleur',
        steps: [{x: 'Clair, Sombre ou Automatique (suit le réglage de l’appareil).', prep: () => settings51('#mbox .mode29'), sel: '#mbox .mode29'}]},
      {t: 'Langue de l’application', s: 'Français, English, Español…', kw: 'langue language anglais espagnol coreen allemand traduction',
        steps: [{x: 'Français, English, Español, 한국어, Deutsch : toute l’application change de langue.', prep: () => settings51('#pLanguage'), sel: '#pLanguage'}]}
    ]},
    {k: 'save', ic: 'cloud', t: 'Sauvegarde et appareils', topics: [
      {t: 'Enregistrer une sauvegarde', s: 'Un fichier complet de la bibliothèque', kw: 'sauvegarde sauvegarder fichier restaurer ouvrir backup',
        steps: [{x: 'Enregistrez un fichier de sauvegarde complet (Ctrl+S sur ordinateur). « Ouvrir une sauvegarde » le restaure.', prep: () => settings51('#pExp'), sel: '#pExp'}]},
      {t: 'Modification non enregistrée', s: 'L’appareil n’a plus de place', v: ['4.17'], kw: 'erreur enregistrer enregistrement impossible place espace plein stockage perdu reessayer',
        steps: [{x: 'Si l’appareil refuse d’enregistrer, un message rouge s’affiche. Gardez l’application ouverte : la modification est encore là. Faites de la place, puis touchez « Réessayer ».', prep: () => settings51('#pStore25'), sel: '#pStore25'},
          {x: 'Pour gagner de la place : videz la corbeille ici, ou supprimez des photos et des vidéos de l’appareil. Une sauvegarde dans un fichier met aussi vos livres à l’abri.', prep: () => settings51('#pTrash'), sel: '#pTrash'}]},
      {t: 'Synchroniser vos appareils', s: 'iPhone, iPad, Mac et PC', v: ['3.11', '3.59', '4.17'], kw: 'synchronisation synchro github appareils iphone ipad mac pc partager fusion conflit deux versions perte',
        steps: [{x: 'Reliez iPhone, iPad, Mac et PC à votre dépôt GitHub privé : la bibliothèque se synchronise automatiquement.', prep: () => settings51('#pJoin346'), sel: ['#pJoin346', '#syInfo']},
          {x: 'Vous avez modifié la bibliothèque sur deux appareils ? Rien n’est perdu : les deux versions sont fusionnées livre par livre. Ajouts et modifications des deux côtés sont gardés ; si le même champ d’un même livre a changé des deux côtés, la valeur de l’appareil qui fusionne est gardée. La dernière fusion est indiquée ici.', prep: () => settings51('#syInfo'), sel: '#syInfo'},
          {x: 'Vous pouvez continuer à modifier vos livres pendant une synchronisation : ce que vous changez est gardé, puis envoyé ensuite. Seules les images nouvelles sont téléchargées.', prep: () => settings51('#syInfo'), sel: '#syInfo'},
          {x: 'Quand vous revenez dans l’application, les changements faits sur un autre appareil arrivent tout seuls. Étiquettes, citations, relectures, contacts et lecteurs ajoutés des deux côtés sont réunis.', prep: () => settings51('#syInfo'), sel: '#syInfo'}]},
      {t: 'Points de restauration', s: 'Revenir à un état antérieur', kw: 'restauration retour arriere securite erreur perdu',
        steps: [{x: 'LibraID garde des points de restauration automatiques : revenez à un état antérieur en cas d’erreur.', prep: () => settings51('#pSafety'), sel: '#pSafety'}]},
      {t: 'Corbeille', s: 'Récupérer un livre supprimé', kw: 'corbeille supprime efface recuperer restaurer',
        steps: [{x: 'Les livres supprimés restent dans la corbeille : vous pouvez les restaurer.', prep: () => settings51('#pTrash'), sel: '#pTrash'}]},
      {t: 'Exporter', s: 'Excel, image, inventaire PDF', v: ['3.73'], kw: 'etiquettes citations mediatheque export exporter excel csv pdf inventaire assurance image imprimer',
        steps: [{x: 'Exportez pour Excel, enregistrez une image de la bibliothèque ou un inventaire PDF pour l’assurance.', prep: () => settings51('#pCsv'), sel: [() => $('#pCsv')?.parentElement, '#pCsv']},
          {x: 'Le fichier Excel contient aussi vos étiquettes, vos citations, l’état de lecture (même d’un livre prêté) et vos emprunts en médiathèque.', prep: () => settings51('#pCsv'), sel: '#pCsv'}]}
    ]},
    {k: 'set', ic: 'gear', t: 'Réglages', topics: [
      {t: 'Clé IA Gemini', s: 'Activer la reconnaissance et l’assistant', kw: 'cle api gemini google ia intelligence artificielle',
        steps: [{x: 'La reconnaissance des tranches et l’assistant utilisent votre clé Google Gemini. Collez-la ici puis « Tester la connexion ».', prep: () => settings51('#pKey'), sel: '#pKey'}]},
      ...(natif463() ? [] : [{t: 'Installer sur l’écran d’accueil', s: 'Comme une vraie application', kw: 'installer application ecran accueil iphone ipad safari mac pc raccourci',
        steps: [{x: 'Sur iPhone / iPad : dans Safari, touchez Partager puis « Sur l’écran d’accueil ». Sur Mac / PC : utilisez l’icône « Installer » de la barre d’adresse.'}]}])
    ]}
  ];
}

/* ---------- Le panneau d'aide ---------- */
function ui51() {
  let o = $('#help51'); if (o) return o;
  o = document.createElement('div'); o.id = 'help51'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
  o.innerHTML = `<div class="h51-box"><div class="h51-head"><h3></h3><button type="button" class="h51-x">×</button></div>
    <div class="h51-search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
      <input id="h51Q" type="search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><button type="button" class="h51-clr" id="h51Clr" hidden>×</button></div>
    <div class="h51-chips" id="h51Chips"></div><div class="h51-list" id="h51List"></div></div>`;
  document.body.appendChild(o);
  o.addEventListener('click', e => {
    if (e.target === o || e.target.closest('.h51-x')) return closeHelp51();
    const c = e.target.closest('[data-th51]'); if (c) { H51.theme = c.dataset.th51; filter51(); return; }
    if (e.target.closest('#h51Clr')) { const q = $('#h51Q'); q.value = ''; H51.q = ''; filter51(); if (!touch51()) q.focus(); return; }
    { const tb = e.target.closest('.h51-tour,.h51-court'); if (tb) { closeHelp51(); startTuto41(tb.dataset.court ? 'court' : ''); return; } } // V3.44 : courte ou complète
    const t = e.target.closest('[data-t51]'); if (t) startTopic51(t.dataset.t51);
  });
  const q = o.querySelector('#h51Q');
  q.addEventListener('input', () => { H51.q = q.value; filter51(); });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); 
    // V4.93 : d'abord le sujet dont le titre porte les mots cherchés, puis le sous-titre, puis le texte des étapes (« langue » ouvrait un sujet qui cite seulement « Apparence et langue »)
    const m = norm51(q.value).split(/\s+/).filter(Boolean), vus = [...o.querySelectorAll('section:not([hidden]) [data-t51]:not([hidden])')], dans = (b, s) => { const t = norm51(b.querySelector(s).textContent); return m.every(w => t.includes(w)); };
    const f = vus.find(b => dans(b, 'b')) || vus.find(b => dans(b, 'small')) || vus[0]; if (f) startTopic51(f.dataset.t51); } });
  return o;
}
function render51() {
  const o = ui51(), TH = themes51(); H51.data = TH;
  o.setAttribute('aria-label', T28('Aide de LibraID'));
  o.querySelector('.h51-head h3').textContent = T28('Aide de LibraID');
  o.querySelector('.h51-x').setAttribute('aria-label', T28('Fermer l’aide'));
  const q = o.querySelector('#h51Q'); q.placeholder = T28('Rechercher dans l’aide…'); q.setAttribute('aria-label', T28('Rechercher dans l’aide…')); q.value = H51.q;
  o.querySelector('#h51Clr').setAttribute('aria-label', T28('Effacer'));
  const esc51 = s => esc(T28(s));
  o.querySelector('#h51Chips').innerHTML = `<button type="button" data-th51="">${esc51('Tous')}</button>` + TH.map(th => `<button type="button" data-th51="${th.k}"><span aria-hidden="true">${I424(th.ic)}</span> ${esc51(th.t)}</button>`).join('');
  o.querySelector('#h51List').innerHTML = `<button type="button" class="h51-court" data-court="1"><span class="h51-ic" aria-hidden="true">▶</span><span><b>${esc51('Visite courte')}</b><small>${esc51('L’essentiel pour votre profil, en quelques étapes')}</small></span></button>`
    + `<button type="button" class="h51-tour"><span class="h51-ic" aria-hidden="true">▶</span><span><b>${esc51('Visite guidée complète')}</b><small>${esc51('Toutes les fonctions, étape par étape')}</small></span></button>`
    + TH.map(th => `<section data-k51="${th.k}"><h4><span aria-hidden="true">${I424(th.ic)}</span> ${esc51(th.t)} <i></i></h4>${th.topics.map((tp, j) => {
      tp.hay = norm51([tp.t, tp.s, T28(tp.t), T28(tp.s), tp.kw, ...tp.steps.flatMap(s => [s.x, T28(s.x)])].join(' '));
      return `<button type="button" class="h51-t" data-t51="${th.k}.${j}"><span><b>${esc51(tp.t)}</b><small>${esc51(tp.s)}</small></span><span class="h51-go" aria-hidden="true">›</span></button>`; }).join('')}</section>`).join('')
    + `<p class="h51-none" hidden></p>`;
  filter51();
}
function filter51() {
  const o = $('#help51'); if (!o || !H51.data) return;
  const words = norm51(H51.q).split(/\s+/).filter(Boolean); let total = 0;
  o.querySelectorAll('[data-th51]').forEach(b => b.classList.toggle('on', b.dataset.th51 === H51.theme));
  for (const th of H51.data) { const sec = o.querySelector(`section[data-k51="${th.k}"]`); let n = 0;
    th.topics.forEach((tp, j) => { const ok = (!H51.theme || H51.theme === th.k) && words.every(w => tp.hay.includes(w)); sec.querySelector(`[data-t51="${th.k}.${j}"]`).hidden = !ok; if (ok) n++; });
    sec.hidden = !n; sec.querySelector('h4 i').textContent = n; total += n; }
  o.querySelectorAll('.h51-tour,.h51-court').forEach(b => { b.hidden = !!(words.length || H51.theme); });
  o.querySelector('#h51Clr').hidden = !H51.q;
  const none = o.querySelector('.h51-none'); none.hidden = !!total;
  if (!total) none.textContent = T28('Aucun sujet ne correspond à « {0} ». Essayez un autre mot, par exemple « photo », « prêt » ou « sauvegarde ».').replace('{0}', H51.q.trim());
}
function openHelp51() {
  if ($('#tuto41.on')) endTuto41(false);
  if ($('#modal')?.classList.contains('on')) try { closeModal(); } catch (e) {}
  if (document.body.classList.contains('search29')) $('#qClose29')?.click();
  render51(); const o = $('#help51'); o.classList.add('on'); H51.open = true;
  const L = o.querySelector('#h51List'); if (H51.scroll) L.scrollTop = H51.scroll;
  if (!touch51()) setTimeout(() => o.querySelector('#h51Q').focus({preventScroll: true}), 30); // pas de clavier automatique sur iPhone / iPad
  else o.querySelector('.h51-box').focus?.({preventScroll: true});
}
function closeHelp51() { const o = $('#help51'); if (!o) return; H51.scroll = o.querySelector('#h51List').scrollTop; o.classList.remove('on'); H51.open = false; }

/* ---------- Démonstration d'un sujet ---------- */
function startTopic51(id) {
  const [k, j] = String(id).split('.'), th = (H51.data || themes51()).find(x => x.k === k), tp = th && th.topics[+j]; if (!tp) return;
  closeHelp51();
  if (!H51.save) { let sec = null; try { sec = localStorage.getItem('scanly_setsec29'); } catch (e) {}
    H51.save = {view: ($('.view.on')?.id || 'v-lib').slice(2), tab: typeof tab29 !== 'undefined' ? tab29 : null, sec,
      drawer: $('#drawer').classList.contains('on'), modal: $('#modal').classList.contains('on'), zoom: typeof Z55 !== 'undefined' && !!Z55.open}; }
  if (!$('#v-lib')?.classList.contains('on')) try { setView('lib'); } catch (e) {}
  const steps = tp.steps.filter(s => !s.need || vis41(s.sel)).map(s => ({...s, t: s.t || tp.t}));
  TUTO41.topic = {t: tp.t, theme: th.t, id}; TUTO41.steps = steps; go41(0);
}
function endTopic51(back) {
  closeOpened51(); const S = H51.save; H51.save = null;
  if (S && typeof OUT49 !== 'undefined' && OUT49.saved) OUT49.saved.view = S.view; // V3.74 : la fiche refermée ne ramène plus à la vue de l'étape
  if (S) { try { const cur = ($('.view.on')?.id || 'v-lib').slice(2); if (cur !== S.view) setView(S.view); if (S.tab && typeof setTab29 === 'function') setTab29(S.tab); } catch (e) {}
    try { if (S.sec == null) localStorage.removeItem('scanly_setsec29'); else localStorage.setItem('scanly_setsec29', S.sec); } catch (e) {} }
  if (back) openHelp51();
}
document.addEventListener('keydown', e => { const o = $('#help51'); if (!o || !o.classList.contains('on')) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeHelp51(); } }, true);
