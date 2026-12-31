/* =====================================================================
   SCANIBOOK V3.42 – QUI UTILISE CET APPAREIL ?
   Proposition 1 de la critique de la V3.40 : trois réglages (mode d'utilisation V3.37, profil « enfant »
   V3.39, tranche d'âge V3.40) se recoupaient. Désormais :
   1. Un seul assistant (#who342) au premier lancement, à la place de la question d'âge : « Moi seulement »,
      « Plusieurs personnes » ou « Un enfant ». Il crée les profils (prénom + âge), demande l'accord parental
      et le code parent si quelqu'un a moins de 15 ans, remet le code de secours, propose le mode simple aux
      11–14 ans et le mode enfant aux moins de 11 ans, puis demande qui utilise l'appareil maintenant.
      Relançable : Paramètres › « Famille et âge » › « Relancer l'assistant » (code parent s'il existe).
   2. L'âge appartient au profil : scanly_prof339[nom] = {av, kid, age: adult|teen|preteen|child, mode?: simple|full,
      consent?: date} (synchronisé avec les profils). Le profil actif recopie sa tranche dans les clés de l'appareil
      de la V3.40 (scanly_age340 : preteen et child → 'child' ; scanly_consent340), si bien que le reste de
      l'application ne change pas. Choisir un profil applique son mode (mode342, appelé par setWho339, js/98_v339.js).
   3. Un profil enfant (case « enfant » ou moins de 11 ans) ou mineur coupe TOUJOURS l'IA, même sans code parent
      (kidProf342 → IA.kid, js/01_ia.js). Sans code, le choisir demande d'en créer un pour passer en mode enfant.
   4. Code de secours : 8 caractères (sans 0/O ni 1/I), haché dans scanly_rec342 (appareil seulement), montré une
      fois à chaque nouveau code parent choisi à l'écran (setPin337(code, true), js/96_v337.js). « Code oublié ? » le demande à la place de la
      multiplication (gardée seulement pour un ancien code créé avant la V3.42, sans code de secours).
   5. Paramètres › « Famille et âge » (thème 'mode' de SEC97, js/63_v297.js) : assistant, profils (âge par profil),
      âge et accord parental, mode d'utilisation, code parent.
   Aucune nouvelle surcouche : les fonctions existantes appellent celles-ci (typeof … === 'function').
   ===================================================================== */
'use strict';
const t342 = s => (typeof T28 === 'function' ? T28(s) : s);
const AGES342 = [
  ['adult', '18 ans ou plus', 'Toutes les fonctions, intelligence artificielle comprise.'],
  ['teen', '15 à 17 ans', 'Sans intelligence artificielle (réservée aux adultes).'],
  ['preteen', '11 à 14 ans', 'Sans IA, mode simple proposé, accord d’un parent.'],
  ['child', 'Moins de 11 ans', 'Mode enfant protégé par le code parent.']];
const ageLab342 = a => (AGES342.find(x => x[0] === a) || [0, ''])[1];
const to340_342 = a => (a === 'adult' || a === 'teen' ? a : a ? 'child' : '');
const fam342 = () => typeof FAM339 !== 'undefined';
const prof342 = n => (fam342() ? FAM339.prof[n] : null) || {};
const pin342 = () => { try { return !!localStorage.getItem('scanly_pin337'); } catch (e) { return false; } };
const wait342 = ms => new Promise(r => setTimeout(r, ms));

/* âge (4 tranches) d'un profil ; pour le profil actif sans âge : celui de l'appareil (V3.40) */
function age4342(n) {
  const act = fam342() ? who339() : '';
  if (!n) n = act; const p = prof342(n);
  if (p.age) return p.age;
  return n === act && typeof AGE340 !== 'undefined' ? AGE340.get() : '';
}
/* mode voulu par un profil : enfant (case cochée ou moins de 11 ans), sinon son choix, sinon simple pour les 11–14 ans */
function modeOf342(n) {
  const p = prof342(n);
  if (p.kid || p.age === 'child') return 'kid';
  if (p.mode === 'simple' || p.mode === 'full') return p.mode;
  return p.age === 'preteen' ? 'simple' : '';
}
/* profil actif enfant ou mineur : pas d'IA, code parent ou pas (appelée par IA.kid et AGE340.apply) */
function kidProf342() {
  if (!fam342()) return false;
  const p = prof342(who339());
  return !!(p.kid || (p.age && p.age !== 'adult'));
}

/* le profil actif recopie sa tranche et son accord dans les clés de l'appareil (V3.40) */
function apply342(n) {
  if (!fam342()) return; n = n || who339(); const p = prof342(n);
  try {
    if (p.age) {
      const a = to340_342(p.age); localStorage.setItem('scanly_age340', a);
      if (a === 'child' && p.consent) localStorage.setItem('scanly_consent340', p.consent); else localStorage.removeItem('scanly_consent340');
    }
  } catch (e) {}
  if (typeof AGE340 !== 'undefined') AGE340.apply();
}
/* l'inverse : un changement fait dans « Âge et accord parental » est écrit dans le profil actif (appelée par js/99_v340.js) */
function sync342(a4) {
  if (!fam342() || typeof AGE340 === 'undefined') return;
  const n = who339(), P = FAM339.prof, p = Object.assign({}, P[n]), d = AGE340.get(), old = p.age;
  if (!a4) a4 = p.age && to340_342(p.age) === d ? p.age : d;
  if (!a4) return;
  if (a4 !== old) { p.age = a4; delete p.mode; if (a4 === 'child') p.kid = true; else if (old === 'child') delete p.kid; }
  const c = AGE340.consent(); if (c && to340_342(a4) === 'child') p.consent = c; else delete p.consent;
  P[n] = p; FAM339.prof = P;
}
/* choix manuel dans « Mode d'utilisation » (js/96_v337.js) : retenu par le profil actif (simple / complet) */
function modeSet342(m) {
  if (!fam342() || (m !== 'simple' && m !== 'full')) return;
  const n = who339(), P = FAM339.prof; P[n] = Object.assign({}, P[n], {mode: m}); FAM339.prof = P;
}
/* applique l'âge et le mode du profil n (setWho339, assistant, changement d'âge).
   o.noPrompt : ne pas demander de créer un code parent ; o.sw : changement de lecteur (sans souhait → complet) */
async function mode342(n, o = {}) {
  if (!fam342()) return; n = n || who339(); apply342(n);
  if (typeof MODE337 === 'undefined') return;
  let want = modeOf342(n); const cur = MODE337.get();
  if (want === 'kid') {
    if (cur === 'kid') return;
    if (!pin342()) {
      if (o.noPrompt) return;
      if (!(await pinNew342(`${t342('Pour protéger le profil enfant de')} ${n}, ${t342('choisissez un code parent.')}`))) {
        tip342('Sans code parent, ce profil reste sans IA, mais le mode enfant n’est pas activé.'); return; }
    }
    MODE337.set('kid'); MODE337.until = 0; return;
  }
  if (!want && o.sw) want = 'full';   // changer de lecteur : un profil sans mode choisi est en mode complet
  if (want && want !== cur && (cur !== 'kid' || o.sw)) MODE337.set(want);
}
function tip342(s) { const m = t342(s); if (typeof tip326 === 'function') tip326(m, 7000); else toast(m, 7000); }

/* ---------- Code de secours (8 caractères) ---------- */
const REC342 = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const recNorm342 = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const hasRec342 = () => { try { return !!localStorage.getItem('scanly_rec342'); } catch (e) { return false; } };
async function checkRec342(s) { const h = localStorage.getItem('scanly_rec342'), v = recNorm342(s); return !!h && v.length === 8 && h === await hash337('rec342:' + v); }
async function makeRec342() {
  const a = new Uint8Array(8); crypto.getRandomValues(a);
  const c = [...a].map(x => REC342[x % REC342.length]).join('');
  localStorage.setItem('scanly_rec342', await hash337('rec342:' + c));
  return c.slice(0, 4) + '-' + c.slice(4);
}
function recHtml342(code) {
  return `<p class="hint">${esc(t342('Notez ce code de secours sur papier et gardez-le hors de portée des enfants. Il remplace le code parent si vous l’oubliez. Il ne sera plus affiché.'))}</p>
    <p class="rec342" data-no-i18n aria-label="${esc(t342('Code de secours'))}">${esc(code)}</p>
    <div class="btns"><button type="button" class="btn s" data-copy342="${esc(code)}">${I424('copy')} ${esc(t342('Copier'))}</button></div>`;
}
/* fenêtre « code de secours » ; appelée par setPin337 (js/96_v337.js) à chaque nouveau code parent */
function rescue342() {
  return new Promise(async res => {
    const code = await makeRec342(), old = document.getElementById('rec342'); if (old) old.remove();
    const el = document.createElement('div'); el.id = 'rec342'; el.className = 'a312';
    el.innerHTML = `<div class="a312-box w342" role="dialog" aria-modal="true" aria-labelledby="recT342"><p class="a312-t" id="recT342">${I424('key')} ${esc(t342('Code de secours'))}</p>
      ${recHtml342(code)}<div class="a312-b"><button type="button" class="btn p" data-rec342="ok">${esc(t342('J’ai noté ce code'))}</button></div></div>`;
    el.addEventListener('click', e => { if (e.target.closest('[data-rec342]')) { el.remove(); res(true); } });
    document.body.appendChild(el); setTimeout(() => el.querySelector('[data-rec342]')?.focus(), 30);
  });
}
document.addEventListener('click', async e => {
  const b = e.target && e.target.closest && e.target.closest('[data-copy342]'); if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.copy342); toast(t342('Code copié'), 1800); } catch (er) { toast(t342('Copie impossible : notez le code à la main.'), 3000); }
});

/* créer un code parent (fenêtre) → Promise<boolean> ; montre ensuite le code de secours */
function pinNew342(why) {
  return new Promise(res => {
    const old = document.getElementById('pinNew342'); if (old) old.remove();
    const el = document.createElement('div'); el.id = 'pinNew342'; el.className = 'a312';
    el.innerHTML = `<div class="a312-box w342" role="dialog" aria-modal="true" aria-labelledby="pnT342"><p class="a312-t" id="pnT342">${I424('lock')} ${esc(t342('Code parent'))}</p>
      <p class="hint">${esc(why || t342('Choisissez un code parent de 4 à 6 chiffres.'))}</p>${pinFields342()}
      <div class="a312-b"><button type="button" class="btn s" data-pn342="0">${esc(t342('Annuler'))}</button><button type="button" class="btn p" data-pn342="1">${esc(t342('Enregistrer le code'))}</button></div></div>`;
    const done = v => { el.remove(); res(v); };
    el.addEventListener('click', async e => {
      const b = e.target.closest('[data-pn342]'); if (!b) return;
      if (b.dataset.pn342 === '0') return done(false);
      if (!(await pinSave342(el))) return;
      el.remove(); await rescue342(); res(true);
    });
    el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); done(false); } });
    document.body.appendChild(el); setTimeout(() => el.querySelector('#pnA342')?.focus(), 30);
  });
}
function pinFields342() {
  return `<label for="pnA342">${esc(t342('Code parent (4 à 6 chiffres)'))}</label><input class="fld pin340" id="pnA342" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="new-password">
    <label for="pnB342">${esc(t342('Confirmer le code'))}</label><input class="fld pin340" id="pnB342" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="new-password">
    <p class="msg340" role="alert"></p>`;
}
/* vérifie et enregistre le code saisi dans host (sans montrer le code de secours) */
async function pinSave342(host) {
  const a = host.querySelector('#pnA342').value.trim(), c = host.querySelector('#pnB342').value.trim(), msg = host.querySelector('.msg340');
  if (!pinOK337(a)) { msg.textContent = t342('Le code doit faire 4 à 6 chiffres.'); return false; }
  if (a !== c) { msg.textContent = t342('Les deux codes ne sont pas identiques.'); return false; }
  await setPin337(a); return true;
}

/* ---------- L'assistant « Qui utilise cet appareil ? » ---------- */
const W342 = {step: 'kind', kind: '', rows: [], first: true, consent: false, rec: '', who: ''};
const minor342 = a => a === 'teen' || a === 'preteen' || a === 'child';
const under15_342 = a => a === 'preteen' || a === 'child';

/* V4.87, édition vendue, premier lancement : d'abord « Créer ma bibliothèque » ou « Rejoindre ma famille » ; l'âge est demandé ensuite dans les deux cas
   (accord d'un parent avant 15 ans), puis « Rejoindre » ouvre tout de suite l'appareil photo (finish342b). Pas pour un invité (lien du QR code déjà ouvert) */
const debut487 = reglages => VENTE379 && !reglages && !INV484.recu;
function wizard342(fromSettings) {
  const old = document.getElementById('who342'); if (old) old.remove();
  const age340el = document.getElementById('age340'); if (age340el) age340el.remove();
  Object.assign(W342, {step: debut487(fromSettings) ? 'debut' : 'kind', join: false, kind: '', rows: [], first: !fromSettings, consent: false, rec: '', who: ''});
  const el = document.createElement('div'); el.id = 'who342'; el.className = 'a312';
  el.innerHTML = `<div class="a312-box age340 w342" role="dialog" aria-modal="true" aria-labelledby="wT342"></div>`;
  el.addEventListener('click', wClick342); el.addEventListener('change', wChange342);
  el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input.fld')) { e.preventDefault(); const p = el.querySelector('[data-wn342]'); if (p) p.click(); } });
  document.body.appendChild(el); wDraw342();
}
function wBox342() { return document.querySelector('#who342 .a312-box'); }
const ageBtns342 = (cur, only) => `<div class="ag340 ag342" role="radiogroup" aria-label="${esc(t342('Tranche d’âge'))}">${AGES342.filter(x => !only || only.includes(x[0])).map(([k, l, s]) =>
  `<button type="button" class="btn ${k === cur ? 'p' : 's'}" role="radio" aria-checked="${k === cur}" data-wa342="${k}"><b>${esc(t342(l))}</b><small>${esc(t342(s))}</small></button>`).join('')}</div>`;
const ageSelect342 = (cur, i) => `<select class="fld" data-wage342="${i}" aria-label="${esc(t342('Âge'))}"><option value="">${esc(t342('Âge…'))}</option>${AGES342.map(([k, l]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${esc(t342(l))}</option>`).join('')}</select>`;
function wDraw342() {
  const box = wBox342(); if (!box) return; const W = W342; if (W.step === 'debut' && INV484.recu) W.step = 'kind';
  const dots = `<p class="dots342" aria-hidden="true">${[...(debut487(!W.first) ? ['debut'] : []), 'kind', 'people', 'code', 'modes'].map(s => `<i class="${s === W.step || (s === 'code' && W.step === 'rescue') ? 'on' : ''}"></i>`).join('')}</p>`;
  const back = W.step === 'debut' ? '' : (W.step !== 'kind' || debut487(!W.first)) && W.step !== 'rescue' ? `<button type="button" class="btn s" data-wb342="1">${esc(t342('Retour'))}</button>` : (W.first ? '' : `<button type="button" class="btn s" data-wx342="1">${esc(t342('Annuler'))}</button>`);
  let h = '';
  if (W.step === 'debut') {
    h = `<p class="a312-t" id="wT342">${esc(t342('Bienvenue dans LibraID'))}</p><p>${esc(t342('Où est votre bibliothèque ?'))}</p>
      <div class="kd342">${[['creer', 'book', 'Créer ma bibliothèque', 'C’est mon premier appareil avec LibraID'], ['rejoindre', 'cam', 'Rejoindre ma famille', 'Elle est déjà sur un autre téléphone, une tablette ou un ordinateur']].map(([k, i, t, s]) =>
        `<button type="button" class="kb342" data-wd487="${k}"><span class="i342" aria-hidden="true">${I424(i)}</span><span><b>${esc(t342(t))}</b><small>${esc(t342(s))}</small></span></button>`).join('')}</div>
      ${lien444()}${lien377()}`;
  } else if (W.step === 'kind') {
    h = `<p class="a312-t" id="wT342">${esc(t342(W.first ? 'Bienvenue ! Qui utilise cet appareil ?' : 'Qui utilise cet appareil ?'))}</p>
      ${W.first ? `<p>${esc(t342(typeof INV484 !== 'undefined' && INV484.recu ? 'Vous êtes invité dans une bibliothèque familiale : elle s’ouvrira juste après cette question.' : W.join ? 'Juste après, vous viserez le QR code affiché sur l’autre appareil.' : 'Votre bibliothèque va prendre une identité.'))}</p>` : ''}<p class="hint">${esc(t342('Une seule question pour régler l’âge, le mode et les profils. Seule la tranche d’âge est gardée, jamais la date de naissance.'))}</p>
      <div class="kd342">${[['me', 'Moi seulement', 'Un adulte, un ado ou un senior seul sur cet appareil'], ['family', 'Plusieurs personnes', 'L’appareil est partagé : chacun aura son profil'], ['kid', 'Un enfant', 'Je suis le parent et je règle l’appareil pour lui']].map(([k, t, s]) =>
        `<button type="button" class="kb342" data-wk342="${k}"><span class="i342" aria-hidden="true">${picto422(k)}</span><span><b>${esc(t342(t))}</b><small>${esc(t342(s))}</small></span></button>`).join('')}</div>
      ${W.first ? lien444() : ''}${lien377()}${back ? `<div class="a312-b">${back}</div>` : ''}`;
  } else if (W.step === 'people') {
    const r0 = W.rows[0] || {};
    if (W.kind === 'me') h = `<p class="a312-t" id="wT342">${esc(t342('Quel âge avez-vous ?'))}</p>
      <label for="wName342">${esc(t342('Votre prénom (facultatif)'))}</label><input class="fld" id="wName342" maxlength="40" value="${esc(r0.n || '')}" autocomplete="given-name" data-no-i18n>
      ${ageBtns342(r0.age)}<p class="msg340" role="alert"></p><div class="a312-b">${back}</div>`;
    else if (W.kind === 'kid') h = `<p class="a312-t" id="wT342">${esc(t342('L’enfant qui utilise cet appareil'))}</p>
      <label for="wName342">${esc(t342('Prénom de l’enfant'))}</label><input class="fld" id="wName342" maxlength="40" value="${esc(r0.n || '')}" autocomplete="off" data-no-i18n>
      ${ageBtns342(r0.age, ['child', 'preteen', 'teen'])}<p class="msg340" role="alert"></p><div class="a312-b">${back}</div>`;
    else h = `<p class="a312-t" id="wT342">${esc(t342('Qui utilise cet appareil ?'))}</p>
      <p class="hint">${esc(t342('Un prénom et une tranche d’âge par personne. Les avatars se choisissent ensuite dans Paramètres › Famille et âge.'))}</p>
      <div class="rows342">${W.rows.map((r, i) => `<div class="row342"><input class="fld" data-wnm342="${i}" maxlength="40" value="${esc(r.n || '')}" placeholder="${esc(t342(i ? 'Prénom' : 'Votre prénom'))}" aria-label="${esc(t342(i ? 'Prénom' : 'Votre prénom'))}" data-no-i18n>${ageSelect342(r.age, i)}${i ? `<button type="button" class="btn s sm" data-wrm342="${i}" aria-label="${esc(t342('Retirer'))}">✕</button>` : ''}</div>`).join('')}</div>
      <div class="btns"><button type="button" class="btn s" data-wadd342="1">＋ ${esc(t342('Ajouter une personne'))}</button></div>
      <p class="msg340" role="alert"></p><div class="a312-b">${back}<button type="button" class="btn p" data-wn342="1">${esc(t342('Continuer'))}</button></div>`;
  } else if (W.step === 'code') {
    const pin = pin342(), kids = W.rows.filter(r => under15_342(r.age)).map(r => r.n).filter(Boolean);
    h = `<p class="a312-t" id="wT342">${I424('family')} ${esc(t342('Un parent donne son accord'))}</p>
      <p class="hint">${esc(t342('Avant 15 ans, un parent ou responsable légal accepte que LibraID garde la liste des livres de l’enfant. Pour remplir les fiches, l’ISBN, le titre ou l’auteur sont envoyés à des bases de livres, jamais le prénom. Pas d’IA, pas de publicité, pas de compte.'))}</p>
      ${kids.length ? `<p class="kids342" data-no-i18n>${kids.map(n => esc(n)).join(' · ')}</p>` : ''}
      <label class="chk340"><input type="checkbox" id="wOk342" ${W.consent ? 'checked' : ''}> <span>${esc(t342('Je suis le parent ou le responsable légal et je donne mon accord.'))}</span></label>
      ${pin ? `<label for="wPin342">${esc(t342('Code parent'))}</label><input class="fld pin340" id="wPin342" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off"><p class="msg340" role="alert"></p>`
        : `<p class="hint">${esc(t342('Le code parent protège le mode enfant et les réglages. Vous recevrez aussi un code de secours.'))}</p>${pinFields342()}`}
      ${lien377()}<div class="a312-b">${back}<button type="button" class="btn p" data-wn342="1">${esc(t342('Continuer'))}</button></div>`;
  } else if (W.step === 'rescue') {
    h = `<p class="a312-t" id="wT342">${I424('key')} ${esc(t342('Code de secours'))}</p>${recHtml342(W.rec)}
      <div class="a312-b"><button type="button" class="btn p" data-wn342="1">${esc(t342('J’ai noté ce code'))}</button></div>`;
  } else if (W.step === 'modes') {
    const M = W.rows.filter(r => minor342(r.age));
    h = `<p class="a312-t" id="wT342">${esc(t342('Dernière étape'))}</p>
      ${M.length ? `<div class="md342">${M.map(r => { const i = W.rows.indexOf(r);
        return `<div class="mr342"><b data-no-i18n>${esc(r.n)}</b> <small>${esc(t342(ageLab342(r.age)))}</small>
          ${r.age === 'child' ? `<p class="hint">${esc(t342('Mode enfant : grandes vignettes, étoiles, sans IA ni partage. Sortie avec le code parent.'))}</p>`
          : `<label class="chk340"><input type="checkbox" data-wsimple342="${i}" ${r.mode === 'simple' ? 'checked' : ''}> <span>${esc(t342('Mode simple : les outils experts sont cachés'))}${r.age === 'preteen' ? ' (' + esc(t342('conseillé')) + ')' : ''}</span></label>`}</div>`; }).join('')}</div>` : ''}
      ${W.rows.length > 1 ? `<p class="l342">${esc(t342('Qui utilise l’appareil maintenant ?'))}</p><div class="who339g" role="radiogroup" aria-label="${esc(t342('Qui utilise l’appareil maintenant ?'))}">${W.rows.map(r =>
        `<button type="button" class="whob339${r.n === W.who ? ' on' : ''}" role="radio" aria-checked="${r.n === W.who}" data-wwho342="${esc(r.n)}"><span class="av339 big" aria-hidden="true">${r.av ? fig422(r.av) : picto422('me')}</span><b data-no-i18n>${esc(r.n)}</b></button>`).join('')}</div>` : ''}
      <div class="a312-b">${back}<button type="button" class="btn p" data-wn342="1">${esc(t342('Terminer'))}</button></div>`;
  }
  box.innerHTML = dots + h;
  setTimeout(() => { const f = box.querySelector('#wName342,[data-wd487],[data-wk342],#wPin342,#pnA342,[data-wn342]'); if (f && !(W.step === 'people' && W.kind === 'family')) f.focus(); }, 30);
}
/* lignes de départ : profils existants (relance) ou un « Vous » vide */
function startRows342(kind) {
  const R = V27.readers, me = V27.me === 'Moi' ? '' : V27.me;
  if (kind === 'family') return R.length > 1 ? R.map(n => ({n, age: prof342(n).age || '', mode: prof342(n).mode || '', av: FAM339.av(n)})) : [{n: me, age: age4342(V27.me) || ''}, {n: '', age: ''}];
  if (kind === 'me') return [{n: me, age: age4342(V27.me) || ''}];
  return [{n: '', age: ''}];
}
function readNames342() { $$('#who342 [data-wnm342]').forEach(i => { const r = W342.rows[+i.dataset.wnm342]; if (r) r.n = i.value.trim().replace(/\s+/g, ' ').slice(0, 40); }); }
function needCode342() { return W342.rows.some(r => under15_342(r.age)); }
function wMsg342(s) { const m = document.querySelector('#who342 .msg340'); if (m) m.textContent = t342(s); }
function toModes342() {
  const W = W342; W.rows.forEach(r => { if (!r.mode && r.age === 'preteen') r.mode = 'simple'; });
  if (!W.who || !W.rows.some(r => r.n === W.who)) W.who = W.rows[0].n;
  if (W.rows.length > 1 || W.rows.some(r => minor342(r.age))) { W.step = 'modes'; wDraw342(); } else finish342();
}
async function wClick342(e) {
  const t = e.target.closest('button'); if (!t) return; const W = W342;
  if (t.dataset.wx342) { document.getElementById('who342')?.remove(); return; }
  if (t.dataset.wb342) { if (W.step === 'kind') W.step = 'debut'; else if (W.step === 'people') { readNames342(); W.step = 'kind'; } else if (W.step === 'code') W.step = 'people'; else if (W.step === 'modes') W.step = needCode342() ? 'code' : 'people'; wDraw342(); return; }
  if (t.dataset.wd487) { W.join = t.dataset.wd487 === 'rejoindre'; W.step = 'kind'; wDraw342(); return; }
  if (t.dataset.wk342) { W.kind = t.dataset.wk342; W.rows = startRows342(W.kind); W.step = 'people'; wDraw342(); return; }
  if (t.dataset.wa342) {   // « Moi seulement » / « Un enfant » : choisir l'âge passe à la suite
    const n = ($('#wName342')?.value || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    if (W.kind === 'kid' && !n) { wMsg342('Indiquez le prénom de l’enfant.'); $('#wName342')?.focus(); return; }
    W.rows = [{n: n || (V27.me === 'Moi' ? 'Moi' : V27.me), age: t.dataset.wa342, mode: ''}];
    if (W.kind === 'me' && t.dataset.wa342 !== 'adult' && t.dataset.wa342 !== 'teen' && !(await ask312(t342('Moins de 15 ans : un parent doit donner son accord à l’étape suivante. Continuer ?'), {ok: 'Continuer'}))) return;
    W.step = needCode342() ? 'code' : 'modes'; if (W.step === 'modes') toModes342(); else wDraw342(); return;
  }
  if (t.dataset.wadd342) { readNames342(); W.rows.push({n: '', age: ''}); wDraw342(); setTimeout(() => $$('#who342 [data-wnm342]').pop()?.focus(), 40); return; }
  if (t.dataset.wrm342) { readNames342(); W.rows.splice(+t.dataset.wrm342, 1); wDraw342(); return; }
  if (t.dataset.wwho342) { W.who = t.dataset.wwho342; $$('#who342 [data-wwho342]').forEach(b => { const on = b.dataset.wwho342 === W.who; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); }); return; }
  if (!t.dataset.wn342) return;
  if (W.step === 'people') {   // famille
    readNames342(); const rows = W.rows.filter((r, i) => i === 0 || r.n || r.age);   // lignes ajoutées et laissées vides : ignorées
    if (rows.some(r => !r.n)) return wMsg342('Indiquez un prénom pour chaque personne.');
    W.rows = rows;
    const low = W.rows.map(r => r.n.toLowerCase()); if (new Set(low).size !== low.length) return wMsg342('Deux personnes ont le même prénom.');
    if (W.rows.some(r => !r.age)) return wMsg342('Choisissez la tranche d’âge de chaque personne.');
    if (!W.rows.some(r => r.age === 'adult') && !(await ask312(t342('Personne n’a 18 ans ou plus : un parent doit tout de même donner son accord. Continuer ?'), {ok: 'Continuer'}))) return;
    if (needCode342()) { W.step = 'code'; wDraw342(); } else toModes342(); return;
  }
  if (W.step === 'code') {
    const box = wBox342(), msg = box.querySelector('.msg340');
    if (!box.querySelector('#wOk342').checked) { msg.textContent = t342('Cochez la case d’accord.'); return; }
    W.consent = true;
    if (pin342()) { if (!(await checkPin337(box.querySelector('#wPin342').value.trim()))) { msg.textContent = t342('Code incorrect'); box.querySelector('#wPin342').value = ''; return; }
      if (!hasRec342()) { W.rec = await makeRec342(); W.step = 'rescue'; wDraw342(); } else toModes342(); return; }
    if (!(await pinSave342(box))) return;
    W.rec = await makeRec342(); W.step = 'rescue'; wDraw342(); return;
  }
  if (W.step === 'rescue') { W.rec = ''; toModes342(); return; }
  if (W.step === 'modes') finish342();
}
function wChange342(e) {
  const t = e.target, W = W342;
  if (t.dataset.wage342 != null) { readNames342(); const r = W.rows[+t.dataset.wage342]; if (r) { r.age = t.value; r.mode = ''; } }
  if (t.dataset.wsimple342 != null) { const r = W.rows[+t.dataset.wsimple342]; if (r) r.mode = t.checked ? 'simple' : 'full'; }
}
/* enregistre les profils, applique l'âge et le mode du lecteur choisi */
async function finish342() {   // V3.54 : les réponses de l'assistant ne créent pas d'étape « ↶ Annuler »
  const J = typeof J70 !== 'undefined' && J70.J; if (J) J.suspend++;
  try { await finish342b(); } finally { if (J) J.suspend--; }
}
async function finish342b() {
  const W = W342, rows = W.rows.filter(r => r.n); if (!rows.length) return;
  const today = new Date().toISOString().slice(0, 10);
  // le premier profil remplace « Moi » (nom par défaut) : ses lectures suivent
  if (V27.me === 'Moi' && rows[0].n !== 'Moi' && !V27.readers.includes(rows[0].n)) { try { await rename339('Moi', rows[0].n); } catch (e) { console.warn('LibraID 3.42', e); } }
  const R = V27.readers; rows.forEach(r => { if (!R.includes(r.n)) R.push(r.n); }); V27.readers = R;
  const P = FAM339.prof, used = new Set(R.map(n => P[n] && P[n].av).filter(Boolean));
  rows.forEach(r => {
    const p = Object.assign({}, P[r.n]);
    if (!p.av) { p.av = AV339.find(a => !used.has(a)) || AV339[R.indexOf(r.n) % AV339.length]; used.add(p.av); }
    p.age = r.age;
    if (r.age === 'child') p.kid = true; else delete p.kid;
    if (minor342(r.age) && (r.mode === 'simple' || r.mode === 'full')) p.mode = r.mode; else delete p.mode;
    if (under15_342(r.age) && W.consent) p.consent = p.consent || today; else if (!under15_342(r.age)) delete p.consent;
    P[r.n] = p;
  });
  FAM339.prof = P;
  const who = rows.some(r => r.n === W.who) ? W.who : rows[0].n;
  FAM339.who = who;
  document.getElementById('who342')?.remove();
  await mode342(who, {sw: true});
  try { head339(); } catch (e) {}
  try { renderAll(); } catch (e) {}
  try { if (typeof refresh340 === 'function') refresh340(); } catch (e) {}
  const a = prof342(who).age;
  if (a === 'teen' || a === 'preteen') tip342('L’intelligence artificielle est réservée aux 18 ans et plus : ajoutez vos livres par code-barres, par ISBN ou à la main.');
  else if (rows.length > 1) toast(`${t342('Lecteur actif')} : ${who}`, 2500);
  if (W.first && (W.join || INV484.recu)) INV484.parent = Date.now() + INV484.DUREE;   // le parent vient de régler l'appareil : le mode enfant n'empêche pas de rejoindre
  if (W.first && W.join) { W.join = false; join346(); return; }
  if (W.first && typeof close340 === 'function') close340(null);
}

/* ---------- Paramètres › Famille et âge ---------- */
/* en tête du thème : relancer l'assistant */
function wiz342() {
  const w = document.createElement('div'); w.id = 'pWiz342'; w.className = 'p342';
  w.innerHTML = `<p class="hint">${esc(t342('Un seul endroit pour savoir qui utilise l’appareil : profils et âges, accord parental, mode d’utilisation et code parent.'))}</p>
    <div class="btns"><button type="button" class="btn g" id="pWizGo342">${I424('family')} ${esc(t342('Relancer l’assistant « Qui utilise cet appareil ? »'))}</button></div>`;
  return w;
}
/* code parent : créer, changer, nouveau code de secours */
function code342() {
  const pin = pin342(), rec = hasRec342(), w = document.createElement('div'); w.id = 'pCode342'; w.className = 'p342';
  w.innerHTML = `<p>${esc(t342('Code parent'))} : <b>${esc(t342(pin ? 'défini' : 'aucun'))}</b>${pin ? ` · ${esc(t342('code de secours'))} : <b>${esc(t342(rec ? 'remis' : 'aucun'))}</b>` : ''}</p>
    <p class="hint">${esc(t342('Le code parent protège le mode enfant, l’âge et la famille. Le code de secours (8 caractères) le remplace en cas d’oubli. Ils restent sur cet appareil.'))}</p>
    <div class="btns">${pin ? `<button type="button" class="btn s" id="pCodeChg342">${esc(t342('Changer le code parent'))}</button><button type="button" class="btn s" id="pCodeRec342">${I424('key')} ${esc(t342('Nouveau code de secours'))}</button>`
      : `<button type="button" class="btn s" id="pCodeNew342">${I424('lock')} ${esc(t342('Créer un code parent'))}</button>`}</div>`;
  return w;
}
const parentOK342 = why => (pin342() ? pinAsk340(why) : Promise.resolve(true));
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t) return;
  if (t.closest('#pWizGo342')) { if (!(await parentOK342('Pour changer qui utilise cet appareil, un parent saisit son code.'))) return; closeModal(); wizard342(true); return; }
  if (t.closest('#pCodeNew342')) { closeModal(); if (await pinNew342()) toast(t342('Code parent enregistré'), 2500); return; }
  if (t.closest('#pCodeChg342')) { if (!(await pinAsk340('Saisissez le code actuel.'))) return; closeModal(); if (await pinNew342(t342('Choisissez le nouveau code parent (4 à 6 chiffres).'))) toast(t342('Code parent enregistré'), 2500); return; }
  if (t.closest('#pCodeRec342')) { if (!(await pinAsk340('Pour créer un nouveau code de secours, saisissez le code parent.'))) return; closeModal(); await rescue342(); toast(t342('L’ancien code de secours ne marche plus.'), 3000); }
});
/* âge par profil dans la liste « Famille » (appelée par fam339, js/98_v339.js) */
function ageSel342(n, i) {
  const a = prof342(n).age || '';
  return `<select class="fld age342" data-age342="${esc(n)}" aria-label="${esc(t342('Âge de'))} ${esc(n)}"><option value="">${esc(t342('Âge…'))}</option>${AGES342.map(([k, l]) => `<option value="${k}" ${k === a ? 'selected' : ''}>${esc(t342(l))}</option>`).join('')}</select>`;
}
document.addEventListener('change', async e => {
  const t = e.target; if (!t || !t.dataset || t.dataset.age342 == null) return;
  const n = t.dataset.age342, P = FAM339.prof, p = Object.assign({}, P[n]), old = p.age || '', a = t.value;
  const rank = {child: 0, preteen: 0, teen: 1, adult: 2};
  if (old && a && rank[a] > rank[old] && !(await parentOK342('Pour changer la tranche d’âge, un parent saisit son code.'))) { t.value = old; return; }
  if (a) p.age = a; else delete p.age; delete p.mode;
  if (a === 'child') p.kid = true; else if (old === 'child') delete p.kid;
  if (!under15_342(a)) delete p.consent;
  P[n] = p; FAM339.prof = P;
  const box = t.closest('[data-n339]')?.querySelector('[data-kid339]'); if (box) box.checked = !!p.kid;
  if (n === who339()) await mode342(n, {noPrompt: true, sw: true});
  toast(t342(under15_342(a) && !p.consent ? 'Âge enregistré. Avant 15 ans, l’accord parental se donne dans « Âge et accord parental ».' : 'Âge enregistré'), 3000);
});

/* ---------- Démarrage : profil actif → clés de l'appareil, et reprise d'une ancienne installation ---------- */
function boot342() {
  if (!fam342()) return;
  const n = who339(), p = prof342(n);
  if (p.age) apply342(n);   // sinon (installation d'avant la V3.42) l'âge de l'appareil vaut pour le profil actif (age4342) ; il y sera écrit au prochain changement
  if (typeof AGE340 !== 'undefined') AGE340.apply();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot342); else boot342();

/* ---------- Styles ---------- */
(function css342() { if (document.getElementById('css342')) return; const st = document.createElement('style'); st.id = 'css342';
  st.textContent = `
#who342,#rec342,#pinNew342{z-index:10060}
.w342 label[for]{display:block;font-size:.8125rem;font-weight:600;margin-top:6px}
.w342 .fld{width:100%}
.dots342{display:flex;gap:6px;justify-content:center;margin:0 0 6px}.dots342 i{width:8px;height:8px;border-radius:50%;background:var(--line,#888);opacity:.5}.dots342 i.on{background:var(--gold,#c9a24a);opacity:1}
.kd342{display:grid;gap:10px;margin:12px 0 4px}
.kb342{display:flex;gap:12px;align-items:center;text-align:left;width:100%;min-height:64px;padding:10px 14px;border:1px solid var(--line);border-radius:14px;background:transparent;color:inherit;font:inherit;cursor:pointer}
.kb342:hover,.kb342:focus-visible{border-color:var(--gold,#c9a24a)}
.kb342 .i342{font-size:1.75rem;min-width:36px;text-align:center}.kb342 b{display:block;font-size:1.0625rem}.kb342 small{display:block;opacity:.8;font-size:.8125rem;line-height:1.35;margin-top:2px}
.ag342 .btn{display:flex;flex-direction:column;align-items:flex-start;text-align:left;height:auto;padding:8px 14px;gap:2px}
.ag342 .btn small{font-size:.75rem;opacity:.85;font-weight:400;line-height:1.3}
.rows342{display:grid;gap:8px;margin:8px 0}
.row342{display:flex;gap:6px;align-items:center}.row342 .fld{margin:0;min-width:0}.row342 input.fld{flex:1.2}.row342 select.fld{flex:1}
.row342 .btn{min-width:44px;min-height:44px;flex:none}
.kids342{font-weight:700;margin:4px 0}
.md342{display:grid;gap:8px;margin:8px 0}.mr342{padding:8px 12px;border:1px solid var(--line);border-radius:12px}.mr342 small{opacity:.75;margin-left:4px}.mr342 .hint{margin:4px 0 0}
.l342{font-weight:600;margin:12px 0 6px}
.rec342{font:700 1.75rem/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.12em;text-align:center;padding:12px;margin:10px 0;border:2px dashed var(--gold,#c9a24a);border-radius:12px;user-select:all;-webkit-user-select:all}
.p342 p{margin:4px 0}.p342 .btns{flex-wrap:wrap}
.famr339 .age342{flex:0 1 11rem;min-width:8.5rem}
@media (max-width:420px){.row342{flex-wrap:wrap;padding-bottom:8px;border-bottom:1px solid var(--line)}.row342 input.fld{flex:1 1 100%}}`;
  document.head.appendChild(st); })();

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') sujet51('set', {k342: true, v: ['3.42'], t: 'Qui utilise cet appareil ?', s: 'Profils, âge, mode et code parent réunis',
  kw: 'qui utilise appareil assistant famille age profil enfant ado mode simple code parent secours oublie accord parental tablette partagee',
  steps: [
    {x: 'Au premier lancement, l’assistant « Qui utilise cet appareil ? » propose : Moi seulement, Plusieurs personnes ou Un enfant. Il crée les profils avec un prénom et une tranche d’âge.'},
    {x: 'L’âge appartient au profil : avant 18 ans, pas d’IA ; 11 à 14 ans, mode simple proposé ; moins de 11 ans, mode enfant. Choisir le profil en haut de l’écran applique son âge et son mode, même sans code parent pour l’IA.', sel: ['#who339', '#hHelp41']},
    {x: 'Avant 15 ans, un parent donne son accord et choisit un code parent. Un code de secours de 8 caractères est alors affiché une seule fois : notez-le. « Code oublié ? » le demande.'},
    {x: 'Tout se règle dans Paramètres › « Famille et âge » : relancer l’assistant, âge de chaque profil, accord parental, mode d’utilisation, code parent et code de secours.',
      prep: async () => { if (typeof openSettings !== 'function' || (typeof kid337 === 'function' && kid337())) return; openSettings(); if (typeof H51 !== 'undefined') H51.modal = true; await wait342(400);
        const d = document.querySelector('#mbox details[data-k=v97mode]'); if (d) d.open = true; await wait342(200); }, sel: ['#pWiz342', '#mbox']}]});
if (typeof visite41 === 'function') visite41(function (S) {
  if (S.some(x => x && x.s342)) return S;
  /* une seule étape « Famille et âge » remplace celles du mode (V3.37) et des profils (V3.39) */
  const i = S.findIndex(x => x && (x.s337 || x.s339));
  const st = {s342: true, t: 'Famille et âge', sel: ['#who339', '#hSet', '#tabs29 [data-tab="more"]'],
    x: 'Chacun son profil : l’avatar en haut choisit qui lit, et son âge règle l’IA et le mode (simple, enfant). Tout est dans Paramètres › « Famille et âge ».'};
  S = S.filter(x => !(x && (x.s337 || x.s339)));
  S.splice(i >= 0 ? Math.min(i, S.length) : Math.max(0, S.length - 1), 0, st);
  return S;
});
