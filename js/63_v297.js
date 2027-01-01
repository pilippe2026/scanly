/* =====================================================================
   SCANIBOOK V2.97 – PROFIL → PARAMÈTRES, RANGÉS PAR THÈMES
   - L'onglet « Profil » (iPhone) devient « Paramètres » (icône ⚙) et ouvre
     directement les Paramètres. Ce qui existait déjà ailleurs n'y est plus :
     Tableau de bord et À vérifier (sélecteur de vue), Assistant IA (✦ en
     haut), compteurs (Tableau de bord), boutons À vérifier / Souhaits.
   - Les Paramètres (tous appareils) sont regroupés en 10 thèmes, sans
     doublon. Chaque réglage garde son identifiant : l'aide et la visite
     guidée continuent de le trouver (settings51 ouvre le bon thème).
   - « Dernière sauvegarde : Invalid Date » corrigé (date ISO lue comme nombre).
   - V4.93 : 9 thèmes au lieu de 12, en groupes ; tout ce qui touche à la famille et au partage est dans « Ma famille » (menu Plus).
   ===================================================================== */
'use strict';
/* V4.16 : une icône dorée au trait par thème, comme les onglets et le menu « Plus » (avant : emojis, en couleurs sur iPhone) */
const ICO97 = {
  kids: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.7" r="1.6"/>',
  share: '<rect x="3" y="5" width="11" height="9" rx="1.5"/><path d="M6 18h5"/><rect x="15.5" y="9" width="5.5" height="10.5" rx="1.3"/>',
  look: '<path d="M12 3a9 9 0 0 0 0 18c1.3 0 2-.8 2-1.8 0-1.2-1-1.5-1-2.7 0-1 .8-1.7 1.9-1.7H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3z"/><path d="M7.5 11.5h.01M10 7.5h.01M14.5 7.5h.01M17 11h.01" stroke-width="2.6"/>',
  mode: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="10.5" r="2.3"/><path d="M2.5 20c.4-4 2.5-6 5.5-6s5.1 2 5.5 6"/><path d="M15.5 15.7c3-.8 5.5.8 6 4.3"/>',
  lib: '<path d="M4 19V5M9 19V5M14 19l3-14 4 1-3 14z"/><path d="M3 19h18"/>',
  ai: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  tools: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M4 17l5-4.5 3.5 3 3-2.5 4.5 4"/>',
  save: '<path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 9.3 4.4 4.4 0 0 0 7 18z"/><path d="M9.5 13.5l2 2 3.5-4"/>',
  io: '<path d="M4 8.5h15l-3.5-3.5M20 15.5H5L8.5 19"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  priv: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2"/>',
  about: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7"/><path d="M12 17h.01"/>'
};
/* V4.93 : deux écrans. p 'set' = Paramètres, p 'fam' = Ma famille (menu Plus) ; g = titre de groupe ; kw = mots cherchés en plus des textes (js/179_v493.js) */
const SEC97 = [
  {k: 'look', p: 'set', t: 'Apparence et langue', s: 'Clair / sombre, taille du texte, langue, univers, affichage 3D', kw: 'theme couleur nuit police lettres anglais contraste vitesse lent performance'},
  {k: 'lib', p: 'set', g: 'Mes livres', t: 'Bibliothèque', s: 'Meubles, rappels', kw: 'etagere ranger ordre nom notification pret'},
  {k: 'tools', p: 'set', g: 'Mes livres', t: 'Couvertures et fiches', s: 'Corriger, compléter, choisir les sources', kw: 'image dos tranche isbn prix resume bnf google books amazon leclerc'},
  {k: 'io', p: 'set', g: 'Mes livres', t: 'Importer et exporter', s: 'Goodreads, Babelio, Excel, PDF, image', kw: 'csv liste assurance inventaire partager'},
  {k: 'trash', p: 'set', g: 'Mes livres', t: 'Corbeille', s: 'Retrouver un livre supprimé, vider la bibliothèque', kw: 'effacer supprimer restaurer recuperer'},
  {k: 'ai', p: 'set', g: 'Mes données', t: 'Intelligence artificielle', s: VENTEIA488 ? 'Code d’accès IA, forfait' : 'Clé IA, consommation', kw: 'gemini claude cle api code abonnement modele accord cout'},
  {k: 'save', p: 'set', g: 'Mes données', t: 'Sauvegarde', s: '', kw: 'copie fichier restaurer backup icloud'},
  {k: 'priv', p: 'set', g: 'Mes données', t: 'Confidentialité et sécurité', s: VENTEIA488 ? 'Vos données, code d’accès, images partagées' : 'Vos données, clés, images partagées', kw: 'effacer donnees vie privee rgpd'},   // V3.25 (js/85_v325.js)
  {k: 'about', p: 'set', g: 'Aide', t: 'Aide et à propos', s: '', kw: 'version erreur visite'},
  {k: 'mode', p: 'fam', t: 'Lecteurs et âges', s: 'Prénoms, figurines, âges, qui lit à l’ouverture', kw: 'profil famille avatar accord parental'},   // V3.37 (js/96_v337.js), V3.42 (js/101_v342.js)
  {k: 'kids', p: 'fam', t: 'Enfants et code parent', s: 'Mode simple ou enfant, code parent, étagères masquées', kw: 'controle parental cacher masquer meuble verrouiller famille'},
  {k: 'share', p: 'fam', t: 'Partager entre appareils', s: 'La même bibliothèque sur tous vos appareils', kw: 'synchroniser synchronisation iphone ipad mac pc telephone qr github famille rejoindre inviter cloud nuage'}
];
/* Date de dernière sauvegarde : ISO (backupNow) ou nombre (anciennes versions) */
function lastSave97() {
  const v = localStorage.getItem('scanly_lastsave'); if (!v) return '';
  const n = /^\d+$/.test(v) ? +v : Date.parse(v); if (!isFinite(n)) return '';
  const d = new Date(n), lang = (window.SCANLY_I18N?.get && window.SCANLY_I18N.get()) || 'fr';
  try { return d.toLocaleDateString(lang, {day: 'numeric', month: 'long', year: 'numeric'}); } catch (e) { return d.toLocaleDateString(); }
}
function saveSub97() { const l = lastSave97(); return l ? 'Dernière sauvegarde : ' + l : 'Aucune sauvegarde pour l’instant'; }

/* ---------- 1. Onglet du bas : depuis la V3.25, « Paramètres » est dans l'onglet « Plus » (js/89_v329.js) ---------- */

/* ---------- 2. Paramètres par thèmes ---------- */
{ const o = openSettings; openSettings = function () { const r = o.apply(this, arguments); try { regroup97(); } catch (e) { console.warn('LibraID 2.97 paramètres', e); } return r; }; }
function regroup97() {
  const body = $('#mbox .mbody'); if (!body || body.dataset.s97 || !body.querySelector('#pKey')) return; body.dataset.s97 = '1';
  body.classList.add('set97');
  const top = el => { while (el && el.parentElement && el.parentElement !== body && !(el.parentElement.tagName === 'DETAILS' && el.parentElement.parentElement === body)) el = el.parentElement; return el; };
  const secOf = sel => { const e = body.querySelector(sel); return e ? e.closest('details') : null; };
  const S = {};
  for (const d of SEC97) {
    const x = document.createElement('details'); x.className = 'sec29 sec97' + (d.p === 'fam' ? ' fam97' : ''); x.dataset.k = 'v97' + d.k;
    x.innerHTML = `<summary><span class="i97" aria-hidden="true"><svg class="ico" viewBox="0 0 24 24">${ICO97[d.k]}</svg></span><span class="t97"><span class="step">${d.t}</span><small class="s97" id="s97${d.k}">${d.s}</small></span></summary>`;
    S[d.k] = x;
  }
  const kids = d => d ? [...d.children].filter(c => c.tagName !== 'SUMMARY') : [];
  const put = (k, nodes) => nodes.forEach(n => n && S[k].appendChild(n));
  const sub = (k, txt) => { const h = document.createElement('div'); h.className = 'sub97'; h.textContent = txt; S[k].appendChild(h); };
  const used = new Set(), mark = d => { if (d) used.add(d); return d; };
  // Apparence et langue
  const dLook = mark(secOf('.mode29')), dLang = mark(secOf('#pLanguage')), dTheme = mark(secOf('#pTheme'));
  put('look', kids(dLook));
  if (typeof lisible336 === 'function') { sub('look', 'Lisibilité'); put('look', lisible336()); }   // V3.36
  sub('look', 'Langue'); put('look', kids(dLang)); sub('look', 'Univers général'); put('look', kids(dTheme));
  // Bibliothèque : meubles, lecteurs, rappels
  const dCases = mark(secOf('#pCases')); sub('lib', 'Meubles (ordre des zones de la vue d’ensemble)'); put('lib', kids(dCases)); 
  const rd = body.querySelector('#pReaders27'), host27 = rd && rd.parentElement;
  /* V3.42 : « Lecteurs de la famille » (jusqu'à « Rappels ») va dans le thème « Famille et âge » */
  if (host27) { let fam = false; [...host27.children].forEach(c => { if (c.querySelector('#pImport27')) return;
    if (c.classList.contains('step')) { fam = /Lecteurs/.test(c.textContent); c.className = 'sub97'; } (fam ? S.mode : S.lib).appendChild(c); }); }
  // IA et sources
  const dAI = mark(secOf('#pKey')), dSrc = mark(secOf('#pBnfAuto'));
  sub('ai', VENTEIA488 ? 'Code d’accès IA' : 'Fournisseur d’IA, clé et consommation'); put('ai', kids(dAI));
  const bnf = kids(dSrc);   // rangées dans « Couvertures et fiches » (range493)
  // Confort / sécurité : on garde appui long + performance ; points de restauration → sauvegarde ; À vérifier / Souhaits retirés (déjà dans les vues)
  const dComf = mark(secOf('#pHoldDelay')), safeRow = body.querySelector('#pSafety')?.parentElement;
  ['#pReview', '#pWish'].forEach(s => body.querySelector(s)?.remove());
  sub('look', 'Gestes et pièce 3D'); put('look', kids(dComf).filter(c => c !== safeRow));
  // Sauvegarde et synchronisation
  const dSave = mark(secOf('#pExp')), dSync = mark(secOf('#syToken'));
  const ioRows = [body.querySelector('#pImport27')?.parentElement, body.querySelector('#pCsv')?.parentElement].filter(Boolean);
  if (host27) host27.remove();
  sub('save', 'Sauvegarde sur cet appareil'); put('save', kids(dSave).filter(c => !ioRows.includes(c)));
  if (safeRow) put('save', [safeRow]);
  if (typeof fold362 === 'function' && !VENTE379) { try { fold362(dSync || body); } catch (e) { console.warn('LibraID 3.62', e); } }   // V3.62 : champs GitHub repliés
  put('share', kids(dSync));
  if (typeof syncOn === 'function' && syncOn() && body.querySelector('#syPush') && !body.querySelector('#sy97Now')) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn g'; b.id = 'sy97Now'; b.textContent = '☁︎ Synchroniser maintenant';
    b.addEventListener('click', () => { closeModal(); syncNow(); }); body.querySelector('#syPush').parentElement.prepend(b);
  }
  put('io', ioRows);
  // Corbeille / outils / à propos
  const dTrash = mark(secOf('#pTrash')), tools = body.querySelector('#pStraight')?.parentElement || body.querySelector('#pCov')?.parentElement, info = body.querySelector('#pInfo');
  put('trash', [body.querySelector('#pTrash')]);
  if (tools) put('tools', [tools]);
  put('trash', kids(dTrash).filter(c => c !== tools && c !== info));
  const ver = body.querySelector('.ver46p');
  put('about', [ver, info]);
  const hb = document.createElement('div'); hb.className = 'btns';
  hb.innerHTML = '<button type="button" class="btn s" id="pHelp97">? Aide par thème</button><button type="button" class="btn s" id="pTour97">Visite guidée</button>';
  S.about.appendChild(hb);
  hb.querySelector('#pHelp97').addEventListener('click', () => { closeModal(); if (typeof openHelp51 === 'function') openHelp51(); });
  hb.querySelector('#pTour97').addEventListener('click', () => { closeModal(); if (typeof startTuto41 === 'function') startTuto41('court'); }); // V3.44 : visite courte (complète dans l'aide)
  // V3.42 : « Famille et âge » = assistant, profils (déjà là), âge, mode, code parent
  if (typeof age340 === 'function') { try { put('mode', [age340()]); } catch (e) { console.warn('LibraID 3.40', e); } }   // V3.40
  if (typeof wiz342 === 'function') { try { sub('mode', 'Assistant'); put('mode', [wiz342()]); } catch (e) { console.warn('LibraID 3.42', e); } }
  if (typeof mode337 === 'function') { try { sub('kids', 'Mode d’utilisation'); put('kids', [mode337()]); } catch (e) { console.warn('LibraID 3.37', e); } }   // V3.37
  if (typeof code342 === 'function') { try { sub('kids', 'Code parent'); put('kids', [code342()]); } catch (e) { console.warn('LibraID 3.42', e); } }
  sub('kids', 'Masquer aux enfants'); put('kids', [cache491()]);
  if (typeof priv325 === 'function') { try { put('priv', priv325()); } catch (e) { console.warn('LibraID 3.25', e); } }   // V3.25
  if (typeof journal361 === 'function') { try { sub('about', 'Journal des erreurs'); put('about', [journal361()]); } catch (e) { console.warn('LibraID 3.61', e); } }   // V3.61
  const dAdv = mark(secOf('#pWipe')); dAdv?.querySelector('[data-effacer377]')?.remove();   // « Tout effacer » : une seule fois, dans Confidentialité
  sub('trash', 'Vider la bibliothèque'); put('trash', kids(dAdv)); S.trash.querySelector('#pWipe')?.closest('.btns')?.classList.add('wipe493');
  // Sections ajoutées par d'autres versions et non classées : gardées telles quelles, à la fin
  const rest = [...body.children].filter(c => c.tagName === 'DETAILS' && !used.has(c) && !c.classList.contains('sec97'));
  [...body.children].filter(c => used.has(c)).forEach(d => d.remove());
  // Restes hors sections (ex. version) : vont dans À propos
  [...body.children].filter(c => c.tagName !== 'DETAILS').forEach(c => S.about.appendChild(c));
  S.save.querySelector('.s97').textContent = saveSub97();
  S.about.querySelector('.s97').textContent = 'LibraID V' + VERSION + ' · aide, visite guidée, espace utilisé';
  SEC97.forEach(d => { if (S[d.k].children.length > 1) body.appendChild(S[d.k]); if (d.k === 'about') rest.forEach(x => body.appendChild(x)); });
  S.tools.bnf493 = bnf;
  const h = $('#mbox .dhead h3'); if (h && /Profil/.test(h.textContent)) h.textContent = 'Paramètres';
  // Un seul thème ouvert ; au départ tout est replié pour voir la liste des thèmes
  const key = localStorage.getItem('scanly_setsec97');
  $$('#mbox details.sec29').forEach(d => {
    d.open = !!key && d.dataset.k === key && d.classList.contains('fam97') === (P493.suite === 'fam') && (Date.now() - (+localStorage.getItem('scanly_setsec97t') || 0) < 6e5);
    /* V4.55 : le thème touché s'ouvre avec son titre en haut de l'écran. Avant, refermer le thème ouvert au-dessus faisait
       remonter la page et on se retrouvait en bas du nouveau (Safari ne recale pas le défilement). Tout se fait d'un coup, sans saut. */
    d.querySelector('summary').addEventListener('click', e => { if (d.open) return; e.preventDefault();
      $$('#mbox details.sec29').forEach(x => { if (x !== d) x.open = false; }); d.open = true; top455(d); });
    d.addEventListener('toggle', function () { if (!this.open || !this.isConnected) return; page493(this); localStorage.setItem('scanly_setsec97', this.dataset.k); localStorage.setItem('scanly_setsec97t', String(Date.now()));
      $$('#mbox details.sec29').forEach(x => { if (x !== this) x.open = false; }); });
  });
}
function top455(d) { const m = d.closest('.mbody'); if (m) m.scrollTop += d.getBoundingClientRect().top - m.getBoundingClientRect().top - 10; }
/* Paramètres redessinés après une action (meuble monté, ajouté, supprimé) : on reste au même endroit */
function reopen455() { const m = $('#mbox .mbody'), y = m ? m.scrollTop : 0; openSettings(); const n = $('#mbox .mbody'); if (n) n.scrollTop = y; }
/* La sauvegarde met à jour le sous-titre si les Paramètres sont ouverts */
{ const o = backupNow; backupNow = async function () { const r = await o.apply(this, arguments); const s = $('#s97save'); if (s) s.textContent = saveSub97(); return r; }; }

{ const st = document.createElement('style'); st.textContent =
    'details.sec97>summary{display:flex;align-items:center;gap:12px}'
  + 'details.sec97 .i97{width:34px;height:34px;flex:none;border-radius:10px;background:rgba(212,175,124,.18);color:var(--gold2);display:flex;align-items:center;justify-content:center}'
  + 'details.sec97 .i97 .ico{width:21px;height:21px}'
  + 'details.sec97 .t97{display:block;min-width:0}details.sec97 .t97 .step{display:block;font-size:.9375rem}'
  + 'details.sec97 .s97{display:block;color:var(--slate);font-size:.7813rem;margin-top:1px;overflow-wrap:anywhere}'
  + '.sub97{font:700 .8125rem var(--fT);color:var(--gold2);margin:14px 0 6px;letter-spacing:.02em}details.sec97>.sub97:first-of-type{margin-top:6px}'
  + 'details.sec97 .btns{flex-wrap:wrap}details.sec97 .btns .btn{white-space:normal}';
  document.head.appendChild(st); }

/* ---------- 3. Aide intégrée et visite guidée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, save = T.find(t => t.k === 'save') || T[T.length - 1];
    if (save && save.topics && !T.some(t => (t.topics || []).some(p => p.k97))) {
      save.topics.unshift({k97: true, v: ['2.97', '4.16', '4.55', '4.93'], t: 'Les Paramètres', s: 'Réglages rangés par thèmes', kw: 'parametres reglages profil options configuration themes cle sauvegarde synchronisation langue',
        steps: [
          {x: 'Tous les réglages sont rangés par groupes : l’apparence, « Mes livres », « Mes données » et l’aide. Touchez un thème pour l’ouvrir.', prep: () => settings51('#mbox details.sec97'), sel: ['#mbox details.sec97']},
          {x: 'Sur iPhone, l’onglet « Plus » (en bas à droite) › Paramètres les ouvre ; sur iPad, Mac et PC, c’est le bouton en haut. Le Tableau de bord et « À vérifier » sont aussi dans « Plus » sur iPhone, l’Assistant IA sous ✦ en haut.', sel: ['#tabs29 [data-tab="more"]', '#hSet']},
          {x: 'Touchez un thème : il s’ouvre avec son titre en haut de l’écran, et le thème ouvert avant se referme.', prep: () => settings51('#mbox details.sec97'), sel: ['#mbox details.sec97']},
          {x: 'Chaque thème a son icône dorée, dessinée comme celles des onglets et du menu « Plus ».', prep: () => settings51('#mbox details.sec97'), sel: ['#mbox details.sec97 .i97']}
        ]});
    }
    return T;
  });
}
if (typeof steps41 === 'function') {
  visite41(function (S41) {
    const S = S41, p = S.find(s => s.t === 'Profil et paramètres');
    if (p) { p.t = 'Paramètres'; p.x = 'Tous les réglages, rangés par thèmes : apparence et langue, clé IA, couvertures, sauvegarde et synchronisation entre appareils, corbeille… Vous pouvez aussi y ajouter une clé Google Books pour que les couvertures soient trouvées automatiquement.' + (tabs51() ? ' Sur iPhone : onglet « Plus » › Paramètres.' : ''); }
    return S;
  });
}
