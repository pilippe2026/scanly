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
const DIT464 = {410: 'Cette bibliothèque familiale n’existe plus en ligne. Vos livres restent sur cet appareil.', 403: 'Le code de secours n’ouvre pas cette bibliothèque.',
  409: 'Plus de place en ligne pour votre bibliothèque. Vos livres restent sur cet appareil.', 413: 'Une photo est trop lourde pour être envoyée.'};
async function nuage464(n, path, method = 'GET', body, signal, code) {
  if (!n) throw new Error(t464('Cet appareil n’est relié à aucune bibliothèque familiale.'));
  const r = await fetch(NU464.url(n.i) + path, {method, cache: 'no-store', signal, headers: {Authorization: 'Bearer ' + n.s, 'x-libraid-appareil': NU464.appareil, 'x-libraid-base': (SY.last && SY.last.sha) || '',
    ...(code ? {'x-scanibook-relais': code} : {}), ...(body ? {'Content-Type': 'application/json'} : {})}, body: body ? JSON.stringify(body) : undefined});
  let d = null; try { d = await r.json(); } catch (e) {}
  if (NU464.v && NU464.v.i === n.i && (r.ok || r.status === 410) && NU464.perdue !== (r.status === 410)) { NU464.perdue = r.status === 410; if (typeof pane346 === 'function') setTimeout(pane346); }
  if (!r.ok || !d) { const m = (d && d.message) || '', pause = pause439(r, m), er = new Error(t464(pause && path === '/invitation' ? 'Trop de QR codes demandés. Réessayez dans dix minutes.' : pause ? 'Beaucoup d’images à la fois : la synchronisation reprendra toute seule' : (r.status === 422 && /fast.?forward/i.test(m) && 'Un autre appareil envoie aussi ses changements : ils seront réunis tout seuls.') || DIT464[r.status] || (method === 'POST' && !path && m) || 'La bibliothèque en ligne ne répond pas. Réessayez dans un moment.'));
    er.status = r.ok ? 502 : r.status; er.msg = m; er.pause = pause; throw er; }
  if (typeof d.texte === 'string') { const s = d.texte; return {get content() { return b64utf8(s); }}; }   // la synchronisation attend le format de GitHub
  return d;
}
const joindre464 = async (n, path, method, code, body, ms = 20000) => { const ab = new AbortController(), tm = setTimeout(() => ab.abort(), ms);
  try { return await nuage464(n, path, method, body, ab.signal, code); } catch (e) { if (e.status) throw e; throw new Error(t464('Le serveur de LibraID ne répond pas : vérifiez la connexion internet, puis réessayez.')); } finally { clearTimeout(tm); } };

/* ---------- 2. Relier, quitter, supprimer ---------- */
function interdit464() {
  if (typeof kid337 === 'function' && kid337() && !(INV484.parent > Date.now())) return true;
  if (typeof noc340 === 'function' && noc340()) { toast(t464('Synchronisation coupée : il faut d’abord l’accord d’un parent (Plus › Ma famille).'), 5000); return true; }
  return typeof exemple444 === 'function' && exemple444();
}
function oublier464() { clearTimeout(SY.timer); [NU464.KEY, 'scanly_sync_last', ENV439.KEY, 'scanly_merge311', 'scanly_join346'].forEach(k => localStorage.removeItem(k)); CH462.fam = null; CH462.demande = false; SY.merge311 = null; SY.branch = null; SY.err = ''; }
function poser464(c, n) { if (!NU464.v || NU464.v.i !== n.i) oublier464(); localStorage.setItem(NU464.KEY, JSON.stringify(n)); CH462.fam = {c, r: CH462.repo}; localStorage.setItem('scanly_sync_auto', '1'); SY.err = ''; SY.private = true; syncPill(); }
/* c : code familial (25 caractères) ; vérifie AVANT de toucher aux réglages */
async function relier464(c, appareil, de) {
  if (interdit464()) return; if (SY.busy) throw new Error(t464('Une synchronisation est déjà en cours. Réessayez dans un moment.'));
  const n = await (await coffreDe462(c)).nuage();
  try { await joindre464(n, ''); } catch (e) { throw e.status === 410 ? new Error(t464('Aucune bibliothèque familiale ne correspond à ce code. Vérifiez-le sur l’autre appareil.')) : e; }
  poser464(c, n); if (appareil) localStorage.setItem('scanly_device', appareil); localStorage.setItem('scanly_join346', JSON.stringify({date: Date.now(), from: de || ''})); INV484.parent = 0;
  closeModal(); toast(t464('Appareil relié à la bibliothèque familiale') + '. ' + t464('Récupération en cours…'), 6000); await syncNow();
}
async function quitter464() {
  if (!await ask312(t464('Détacher cet appareil de la bibliothèque familiale ? Vos livres restent ici, mais ne seront plus synchronisés. Pour revenir, il faudra un QR code ou le code de secours : vérifiez que vous l’avez noté.'), {ok: t464('Détacher')})) return;
  oublier464(); syncPill(); if ($('#syOwner')) openSettings(); toast(t464('Cet appareil n’est plus relié.'), 4000);
}
/* V4.87 : copie en ligne supprimée (par erreur, sur un autre appareil…) : la refaire avec les livres d'ici. Même code, même numéro : les autres appareils la retrouvent */
async function remettre487() {
  const n = NU464.v; if (!n || interdit464()) return;
  try { await joindre464(n, '', 'POST', IA.code()); } catch (e) { return toast(e.message, 7000); }
  NU464.perdue = false; ENV439.arbre = null; localStorage.removeItem('scanly_sync_last'); SY.err = ''; SY.branch = null; SY.dirty = true; inviter484('Votre bibliothèque est de nouveau en ligne.');
}
async function effacer464() {
  const n = NU464.v; if (!n || interdit464()) return;
  if (typeof hasPin340 === 'function' && hasPin340() && !(await pinAsk340('Pour supprimer la copie en ligne, un parent saisit son code.'))) return;
  if (!await ask312(t464('Supprimer la copie en ligne pour toute la famille ? Elle est effacée tout de suite et ne peut pas être retrouvée. Chaque appareil garde ses livres, mais ils ne se synchronisent plus. Pour retirer seulement cet appareil, annulez et choisissez « Détacher cet appareil ».'), {ok: t464('Supprimer la copie en ligne')})) return;
  if (SY.busy) return toast(t464('Une synchronisation est déjà en cours. Réessayez dans un moment.'), 5000);
  try { await joindre464(n, '', 'DELETE'); } catch (e) { if (e.status !== 410) return toast(e.message, 6000); }
  oublier464(); syncPill(); if ($('#syOwner')) openSettings(); toast(t464('La copie en ligne est supprimée.'), 5000);
}

/* ---------- 3. Écrans ---------- */
const CODE464 = () => `<label class="l" for="ac464">${esc(t464('Votre code d’accès LibraID (SB-…)'))}</label><input class="fld" id="ac464" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="SB-XXXX-XXXX-XXXX-XXXX" data-no-i18n>`;
function creer464() {
  if (interdit464()) return; if (syncOn()) return partager484();
  const c = nouveau462();   // V4.84 : rien à noter ni à retaper avant de partager ; le code est montré ensuite (secours484)
  fen462('Partager avec ma famille', `<p class="gr484">${esc(t464('Vos livres, photos, lectures et prêts seront les mêmes sur tous les appareils de la famille.'))}</p>
    <p class="hint">${esc(t464('Ils sont copiés en ligne, chiffrés sur cet appareil : même LibraID ne peut pas les lire. Ni compte, ni adresse e-mail.'))}</p>
    ${books.length ? '' : `<p class="warn346">${esc(t464('Cet appareil n’a encore aucun livre. Si votre bibliothèque est sur un autre appareil, visez plutôt son QR code.'))}</p><div class="btns"><button type="button" class="btn g" id="jn346">${I424('cam')} ${esc(t464('Rejoindre ma famille'))}</button></div>`}
    <div id="acc464" hidden>${CODE464()}<p class="hint">${esc(t464('Il est demandé une seule fois, pour créer la bibliothèque. Les autres appareils n’en ont pas besoin.'))}</p></div>
    <div class="btns"><button type="button" class="btn p" id="ok464">${esc(t464('Continuer'))}</button><button type="button" class="btn s" data-close>${esc(t464('Annuler'))}</button></div>`);
  const go = async () => {
    const champ = $('#acc464'), tape = lire400($('#ac464').value), acces = !champ.hidden && tape ? tape : IA.code(); if (!champ.hidden && $('#ac464').value.trim() && !tape) return dire462('Ce code est incomplet : il a 16 lettres et chiffres après « SB ».');
    const ok = $('#ok464'); ok.disabled = true; dire462('Vérification…', true);
    try { const n = await (await coffreDe462(c)).nuage(); await joindre464(n, '', 'POST', acces); poser464(c, n); localStorage.setItem(INV484.NOTE, '0'); if (tape && !IA.code()) localStorage.setItem('scanly_ia_relay_token', tape); }
    catch (e) { if (ok.isConnected) ok.disabled = false; if (e.status === 401 && natif463()) return offre497(creer464, 'Partager avec ma famille');   // V4.97 : application iPhone, l'abonnement à la place du code
      if (e.status === 401 && champ.isConnected) champ.hidden = false; return $('#m462') ? dire462(e.message) : toast(e.message, 7000); }
    SY.dirty = true; if ($('#ok464') || !$('#modal.on')) inviter484('Vos livres sont prêts à être partagés.'); else syncPush();   // V4.87 : l'envoi et son avancement sont montrés avant le QR code
  };
  $('#ok464').onclick = go;
}
/* taper le code familial : nouvel appareil, ou code oublié par cet appareil (demander462) */
function saisir464() {
  if (interdit464()) return;
  fen462('Code de secours', `<p>${esc(t464('Tapez votre code de secours. Il est affiché sur un appareil déjà relié : Plus › Ma famille › « Voir le code de secours ».'))}</p>
    <label class="l" for="in462">${esc(t462('Code de secours (25 caractères)'))}</label><input class="fld in462" id="in462" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX">
    <div class="btns"><button type="button" class="btn p" id="go462">${esc(t462('Ouvrir la bibliothèque'))}</button><button type="button" class="btn s" id="jn346">${esc(t462('Lire le QR code'))}</button></div>
    ${books.length ? `<p class="hint">${esc(t464('Les livres de cet appareil seront réunis avec ceux de la famille. Rien n’est effacé.'))}</p>` : ''}`);
  $('#in462').oninput = () => { dire462(''); };   // V4.82 : un ancien message ne reste pas sous un code corrigé
  const go = async () => { const c = net462($('#in462').value); if (c.length !== 25) return dire462(court482(c));
    const b = $('#go462'); b.disabled = true; dire462('Vérification…', true); try { await relier464(c); } catch (e) { if (b.isConnected) { b.disabled = false; dire462(e.message); } } };
  $('#go462').onclick = go; $('#in462').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
}
document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-sync464],[data-saisir464],[data-quitter464],[data-effacer464],[data-remettre487]'); if (!b) return; const d = b.dataset;
  if (d.remettre487 !== undefined) return remettre487();
  if (d.sync464 !== undefined) syncNow(); else if (d.saisir464 !== undefined) saisir464(); else if (d.quitter464 !== undefined) quitter464(); else effacer464(); });
/* Plus › Ma famille : remplace les champs GitHub (js/05_parametres.js). Champs cachés : lus par bindSyncSettings */
const sync464 = () => `<p class="hint" style="margin-top:0">${esc(t464('Tous les appareils de la famille partagent les mêmes livres, photos, lectures et prêts. Ni compte ni adresse e-mail : un QR code suffit.'))}</p>
    <input type="hidden" id="syOwner"><input type="hidden" id="syRepo"><input type="hidden" id="syToken">`;
function pane464(on) {
  const vide = !on && !books.length;   // appareil encore vide : rejoindre d'abord
  const b = (k, t, c, i) => `<button type="button" class="btn ${c}" ${k}>${i ? I424(i) + ' ' : ''}${esc(t464(t))}</button>`;
  return on ? `${NU464.perdue ? `<p class="sec484">${esc(t464('La copie en ligne a été supprimée. Vos livres sont toujours sur cet appareil.'))} ${b('data-remettre487', 'Remettre ma bibliothèque en ligne', 'g')}</p>` : ''}${localStorage.getItem(INV484.NOTE) === '0' ? `<p class="sec484">${esc(t464('Votre code de secours n’est pas encore noté.'))} ${b('data-secours484', 'Voir le code', 's')}</p>` : ''}${b('data-partager484', 'Partager avec ma famille', 'g', 'family')}${b('id="jn346"', 'Rejoindre une autre bibliothèque', 's', 'cam')}${b('data-voir462', 'Voir le code de secours', 's')}${b('data-sync464', 'Synchroniser maintenant', 's')}<span class="hint">✔ ${esc(t464('Chiffrée avec votre code de secours : personne d’autre ne peut la lire, pas même LibraID.'))}</span>
      <details class="man362 fin464"><summary>${esc(t464('Détacher cet appareil'))}</summary><p class="hint">${esc(t464('Vos livres restent ici, sans être synchronisés. Rien ne change pour les autres appareils.'))}</p><div class="btns">${b('data-quitter464', 'Détacher cet appareil', 's')}</div></details>
      <details class="man362 fin464"><summary>${esc(t464('Arrêter le partage pour toute la famille'))}</summary><p class="hint">${esc(t464('La copie en ligne est effacée. Chaque appareil garde ses livres, mais plus aucun ne se synchronise.'))}</p><div class="btns">${b('data-effacer464', 'Supprimer la copie en ligne', 'k')}</div></details>`
    : `${vide ? b('id="jn346"', 'Rejoindre ma famille', 'g', 'cam') + b('data-partager484', 'Partager avec ma famille', 's', 'family') : b('data-partager484', 'Partager avec ma famille', 'g', 'family') + b('id="jn346"', 'Rejoindre ma famille', 'p', 'cam')}<span class="hint">${esc(t464('« Partager » : votre bibliothèque est sur cet appareil. « Rejoindre » : elle est déjà sur un autre.'))}</span>`;
}

/* ---------- 4. Page « Confidentialité » (js/85_v325.js) ---------- */
const sync464Priv = L => L('Si vous créez une bibliothèque familiale, vos livres, photos, lectures, prêts, contacts (nom, téléphone, e-mail) et profils des lecteurs, enfants compris, sont copiés sur le serveur de LibraID, hébergé par Cloudflare. Tout est chiffré sur l’appareil avant l’envoi, avec un code de secours que LibraID ne reçoit jamais : nous ne pouvons rien lire. Le serveur voit seulement le nombre et la taille des fichiers, la date des envois et un numéro tiré au sort par appareil. Ni compte ni e-mail ne sont demandés. La création utilise votre code d’accès, mais le serveur ne note pas quelle bibliothèque il a créée. Toute personne qui a ce code voit l’ensemble. Les clés et le code d’accès IA ne sont jamais copiés. Quand vous invitez un appareil, ce code attend 10 minutes sur le serveur, chiffré avec une clé que seul le QR code contient.',
  'If you create a family library, your books, photos, reading, loans, contacts (name, phone, e-mail) and reader profiles, children included, are copied to the LibraID server, hosted by Cloudflare. Everything is encrypted on the device before it is sent, with a recovery code that LibraID never receives: we cannot read any of it. The server only sees the number and size of the files, the date of each upload and a random number per device. No account or e-mail is requested. Creating the library uses your access code, but the server does not record which library it created. Anyone who has this code sees everything. Keys and the AI access code are never copied. When you invite a device, this code waits on the server for 10 minutes, encrypted with a key that only the QR code contains.');
const droits464 = L => L('Copie en ligne : le bouton « Supprimer la copie en ligne », dans Plus › Ma famille, l’efface tout de suite pour toute la famille. Chaque appareil garde ses livres. Les anciennes versions servent à réunir les changements : elles sont effacées au fil des envois ; celle dont un appareil absent a besoin est gardée un an au plus. Les photos qui ne servent plus à aucun livre partent après 30 jours, puis avec ces versions.',
  'Online copy: the “Delete the online copy” button, in Settings › Backup and devices, erases it at once for the whole family. Each device keeps its books. Older versions are used to merge changes: they are erased as new uploads arrive; the one an absent device needs is kept for one year at most. Photos no longer used by any book leave after 30 days, then with those versions.');

/* ---------- 5. Aide et visite de l'édition vendue ---------- */
if (VENTE379 && typeof aide51 === 'function') aide51(function (T) {
  const non = /GitHub|jeton|dépôt privé/i, prep = () => settings51('#pJoin346'), sel = ['#pJoin346', '#mbox'];
  for (const th of T) { th.topics = (th.topics || []).filter(p => !p.k362 && !p.k462 && !p.k346 && !p.k464);
    for (const p of th.topics) { p.steps = (p.steps || []).filter(s => !non.test(s.x || '')); if (non.test(p.s || '')) p.s = 'Sur tous vos appareils'; }
    th.topics = th.topics.filter(p => p.steps.length && !non.test(p.t || '')); }
  const th = T.find(t => t.k === 'save' || t.id === 'save'); if (th) th.topics.unshift({k464: true, v: ['4.64', '4.82', '4.84', '4.87'], t: 'Partager la bibliothèque en famille', s: 'Un QR code à viser, sans compte ni e-mail',
    kw: 'famille secours invitation inviter synchronisation synchroniser appareil telephone tablette ordinateur partager code familial qr rejoindre creer chiffrement confidentialite supprimer copie en ligne detacher', steps: [
      {x: 'Touchez « Partager avec ma famille » (menu Plus › Ma famille) : un QR code s’affiche.', prep, sel},
      {x: 'Sur l’autre téléphone, visez ce QR code avec l’appareil photo, touchez le lien, puis « Rejoindre ». Si LibraID y est déjà, ouvrez-le et touchez « Rejoindre ma famille ». Le QR code sert pendant 10 minutes.', prep, sel},
      {x: 'Sur un nouvel appareil, « Rejoindre ma famille » est proposé dès la première ouverture de LibraID.', prep, sel},
      {x: 'Avec une grande bibliothèque, le premier envoi peut être long : le QR code s’affiche quand tous vos livres sont en ligne. Gardez LibraID ouvert ; un envoi coupé reprend là où il en était.', prep, sel},
      {x: 'Un appareil déjà relié peut changer de bibliothèque : « Rejoindre une autre bibliothèque ». Ses livres sont réunis avec ceux de la famille.', prep, sel},
      {x: 'Notez le code de secours, montré ensuite : il rouvre la bibliothèque si vous perdez tous vos appareils. LibraID ne peut pas le retrouver.', prep, sel},
      {x: 'Ensuite, tout se synchronise tout seul. Si deux personnes changent des livres en même temps, les changements sont réunis.', sel: ['#hSync', '#hMenu']},
      {x: '« Détacher cet appareil » garde les livres ici et arrête la synchronisation. « Supprimer la copie en ligne » l’efface pour toute la famille ; chaque appareil garde ses livres.', prep, sel}]});
  return T;
});
if (VENTE379 && typeof visite41 === 'function') visite41(S => { S.forEach(s => { if (s && s.s439 && !s.s464) { s.s464 = true; s.x = 'Le nuage est rouge ? L’envoi reprend tout seul là où il s’était arrêté. Touchez le nuage pour le relancer tout de suite.'; } }); return S; });
{ const s = document.createElement('style'); s.id = 'css464'; s.textContent = '#pJoin346 .fin464{flex:1 1 100%;margin:4px 0 0}'; document.head.appendChild(s); }
