/* =====================================================================
   LibraID V4.84 – PARTAGER AVEC MA FAMILLE, SANS CODE À RETAPER (édition vendue seulement)
   Avant : créer, noter 25 caractères, en retaper 5, trouver le QR code dans les Paramètres, ouvrir LibraID sur l'autre appareil, viser, taper 6 chiffres.
   Maintenant : « Partager avec ma famille » (menu Plus et Paramètres) → le QR code s'affiche. L'autre téléphone le vise avec son appareil photo,
   touche le lien, puis « Rejoindre ».
   - Le QR code est une invitation : …/#j484=<numéro de la bibliothèque + secret tiré au sort>. Le code familial n'y est pas. Il attend sur le serveur,
     chiffré avec ce secret que le serveur ne reçoit jamais, et disparaît au bout de 10 minutes (vente/familles.mjs) : une photo du QR code ne sert
     plus à rien ensuite. L'ancien QR code (6 chiffres) contenait le code familial ; il reste pour la bêta (js/105_v346.js).
   - V4.87 : « Rejoindre » est proposé partout, aussi sur un appareil déjà relié (à un ancien essai, par exemple) ou encore vide : l'utilisateur y restait bloqué.
   - V4.87 : le QR code n'apparaît que lorsque tous les livres sont en ligne (attendre487) : avant, l'autre téléphone rejoignait une copie
     ancienne ou vide pendant qu'un gros envoi était en cours. Un QR code encore valable est repris au lieu d'en demander un autre.
   - V4.87 : premier lancement : « Créer ma bibliothèque » ou « Rejoindre ma famille » (js/101_v342.js, debut487).
   - Le code familial devient un « code de secours » : montré après le partage, rappelé dans les Paramètres tant qu'il n'est pas noté.
   ===================================================================== */
'use strict';
const t484 = s => (typeof T28 === 'function' ? T28(s) : s);
const INV484 = {DUREE: 10 * 60 * 1000, recu: '', timer: 0, occupe: false, garde: null, parent: 0, NOTE: 'scanly_secours484'};
const hex484 = u => [...u].map(x => x.toString(16).padStart(2, '0')).join('');
const lien484 = p => (EDITION400.serveur ? EDITION400.serveur + '/' : location.origin + location.pathname) + '#j484=' + p;
const invit484 = s => { const m = String(s || '').trim().match(/[#&?]j484=([A-Za-z0-9_-]{43})(?![A-Za-z0-9_-])/); return VENTE379 && m ? m[1] : ''; };
/* secret (16 octets) → numéro de l'invitation et clé de chiffrement, sans lien visible entre les deux */
async function cles484(secret) {
  const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s + hex484(secret))));
  return {n: hex484(await h('libraid invitation numero:')).slice(0, 32), k: await crypto.subtle.importKey('raw', await h('libraid invitation cle:'), 'AES-GCM', false, ['encrypt', 'decrypt'])};
}
/* dépose une invitation sur le serveur ; renvoie ce que contient le QR code */
async function deposer484() {
  const n = NU464.v, secret = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), C = await cles484(secret);
  const ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, C.k, new TextEncoder().encode(JSON.stringify({k: CH462.fam.c, f: SY.device})))), tout = new Uint8Array(12 + ct.length); tout.set(iv); tout.set(ct, 12);
  INV484.occupe = true;   // les images en cours d'envoi laissent passer l'invitation (js/145_v439.js)
  try { for (let i = 0; ; i++) try { await joindre464(n, '/invitation', 'POST', '', {i: C.n, c: btoa(String.fromCharCode(...tout))}, 45000); break; } catch (e) { if (i > 1 || (e.status && e.status < 500)) throw e; await sleep(1500); } }
  finally { INV484.occupe = false; }
  const id = new Uint8Array(32); id.set(n.i.match(/../g).map(x => parseInt(x, 16))); id.set(secret, 16); return b64u346(id);
}
/* lit une invitation : {k: code familial, f: appareil qui invite} */
async function lire484(p) {
  const u = unb64u346(p), C = await cles484(u.slice(16)); let d;
  try { d = await joindre464({i: hex484(u.slice(0, 16)), s: ''}, '/invitation/' + C.n); }
  catch (e) { throw e.status === 404 || e.status === 410 ? new Error(t484('Cette invitation n’est plus valable. Affichez un nouveau QR code sur l’autre appareil.')) : e; }
  const b = Uint8Array.from(atob(d.c), x => x.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: b.slice(0, 12)}, C.k, b.slice(12))));
}

/* ---------- 1. Partager ---------- */
function partager484() { if (interdit464()) return; if (!syncOn()) return creer464(); if (!CH462.fam) return demander462(true); inviter484(); }
/* V4.87 : envoie d'abord ce qui ne l'est pas encore, en montrant l'avancement ; false : fenêtre fermée. L'utilisateur peut demander le QR code sans attendre */
async function attendre487(boite) {
  let vite = false, fini = !SY.busy && !SY.dirty; if (fini) return true;
  const la = () => boite.isConnected && !vite, nb = n => n.toLocaleString(typeof LANG !== 'undefined' ? LANG : 'fr'), plus = () => `<button type="button" class="btn s" id="qrVite484">${esc(t484('Afficher le QR code sans attendre'))}</button>`;
  const pose = h => { boite.innerHTML = `<div class="env487">${h}</div>`; boite.querySelector('#qrVite484').onclick = () => { vite = true; }; };
  while (la() && !fini) {
    pose(`<p><b>${esc(t484('Vos livres partent d’abord en ligne.'))}</b></p><progress id="pg487"></progress><p id="tx487" role="status"></p><p class="hint">${esc(t484('Gardez LibraID ouvert et l’écran allumé. Le QR code s’affichera tout seul.'))}</p>${plus()}`);
    const dit = () => { const p = $('#pg487'), x = $('#tx487'), E = ENV439; if (!p) return; if (!E.sens || !E.total) { p.removeAttribute('value'); x.textContent = ''; return; }
      p.max = E.total; p.value = E.fait; x.textContent = t484(E.sens === 'envoi' ? 'Images envoyées : {0} sur {1}' : 'Images reçues : {0} sur {1}').replace('{0}', nb(E.fait)).replace('{1}', nb(E.total)); };
    const tm = setInterval(dit, 400); let ok = false; dit();
    const envoi = (async () => { while (SY.busy) await sleep(200); if (SY.dirty) await syncNow(); while (SY.busy) await sleep(200); ok = !SY.err; })().catch(e => { SY.err = SY.err || e.message; });
    let la1 = true; envoi.then(() => { la1 = false; }); while (la() && la1) await sleep(150); clearInterval(tm);
    if (!la() || la1) break; if (ok) { fini = true; break; }
    if (NU464.perdue) { perdue487(boite); return false; }
    let encore = false; pose(`<p><b>${esc(t484('L’envoi s’est arrêté. Il reprendra là où il en était.'))}</b></p><p class="hint">${esc(SY.err)}</p><button type="button" class="btn p" id="re487">${esc(t484('Reprendre l’envoi'))}</button>${plus()}`);
    $('#re487').onclick = () => { encore = true; }; while (la() && !encore) await sleep(150);
  }
  return boite.isConnected && {vite};
}
const perdue487 = boite => { $('#vis484').hidden = true; boite.innerHTML = `<div class="env487"><p><b>${esc(t484('La copie en ligne a été supprimée. Vos livres sont toujours sur cet appareil.'))}</b></p><button type="button" class="btn g" data-remettre487>${esc(t484('Remettre ma bibliothèque en ligne'))}</button></div>`; };
async function inviter484(debut) {
  if (interdit464()) return; if (!syncOn() || !CH462.fam) return partager484();
  clearInterval(INV484.timer);
  fen462('Partager avec ma famille', `<p class="ok346" id="deb484" hidden>✔ ${esc(t484(debut || ''))}</p>
    <p class="gr484" id="vis484" hidden>${esc(t484('Avec l’appareil photo de l’autre téléphone, visez ce carré, puis touchez le lien.'))}</p>
    <div class="qrw346"><div id="qrBox346" class="qrb346"><span class="spin"></span></div></div><p class="hint ce484" id="reste484" role="status"></p>
    <p class="hint">${esc(t484('LibraID est déjà sur l’autre appareil ? Ouvrez-le et touchez « Rejoindre ma famille », puis visez le carré.'))}</p>
    <p class="hint">${esc(t484('La bibliothèque à ouvrir est sur l’autre appareil ?'))} <button type="button" class="btn s sm" id="jn346">${esc(t484('Viser son QR code'))}</button></p>
    <div class="btns"><button type="button" class="btn p" id="fin484">${esc(t462('Terminé'))}</button><button type="button" class="btn s" id="qrCopy346" disabled>${esc(t484('Copier le lien'))}</button></div>`);
  $('#fin484').onclick = () => { if (localStorage.getItem(INV484.NOTE) === '0') secours484(); else closeModal(); };
  modalExtraCleanup = () => clearInterval(INV484.timer);
  const boite = $('#qrBox346'), renouveler = t => { boite.innerHTML = `<div class="exp346"><p>${esc(t)}</p><button type="button" class="btn p" id="qrNew346">${esc(t484('Nouveau QR code'))}</button></div>`; $('#qrNew346').onclick = () => { INV484.garde = null; inviter484(); }; };
  const pret = await attendre487(boite); if (!pret) return; boite.innerHTML = '<span class="spin"></span>';
  $('#vis484').hidden = false; if (debut && !pret.vite) $('#deb484').hidden = false;
  const g = INV484.garde, repris = g && g.i === NU464.v.i && g.fin - Date.now() > 3 * 60000; let lien = repris ? g.lien : '', src = repris ? g.src : '';
  try { if (!repris) for (let k = 0; k < 4; k++) { lien = lien484(await deposer484()); src = await qrImg346(lien); if (await lisible346(src, lien)) break; } }
  catch (e) { if (boite.isConnected) NU464.perdue ? perdue487(boite) : renouveler(e.message); return; }
  const fin = repris ? g.fin : Date.now() + INV484.DUREE; if (!repris) INV484.garde = {i: NU464.v.i, lien, src, fin}; if (!boite.isConnected) return;
  boite.innerHTML = `<img id="qrImg346" src="${src}" alt="${esc(t484('QR code pour rejoindre la bibliothèque'))}">`;
  const cp = $('#qrCopy346'); cp.disabled = false; cp.onclick = async () => { try { await navigator.clipboard.writeText(lien); toast(t484('Lien copié. Il ouvre votre bibliothèque pendant 10 minutes : ne le donnez qu’à votre famille.'), 6000); } catch (e) { toast(t346('Copie impossible sur cet appareil.')); } };
  const tic = () => { const r = $('#reste484'), min = Math.ceil((fin - Date.now()) / 60000); if (!r || !boite.isConnected) return clearInterval(INV484.timer);
    if (min > 0) { const s = t484(min > 1 ? 'Valable encore {0} minutes.' : 'Valable encore une minute.').replace('{0}', min); if (r.textContent !== s) r.textContent = s; return; }
    clearInterval(INV484.timer); r.textContent = ''; cp.disabled = true; lien = ''; INV484.garde = null; renouveler(t484('QR code expiré.')); };
  tic(); INV484.timer = setInterval(tic, 1000);
}
/* le code de 25 caractères : utile seulement si tous les appareils sont perdus */
function secours484() {
  const f = CH462.fam; if (interdit464() || !f) return;
  fen462('Votre code de secours', `<p>${esc(t484('Il rouvre votre bibliothèque si vous perdez tous vos appareils. LibraID ne peut pas le retrouver : notez-le sur papier ou dans vos mots de passe.'))}</p>${code462(f.c)}
    <div class="btns"><button type="button" class="btn p" id="note484">${esc(t484('C’est noté'))}</button><button type="button" class="btn s" data-close>${esc(t484('Plus tard'))}</button></div>`);
  $('#note484').onclick = () => { localStorage.setItem(INV484.NOTE, '1'); closeModal(); pane346(); };
}

/* ---------- 2. Rejoindre ---------- */
async function rejoindre484(p, direct) {
  if (interdit464()) return; const u = unb64u346(p);
  if (NU464.v && NU464.v.i === hex484(u.slice(0, 16))) return toast(t484('Cet appareil fait déjà partie de cette bibliothèque familiale.'), 5000);
  const seul = !books.length && !NU464.v;
  fen462('Rejoindre ma famille', `<p class="gr484">${esc(t484('Vos livres, photos, lectures et prêts seront les mêmes sur tous les appareils de la famille.'))}</p>
    ${NU464.v ? `<p class="warn346">${esc(t484('Cet appareil quittera sa bibliothèque familiale actuelle.'))}</p>` : ''}${books.length ? `<p class="hint">${esc(t464('Les livres de cet appareil seront réunis avec ceux de la famille. Rien n’est effacé.'))}</p>` : ''}
    <div class="btns"><button type="button" class="btn p" id="ok484">${esc(t484('Rejoindre'))}</button><button type="button" class="btn s" data-close>${esc(t484('Annuler'))}</button></div>`);
  const b = $('#ok484'), go = async () => { b.disabled = true; dire462('Vérification…', true);
    try { const d = await lire484(p); await relier464(net462(d.k), '', d.f); } catch (e) { if (b.isConnected) { b.disabled = false; dire462(e.message); } else toast(e.message, 6000); } };
  b.onclick = go; if (direct && seul) go();   // QR code visé depuis LibraID : la demande est déjà claire
}
/* lien ouvert par l'appareil photo : attend la fin du premier lancement (âge, profil), sans limite de temps */
function boot484() {
  const p = invit484(location.hash); if (!p) return; INV484.recu = p;
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  if (typeof wDraw342 === 'function') wDraw342();
  const essai = () => { if (INV484.recu !== p) return; if (typeof books === 'undefined' || !DB.db || !AGE340.get() || document.querySelector('.a312,#age340,#pinAsk340,#pin337,#modal.on')) return setTimeout(essai, 400); INV484.recu = ''; rejoindre484(p); };
  setTimeout(essai, 800);
}
if (VENTE379) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot484); else boot484(); window.addEventListener('hashchange', boot484); }

/* ---------- 3. Où le trouver : menu « Plus » ---------- */
if (VENTE379) { const o = openMore325; openMore325 = function () { const r = o.apply(this, arguments), s = $('#mo325Save');
  if (s && !kid337() && !noc340() && !document.documentElement.classList.contains('ex444')) {
    s.insertAdjacentHTML('beforebegin', sheetBtn29('mo484Fam', '', t484('Ma famille'), t484('La même bibliothèque sur tous vos appareils')));
    const b = $('#mo484Fam'); b.querySelector('.si').innerHTML = I424('family'); b.onclick = () => { closeModal(); famille484(); }; }
  return r; }; }
/* partager ses livres, ou rejoindre ceux de la famille ; appareil encore vide : rejoindre d'abord */
function famille484() {
  if (interdit464()) return; const on = syncOn(), vide = !on && !books.length;
  const P = `<button type="button" class="btn ${vide ? 's' : 'g'}" data-partager484>${I424('family')} ${esc(t484('Partager avec ma famille'))}</button><span class="hint">${esc(t484(on ? 'Affiche le QR code à viser avec l’autre appareil.' : vide ? 'Cet appareil n’a encore aucun livre.' : 'Votre bibliothèque est sur cet appareil.'))}</span>`,
    R = `<button type="button" class="btn ${on ? 's' : vide ? 'g' : 'p'}" id="jn346">${I424('cam')} ${esc(t484(on ? 'Rejoindre une autre bibliothèque' : 'Rejoindre ma famille'))}</button><span class="hint">${esc(t484(on ? 'Pour viser le QR code d’un autre appareil.' : 'La bibliothèque est déjà sur un autre appareil.'))}</span>`;
  fen462('Ma famille', `${on ? `<p class="ok346">✔ ${esc(t484('Cet appareil est relié à une bibliothèque familiale.'))}</p>` : ''}<p class="gr484">${esc(t484('Vos livres, photos, lectures et prêts seront les mêmes sur tous les appareils de la famille.'))}</p>
    <div class="ch484">${vide ? R + P : P + R}</div>`);
}
document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-partager484],[data-secours484]'); if (b) b.dataset.partager484 !== undefined ? partager484() : secours484(); });
{ const s = document.createElement('style'); s.id = 'css484'; s.textContent = `.gr484{font-size:1.0625rem;line-height:1.45}.ce484{text-align:center;min-height:1.3em}
.env487{display:grid;gap:10px;justify-items:center;text-align:center;padding:14px 6px;color:#14213d}.env487 .hint{color:#4a5266}.env487 .btn.s{background:#fff;color:#14213d;border:1px solid #8a93a8}.env487 p{margin:0}.env487 progress{width:min(100%,280px);height:12px;accent-color:var(--gold2)}.env487 .btn{min-height:44px}
.ch484{display:grid;gap:6px}.ch484 .btn{min-height:52px;justify-content:center}.ch484 .hint{margin:0 0 12px;text-align:center}
#pJoin346 .sec484{flex:1 1 100%;margin:0;padding:10px 12px;border:1px solid var(--gold2);border-radius:10px;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}`; document.head.appendChild(s); }
