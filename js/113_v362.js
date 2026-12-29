/* =====================================================================
   SCANIBOOK V3.62 – FAMILLE SANS CASSE-TÊTE GITHUB
   Relier le PREMIER appareil demandait de créer un dépôt, un jeton, puis de recopier pseudo, dépôt et jeton.
   Assistant setup362() en 3 étapes, chacune avec un lien GitHub déjà rempli :
     1. compte GitHub (gratuit) ;
     2. rangement privé : github.com/new?name=scanly-data&visibility=private… ;
     3. clé d'accès : settings/personal-access-tokens/new?contents=write&expires_in=366…, puis on la colle ici.
   check362 trouve seul le pseudo (GET /user) et le dépôt, REFUSE un dépôt public ou une clé « classique », vérifie le droit
   d'écriture, puis lance syncNow(). Ensuite : QR code (V3.46) pour les autres appareils.
   L'étape en cours est gardée (scanly_setup362) : on quitte l'application pour aller sur GitHub.
   Expiration : GitHub ne la donne pas à une page web ; on garde la date de création + 366 jours (scanly_ghexp362),
   transmise par le QR code. Rappel 21 jours avant, et bouton « Renouveler la clé d'accès ».
   Les champs manuels restent dans « Réglages manuels » (fold362, appelé par regroup97).
   ===================================================================== */
'use strict';
const t362 = s => (typeof T28 === 'function' ? T28(s) : s);
const S362 = {REPO: 'scanly-data', DAYS: 366, WARN: 21, KEY: 'scanly_setup362', EXP: 'scanly_ghexp362', busy: false};
const repo362 = () => SY.repo || S362.REPO;
const url362 = {
  signup: () => 'https://github.com/signup',
  repo: () => 'https://github.com/new?' + new URLSearchParams({name: repo362(), owner: '@me', visibility: 'private', description: 'Données LibraID (privé)'}),
  token: () => 'https://github.com/settings/personal-access-tokens/new?' + new URLSearchParams({name: 'LibraID', description: 'Synchronisation LibraID', contents: 'write', expires_in: String(S362.DAYS), ...(SY.owner ? {target_name: SY.owner} : {})})
};

/* ---------- vérification de la clé ---------- */
async function api362(path, token, method = 'GET', body) {
  let r; try { r = await fetch('https://api.github.com' + path, {method, cache: 'no-store', headers: {Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? {'Content-Type': 'application/json'} : {})}, body: body ? JSON.stringify(body) : undefined}); }
  catch (e) { throw Object.assign(new Error(t362('GitHub ne répond pas : vérifiez la connexion internet, puis réessayez.')), {code: 'net'}); }
  let d = null; try { d = await r.json(); } catch (e) {} return {s: r.status, ok: r.ok, d};
}
const fail362 = (code, msg) => { throw Object.assign(new Error(t362(msg)), {code}); };
/* renvoie {owner, repo} ; ne change aucun réglage */
async function check362(token, owner) {
  if (/^gh[ops]_/.test(token)) fail362('classic', 'Cette clé est de l’ancien type : elle ouvrirait tous vos dépôts. Utilisez le bouton « Créer la clé » ci-dessus.');
  if (!/^github_pat_\w{20,}$/.test(token)) fail362('format', 'Ce n’est pas une clé GitHub : elle commence par « github_pat_ ». Copiez-la en entier.');
  const u = await api362('/user', token);
  if (u.s === 401) fail362('token', 'GitHub refuse cette clé : elle est incomplète ou expirée. Copiez-la de nouveau, ou créez-en une autre.');
  const me = owner || (u.ok && u.d && u.d.login) || ''; if (!me) fail362('owner', 'Pseudo GitHub introuvable : passez par « Réglages manuels ».');
  const name = repo362(), r = await api362(`/repos/${encodeURIComponent(me)}/${encodeURIComponent(name)}`, token);
  if (r.s === 404) fail362('repo', 'La clé fonctionne, mais elle n’ouvre pas le rangement. Vérifiez qu’il est créé (étape 2) et choisi dans la clé : « Only select repositories » › scanly-data.');
  if (!r.ok) fail362('other', 'GitHub a refusé la demande. Réessayez dans quelques minutes.');
  if (r.d.private !== true) fail362('public', 'Ce rangement est PUBLIC : tout le monde pourrait voir vos livres. Rendez-le privé sur GitHub (Settings › General › Change visibility), puis réessayez.');
  // droit d'écriture : petit fichier d'accueil si le dépôt est vide (le même que syncPush), sinon un objet isolé sans effet
  const base = `/repos/${encodeURIComponent(r.d.owner?.login || me)}/${encodeURIComponent(r.d.name || name)}`, h = await api362(`${base}/git/ref/heads/${r.d.default_branch || 'main'}`, token);
  const w = h.ok ? await api362(base + '/git/blobs', token, 'POST', {content: 'LibraID', encoding: 'utf-8'})
    : await api362(`${base}/contents/${DIR}/LISEZMOI.md`, token, 'PUT', {message: 'SCANLY : création du stockage', content: b64utf8('Stockage des données SCANLY (ne pas modifier à la main).\n')});
  if (w.s === 403 || w.s === 404) fail362('write', 'La clé peut lire mais pas écrire. Recréez-la en gardant « Contents : Read and write ».');
  if (!w.ok) fail362('other', 'GitHub a refusé la demande. Réessayez dans quelques minutes.');
  return {owner: r.d.owner?.login || me, repo: r.d.name || name};
}

/* ---------- assistant ---------- */
function setup362(step) {
  if (typeof noc340 === 'function' && noc340()) return toast(t362('Synchronisation coupée : il faut d’abord l’accord d’un parent (Paramètres › Confidentialité et sécurité).'), 5000);
  const renew = step === 'renew'; let n = renew ? 3 : +step || +localStorage.getItem(S362.KEY) || 1; n = Math.min(3, Math.max(1, n));
  if (!renew) try { localStorage.setItem(S362.KEY, String(n)); } catch (e) {}
  const link = (k, txt) => `<a class="btn p" href="${esc(url362[k]())}" target="_blank" rel="noopener noreferrer" data-lk362="${k}">${esc(t362(txt))} ↗</a>`;
  const li = L => `<ol class="ol346">${L.map(x => `<li>${esc(t362(x))}</li>`).join('')}</ol>`;
  const body = {
    1: () => `<h4>${esc(t362('Un compte GitHub (gratuit)'))}</h4><p class="hint">${esc(t362('Votre bibliothèque sera rangée dans un espace privé à vous, sur GitHub. Un seul compte suffit pour toute la famille.'))}</p>
      <div class="btns">${link('signup', 'Créer un compte')}<button type="button" class="btn p" data-go362="2">${esc(t362('J’ai un compte'))}</button></div>
      <p class="hint">${esc(t362('Un autre appareil a déjà la bibliothèque ? N’allez pas plus loin : lisez son QR code.'))} <button type="button" class="lnk" data-go362="join">${esc(t362('Rejoindre une bibliothèque (QR code)'))}</button></p>`,
    2: () => `<h4>${esc(t362('Le rangement privé'))}</h4>${li(['Touchez le bouton : la page GitHub s’ouvre, déjà remplie. Connectez-vous si besoin.', 'Vérifiez que « Private » est coché, puis touchez « Create repository » en bas.', 'Revenez ici.'])}
      <div class="btns">${link('repo', 'Créer le rangement')}<button type="button" class="btn s" data-go362="3">${esc(t362('C’est fait, continuer'))}</button></div>`,
    3: () => `<h4>${esc(t362(renew ? 'Renouveler la clé d’accès' : 'La clé d’accès'))}</h4>${li(['Touchez le bouton : la page GitHub s’ouvre, presque remplie.', 'Dans « Repository access », choisissez « Only select repositories », puis scanly-data.', 'Touchez « Generate token » en bas, puis copiez la clé (github_pat_…).', 'Revenez ici et collez-la.'])}
      <div class="btns">${link('token', 'Créer la clé')}</div>
      <label class="l" for="k362">${esc(t362('Collez la clé ici'))}</label><div class="paste362"><input class="fld" id="k362" type="password" placeholder="github_pat_…" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">${navigator.clipboard && navigator.clipboard.readText ? `<button type="button" class="btn s" data-go362="paste">${esc(t362('Coller'))}</button>` : ''}</div>
      <div class="btns"><button type="button" class="btn g" id="ok362">${esc(t362('Vérifier et relier'))}</button></div>
      <p class="hint">${esc(t362('La clé reste sur cet appareil. Elle n’ouvre que ce rangement, pendant un an.'))}</p>`
  }[n]();
  openModal(`<div class="dhead"><h3>${esc(t362('Relier cet appareil'))}</h3><button class="x" data-close aria-label="${esc(t362('Fermer'))}">×</button></div><div class="mbody set362" data-step="${n}">
    ${renew ? '' : `<div class="st362" role="group" aria-label="${esc(t362('Étapes'))}">${[1, 2, 3].map(i => `<button type="button" class="${i === n ? 'on' : i < n ? 'ok' : ''}" data-go362="${i}" ${i === n ? 'aria-current="step"' : ''}>${i < n ? '✓' : i}</button>`).join('')}</div>`}
    ${body}<p class="msg346" id="m362" role="status" aria-live="polite"></p></div>`, 'sm');
  const box = $('#mbox .set362'), msg = t => { const m = $('#m362'); if (m) m.innerHTML = t; };
  const go = async () => { if (S362.busy) return; const tok = ($('#k362').value || '').replace(/\s/g, ''); if (!tok) return msg(esc(t362('Collez d’abord la clé.')));
    S362.busy = true; $('#ok362').disabled = true; msg('<span class="spin"></span> ' + esc(t362('Vérification…')));
    try { const c = await check362(tok, renew ? SY.owner : ''); save362(tok, c); if (box.isConnected) done362(renew); if (!renew || SY.err || SY.dirty) await syncNow(); }
    catch (e) { msg('⚠︎ ' + esc(e.message)); const b = $('#ok362'); if (b) b.disabled = false; }
    finally { S362.busy = false; } };
  box.addEventListener('click', async e => {
    if (e.target.closest('#ok362')) return go();
    const b = e.target.closest('[data-go362]'); if (!b) return; const v = b.dataset.go362;
    if (v === 'join') return join346();
    if (v === 'paste') { try { $('#k362').value = (await navigator.clipboard.readText()).trim(); go(); } catch (er) { $('#k362').focus(); msg(esc(t362('Collez avec un appui long dans la case.'))); } return; }
    setup362(+v); });
  const k = $('#k362'); if (k) k.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
}
function save362(tok, c) {
  const ls = localStorage; if (ls.getItem('scanly_gh_owner') !== c.owner || (ls.getItem('scanly_gh_repo') || S362.REPO) !== c.repo) ls.removeItem('scanly_sync_last'); // autre rangement : repartir de zéro
  ls.setItem('scanly_gh_owner', c.owner); ls.setItem('scanly_gh_repo', c.repo); ls.setItem('scanly_gh_token', tok); ls.setItem('scanly_sync_auto', '1');
  ls.setItem(S362.EXP, String(Date.now() + S362.DAYS * 864e5)); ls.removeItem('scanly_expsnooze362'); ls.removeItem(S362.KEY); SY.branch = null; SY.private = true; syncPill();
}
function done362(renew) {
  openModal(`<div class="dhead"><h3>${esc(t362(renew ? 'Clé renouvelée' : 'Appareil relié'))}</h3><button class="x" data-close aria-label="${esc(t362('Fermer'))}">×</button></div><div class="mbody set362" data-step="done">
    <p class="ok346">✔ ${esc(t362(renew ? 'La nouvelle clé fonctionne.' : 'C’est fait. Votre bibliothèque se synchronise toute seule à partir de maintenant.'))}</p>
    <p class="hint">${esc(t362(renew ? 'Vos autres appareils utilisent encore l’ancienne clé : montrez-leur ce QR code pour la remplacer.' : 'Pour les autres appareils de la famille, rien à refaire sur GitHub : ils lisent un QR code.'))}</p>
    <div class="btns"><button type="button" class="btn p" id="qr346">${I424('phone')} ${esc(t362('Ajouter un appareil (QR code)'))}</button>${renew || CH462.fam ? '' : `<button type="button" class="btn g" data-act462>${esc(t362('Chiffrer la copie en ligne'))}</button>`}<button type="button" class="btn s" data-close>${esc(t362('Terminé'))}</button></div>
    <p class="hint" id="syMsg"></p></div>`, 'sm');
}

/* ---------- Paramètres : bouton de l'assistant, champs manuels repliés ---------- */
function fold362(body) {
  const tk = body.querySelector('#syToken'), ow = body.querySelector('#syOwner'); if (!tk || !ow || body.querySelector('#man362')) return;
  const a = ow.closest('.g2'), lab = tk.previousElementSibling, hint = tk.nextElementSibling, d = document.createElement('details'); d.id = 'man362'; d.className = 'man362';
  d.innerHTML = `<summary>${esc(t362('Réglages manuels (pseudo, dépôt, jeton)'))}</summary>`; a.before(d); [a, lab, tk, hint && hint.classList.contains('hint') ? hint : null].forEach(x => x && d.appendChild(x));
  const pj = body.querySelector('#pJoin346'); if (pj) d.before(pj); // les boutons simples d'abord
}
const expDays362 = () => { const t = +localStorage.getItem(S362.EXP); return t ? Math.ceil((t - Date.now()) / 864e5) : null; };
const refused362 = () => /Jeton GitHub refusé/.test(SY.err || '');
function info362() { // ajouté à renderSyncInfo
  if (!syncOn()) return ''; const n = expDays362(), late = refused362() || (n !== null && n <= S362.WARN); if (n === null && !late) return '';
  return `<br>${late ? '<b style="color:var(--ko)">⚠︎ ' : ''}${refused362() || n <= 0 ? esc(t362('La clé d’accès GitHub a expiré.')) : `${esc(t362('Clé d’accès GitHub valable jusqu’au'))} ${new Date(+localStorage.getItem(S362.EXP)).toLocaleDateString((window.SCANLY_I18N?.get && window.SCANLY_I18N.get()) || 'fr')}`}${late ? '</b>' : ''} <button type="button" class="lnk" data-renew362>${esc(t362('Renouveler la clé d’accès'))}</button>`;
}
document.addEventListener('click', e => { const t = e.target && e.target.closest && e.target.closest('#su362,[data-renew362]'); if (!t) return; e.preventDefault(); setup362(t.id === 'su362' ? undefined : 'renew'); });

// jeton changé à la main : sa fin de validité n'est plus connue
document.addEventListener('change', e => { if (e.target && e.target.id === 'syToken') localStorage.removeItem(S362.EXP); }, true);

/* ---------- Rappel avant l'expiration (une fois par semaine) ---------- */
function remind362() {
  if (!syncOn() || document.querySelector('#exp362') || (typeof kid337 === 'function' && kid337()) || (typeof noc340 === 'function' && noc340())) return false;
  const n = expDays362(); if (!(refused362() || (n !== null && n <= S362.WARN)) || Date.now() < (+localStorage.getItem('scanly_expsnooze362') || 0)) return false;
  const el = document.createElement('div'); el.id = 'exp362'; el.className = 'exp362'; el.setAttribute('role', 'status');
  el.innerHTML = `<p>${esc(t362(refused362() || n <= 0 ? 'La clé d’accès GitHub a expiré : la synchronisation est arrêtée. Vos livres restent sur cet appareil.' : 'La clé d’accès GitHub expire bientôt. Renouvelez-la pour que la synchronisation continue.'))}</p>
    <div class="btns"><button type="button" class="btn p" data-x362="renew">${esc(t362('Renouveler'))}</button><button type="button" class="btn s" data-x362="later">${esc(t362('Plus tard'))}</button></div>`;
  el.addEventListener('click', e => { const b = e.target.closest('[data-x362]'); if (!b) return; localStorage.setItem('scanly_expsnooze362', String(Date.now() + 7 * 864e5)); el.remove(); if (b.dataset.x362 === 'renew') setup362('renew'); });
  nudge326(el); return true;
}
setTimeout(function w362() { if (typeof books === 'undefined' || !DB.db) return setTimeout(w362, 3000); try { remind362(); } catch (e) { console.warn('LibraID 3.62', e); } }, 12000);

{ const st = document.createElement('style'); st.id = 'css362';
  st.textContent = `.set362 h4{margin:4px 0 8px;font-size:1.0625rem}.set362 .btn{min-height:44px}.set362 a.btn{display:inline-flex;align-items:center;text-decoration:none}
.st362{display:flex;gap:10px;justify-content:center;margin:0 0 14px}.st362 button{width:44px;height:44px;border-radius:50%;border:2px solid var(--line);background:none;color:inherit;font:600 1rem var(--fB);cursor:pointer}.st362 .on{background:var(--navy);border-color:var(--gold);color:#fff}.st362 .ok{border-color:var(--ok,#2e7d32);color:var(--ok,#2e7d32)}
.paste362{display:flex;gap:8px}.paste362 .fld{flex:1;min-width:0}
.man362{margin:10px 0;border:1px solid var(--line);border-radius:10px;padding:0 12px}.man362>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-size:.875rem;list-style:revert}.man362[open]{padding-bottom:12px}
.exp362{position:fixed;left:12px;right:12px;bottom:calc(124px + env(safe-area-inset-bottom));max-width:420px;margin:0 auto;z-index:60;background:var(--white,#fff);color:var(--navy,#0B1F44);border:1px solid var(--gold);border-radius:14px;padding:12px 14px;box-shadow:0 8px 28px rgba(0,0,0,.3)}.exp362[hidden]{display:none}.exp362 p{margin:0 0 8px;font-size:.9375rem;line-height:1.4}
html[data-mode29=dark] .exp362{background:#13244b;color:#ECE7DA}html.noc340 #su362,html.kid337 #su362{display:none!important}`;
  document.head.appendChild(st); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('save', {k362: true, v: ['3.62'], t: 'Relier le premier appareil, pas à pas', s: 'Trois étapes, pages GitHub déjà remplies',
  kw: 'github relier premier appareil assistant depot prive jeton cle acces compte famille synchronisation expiration renouveler',
  steps: [{x: 'Paramètres › Sauvegarde et synchronisation › « Relier cet appareil (pas à pas) ». L’assistant ouvre les pages GitHub déjà remplies : compte, rangement privé, clé d’accès. Vous collez la clé, il vérifie tout.', prep: () => settings51('#pJoin346'), sel: ['#pJoin346', '#mbox']},
    {x: 'À faire une seule fois pour la famille : les autres appareils lisent ensuite un QR code, sans compte ni clé à saisir.'},
    {x: 'La clé dure un an. LibraID vous prévient trois semaines avant la fin : « Renouveler » refait seulement la dernière étape.', prep: () => settings51('#syInfo'), sel: '#syInfo'}]});
