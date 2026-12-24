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
   ===================================================================== */
'use strict';
const SEC97 = [
  {k: 'look', ic: '🎨', t: 'Apparence et langue', s: 'Clair / sombre, taille du texte, contraste, langue, univers'},
  {k: 'mode', ic: '👪', t: 'Famille et âge', s: 'Qui utilise l’appareil, profils, âge, mode, code parent'},   // V3.37 (js/96_v337.js) puis V3.42 (js/101_v342.js)
  {k: 'lib', ic: '📚', t: 'Bibliothèque', s: 'Meubles, rappels'},
  {k: 'ai', ic: '✦', t: 'Intelligence artificielle et sources', s: VENTE379 ? 'Code d’accès IA, forfait, BnF' : 'Clé IA, consommation, Google Books, BnF'},
  {k: 'tools', ic: '🖼', t: 'Couvertures et tranches', s: 'Chercher, corriger, compléter les fiches'},
  {k: 'save', ic: '☁', t: 'Sauvegarde et synchronisation', s: ''},
  {k: 'io', ic: '⇄', t: 'Importer et exporter', s: 'Goodreads, Babelio, Excel, PDF, image'},
  {k: 'trash', ic: '🗑', t: 'Corbeille', s: 'Livres supprimés depuis moins de 30 jours'},
  {k: 'comfort', ic: '⚡', t: 'Confort et performance', s: 'Appui long, affichage de la pièce 3D'},
  {k: 'priv', ic: '🔒', t: 'Confidentialité et sécurité', s: VENTE379 ? 'Vos données, code d’accès, sources' : 'Vos données, clés, sites marchands, sources'},   // V3.25 (js/85_v325.js)
  {k: 'about', ic: '?', t: 'Aide et à propos', s: ''},
  {k: 'adv', ic: '⚠', t: 'Avancé', s: 'Actions irréversibles'}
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
{ const o = openSettings; openSettings = function () { const r = o.apply(this, arguments); try { regroup97(); } catch (e) { console.warn('SCANIBOOK 2.97 paramètres', e); } return r; }; }
function regroup97() {
  const body = $('#mbox .mbody'); if (!body || body.dataset.s97 || !body.querySelector('#pKey')) return; body.dataset.s97 = '1';
  body.classList.add('set97');
  const top = el => { while (el && el.parentElement && el.parentElement !== body && !(el.parentElement.tagName === 'DETAILS' && el.parentElement.parentElement === body)) el = el.parentElement; return el; };
  const secOf = sel => { const e = body.querySelector(sel); return e ? e.closest('details') : null; };
  const S = {};
  for (const d of SEC97) {
    const x = document.createElement('details'); x.className = 'sec29 sec97' + (d.k === 'adv' ? ' adv29' : ''); x.dataset.k = 'v97' + d.k;
    x.innerHTML = `<summary><span class="i97" aria-hidden="true">${d.ic}</span><span class="t97"><span class="step">${d.t}</span><small class="s97" id="s97${d.k}">${d.s}</small></span></summary>`;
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
  sub('ai', VENTE379 ? 'Code d’accès IA' : 'Fournisseur d’IA, clé et consommation'); put('ai', kids(dAI)); sub('ai', 'Sources bibliographiques'); put('ai', kids(dSrc));
  // Confort / sécurité : on garde appui long + performance ; points de restauration → sauvegarde ; À vérifier / Souhaits retirés (déjà dans les vues)
  const dComf = mark(secOf('#pHoldDelay')), safeRow = body.querySelector('#pSafety')?.parentElement;
  ['#pReview', '#pWish'].forEach(s => body.querySelector(s)?.remove());
  put('comfort', kids(dComf).filter(c => c !== safeRow));
  // Sauvegarde et synchronisation
  const dSave = mark(secOf('#pExp')), dSync = mark(secOf('#syToken'));
  const ioRows = [body.querySelector('#pImport27')?.parentElement, body.querySelector('#pCsv')?.parentElement].filter(Boolean);
  if (host27) host27.remove();
  sub('save', 'Sauvegarde sur cet appareil'); put('save', kids(dSave).filter(c => !ioRows.includes(c)));
  if (safeRow) put('save', [safeRow]);
  if (typeof fold362 === 'function') { try { fold362(dSync || body); } catch (e) { console.warn('SCANIBOOK 3.62', e); } }   // V3.62 : champs GitHub repliés
  sub('save', 'Synchronisation entre appareils (iPhone, iPad, Mac, PC)'); put('save', kids(dSync));
  if (typeof syncOn === 'function' && syncOn() && body.querySelector('#syPush') && !body.querySelector('#sy97Now')) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn g'; b.id = 'sy97Now'; b.textContent = '☁ Synchroniser maintenant';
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
  if (typeof wiz342 === 'function') { try { S.mode.insertBefore(wiz342(), S.mode.children[1] || null); } catch (e) { console.warn('SCANIBOOK 3.42', e); } }
  if (typeof age340 === 'function') { try { put('mode', [age340()]); } catch (e) { console.warn('SCANIBOOK 3.40', e); } }   // V3.40
  if (typeof mode337 === 'function') { try { sub('mode', 'Mode d’utilisation'); put('mode', [mode337()]); } catch (e) { console.warn('SCANIBOOK 3.37', e); } }   // V3.37
  if (typeof code342 === 'function') { try { sub('mode', 'Code parent'); put('mode', [code342()]); } catch (e) { console.warn('SCANIBOOK 3.42', e); } }
  if (typeof priv325 === 'function') { try { put('priv', priv325()); } catch (e) { console.warn('SCANIBOOK 3.25', e); } }   // V3.25
  if (typeof journal361 === 'function') { try { sub('about', 'Journal des erreurs'); put('about', [journal361()]); } catch (e) { console.warn('SCANIBOOK 3.61', e); } }   // V3.61
  const dAdv = mark(secOf('#pWipe')); put('adv', kids(dAdv));
  // Sections ajoutées par d'autres versions et non classées : gardées telles quelles, avant « Avancé »
  const rest = [...body.children].filter(c => c.tagName === 'DETAILS' && !used.has(c) && !c.classList.contains('sec97'));
  [...body.children].filter(c => used.has(c)).forEach(d => d.remove());
  // Restes hors sections (ex. version) : vont dans À propos
  [...body.children].filter(c => c.tagName !== 'DETAILS').forEach(c => S.about.appendChild(c));
  S.save.querySelector('.s97').textContent = saveSub97();
  S.about.querySelector('.s97').textContent = 'SCANIBOOK V' + VERSION + ' · aide, visite guidée, espace utilisé';
  SEC97.forEach(d => { if (d.k === 'adv') rest.forEach(x => body.appendChild(x)); if (S[d.k].children.length > 1) body.appendChild(S[d.k]); });
  const h = $('#mbox .dhead h3'); if (h && /Profil/.test(h.textContent)) h.textContent = 'Paramètres';
  // Un seul thème ouvert ; au départ tout est replié pour voir la liste des thèmes
  const key = localStorage.getItem('scanly_setsec97');
  $$('#mbox details.sec29').forEach(d => {
    d.open = !!key && d.dataset.k === key && (Date.now() - (+localStorage.getItem('scanly_setsec97t') || 0) < 6e5);
    d.addEventListener('toggle', function () { if (!this.open) return; localStorage.setItem('scanly_setsec97', this.dataset.k); localStorage.setItem('scanly_setsec97t', String(Date.now()));
      $$('#mbox details.sec29').forEach(x => { if (x !== this) x.open = false; }); });
  });
}
/* La sauvegarde met à jour le sous-titre si les Paramètres sont ouverts */
{ const o = backupNow; backupNow = async function () { const r = await o.apply(this, arguments); const s = $('#s97save'); if (s) s.textContent = saveSub97(); return r; }; }

{ const st = document.createElement('style'); st.textContent =
    'details.sec97>summary{display:flex;align-items:center;gap:12px}'
  + 'details.sec97 .i97{width:34px;height:34px;flex:none;border-radius:10px;background:rgba(212,175,124,.18);color:var(--gold2);display:flex;align-items:center;justify-content:center;font-size:1.0625rem}'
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
      save.topics.unshift({k97: true, v: ['2.97'], t: 'Les Paramètres', s: 'Réglages rangés par thèmes', kw: 'parametres reglages profil options configuration themes cle sauvegarde synchronisation langue',
        steps: [
          {x: 'Tous les réglages sont rangés en thèmes : Apparence et langue, Bibliothèque, Intelligence artificielle et sources, Couvertures et tranches, Sauvegarde et synchronisation, Importer et exporter, Corbeille, Confort et performance, Aide et à propos, Avancé. Touchez un thème pour l’ouvrir.', prep: () => settings51('#mbox details.sec97'), sel: ['#mbox details.sec97']},
          {x: 'Sur iPhone, l’onglet « Plus » (en bas à droite) › Paramètres les ouvre ; sur iPad, Mac et PC, c’est le bouton ⚙ en haut. Le Tableau de bord et « À vérifier » sont aussi dans « Plus » sur iPhone, l’Assistant IA sous ✦ en haut.', sel: ['#tabs29 [data-tab="more"]', '#hSet']}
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
