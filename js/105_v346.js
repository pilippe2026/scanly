/* =====================================================================
   SCANIBOOK V3.46 – REJOINDRE LA BIBLIOTHÈQUE FAMILIALE (QR code)
   But : relier un nouvel appareil à la synchronisation GitHub sans retaper le pseudo, le dépôt
   ni le jeton d'accès.
   1. Appareil déjà relié : Paramètres › Sauvegarde et synchronisation › « 📱 Ajouter un appareil (QR code) »
      (#qr346). La fenêtre montre un QR code et un code à 6 chiffres, valables 10 minutes.
      - Le QR code est un lien vers l'application : …/#j346=<données chiffrées>. La partie après « # »
        n'est jamais envoyée au serveur.
      - Données = {o: pseudo, r: dépôt, t: jeton, k: code familial (V4.62), e: expiration (ms), f: nom de l'appareil}, chiffrées
        en AES-GCM avec une clé tirée du code à 6 chiffres (PBKDF2-SHA-256, 150 000 tours, sel au hasard).
        Sans le code, le QR code seul ne donne pas le jeton.
      - Avertissement : le QR code + le code donnent l'accès à la bibliothèque. Ne pas le photographier
        ni l'envoyer. L'expiration de 10 minutes est vérifiée par l'application : elle évite qu'une vieille
        image serve par erreur, mais ne remplace pas un jeton GitHub à date d'expiration. Si quelqu'un d'autre
        a pu voir les deux : régénérer le jeton sur GitHub.
      - La fenêtre se ferme → QR et code oubliés. Au bout de 10 minutes le QR code est masqué.
   2. Nouvel appareil : accueil (bibliothèque vide) « Déjà SCANIBOOK sur un autre appareil ? » ou
      Paramètres › « 📷 Rejoindre une bibliothèque (QR code) » (#jn346) → caméra DANS l'application
      (nécessaire sur iPhone : l'application installée sur l'écran d'accueil n'a pas les mêmes données
      que Safari), « Photo du QR code… », ou coller le lien. Puis le code à 6 chiffres et le nom de
      l'appareil → réglages enregistrés, puis syncNow() : bibliothèque vide = récupérée ; sinon les deux
      sont fusionnées livre par livre (V3.11).
      Le lien ouvert directement (appareil photo de l'ordinateur ou d'Android) fait la même chose (boot346).
   3. Moins de 15 ans sans accord parental (V3.40, noc340) : ni QR code ni ralliement.
   ===================================================================== */
'use strict';
const t346 = s => (typeof T28 === 'function' ? T28(s) : s);
const J346 = {ttl: 10 * 60 * 1000, iter: 150000, timer: 0, data: null};

/* ---------- chiffrement ---------- */
const b64u346 = u => { let s = ''; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u346 = s => { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
async function key346(code, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(code)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name: 'PBKDF2', salt, iterations: J346.iter, hash: 'SHA-256'}, base, {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']);
}
function code346() { const a = new Uint32Array(1); crypto.getRandomValues(a); return String(a[0] % 1000000).padStart(6, '0'); }
async function seal346(obj, code) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, await key346(code, salt), new TextEncoder().encode(JSON.stringify(obj))));
  const all = new Uint8Array(28 + ct.length); all.set(salt, 0); all.set(iv, 16); all.set(ct, 28); return b64u346(all);
}
async function open346(payload, code) {
  const all = unb64u346(payload); if (all.length < 45) throw new Error('court');
  const pt = await crypto.subtle.decrypt({name: 'AES-GCM', iv: all.slice(16, 28)}, await key346(code, all.slice(0, 16)), all.slice(28));
  return JSON.parse(new TextDecoder().decode(pt));
}
const link346 = p => (VENTE379 && EDITION400.serveur ? EDITION400.serveur + '/' : location.origin + location.pathname) + '#j346=' + p;
/* lien complet, texte du QR ou simple charge utile → charge utile */
function payload346(text) { const s = String(text || '').trim(), m = s.match(/[#&?]j346=([A-Za-z0-9_-]{40,})/); if (m) return m[1]; return /^[A-Za-z0-9_-]{60,}$/.test(s) ? s : ''; }

/* ---------- QR code (encodeur ZXing déjà fourni pour les codes-barres, chargé à la demande) ---------- */
async function qrImg346(text) { // V3.62 : niveau L (écran net) = cases plus grandes, plus faciles à lire
  const Z = await loadZX79(), q = Z.QRCodeEncoder.encode(text, Z.QRCodeDecoderErrorCorrectionLevel.L), m = q.getMatrix(), n = m.getWidth(), quiet = 4, sc = Math.max(4, Math.ceil(400 / (n + 2 * quiet)));
  const c = document.createElement('canvas'); c.width = c.height = (n + 2 * quiet) * sc; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m.get(x, y) === 1) g.fillRect((x + quiet) * sc, (y + quiet) * sc, sc, sc);
  return c.toDataURL('image/png');
}

/* V4.26 : selon le tirage du chiffrement, environ un QR code sur six n'était pas relu par notre lecteur (iPhone, photo ou caméra).
   On le relit donc avant de l'afficher, avec les deux réglages ; s'il échoue, share346 en refait un (nouveau sel, même code). */
async function lisible346(src, text) {
  try { const img = new Image(); img.src = src; await img.decode();
    for (const o of [{hard: false, max: 900, multi: 1}, {hard: true, max: 1600, multi: 4}]) if (!(await zxDecode79(img, {formats: ['qr_code'], ...o})).some(c => c.rawValue === text)) return false;
    return true; } catch (e) { return false; }
}

/* ---------- 1. Appareil déjà relié : montrer le QR code ---------- */
async function share346() {
  if (VENTE379) return syncOn() ? inviter484() : partager484();   // V4.84 : invitation sans code à taper
  if (typeof noc340 === 'function' && noc340()) return toast(t346('Synchronisation coupée : il faut d’abord l’accord d’un parent (Paramètres › Confidentialité et sécurité).'), 5000);
  if (!syncOn()) return toast(t346(VENTE379 ? 'Créez d’abord votre bibliothèque familiale (Paramètres › Sauvegarde et synchronisation).' : 'Reliez d’abord cet appareil à GitHub (Paramètres › Synchronisation).'), 5000);
  clearInterval(J346.timer);
  const code = code346(), exp = Date.now() + J346.ttl;
  openModal(`<div class="dhead"><h3>${esc(t346('Ajouter un appareil à la bibliothèque'))}</h3><button class="x" data-close aria-label="${esc(t346('Fermer'))}">×</button></div><div class="mbody qr346">
    <p class="warn346" role="alert">⚠︎ ${esc(t346(VENTE379 ? 'Ce QR code et ce code donnent l’accès à votre bibliothèque familiale. Montrez-les seulement à un appareil de la famille : ne les photographiez pas, ne les envoyez pas.' : 'Ce QR code et ce code donnent l’accès à votre bibliothèque GitHub. Montrez-les seulement à un appareil de la famille : ne les photographiez pas, ne les envoyez pas.'))}</p>
    <ol class="ol346"><li>${esc(t346('Sur l’autre appareil, ouvrez LibraID : à l’accueil « Déjà LibraID sur un autre appareil ? », ou Paramètres › Sauvegarde et synchronisation › « Rejoindre une bibliothèque ».'))}</li>
      <li>${esc(t346('Visez ce QR code, puis tapez le code à 6 chiffres.'))}</li></ol>
    <div class="qrw346"><div id="qrBox346" class="qrb346"><span class="spin"></span></div>
      <div class="cd346"><span>${esc(t346('Code'))}</span><b id="qrCode346" data-no-i18n>${code.slice(0, 3)} ${code.slice(3)}</b><small id="qrLeft346"></small></div></div>
    <div class="btns"><button type="button" class="btn s" id="qrCopy346">${esc(t346('Copier le lien (ordinateur sans caméra)'))}</button><button type="button" class="btn s" data-close>${esc(t346('Terminé'))}</button></div>
    <p class="hint">${esc(t346(VENTE379 ? 'Valable 10 minutes. Fermer cette fenêtre efface le QR code.' : 'Valable 10 minutes. Fermer cette fenêtre efface le QR code. Si quelqu’un d’autre a pu voir le QR code et le code, créez un nouveau jeton sur GitHub et remplacez-le dans les Paramètres.'))}${typeof tokenWarn26 === 'function' ? tokenWarn26() : ''}</p></div>`, 'sm');
  let payload = '';
  try { const data = VENTE379 ? {n: 1, k: CH462.fam && CH462.fam.c, e: exp, f: SY.device} : {o: SY.owner, r: SY.repo, t: SY.token, e: exp, f: SY.device, x: Math.floor((+localStorage.getItem('scanly_ghexp362') || 0) / 864e5) || undefined, k: CH462.fam ? CH462.fam.c : undefined}; let src = '';
    for (let k = 0; k < 8; k++) { payload = await seal346(data, code); src = await qrImg346(link346(payload)); if (await lisible346(src, link346(payload))) break; } // V4.26
    const box = document.getElementById('qrBox346'); if (!box) return;
    box.innerHTML = `<img id="qrImg346" src="${src}" alt="${esc(t346('QR code pour rejoindre la bibliothèque'))}">`; }
  catch (e) { const box = document.getElementById('qrBox346'); if (box) box.textContent = t346('Le QR code n’a pas pu être créé.') + ' ' + (e.message || ''); return; }
  J346.data = {exp, code};
  const cp = document.getElementById('qrCopy346');
  if (cp) cp.addEventListener('click', async () => { try { await navigator.clipboard.writeText(link346(payload)); toast(t346('Lien copié. Collez-le sur l’autre appareil, puis tapez le code. Ne l’envoyez pas par message.'), 6000); } catch (e) { toast(t346('Copie impossible sur cet appareil.')); } });
  const tick = () => { const left = exp - Date.now(), el = document.getElementById('qrLeft346');
    if (!el) { clearInterval(J346.timer); J346.data = null; return; }
    if (left <= 0) { clearInterval(J346.timer); J346.data = null; payload = '';
      const box = document.getElementById('qrBox346'), cd = document.getElementById('qrCode346');
      if (box) box.innerHTML = `<div class="exp346"><p>${esc(t346('QR code expiré.'))}</p><button type="button" class="btn p" id="qrNew346">${esc(t346('Nouveau QR code'))}</button></div>`;
      if (cd) cd.textContent = '— — —'; if (cp) cp.disabled = true; el.textContent = '';
      const nb = document.getElementById('qrNew346'); if (nb) nb.addEventListener('click', share346); return; }
    const m = Math.floor(left / 60000), s = Math.floor(left / 1000) % 60; el.textContent = t346('expire dans') + ` ${m}:${String(s).padStart(2, '0')}`; };
  tick(); J346.timer = setInterval(tick, 1000);
  modalExtraCleanup = () => { clearInterval(J346.timer); J346.data = null; };
}

/* ---------- 2. Nouvel appareil : lire le QR code ---------- */
function join346(pre) {
  if (exemple444()) return; // V4.47 : bibliothèque d'exemple
  if (typeof noc340 === 'function' && noc340()) return toast(t346('Synchronisation coupée : il faut d’abord l’accord d’un parent (Paramètres › Confidentialité et sécurité).'), 5000);
  if (invit484(pre)) return rejoindre484(invit484(pre));   // V4.84
  const P = {payload: payload346(pre), done: false};
  openModal(`<div class="dhead"><h3>${esc(t346(VENTE379 ? 'Rejoindre ma famille' : 'Rejoindre la bibliothèque familiale'))}</h3><button class="x" data-close aria-label="${esc(t346('Fermer'))}">×</button></div><div class="mbody jn346">
    <div id="jnScan346">
      <p class="hint">${esc(t346(VENTE379 ? 'Sur l’appareil qui a déjà la bibliothèque, touchez Plus › « Partager avec ma famille ». Visez ensuite le QR code avec cet appareil.' : 'Sur l’appareil qui a déjà la bibliothèque : Paramètres › Sauvegarde et synchronisation › « Ajouter un appareil (QR code) ». Visez ensuite le QR code avec cet appareil.'))}</p>
      <div class="cam346"><video id="jnVid346" playsinline muted autoplay></video><div id="jnOff346" class="off346"><span class="spin"></span></div><div class="aim346" aria-hidden="true"></div></div>
      <div class="btns"><label class="btn s" for="jnFile346">${esc(t346('Photo du QR code…'))}</label><input type="file" id="jnFile346" accept="image/*" hidden></div>
      <label class="l" for="jnLink346">${esc(t346('Ou collez le lien copié sur l’autre appareil'))}</label><input class="fld" id="jnLink346" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="https://…#j346=…">
      ${VENTE379 ? `<div class="btns"><button type="button" class="btn s" data-saisir464>${esc(t346('Taper le code de secours'))}</button></div>` : ''}
    </div>
    <div id="jnCode346" hidden>
      <p class="ok346">✔ ${esc(t346('QR code lu.'))}</p>
      <label class="l" for="jnPin346">${esc(t346('Code à 6 chiffres affiché sous le QR code'))}</label>
      <input class="fld pin346" id="jnPin346" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="000 000">
      <label class="l" for="jnDev346">${esc(t346('Nom de cet appareil'))}</label><input class="fld" id="jnDev346" value="${esc(SY.device)}">
      <div class="btns"><button type="button" class="btn p" id="jnGo346">${esc(t346('Rejoindre'))}</button></div>
    </div>
    <p class="msg346" id="jnMsg346" role="status" aria-live="polite"></p></div>`, 'sm');
  const msg = t => { const m = document.getElementById('jnMsg346'); if (m) m.textContent = t; };
  const lu = x => invit484(x) || payload346(x), got = text => { const i = invit484(text); if (i) { stopCam(); P.payload = i; rejoindre484(i, true); return true; } const p = payload346(text); if (!p) { msg(t346('Ce n’est pas un QR code LibraID pour rejoindre une bibliothèque.')); return false; }
    P.payload = p; stopCam(); const a = document.getElementById('jnScan346'), b = document.getElementById('jnCode346'); if (a) a.hidden = true; if (b) b.hidden = false; msg('');
    setTimeout(() => { const i = document.getElementById('jnPin346'); if (i) i.focus(); }, 50); return true; };
  if (P.payload) got(P.payload);
  else live79('jnVid346', 'jnOff346', () => !P.payload && !!document.getElementById('jnVid346'), codes => { const c = codes.find(x => lu(x.rawValue)); if (c) got(c.rawValue); }, ['qr_code']);
  const f = document.getElementById('jnFile346');
  if (f) f.addEventListener('change', async () => { const file = f.files && f.files[0]; if (!file) return; msg(t346('Lecture…'));
    try { const img = new Image(), u = URL.createObjectURL(file); img.src = u; await img.decode();
      const r = await detect79(img, {photo: true, formats: ['qr_code']}); URL.revokeObjectURL(u);
      const c = r.find(x => lu(x.rawValue)); if (!c || !got(c.rawValue)) msg(t346('Aucun QR code LibraID trouvé sur cette photo.')); }
    catch (e) { msg(t346('Aucun QR code LibraID trouvé sur cette photo.')); } });
  const ln = document.getElementById('jnLink346'); if (ln) ln.addEventListener('input', () => { if (lu(ln.value)) got(ln.value); });
  const go = async () => {
    if (P.done) return; const pin = (document.getElementById('jnPin346')?.value || '').replace(/\D/g, '');
    if (pin.length !== 6) return msg(t346('Tapez les 6 chiffres du code.'));
    msg(t346('Vérification…')); let d;
    try { d = await open346(P.payload, pin); } catch (e) { return msg(t346('Code incorrect. Vérifiez les 6 chiffres affichés sous le QR code.')); }
    if (d && !!d.n !== VENTE379) return msg(t346('Ce QR code vient d’une autre édition de LibraID : ouvrez la même adresse sur les deux appareils.'));   // V4.64
    if (!d || (VENTE379 ? !d.k : !d.o || !d.t)) return msg(t346('Ce QR code est incomplet. Créez-en un nouveau.'));
    if (!(d.e > Date.now() - 2 * 60 * 1000)) return msg(t346('Ce QR code a expiré. Créez-en un nouveau sur l’autre appareil.'));
    const dev = (document.getElementById('jnDev346')?.value || '').trim();
    if (VENTE379) { try { await relier464(net462(d.k), dev, d.f); } catch (e) { msg(e.message); } return; }   // V4.64
    P.done = true;
    localStorage.setItem('scanly_gh_owner', d.o); localStorage.setItem('scanly_gh_repo', d.r || 'scanly-data'); localStorage.setItem('scanly_gh_token', d.t);
    if (d.x > 0) localStorage.setItem('scanly_ghexp362', String(d.x * 864e5)); else localStorage.removeItem('scanly_ghexp362'); // V3.62 : fin de validité de la clé
    if (dev) localStorage.setItem('scanly_device', dev); localStorage.setItem('scanly_sync_auto', '1'); localStorage.setItem('scanly_join346', JSON.stringify({date: Date.now(), from: d.f || ''}));
    CH462.fam = d.k ? {c: net462(d.k), r: CH462.repo} : null; // V4.62 : code familial de CETTE bibliothèque
    SY.branch = null; syncPill(); closeModal();
    toast(t346('Appareil relié à la bibliothèque familiale') + (d.f ? ' (' + d.f + ')' : '') + '. ' + t346('Récupération en cours…'), 6000);
    try { await syncNow(); } catch (e) {}
  };
  const gb = document.getElementById('jnGo346'); if (gb) gb.addEventListener('click', go);
  const pi = document.getElementById('jnPin346'); if (pi) pi.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
}

/* ---------- 3. Bouton dans Paramètres (#pJoin346, rempli par bindSyncSettings) ---------- */
function pane346() {
  const el = document.getElementById('pJoin346'); if (!el) return;
  const on = syncOn(); if (VENTE379) return void (el.innerHTML = pane464(on));
  el.innerHTML = on
    ? `<button type="button" class="btn g" id="qr346">${I424('phone')} ${esc(t346('Ajouter un appareil (QR code)'))}</button><span class="hint">${esc(t346('Reliez un autre appareil sans retaper le jeton : il lit ce QR code.'))}</span>`
    : `<button type="button" class="btn g" id="su362">${I424('compass')} ${esc(t346('Relier cet appareil (pas à pas)'))}</button><span class="hint">${esc(t346('Premier appareil de la famille : trois étapes guidées, une seule fois.'))}</span><button type="button" class="btn p" id="jn346">${I424('cam')} ${esc(t346('Rejoindre une bibliothèque (QR code)'))}</button><span class="hint">${esc(t346('Un autre appareil a déjà la bibliothèque ? Lisez son QR code au lieu de saisir le jeton.'))}</span>`;
}
document.addEventListener('click', e => { const t = e.target && e.target.closest && e.target.closest('#qr346,#jn346'); if (!t) return; if (t.id === 'qr346') share346(); else join346(); });

/* ---------- 4. Lien ouvert directement (…#j346=…) ---------- */
function boot346() {
  const p = payload346(location.hash); if (!p) return;
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  let n = 0; const tryOpen = () => { if (n++ > 60) return; if (typeof books === 'undefined' || !DB.db || document.querySelector('#age340,#pinAsk340,#pin337,#modal.on')) return setTimeout(tryOpen, 500); join346(p); };
  setTimeout(tryOpen, 800);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot346); else boot346();
window.addEventListener('hashchange', boot346); // application déjà ouverte quand le lien arrive

/* ---------- Styles ---------- */
(function css346() { if (document.getElementById('css346')) return; const st = document.createElement('style'); st.id = 'css346';
  st.textContent = `
html.noc340 #pJoin346,html.noc340 #wjoin346,html.kid337 #wjoin346{display:none!important}
#pJoin346{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;margin:10px 0 4px}#pJoin346 .btn{min-height:44px}#pJoin346 .hint{margin:0;flex:1 1 220px}
.warn346{margin:0 0 10px;padding:10px 12px;border-radius:10px;background:rgba(192,57,43,.1);border:1px solid rgba(192,57,43,.45);font-size:.875rem;line-height:1.45;font-weight:600}
.ol346{margin:0 0 10px;padding-left:1.3em;font-size:.875rem;line-height:1.45}
.qrw346{display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:center;margin:6px 0 10px}
.qrb346{width:min(70vw,260px);aspect-ratio:1;display:flex;align-items:center;justify-content:center;background:#fff;border-radius:12px;padding:4px}
.qrb346 img{width:100%;height:100%;image-rendering:pixelated;display:block}
.exp346{text-align:center;color:#0B1F44;padding:10px}.exp346 p{margin:0 0 10px;font-weight:600}
.cd346{display:grid;gap:4px;text-align:center}.cd346 span{font-size:.8125rem;opacity:.75}.cd346 b{font-size:2rem;letter-spacing:.12em;font-variant-numeric:tabular-nums}.cd346 small{font-size:.8125rem;opacity:.8}
.cam346{position:relative;width:100%;max-width:360px;aspect-ratio:1;margin:8px auto;background:#000;border-radius:12px;overflow:hidden}
.cam346 video{width:100%;height:100%;object-fit:cover;display:block}
.off346{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;text-align:center;padding:16px;font-size:.875rem}
.aim346{position:absolute;inset:18%;border:3px solid rgba(255,255,255,.85);border-radius:14px;box-shadow:0 0 0 2px rgba(0,0,0,.25)}
.jn346 .l{display:block;margin-top:10px}.pin346{font-size:1.5rem;letter-spacing:.25em;text-align:center}
.ok346{margin:0 0 6px;font-weight:600;color:var(--ok,#2e7d32)}.msg346{min-height:1.2em;margin:8px 0 0;font-weight:600}
.wjoin346{border-style:solid;opacity:.92}`;
  document.head.appendChild(st); })();

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') sujet51('save', {k346: true, v: ['3.46'], t: 'Ajouter un appareil par QR code', s: 'Rejoindre la bibliothèque familiale sans retaper le jeton',
  kw: 'qr code qrcode rejoindre famille appareil ajouter synchronisation jeton github telephone tablette ordinateur relier',
  steps: [
    {x: 'Sur l’appareil déjà relié : Paramètres › Sauvegarde et synchronisation › « Ajouter un appareil (QR code) ». Un QR code et un code à 6 chiffres s’affichent pendant 10 minutes.',
      prep: () => (typeof settings51 === 'function' ? settings51('#pJoin346') : null), sel: ['#pJoin346', '#mbox']},
    {x: 'Sur le nouvel appareil : à l’accueil « Déjà LibraID sur un autre appareil ? », ou Paramètres › « Rejoindre une bibliothèque ». Visez le QR code, tapez le code : la bibliothèque arrive toute seule.'},
    {x: 'Sécurité : le QR code contient l’accès à votre dépôt GitHub, protégé par le code à 6 chiffres. Ne le photographiez pas et ne l’envoyez pas. Si quelqu’un d’autre a pu voir les deux, créez un nouveau jeton sur GitHub.'}]}, true);
