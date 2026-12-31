/* =====================================================================
   LIBRAID V4.64 – LA FAMILLE SANS GITHUB (édition vendue seulement)
   Avant : synchroniser demandait un compte GitHub, un rangement et une clé d'accès.
   Maintenant, dans l'édition vendue : « Créer la bibliothèque familiale » donne un code de 25 caractères, et c'est tout. Les autres
   appareils lisent le QR code (js/105_v346.js) ou tapent ce code. Ni compte, ni e-mail.
   - Le code est celui de la V4.62 (js/157_v462.js) : il chiffre tout sur l'appareil. Il donne aussi le numéro et le mot de passe de la
     bibliothèque sur le serveur (coffreDe462(code).nuage()), gardés dans scanly_nuage464 {i, s}. Le code n'est jamais envoyé.
   - gh() (js/07_synchro.js) appelle nuage464 au lieu de GitHub ; le serveur (vente/familles.mjs) répond aux mêmes demandes. Fusion,
     reprise après coupure et ménage des photos sont donc ceux de la synchronisation existante.
   - La bêta (GitHub Pages) n'a pas ce serveur : rien n'y change, et rien n'y est proposé.
   ===================================================================== */
'use strict';
const t464 = s => (typeof T28 === 'function' ? T28(s) : s);

/* ---------- 1. Demandes au serveur (appelé par gh, js/07_synchro.js) ---------- */
const DIT464 = {410: 'Cette bibliothèque familiale n’existe plus en ligne. Vos livres restent sur cet appareil.', 403: 'Le code familial n’ouvre pas cette bibliothèque.',
  409: 'Plus de place en ligne pour votre bibliothèque. Vos livres restent sur cet appareil.', 413: 'Une photo est trop lourde pour être envoyée.'};
async function nuage464(n, path, method = 'GET', body, signal, code) {
  if (!n) throw new Error(t464('Cet appareil n’est relié à aucune bibliothèque familiale.'));
  const r = await fetch(NU464.url(n.i) + path, {method, cache: 'no-store', signal, headers: {Authorization: 'Bearer ' + n.s, 'x-libraid-appareil': NU464.appareil, 'x-libraid-base': (SY.last && SY.last.sha) || '',
    ...(code ? {'x-scanibook-relais': code} : {}), ...(body ? {'Content-Type': 'application/json'} : {})}, body: body ? JSON.stringify(body) : undefined});
  let d = null; try { d = await r.json(); } catch (e) {}
  if (!r.ok || !d) { const m = (d && d.message) || '', pause = pause439(r, m), er = new Error(t464(pause ? 'Beaucoup d’images à la fois : la synchronisation reprendra toute seule' : (r.status === 422 && /fast.?forward/i.test(m) && 'Un autre appareil envoie aussi ses changements : ils seront réunis tout seuls.') || DIT464[r.status] || (method === 'POST' && !path && m) || 'La bibliothèque en ligne ne répond pas. Réessayez dans un moment.'));
    er.status = r.ok ? 502 : r.status; er.msg = m; er.pause = pause; throw er; }
  if (typeof d.texte === 'string') { const s = d.texte; return {get content() { return b64utf8(s); }}; }   // la synchronisation attend le format de GitHub
  return d;
}
const joindre464 = async (n, path, method, code) => { const ab = new AbortController(), tm = setTimeout(() => ab.abort(), 20000);
  try { return await nuage464(n, path, method, undefined, ab.signal, code); } catch (e) { if (e.status) throw e; throw new Error(t464('Le serveur de LibraID ne répond pas : vérifiez la connexion internet, puis réessayez.')); } finally { clearTimeout(tm); } };

/* ---------- 2. Relier, quitter, supprimer ---------- */
function interdit464() {
  if (typeof kid337 === 'function' && kid337()) return true;
  if (typeof noc340 === 'function' && noc340()) { toast(t464('Synchronisation coupée : il faut d’abord l’accord d’un parent (Paramètres › Confidentialité et sécurité).'), 5000); return true; }
  return typeof exemple444 === 'function' && exemple444();
}
function oublier464() { clearTimeout(SY.timer); [NU464.KEY, 'scanly_sync_last', ENV439.KEY, 'scanly_merge311', 'scanly_join346'].forEach(k => localStorage.removeItem(k)); CH462.fam = null; CH462.demande = false; SY.merge311 = null; SY.branch = null; SY.err = ''; }
function poser464(c, n) { if (!NU464.v || NU464.v.i !== n.i) oublier464(); localStorage.setItem(NU464.KEY, JSON.stringify(n)); CH462.fam = {c, r: CH462.repo}; localStorage.setItem('scanly_sync_auto', '1'); SY.err = ''; SY.private = true; syncPill(); }
/* c : code familial (25 caractères) ; vérifie AVANT de toucher aux réglages */
async function relier464(c, appareil, de) {
  if (interdit464()) return; if (SY.busy) throw new Error(t464('Une synchronisation est déjà en cours. Réessayez dans un moment.'));
  const n = await (await coffreDe462(c)).nuage();
  try { await joindre464(n, ''); } catch (e) { throw e.status === 410 ? new Error(t464('Aucune bibliothèque familiale ne correspond à ce code. Vérifiez-le sur l’autre appareil.')) : e; }
  poser464(c, n); if (appareil) localStorage.setItem('scanly_device', appareil); localStorage.setItem('scanly_join346', JSON.stringify({date: Date.now(), from: de || ''}));
  closeModal(); toast(t464('Appareil relié à la bibliothèque familiale') + '. ' + t464('Récupération en cours…'), 6000); await syncNow();
}
async function quitter464() {
  if (!await ask312(t464('Détacher cet appareil de la bibliothèque familiale ? Vos livres restent ici, mais ne seront plus synchronisés. Pour revenir, il faudra le code familial : vérifiez que vous l’avez noté.'), {ok: t464('Détacher')})) return;
  oublier464(); syncPill(); if ($('#syOwner')) openSettings(); toast(t464('Cet appareil n’est plus relié.'), 4000);
}
async function effacer464() {
  const n = NU464.v; if (!n || interdit464()) return;
  if (typeof hasPin340 === 'function' && hasPin340() && !(await pinAsk340('Pour supprimer la copie en ligne, un parent saisit son code.'))) return;
  if (!await ask312(t464('Supprimer la copie en ligne pour toute la famille ? Elle est effacée tout de suite et ne peut pas être retrouvée. Chaque appareil garde ses livres, mais ils ne se synchronisent plus.'), {ok: t464('Supprimer la copie en ligne')})) return;
  if (SY.busy) return toast(t464('Une synchronisation est déjà en cours. Réessayez dans un moment.'), 5000);
  try { await joindre464(n, '', 'DELETE'); } catch (e) { if (e.status !== 410) return toast(e.message, 6000); }
  oublier464(); syncPill(); if ($('#syOwner')) openSettings(); toast(t464('La copie en ligne est supprimée.'), 5000);
}

/* ---------- 3. Écrans ---------- */
const CODE464 = () => `<label class="l" for="ac464">${esc(t464('Votre code d’accès LibraID (SB-…)'))}</label><input class="fld" id="ac464" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="SB-XXXX-XXXX-XXXX-XXXX" data-no-i18n>`;
function creer464() {
  if (interdit464()) return; if (syncOn()) return voir462();
  const c = nouveau462();
  fen462('Créer la bibliothèque familiale', `<p>${esc(t464('Ce code relie les appareils de la famille et protège vos livres : tout est chiffré ici avant de partir. Même LibraID ne peut pas les lire.'))}</p>${code462(c)}
    <p class="warn346">⚠︎ ${esc(t464('Notez-le sur papier ou dans un gestionnaire de mots de passe. LibraID ne peut pas le retrouver si vous le perdez avec tous vos appareils.'))}</p>
    <label class="l" for="fin462">${esc(t462('Pour vérifier que vous l’avez noté, tapez les 5 derniers caractères'))}</label><input class="fld pin346" id="fin462" maxlength="7" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false">
    <div id="acc464" ${IA.code() ? 'hidden' : ''}>${CODE464()}<p class="hint">${esc(t464('Il est demandé une seule fois, pour créer la bibliothèque. Les autres appareils n’en ont pas besoin.'))}</p></div>
    <div class="btns"><button type="button" class="btn p" id="ok464">${esc(t464('Créer'))}</button></div>`);
  const go = async () => {
    if (net462($('#fin462').value) !== c.slice(-5)) return dire462('Ces 5 caractères ne correspondent pas à la fin du code.');
    const champ = $('#acc464'), tape = lire400($('#ac464').value), acces = !champ.hidden && tape ? tape : IA.code(); if (!champ.hidden && $('#ac464').value.trim() && !tape) return dire462('Ce code est incomplet : il a 16 lettres et chiffres après « SB ».');
    const ok = $('#ok464'); ok.disabled = true; dire462('Création, puis premier envoi. Gardez l’application ouverte…', true);
    try { const n = await (await coffreDe462(c)).nuage(); await joindre464(n, '', 'POST', acces); poser464(c, n); if (tape && !IA.code()) localStorage.setItem('scanly_ia_relay_token', tape); }
    catch (e) { if (ok.isConnected) ok.disabled = false; if (e.status === 401 && champ.isConnected) champ.hidden = false; return $('#m462') ? dire462(e.message) : toast(e.message, 7000); }
    SY.dirty = true; await syncPush();
    const mal = SY.err || SY.dirty;
    fen462('Bibliothèque familiale créée', `<p class="ok346">✔ ${esc(t464(mal ? 'Elle est créée. Vos livres partiront dès que la connexion le permettra.' : 'C’est fait. Vos livres se synchronisent tout seuls à partir de maintenant.'))}</p>
      <p>${esc(t464('Sur chaque autre appareil : ouvrez LibraID, touchez « Rejoindre une bibliothèque », puis lisez le QR code ou tapez le code familial.'))}</p>
      <div class="btns"><button type="button" class="btn p" id="qr346">${I424('phone')} ${esc(t462('Ajouter un appareil (QR code)'))}</button><button type="button" class="btn s" data-close>${esc(t462('Terminé'))}</button></div>`);
  };
  $('#ok464').onclick = go;
}
/* taper le code familial : nouvel appareil, ou code oublié par cet appareil (demander462) */
function saisir464() {
  if (interdit464()) return;
  fen462('Code familial', `<p>${esc(t464('Tapez le code familial. Il est affiché sur un appareil déjà relié : Paramètres › Sauvegarde et synchronisation › « Voir le code familial ».'))}</p>
    <label class="l" for="in462">${esc(t462('Code familial (25 caractères)'))}</label><input class="fld in462" id="in462" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX">
    <div class="btns"><button type="button" class="btn p" id="go462">${esc(t462('Ouvrir la bibliothèque'))}</button><button type="button" class="btn s" id="jn346">${esc(t462('Lire le QR code'))}</button></div>
    ${books.length ? `<p class="hint">${esc(t464('Les livres de cet appareil seront réunis avec ceux de la famille. Rien n’est effacé.'))}</p>` : ''}`);
  $('#in462').oninput = () => { dire462(''); };   // V4.82 : un ancien message ne reste pas sous un code corrigé
  const go = async () => { const c = net462($('#in462').value); if (c.length !== 25) return dire462(court482(c));
    const b = $('#go462'); b.disabled = true; dire462('Vérification…', true); try { await relier464(c); } catch (e) { if (b.isConnected) { b.disabled = false; dire462(e.message); } } };
  $('#go462').onclick = go; $('#in462').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
}
document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-sync464],[data-creer464],[data-saisir464],[data-quitter464],[data-effacer464]'); if (!b) return; const d = b.dataset;
  if (d.sync464 !== undefined) syncNow(); else if (d.creer464 !== undefined) creer464(); else if (d.saisir464 !== undefined) saisir464(); else if (d.quitter464 !== undefined) quitter464(); else effacer464(); });
/* Paramètres › Sauvegarde et synchronisation : remplace les champs GitHub (js/05_parametres.js). Champs cachés : lus par bindSyncSettings */
const sync464 = () => `<p class="hint" style="margin-top:0">${esc(t464('Tous les appareils de la famille partagent les mêmes livres, photos, lectures et prêts. Ni compte ni adresse e-mail : un code familial suffit.'))}</p>
    <input type="hidden" id="syOwner"><input type="hidden" id="syRepo"><input type="hidden" id="syToken">`;
function pane464(on) {
  const b = (k, t, c, i) => `<button type="button" class="btn ${c}" ${k}>${i ? I424(i) + ' ' : ''}${esc(t464(t))}</button>`;
  return on ? `${b('id="qr346"', 'Ajouter un appareil (QR code)', 'g', 'phone')}${b('data-voir462', 'Voir le code familial', 's')}${b('data-sync464', 'Synchroniser maintenant', 's')}<span class="hint">✔ ${esc(t464('Chiffrée avec votre code familial : personne d’autre ne peut la lire, pas même LibraID.'))}</span>
      <details class="man362 fin464"><summary>${esc(t464('Détacher cet appareil ou supprimer la copie en ligne'))}</summary><div class="btns">${b('data-quitter464', 'Détacher cet appareil', 's')}${b('data-effacer464', 'Supprimer la copie en ligne', 'k')}</div></details>`
    : `${b('data-creer464', 'Créer la bibliothèque familiale', 'g', 'family')}<span class="hint">${esc(t464('Sur le premier appareil de la famille, une seule fois.'))}</span>${b('id="jn346"', 'Rejoindre une bibliothèque (QR code)', 'p', 'cam')}${b('data-saisir464', 'Taper le code familial', 's')}<span class="hint">${esc(t464('Un autre appareil a déjà la bibliothèque ? Lisez son QR code ou tapez son code.'))}</span>`;
}

/* ---------- 4. Page « Confidentialité » (js/85_v325.js) ---------- */
const sync464Priv = L => L('Si vous créez une bibliothèque familiale, vos livres, photos, lectures, prêts, contacts (nom, téléphone, e-mail) et profils des lecteurs, enfants compris, sont copiés sur le serveur de LibraID, hébergé par Cloudflare. Tout est chiffré sur l’appareil avant l’envoi, avec un code familial que LibraID ne reçoit jamais : nous ne pouvons rien lire. Le serveur voit seulement le nombre et la taille des fichiers, la date des envois et un numéro tiré au sort par appareil. Ni compte ni e-mail ne sont demandés. La création utilise votre code d’accès, mais le serveur ne note pas quelle bibliothèque il a créée. Toute personne qui a le code familial voit l’ensemble. Les clés et le code d’accès IA ne sont jamais copiés. Le QR code qui relie un appareil contient le code familial, chiffré et valable 10 minutes.',
  'If you create a family library, your books, photos, reading, loans, contacts (name, phone, e-mail) and reader profiles, children included, are copied to the LibraID server, hosted by Cloudflare. Everything is encrypted on the device before it is sent, with a family code that LibraID never receives: we cannot read any of it. The server only sees the number and size of the files, the date of each upload and a random number per device. No account or e-mail is requested. Creating the library uses your access code, but the server does not record which library it created. Anyone who has the family code sees everything. Keys and the AI access code are never copied. The QR code that links a device contains the family code, encrypted and valid for 10 minutes.');
const droits464 = L => L('Copie en ligne : le bouton « Supprimer la copie en ligne », dans Paramètres › Sauvegarde et synchronisation, l’efface tout de suite pour toute la famille. Chaque appareil garde ses livres. Les anciennes versions servent à réunir les changements : elles sont effacées au fil des envois ; celle dont un appareil absent a besoin est gardée un an au plus. Les photos qui ne servent plus à aucun livre partent après 30 jours, puis avec ces versions.',
  'Online copy: the “Delete the online copy” button, in Settings › Backup and devices, erases it at once for the whole family. Each device keeps its books. Older versions are used to merge changes: they are erased as new uploads arrive; the one an absent device needs is kept for one year at most. Photos no longer used by any book leave after 30 days, then with those versions.');

/* ---------- 5. Aide et visite de l'édition vendue ---------- */
if (VENTE379 && typeof aide51 === 'function') aide51(function (T) {
  const non = /GitHub|jeton|dépôt privé/i, prep = () => settings51('#pJoin346'), sel = ['#pJoin346', '#mbox'];
  for (const th of T) { th.topics = (th.topics || []).filter(p => !p.k362 && !p.k462 && !p.k346 && !p.k464);
    for (const p of th.topics) { p.steps = (p.steps || []).filter(s => !non.test(s.x || '')); if (non.test(p.s || '')) p.s = 'Sur tous vos appareils'; }
    th.topics = th.topics.filter(p => p.steps.length && !non.test(p.t || '')); }
  const th = T.find(t => t.k === 'save' || t.id === 'save'); if (th) th.topics.unshift({k464: true, v: ['4.64', '4.82'], t: 'Partager la bibliothèque en famille', s: 'Un code familial, sans compte ni e-mail',
    kw: 'famille synchronisation synchroniser appareil telephone tablette ordinateur partager code familial qr rejoindre creer chiffrement confidentialite supprimer copie en ligne detacher', steps: [
      {x: 'Premier appareil : Paramètres › Sauvegarde et synchronisation › « Créer la bibliothèque familiale ». Notez le code de 25 caractères : il protège vos livres, et LibraID ne peut pas le retrouver.', prep, sel},
      {x: 'Autres appareils : « Rejoindre une bibliothèque », puis lisez le QR code affiché par le premier appareil, ou tapez le code familial.', prep, sel},
      {x: 'Ensuite, tout se synchronise tout seul. Si deux personnes changent des livres en même temps, les changements sont réunis.', sel: ['#hSync', '#hMenu']},
      {x: '« Détacher cet appareil » garde les livres ici et arrête la synchronisation. « Supprimer la copie en ligne » l’efface pour toute la famille ; chaque appareil garde ses livres.', prep, sel}]});
  return T;
});
if (VENTE379 && typeof visite41 === 'function') visite41(S => { S.forEach(s => { if (s && s.s439 && !s.s464) { s.s464 = true; s.x = 'Le nuage est rouge ? L’envoi reprend tout seul là où il s’était arrêté. Touchez le nuage pour le relancer tout de suite.'; } }); return S; });
{ const s = document.createElement('style'); s.id = 'css464'; s.textContent = '#pJoin346 .fin464{flex:1 1 100%;margin:4px 0 0}'; document.head.appendChild(s); }
