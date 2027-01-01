/* =====================================================================
   SCANIBOOK V3.40 – ADOS ET PARTAGE
   1. Âge au premier lancement (#age340) : « 18 ans ou plus », « 15 à 17 ans » ou « Moins de 15 ans ».
      Réponse gardée sur l'appareil seulement (localStorage scanly_age340 = adult | teen | child), jamais
      synchronisée. Pas de date de naissance : seule la tranche compte.
      - Moins de 18 ans : pas d'intelligence artificielle (les conditions de Gemini et de Claude la
        réservent aux 18 ans et plus). IA.kid() la coupe déjà (js/01_ia.js), les boutons IA sont cachés.
      - Moins de 15 ans (France, loi Informatique et Libertés art. 45) : un parent donne son accord avec le
        code parent de la V3.37 (créé ici s'il n'existe pas). Tant que l'accord manque, rien ne sort de
        l'appareil : synchronisation GitHub coupée (gh(), js/07_synchro.js) et partage caché
        (html.noc340). L'application marche quand même, en local.
      - Monter de tranche (ex. 17 → 18 ans) demande le code parent s'il existe, sinon une confirmation.
      - En mode enfant (V3.37) la question n'est pas posée : c'est déjà le parent qui a réglé l'appareil.
      Paramètres › Famille et âge (V3.42) › « Âge et accord parental » : changer, donner ou retirer l'accord.
   2. Défis de lecture dans « Mes lectures » (#df340, appelé par reads327, js/87_v327.js) : 8 défis par
      année calculés à partir des livres lus (aucune saisie). Un défi réussi est fêté une fois (tip326),
      mémorisé dans scanly_defis340 {année: [ids]} ; à la première ouverture, les défis déjà réussis sont
      notés sans message.
   3. « Ma carte de lecture » : image JPEG 1080×1350 (nombre de livres lus, pages, couvertures, défis
      réussis), SANS nom ni photo de la personne. Fenêtre d'aperçu puis « Partager / Enregistrer »
      (feuille de partage de l'iPhone) ou téléchargement sur ordinateur.
   ===================================================================== */
'use strict';
const t340 = s => (typeof T28 === 'function' ? T28(s) : s);

/* ---------- 1. Âge ---------- */
const AGE340 = {
  get() { try { const a = localStorage.getItem('scanly_age340'); return a === 'adult' || a === 'teen' || a === 'child' ? a : ''; } catch (e) { return ''; } },
  consent() { try { return localStorage.getItem('scanly_consent340') || ''; } catch (e) { return ''; } },
  /* V3.42 : a peut valoir 'preteen' (11–14 ans, gardé 'child' ici) ; l'âge est aussi écrit dans le profil actif (js/101_v342.js) */
  set(a) { const a4 = a; if (a === 'preteen') a = 'child';
    try { localStorage.setItem('scanly_age340', a); if (a !== 'child') localStorage.removeItem('scanly_consent340'); } catch (e) {}
    if (typeof sync342 === 'function') sync342(a4); AGE340.apply(); },
  apply() {
    const a = AGE340.get(), h = document.documentElement;
    h.classList.toggle('min340', a === 'teen' || a === 'child' || (typeof kidProf342 === 'function' && kidProf342()));
    h.classList.toggle('noc340', noc340());
    if (typeof age378 === 'function') age378();   // V3.78 : tutoiement avant 18 ans
    trie491();   // V4.91
    if (typeof verrou377 === 'function') verrou377();   // V3.77 : sans accord, le navigateur bloque toute recherche en ligne
  }
};
const minor340 = () => { const a = AGE340.get(); return a === 'teen' || a === 'child'; };
/* moins de 15 ans sans accord parental : rien ne doit quitter l'appareil */
const noc340 = () => AGE340.get() === 'child' && !AGE340.consent();
const RANK340 = {child: 0, preteen: 0, teen: 1, adult: 2};
/* V3.42 : quatre tranches (11–14 ans = mode simple proposé) ; 'preteen' et 'child' sont « moins de 15 ans » pour l'accord parental */
const AGES340 = [['adult', '18 ans ou plus'], ['teen', '15 à 17 ans'], ['preteen', '11 à 14 ans'], ['child', 'Moins de 11 ans']];
const age4of340 = () => (typeof age4342 === 'function' ? age4342() : AGE340.get());
const hasPin340 = () => { try { return !!localStorage.getItem('scanly_pin337'); } catch (e) { return false; } };

function close340(el) { if (el) el.remove(); setTimeout(() => { try { if (typeof tutoPref41 === 'function' && !tutoPref41() && !document.querySelector('#modal.on,#tuto41.on')) proposeTuto41(); } catch (e) {} }, 400); }

/* écran 1 : la tranche d'âge (premier lancement, ou Paramètres) */
function ask340(fromSettings) {
  const old = document.getElementById('age340'); if (old) old.remove();
  const cur = age4of340(), el = document.createElement('div'); el.id = 'age340'; el.className = 'a312';
  el.innerHTML = `<div class="a312-box age340" role="dialog" aria-modal="true" aria-labelledby="ageT340">
    <p class="a312-t" id="ageT340">${esc(t340(fromSettings ? 'Âge de la personne qui utilise cet appareil' : 'Bienvenue ! Quel âge avez-vous ?'))}</p>
    <p class="hint">${esc(t340('Certaines fonctions dépendent de l’âge : l’intelligence artificielle est réservée aux 18 ans et plus, et en France un parent donne son accord avant 15 ans. La réponse reste sur cet appareil.'))}</p>
    <div class="ag340" role="radiogroup" aria-label="${esc(t340('Tranche d’âge'))}">${AGES340.map(([k, l]) =>
      `<button type="button" class="btn ${k === cur ? 'p' : 's'}" role="radio" aria-checked="${k === cur}" data-age340="${k}">${esc(t340(l))}</button>`).join('')}</div>
    ${fromSettings ? `<div class="a312-b"><button type="button" class="btn s" data-age340="x">${esc(t340('Annuler'))}</button></div>` : ''}</div>`;
  el.addEventListener('click', async e => {
    const b = e.target.closest('[data-age340]'); if (!b) return;
    const k = b.dataset.age340; if (k === 'x') { el.remove(); return; }
    if (cur && RANK340[k] > RANK340[cur] && !(await up340(k))) return;
    if (k === 'child' || k === 'preteen') { AGE340.set(k); el.remove(); consent340(!fromSettings); return; }
    AGE340.set(k); if (typeof mode342 === 'function') await mode342(undefined, {sw: true}); fromSettings ? el.remove() : close340(el);
    if (k === 'teen') tip340('L’intelligence artificielle est réservée aux 18 ans et plus : ajoutez vos livres par code-barres, par ISBN ou à la main.');
    refresh340();
  });
  document.body.appendChild(el);
  setTimeout(() => { const f = el.querySelector('[data-age340]'); if (f) f.focus(); }, 30);
}
/* monter de tranche : code parent s'il existe, sinon confirmation */
async function up340(k) {
  if (hasPin340()) return pinAsk340('Pour changer la tranche d’âge, un parent saisit son code.');
  const q = t340(k === 'adult' ? 'Confirmez-vous avoir 18 ans ou plus ?' : 'Confirmez-vous avoir 15 ans ou plus ?');
  return typeof ask312 === 'function' ? !!(await ask312(q, {ok: 'Confirmer'})) : window.confirm(q);
}
function tip340(s) { const m = t340(s); if (typeof tip326 === 'function') tip326(m, 7000); else toast(m, 7000); }

/* code parent (celui de la V3.37) : petite fenêtre, Promise<boolean> */
function pinAsk340(why) {
  return new Promise(res => {
    const el = document.createElement('div'); el.id = 'pinAsk340'; el.className = 'a312';
    el.innerHTML = `<div class="a312-box" role="dialog" aria-modal="true" aria-labelledby="pinAT340"><p class="a312-t" id="pinAT340">${I424('lock')} ${esc(t340('Code parent'))}</p>
      <p class="hint">${esc(t340(why))}</p><input class="fld pin340" id="pinAIn340" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" aria-label="${esc(t340('Code parent'))}">
      <p class="msg340" role="alert"></p><div class="a312-b"><button type="button" class="btn s" data-pa340="0">${esc(t340('Annuler'))}</button><button type="button" class="btn p" data-pa340="1">${esc(t340('Valider'))}</button></div></div>`;
    const inp = el.querySelector('input'), msg = el.querySelector('.msg340'); let fails = 0;
    const done = v => { el.remove(); if (v) MODE337.until = Date.now() + 60000; res(v); };   // V4.91 : un code juste vaut 60 s partout
    const go = async () => { if (await checkPin337(inp.value.trim())) return done(true); inp.value = ''; fails++;
      msg.textContent = t340(fails >= 3 ? 'Trop d’essais : attendez 30 secondes.' : 'Code incorrect'); if (fails >= 3) setTimeout(() => done(false), 1500); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-pa340]'); if (b) { if (b.dataset.pa340 === '1') go(); else done(false); } });
    el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } else if (e.key === 'Escape') { e.preventDefault(); done(false); } });
    document.body.appendChild(el); setTimeout(() => inp.focus(), 30);
  });
}

/* écran 2 : accord parental (moins de 15 ans) */
function consent340(first) {
  const old = document.getElementById('age340'); if (old) old.remove();
  const pin = hasPin340(), el = document.createElement('div'); el.id = 'age340'; el.className = 'a312';
  el.innerHTML = `<div class="a312-box age340" role="dialog" aria-modal="true" aria-labelledby="conT340">
    <p class="a312-t" id="conT340">${I424('family')} ${esc(t340('Un parent doit donner son accord'))}</p>
    <p class="hint">${esc(t340('Avant 15 ans, un parent ou responsable légal accepte que LibraID garde la liste des livres de l’enfant et cherche leurs fiches en ligne.'))}</p>
    <ul class="ul340"><li>${esc(t340('Les livres, lectures et photos restent sur cet appareil.'))}</li>
      <li>${esc(t340('Pour remplir les fiches, l’ISBN, le titre ou l’auteur sont envoyés à des bases de livres (BnF, Google Books, Open Library…), jamais le prénom.'))}</li>
      <li>${esc(t340('Pas d’intelligence artificielle, pas de publicité, pas de compte à créer.'))}</li>
      <li>${esc(t340('Synchronisation et partage seulement si vous les activez.'))}</li></ul>
    <label class="chk340"><input type="checkbox" id="conOk340"> <span>${esc(t340('Je suis le parent ou le responsable légal et j’autorise mon enfant à utiliser LibraID.'))}</span></label>
    <label for="conA340">${esc(t340(pin ? 'Code parent' : 'Choisissez un code parent (4 à 6 chiffres)'))}</label>
    <input class="fld pin340" id="conA340" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="${pin ? 'off' : 'new-password'}">
    ${pin ? '' : `<label for="conB340">${esc(t340('Confirmer le code'))}</label><input class="fld pin340" id="conB340" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="new-password">`}
    <p class="msg340" role="alert"></p>
    <div class="a312-b"><button type="button" class="btn s" data-con340="later">${esc(t340('Plus tard'))}</button><button type="button" class="btn p" data-con340="ok">${esc(t340('Donner mon accord'))}</button></div>
    ${lien377()}
    <p class="hint">${esc(t340('Sans accord, l’application marche sur cet appareil seulement : ni recherche en ligne, ni synchronisation, ni partage.'))}</p></div>`;
  const msg = el.querySelector('.msg340');
  el.addEventListener('click', async e => {
    const b = e.target.closest('[data-con340]'); if (!b) return;
    if (b.dataset.con340 === 'later') { AGE340.apply(); if (typeof mode342 === 'function') await mode342(undefined, {noPrompt: true, sw: true}); first ? close340(el) : el.remove(); refresh340(); return; }
    if (!el.querySelector('#conOk340').checked) { msg.textContent = t340('Cochez la case d’accord.'); return; }
    const a = el.querySelector('#conA340').value.trim();
    if (pin) { if (!(await checkPin337(a))) { msg.textContent = t340('Code incorrect'); return; } }
    else { const c = el.querySelector('#conB340').value.trim();
      if (!pinOK337(a)) { msg.textContent = t340('Le code doit faire 4 à 6 chiffres.'); return; }
      if (a !== c) { msg.textContent = t340('Les deux codes ne sont pas identiques.'); return; }
      await setPin337(a, true); }   // V3.42 : montre le code de secours
    try { localStorage.setItem('scanly_consent340', new Date().toISOString().slice(0, 10)); } catch (er) {}
    if (typeof sync342 === 'function') sync342(); AGE340.apply(); if (typeof mode342 === 'function') await mode342(undefined, {noPrompt: true, sw: true}); first ? close340(el) : el.remove(); refresh340();
    toast(t340('Accord parental enregistré'), 3000);
  });
  document.body.appendChild(el);
}

/* première ouverture : on pose la question une fois (pas en mode enfant, déjà réglé par un parent) */
/* V3.42 : l'assistant « Qui utilise cet appareil ? » (js/101_v342.js) remplace cette question au premier lancement */
function boot340() {
  AGE340.apply();
  if (AGE340.get() || (typeof kid337 === 'function' && kid337())) return;
  setTimeout(() => { if (!AGE340.get() && !document.getElementById('age340') && !document.getElementById('who342')) { if (typeof wizard342 === 'function') wizard342(false); else ask340(false); } }, 600);
}

/* Paramètres › Famille et âge (V3.42) : « Âge et accord parental » */
function age340() {
  const a = AGE340.get(), w = document.createElement('div'); w.id = 'pAge340'; w.className = 'p340';
  const lab = (AGES340.find(x => x[0] === age4of340()) || [0, 'Non renseigné'])[1], c = AGE340.consent();
  const who = typeof FAM339 !== 'undefined' && FAM339.on ? `${avH339(who339())} <span data-no-i18n>${esc(who339())}</span> · ` : '';
  w.innerHTML = `<h4>${esc(t340('Âge et accord parental'))}</h4>
    <p>${who}${esc(t340('Tranche d’âge'))} : <b>${esc(t340(lab))}</b></p>
    ${minor340() ? `<p class="hint">${esc(t340('L’intelligence artificielle est désactivée : elle est réservée aux 18 ans et plus.'))}</p>` : ''}
    ${a === 'child' ? `<p>${esc(t340('Accord parental'))} : <b>${c ? esc(t340('donné le')) + ' ' + esc(c) : esc(t340('en attente'))}</b></p>
      ${c ? '' : `<p class="hint">${esc(t340('Sans accord, l’application marche sur cet appareil seulement : ni recherche en ligne, ni synchronisation, ni partage.'))}</p>`}` : ''}
    <div class="btns"><button type="button" class="btn s" id="pAgeChg340">${esc(t340('Changer la tranche d’âge'))}</button>
    ${a === 'child' ? `<button type="button" class="btn ${c ? 's' : 'p'}" id="pAgeCon340">${esc(t340(c ? 'Retirer l’accord' : 'Donner l’accord'))}</button>` : ''}</div>`;
  return w;
}
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t || !t.closest('#pAge340')) return;
  if (t.closest('#pAgeChg340')) { closeModal(); ask340(true); return; }
  if (t.closest('#pAgeCon340')) {
    if (AGE340.consent()) { if (hasPin340() && !(await pinAsk340('Retirer l’accord parental'))) return;
      try { localStorage.removeItem('scanly_consent340'); } catch (er) {} if (typeof sync342 === 'function') sync342(); AGE340.apply(); closeModal(); toast(t340('Accord parental retiré : recherches en ligne, synchronisation et partage coupés.'), 4000); return; }
    closeModal(); consent340(false);
  }
});
function refresh340() { try { if ($('#v-reads.on') && typeof reads327 === 'function') reads327(); } catch (e) {} }

/* garde : sans accord parental, les boutons de partage et de synchronisation (cachés) ne font rien */
const GUARD340 = '#hSync,#mo325Sync,#reco85,#card340,#wishShare27,#shShare366,#wsShare,#outShare366';
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t || !noc340()) return;
  if (!t.closest(GUARD340)) return;
  e.preventDefault(); e.stopImmediatePropagation();
  toast(t340('Il faut d’abord l’accord d’un parent : Paramètres › Famille et âge.'), 4000);
}, true);

/* ---------- 2. Défis de lecture ---------- */
/* date de lecture du lecteur actif (V3.45 : b.readDate = celle du premier lecteur) */
const d340 = b => String((typeof readOf27 === 'function' ? readOf27(b).date : b.readDate) || '');
const lus340 = (own, y) => own.filter(b => (typeof st327 === 'function' ? st327(b) : b.status) === 'Lu' && d340(b).startsWith(y));
const bd340 = b => b.type === 'BD' || b.type === 'Manga' || b.type === 'Comics' || /bande dessin|manga|comics/i.test(b.genre || '');
/* V4.24 : une icône de PATHS (dessin au trait) sur une image canvas */
function dessin424(x, n, X, Y, t, col) {
  const p = new Path2D(), a = (s, k) => +(new RegExp(`\\b${k}="([\\d.]+)"`).exec(s) || [])[1] || 0;
  for (const s of (PATHS[n] || '').match(/<\w[^>]*>/g) || []) {
    if (/^<path/.test(s)) p.addPath(new Path2D(/ d="([^"]+)"/.exec(s)[1]));
    else if (/^<circle/.test(s)) { const c = new Path2D(); c.arc(a(s, 'cx'), a(s, 'cy'), a(s, 'r'), 0, 7); p.addPath(c); }
    else if (/^<rect/.test(s)) { const c = new Path2D(); c.rect(a(s, 'x'), a(s, 'y'), a(s, 'width'), a(s, 'height')); p.addPath(c); } }
  x.save(); x.translate(X, Y); x.scale(t / 24, t / 24); x.strokeStyle = col; x.lineWidth = 1.7; x.lineCap = x.lineJoin = 'round'; x.stroke(p); x.restore();
}
const DEFIS340 = [
  {k: 'first', ic: 'book', t: 'Premier livre', s: 'Finir un livre cette année', n: 1, v: L => L.length},
  {k: 'month', ic: 'calendar', t: 'Trois dans le mois', s: 'Finir 3 livres le même mois', n: 3, v: L => { const m = {}; L.forEach(b => { const k = d340(b).slice(0, 7); m[k] = (m[k] || 0) + 1; }); return Math.max(0, ...Object.values(m)); }},
  {k: 'pages', ic: 'books', t: 'Mille pages', s: 'Lire 1 000 pages dans l’année', n: 1000, v: L => L.reduce((s, b) => s + (Number(b.pages) || 0), 0)},
  {k: 'genres', ic: 'compass', t: 'Explorateur', s: 'Lire 4 genres différents', n: 4, v: L => new Set(L.map(b => norm(b.genre || '')).filter(Boolean)).size},
  {k: 'big', ic: 'thick', t: 'Gros pavé', s: 'Finir un livre de 400 pages ou plus', n: 1, v: L => L.filter(b => Number(b.pages) >= 400).length},
  {k: 'series', ic: 'flag', t: 'Série terminée', s: 'Lire tous vos tomes d’une série (3 tomes ou plus)', n: 1, v: (L, own) => {
    const S = {}; own.forEach(b => { if (b.series) (S[norm(b.series)] = S[norm(b.series)] || []).push(b); });
    const yrs = new Set(L.map(b => b.id));
    return Object.values(S).filter(g => g.length >= 3 && g.every(b => (typeof st327 === 'function' ? st327(b) : b.status) === 'Lu') && g.some(b => yrs.has(b.id))).length; }},
  {k: 'bulles', ic: 'bubble', t: 'Bulles', s: 'Lire 10 BD, mangas ou comics', n: 10, v: L => L.filter(bd340).length},
  {k: 'critic', ic: 'pen', t: 'Critique', s: 'Noter 5 livres lus dans l’année', n: 5, v: L => L.filter(b => note419(b)).length}];
function score340(year) {
  const own = books.filter(b => !b.wish && !b.unknown), L = lus340(own, year);
  const D = typeof defisFor345 === 'function' ? defisFor345() : DEFIS340;   // V3.45 : défis selon l'âge du lecteur
  return D.map(d => { const v = d.v(L, own) || 0; return {d, v, ok: v >= d.n, q: Math.min(100, Math.round(v / d.n * 100))}; });
}
function seen340() { try { return JSON.parse(localStorage.getItem('scanly_defis340') || '{}') || {}; } catch (e) { return {}; } }
/* fête les défis réussis depuis la dernière fois (une fois chacun) */
function check340(year) {
  year = year || String(new Date().getFullYear());
  const K = typeof seenKey345 === 'function' ? seenKey345(year) : year;   // V3.45 : un carnet de défis par lecteur et par tranche
  const S = seen340(), first = !S[K], had = new Set(S[K] || []), R = score340(year), ok = R.filter(r => r.ok).map(r => r.d.k);
  const nw = R.filter(r => r.ok && !had.has(r.d.k));
  S[K] = [...new Set([...had, ...ok])]; try { localStorage.setItem('scanly_defis340', JSON.stringify(S)); } catch (e) {}
  if (typeof famCheck345 === 'function') { try { famCheck345(year); } catch (e) {} }
  if (!first && nw.length && year === String(new Date().getFullYear()))
    nw.forEach(r => { if (typeof cele345 === 'function' && cele345(r)) return; const m = `${t340('Défi réussi')} : ${t340(r.d.t)}`; if (typeof tip326 === 'function') tip326(m, 5000); else toast(m, 5000); });
  return R;
}
/* section « Défis » de « Mes lectures » : appelée à la fin de reads327 (js/87_v327.js) */
function defis340(v, o) {
  if (!v) return;
  const y = o && !o.all ? o.y : String(new Date().getFullYear()), R = check340(y), n = R.filter(r => r.ok).length;
  const kid = typeof set345 === 'function' && set345() === 'kid', vt = (a, b) => (typeof vt345 === 'function' ? vt345(a, b) : t340(a));
  const sec = document.createElement('section'); sec.className = 'rv327-card df340' + (kid ? ' kid345' : ''); sec.id = 'df340';
  sec.innerHTML = `<h3>${kid ? I424('obs') + ' ' + esc(t340('Mes étoiles')) : esc(t340('Défis'))} ${esc(y)} <small>${n} / ${R.length}</small></h3>
    ${typeof famHTML345 === 'function' ? famHTML345(y) : ''}
    <div class="dfg340">${R.map(r => `<div class="dfc340${r.ok ? ' ok' : ''}" data-df340="${r.d.k}"><span class="dfi340" aria-hidden="true">${I424(r.d.ic)}</span>
      <span class="dft340"><b>${esc(t340(r.d.t))}</b><small>${esc(t340(r.d.s))}</small>
      <span class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="${r.d.n}" aria-valuenow="${Math.min(r.v, r.d.n)}" aria-label="${esc(t340(r.d.t))}"><i style="width:${r.q}%"></i></span>
      <small class="dfn340">${r.ok ? '✓ ' + esc(t340('Réussi')) : `${Math.min(r.v, r.d.n).toLocaleString('fr-FR')} / ${r.d.n.toLocaleString('fr-FR')}`}</small></span></div>`).join('')}</div>
    <div class="btns"><button type="button" class="btn g" id="card340" data-y340="${esc(y)}">${I424('cam')} ${esc(t340('Ma carte de lecture'))}</button></div>
    <p class="hint">${esc(noc340() ? t340('Le partage sera possible après l’accord d’un parent.') : vt('Une image à partager avec vos amis : vos livres lus et vos défis, sans votre nom.', 'Une image à partager avec tes amis : tes livres lus et tes défis, sans ton nom.'))}</p>`;
  const top = v.querySelector('.rv327-top'); if (top) top.after(sec); else (v.querySelector('.rv327') || v).appendChild(sec);
}

/* ---------- 3. Carte de lecture (image à partager) ---------- */
const CARD340 = {busy: false, url: ''};
function img340(src) { return Promise.race([srcToImg(src), new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 4000))]); }
function rr340(x, X, Y, W, H, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }
async function draw340(year) {
  const own = books.filter(b => !b.wish && !b.unknown), L = lus340(own, year).sort((a, b) => d340(b).localeCompare(d340(a)));
  const R = score340(year), ok = R.filter(r => r.ok), pages = L.reduce((s, b) => s + (Number(b.pages) || 0), 0);
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const pick = L.slice(0, 12), imgs = await Promise.all(pick.map(b => b.cover && partage379() ? img340(b.cover).catch(() => null) : Promise.resolve(null)));
  const paint = safe => {
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#13213f'); g.addColorStop(1, '#2e4166'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = '#d9b45a'; x.fillRect(80, 92, 90, 6);
    x.textAlign = 'left'; x.fillStyle = '#eef2f8'; x.font = '700 64px Georgia, serif'; x.fillText(`${t340('Mes lectures')} ${year}`, 80, 180);
    x.font = '800 150px system-ui, sans-serif'; x.fillStyle = '#ffd75a'; x.fillText(String(L.length), 80, 340);
    const nw = x.measureText(String(L.length)).width; x.font = '600 44px system-ui, sans-serif'; x.fillStyle = '#eef2f8';
    x.fillText(t340(L.length > 1 ? 'livres lus' : 'livre lu'), 100 + nw, 300);
    if (pages) { x.globalAlpha = .75; x.font = '500 36px system-ui, sans-serif'; x.fillText(`${pages.toLocaleString('fr-FR')} ${t340('pages')}`, 100 + nw, 345); x.globalAlpha = 1; }
    // couvertures : 4 × 3
    const cw = 200, ch = 290, gx = 26, gy = 26, x0 = (W - (4 * cw + 3 * gx)) / 2, y0 = 410;
    pick.forEach((b, i) => {
      const X = x0 + (i % 4) * (cw + gx), Y = y0 + Math.floor(i / 4) * (ch + gy); let im = imgs[i];
      if (im && safe && /^https?:/.test(b.cover || '')) im = null;
      x.save(); rr340(x, X, Y, cw, ch, 10); x.clip();
      if (im) { const s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; x.drawImage(im, X + (cw - w) / 2, Y + (ch - h) / 2, w, h); }
      else if (typeof fakeCover92 === 'function') { try { x.drawImage(fakeCover92(b, cw, ch), X, Y, cw, ch); } catch (e) { x.fillStyle = '#4a5f8a'; x.fillRect(X, Y, cw, ch); } }
      else { x.fillStyle = '#4a5f8a'; x.fillRect(X, Y, cw, ch); }
      x.restore(); x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 2; rr340(x, X, Y, cw, ch, 10); x.stroke();
    });
    if (!pick.length) { x.textAlign = 'center'; x.fillStyle = '#b8c4da'; x.font = 'italic 500 44px Georgia, serif'; x.fillText(t340('Ma pile à lire m’attend !'), W / 2, 700); }
    // défis réussis
    const yb = 1385 - 230; x.textAlign = 'left'; x.fillStyle = '#eef2f8'; x.font = '700 38px system-ui, sans-serif';
    x.fillText(`${ok.length} / ${R.length} ${t340(ok.length > 1 ? 'défis réussis' : 'défi réussi')}`, 80, yb);
    ok.slice(0, 8).forEach((r, i) => dessin424(x, r.d.ic, 80 + i * 78, yb + 32, 56, '#d9b45a'));
    x.textAlign = 'right'; x.globalAlpha = .7; x.font = '700 34px Georgia, serif'; x.fillStyle = '#d9b45a'; x.fillText('LibraID', W - 80, H - 60); x.globalAlpha = 1;
  };
  const out = () => new Promise(res => { try { cv.toBlob(bl => res(bl), 'image/jpeg', .88); } catch (e) { res(null); } });
  paint(false); let bl = await out();
  if (!bl) { paint(true); bl = await out(); }   // couverture Internet sans CORS : couverture dessinée
  cv.width = cv.height = 0; return bl;
}
async function card340(year) {
  if (noc340() || CARD340.busy) return; CARD340.busy = true;
  year = year || String(new Date().getFullYear());
  openModal(`<div class="dhead"><h3>${I424('cam')} ${esc(t340('Ma carte de lecture'))}</h3><button class="x" data-close aria-label="${esc(t340('Fermer'))}">×</button></div><div class="mbody img304 card340"><p class="hint" id="cardMsg340">${esc(t340('Préparation de l’image…'))}</p><div class="img304w"><span class="spin304"></span></div></div>`, 'sm');
  try {
    const blob = await draw340(year); if (!blob) throw new Error('canvas');
    const name = `libraid_lectures_${year}.jpg`, file = new File([blob], name, {type: 'image/jpeg'});
    if (CARD340.url) URL.revokeObjectURL(CARD340.url); CARD340.url = URL.createObjectURL(blob);
    const body = $('#mbox .card340'); if (!body || !$('#modal').classList.contains('on')) return;
    const canShare = !!(navigator.share && navigator.canShare && navigator.canShare({files: [file]}));
    body.innerHTML = `<p class="hint">${esc(typeof vt345 === 'function' ? vt345('L’image montre vos livres lus et vos défis, sans votre nom. Vérifiez-la avant de l’envoyer.', 'L’image montre tes livres lus et tes défis, sans ton nom. Vérifie-la avant de l’envoyer.') : t340('L’image montre vos livres lus et vos défis, sans votre nom. Vérifiez-la avant de l’envoyer.'))}</p>
      <div class="img304w"><img id="cardImg340" alt="${esc(t340('Ma carte de lecture'))}" src="${CARD340.url}"></div>
      <div class="btns"><button type="button" class="btn g" id="cardGo340">${esc(t340(canShare ? 'Partager / Enregistrer' : 'Enregistrer'))}</button></div>`;
    $('#cardGo340').addEventListener('click', async () => {
      if (canShare) { try { await navigator.share({files: [file], title: t340('Mes lectures') + ' ' + year}); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = CARD340.url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    });
  } catch (e) { const m = $('#cardMsg340'); if (m) m.textContent = t340('L’image n’a pas pu être créée.'); }
  finally { CARD340.busy = false; }
}
document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('#card340'); if (b) card340(b.dataset.y340); });

/* ---------- Styles ---------- */
(function css340() { if (document.getElementById('css340')) return; const st = document.createElement('style'); st.id = 'css340';
  st.textContent = `
html.min340 #hAI,html.min340 #mo325AI,html.min340 #bIdent,html.min340 #wkey326,html.noc340 #camBar [data-act=shot],
html.min340 #ad29Cam,html.min340 #ad29Imp,html.min340 #ad34Upd,html.min340 #upd34Btn,html.min340 #welcome [data-act=cam],html.min340 #welcome [data-act=imp],
html.noc340 #qMic,html.noc340 #hSync,html.noc340 #mo325Sync,html.noc340 #reco85{display:none!important}
#ask312{z-index:10070}
#age340,#pinAsk340{z-index:10050}
.age340{max-width:460px;max-height:calc(100vh - 40px);overflow:auto}.age340 .hint{line-height:1.45}
.ag340{display:grid;gap:10px;margin:14px 0 6px}.ag340 .btn{min-height:52px;font-size:1.0625rem;width:100%}
.ul340{margin:6px 0 10px;padding-left:1.2em;font-size:.875rem;line-height:1.45}
.chk340{display:flex;gap:10px;align-items:flex-start;margin:8px 0 10px;font-size:.875rem;line-height:1.4;cursor:pointer}.chk340 input{min-width:22px;min-height:22px;margin-top:1px}
.age340 label[for]{display:block;font-size:.8125rem;font-weight:600;margin-top:6px}
.pin340{width:100%;font-size:1.25rem;letter-spacing:.3em;text-align:center;margin:4px 0}
.msg340{min-height:1.2em;margin:2px 0;color:#c0392b;font-weight:600}
.p340 h4{margin:4px 0 6px;font-size:.9375rem}.p340 p{margin:4px 0}
.df340 h3 small{opacity:.7;font-weight:600;margin-left:6px}
.dfg340{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;margin:8px 0}
.dfc340{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid var(--line);border-radius:12px;opacity:.85}
.dfc340.ok{opacity:1;border-color:var(--gold,#c9a24a);box-shadow:inset 0 0 0 1px var(--gold,#c9a24a)}
.dfi340{font-size:1.75rem;line-height:1.1;min-width:34px;text-align:center;filter:grayscale(1);opacity:.55}.dfc340.ok .dfi340{filter:none;opacity:1}
.dft340{display:grid;gap:3px;flex:1;min-width:0}.dft340 b{font-size:.9375rem}.dft340 small{font-size:.8125rem;opacity:.8;line-height:1.3}
.dft340 .pbar{margin:3px 0 0}.dfn340{font-weight:600}
.card340 .img304w img{max-height:60vh}`;
  document.head.appendChild(st); })();

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot340); else boot340();

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') {
  sujet51('set', {k340: true, v: ['3.40'], t: 'Âge et accord parental', s: 'IA à partir de 18 ans, accord d’un parent avant 15 ans',
    kw: 'age ado adolescent mineur enfant parent accord parental consentement 15 ans 18 ans ia gemini claude rgpd',
    steps: [
      {x: 'À la première ouverture, l’assistant « Qui utilise cet appareil ? » demande l’âge de chaque personne : 18 ans ou plus, 15 à 17 ans, 11 à 14 ans ou moins de 11 ans. Seule la tranche est gardée, dans le profil.'},
      {x: 'Avant 18 ans, l’intelligence artificielle est désactivée (ses conditions la réservent aux adultes) : on ajoute ses livres par code-barres, par ISBN ou à la main.'},
      {x: 'Avant 15 ans, un parent coche l’accord et saisit le code parent. Sans accord, tout marche sur l’appareil, mais ni recherche en ligne, ni synchronisation, ni partage.'},
      {x: 'Paramètres › « Famille et âge » › « Âge et accord parental » : changer la tranche du lecteur actif (le code parent est demandé pour monter), donner ou retirer l’accord.',
        prep: async () => { if (typeof openSettings !== 'function' || (typeof kid337 === 'function' && kid337())) return; openSettings(); if (typeof H51 !== 'undefined') H51.modal = true; await new Promise(r => setTimeout(r, 400));
          const d = document.querySelector('#mbox details[data-k=v97mode]'); if (d) d.open = true; $('#pAge340')?.scrollIntoView({block: 'center'}); await new Promise(r => setTimeout(r, 200)); }, sel: ['#pAge340', '#mbox']}]});
  sujet51('read', {k340d: true, v: ['3.40'], t: 'Défis de lecture et carte à partager', s: '8 défis par année, une image de vos lectures',
    kw: 'defi defis badge medaille challenge objectif carte image partager amis instagram ado lectures annee',
    steps: [
      {x: '« Mes lectures » montre 8 défis pour l’année : premier livre, trois dans le mois, mille pages, quatre genres, un gros pavé, une série terminée, dix BD ou mangas, cinq livres notés. Ils se remplissent tout seuls avec les livres marqués « Lu ».',
        prep: async () => { if (typeof setView === 'function') setView('reads'); await new Promise(r => setTimeout(r, 300)); }, sel: ['#df340', '#v-reads']},
      {x: 'Un défi réussi est fêté une fois par un petit message.', sel: ['#df340 .dfc340', '#df340']},
      {x: '« Ma carte de lecture » crée une image : nombre de livres lus, pages, couvertures et défis réussis, sans votre nom. Partagez-la ou enregistrez-la dans Photos.', sel: ['#card340', '#df340']}]});
}
