/* =====================================================================
   SCANIBOOK V3.37 – MODE SIMPLE ET MODE ENFANT (code parent)
   Paramètres › « Mode d'utilisation » (thème ajouté à SEC97, js/63_v297.js) : Complet, Simple ou Enfant.
   Réglage propre à l'appareil (localStorage scanly_mode337, jamais synchronisé) : une tablette d'enfant
   peut être en mode Enfant pendant que le téléphone du parent reste complet.
   1. Simple (html.simple337) : cache les outils experts (Comme sur les photos, vues 3D gauche/droite,
      tranches photo, Ranger, Imports, Mettre à jour, onglet « Tranche » du
      livre 3D, Mettre en vitrine). Rien n'est supprimé : revenir en Complet rend tout.
   2. Enfant (html.kid337, inclut Simple) : pas d'IA (IA.ready() faux et IA.gate refuse, js/01_ia.js),
      pas de partage (Conseiller, Image), pas de sauvegarde ni de synchronisation, pas de Paramètres,
      pas d'« À vérifier » ; ajout seulement par code-barres ou à la main ; grandes vignettes au Catalogue.
      Supprimer des livres demande le code parent (deleteBooks, js/06_demarrage.js) ; les livres vont de
      toute façon dans la corbeille (30 jours). Bouton « 🔒 Parents » en haut : code → quitter le mode
      enfant ou ouvrir les paramètres. Code oublié : question de calcul pour adulte.
      Récompense : chaque livre fini (« J'ai fini », js/87_v327.js done327) donne une étoile ⭐ ; le
      compteur (#star337) est en haut. Messages pour l'enfant au tutoiement (exception à la règle V3.26).
   Code parent : 4 à 6 chiffres, conservé haché (SHA-256) dans scanly_pin337 ; 3 erreurs = 30 s d'attente.
   ===================================================================== */
'use strict';
const t337 = s => (typeof T28 === 'function' ? T28(s) : s);
const MODE337 = {
  get() { try { const m = localStorage.getItem('scanly_mode337'); return m === 'simple' || m === 'kid' ? m : 'full'; } catch (e) { return 'full'; } },
  until: 0, fails: 0, lockTo: 0,
  set(m) {
    const old = MODE337.get();
    try { if (m === 'full') localStorage.removeItem('scanly_mode337'); else localStorage.setItem('scanly_mode337', m);
      if (m === 'kid' && old !== 'kid') localStorage.setItem('scanly_mode337prev', old); } catch (e) {}
    MODE337.apply();
  },
  apply() {
    const m = MODE337.get(), h = document.documentElement;
    h.classList.toggle('simple337', m !== 'full'); h.classList.toggle('kid337', m === 'kid'); if (typeof age378 === 'function') age378();
    trie491(); head337();
  }
};
const kid337 = () => MODE337.get() === 'kid';

/* ---------- Code parent ---------- */
async function hash337(s) {
  const txt = 'scanibook337:' + s;
  try { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)); return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  catch (e) { let h = 5381; for (const c of txt) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return 'd' + h; }
}
const pinOK337 = s => /^\d{4,6}$/.test(String(s || ''));
/* V3.42 : chaque nouveau code parent s'accompagne d'un code de secours de 8 caractères (js/101_v342.js), montré une fois */
async function setPin337(s, show) { localStorage.setItem('scanly_pin337', await hash337(s)); if (show && typeof rescue342 === 'function') await rescue342(); }
async function checkPin337(s) { const h = localStorage.getItem('scanly_pin337'); return !!h && h === await hash337(String(s || '')); }

/* parent337(raison) → Promise<boolean>. Hors mode enfant : true tout de suite. Un code juste vaut 60 s. */
/* V4.91 : force = demandé aussi hors du mode enfant (profil de 11 à 17 ans, appareil partagé) ; sans code parent sur l'appareil : true */
function parent337(why, force) {
  if ((force ? !pin342() : !kid337()) || Date.now() < MODE337.until) return Promise.resolve(true);
  return new Promise(res => {
    const old = document.getElementById('pin337'); if (old) old.remove();
    const el = document.createElement('div'); el.id = 'pin337'; el.className = 'a312';
    el.innerHTML = `<div class="a312-box" role="dialog" aria-modal="true" aria-labelledby="pinT337">
      <p class="a312-t" id="pinT337">${I424('lock')} ${esc(t337('Code parent'))}</p><p class="pinW337"></p>
      <input id="pinIn337" class="fld" type="password" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="6" aria-label="${esc(t337('Code parent'))}">
      <p class="pinM337" role="alert"></p>
      <div class="a312-b"><button type="button" class="btn s" data-p337="0">${esc(t337('Annuler'))}</button><button type="button" class="btn p" data-p337="1">${esc(t337('Valider'))}</button></div>
      <button type="button" class="lnk337" data-p337="forgot">${esc(t337('Code oublié ?'))}</button></div>`;
    el.querySelector('.pinW337').textContent = why ? t337(why) : '';
    const inp = el.querySelector('#pinIn337'), msg = el.querySelector('.pinM337');
    let gate = null; // question de calcul (code oublié)
    const done = v => { document.removeEventListener('keydown', key, true); el.remove(); if (v) { MODE337.until = Date.now() + 60000; MODE337.fails = 0; } res(v); };
    const valid = async () => {
      if (Date.now() < MODE337.lockTo) { msg.textContent = t337('Trop d’essais : attendez 30 secondes.'); return; }
      const v = inp.value.trim();
      if (gate === 'rec') { if (await checkRec342(v)) { toast(t337('Code de secours accepté. Choisissez un nouveau code parent : Paramètres › Famille et âge.'), 6000); done(true); } else { msg.textContent = t337('Code de secours incorrect'); inp.value = ''; } return; }
      if (gate) { if (Number(v) === gate) { toast(t337('Pensez à choisir un nouveau code : Paramètres › Famille et âge.'), 6000); done(true); } else { msg.textContent = t337('Réponse incorrecte'); inp.value = ''; } return; }
      if (await checkPin337(v)) return done(true);
      inp.value = ''; MODE337.fails++;
      if (MODE337.fails >= 3) { MODE337.fails = 0; MODE337.lockTo = Date.now() + 30000; msg.textContent = t337('Trop d’essais : attendez 30 secondes.'); }
      else msg.textContent = t337('Code incorrect');
    };
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(false); } else if (e.key === 'Enter' && document.activeElement === inp) { e.preventDefault(); e.stopPropagation(); valid(); } };
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-p337]'); if (!b) { if (e.target === el) done(false); return; }
      const a = b.dataset.p337;
      if (a === '0') done(false); else if (a === '1') valid();
      else if (a === 'forgot' && typeof hasRec342 === 'function' && hasRec342()) { gate = 'rec';   // V3.42 : code de secours remis au parent
        el.querySelector('#pinT337').textContent = t337('Code de secours');
        el.querySelector('.pinW337').textContent = t337('Saisissez le code de secours de 8 caractères noté à la création du code parent.');
        inp.type = 'text'; inp.inputMode = 'text'; inp.removeAttribute('pattern'); inp.maxLength = 9; inp.autocapitalize = 'characters'; inp.value = ''; msg.textContent = ''; b.remove(); inp.focus(); }
      else if (a === 'forgot') { const x = 12 + Math.floor(Math.random() * 8), y = 6 + Math.floor(Math.random() * 4); gate = x * y;
        el.querySelector('#pinT337').textContent = t337('Question pour les parents :');
        el.querySelector('.pinW337').textContent = `${x} × ${y} = ?`; el.querySelector('.pinW337').setAttribute('data-no-i18n', '');
        inp.type = 'text'; inp.maxLength = 4; inp.value = ''; msg.textContent = ''; b.remove(); inp.focus(); }
    });
    document.addEventListener('keydown', key, true); document.body.appendChild(el); setTimeout(() => inp.focus(), 30);
  });
}

/* ---------- En-tête : bouton « 🔒 Parents » et compteur d'étoiles (mode enfant) ---------- */
function stars337() { try { return books.filter(b => !b.wish && (typeof st327 === 'function' ? st327(b) : b.status) === 'Lu').length; } catch (e) { return 0; } }
function head337() {
  const help = document.getElementById('hHelp41'); if (!help || !help.parentElement) return;
  let k = document.getElementById('kid337'), s = document.getElementById('star337');
  if (!kid337()) { if (k) k.remove(); if (s) s.remove(); return; }
  if (!s) { s = document.createElement('span'); s.id = 'star337'; s.className = 'star337'; s.setAttribute('role', 'status'); help.parentElement.insertBefore(s, help); }
  if (!k) { k = document.createElement('button'); k.type = 'button'; k.id = 'kid337'; k.className = 'hbtn kid337b';
    k.innerHTML = `<span aria-hidden="true">${I424('lock')}</span><span class="lb">${esc(t337('Parents'))}</span>`; k.title = t337('Espace parents (code)'); k.setAttribute('aria-label', t337('Espace parents (code)'));
    help.parentElement.insertBefore(k, help); }
  const n = stars337(); s.innerHTML = `${I424('obs')} ${n}`; s.title = t337('Mes étoiles : un livre lu = une étoile'); s.setAttribute('aria-label', `${n} ${t337(n > 1 ? 'livres lus' : 'livre lu')}`);
}
async function parents337() {
  if (!(await parent337('Espace parents'))) return;
  openModal(`<div class="dhead"><h3>${I424('lock')} ${esc(t337('Espace parents'))}</h3><button class="x" data-close>×</button></div><div class="mbody sheet29">
    ${sheetBtn29('pa337Quit', I424('unlock'), esc(t337('Quitter le mode enfant')), esc(t337('Revenir au mode complet ou simple')))}
    ${sheetBtn29('pa337Set', I424('gear'), esc(t337('Ouvrir les paramètres')), esc(t337('Le mode enfant reste actif')))}
  </div>`, 'sm');
  $('#pa337Quit').onclick = () => { let prev = 'full'; try { prev = localStorage.getItem('scanly_mode337prev') || 'full'; } catch (e) {}
    MODE337.until = Date.now() + 60000; closeModal(); MODE337.set(prev === 'simple' ? 'simple' : 'full'); toast(t337('Mode enfant désactivé'), 3000); };
  $('#pa337Set').onclick = () => { closeModal(); openSettings(); };
}

/* ---------- Récompense : un livre fini = une étoile (appelé par done327, js/87_v327.js) ---------- */
function reward337() {
  if (!kid337()) return;
  setTimeout(() => {
    head337(); const n = stars337();
    const p = document.createElement('div'); p.className = 'pop337'; p.setAttribute('aria-hidden', 'true'); p.innerHTML = I424('obs');
    document.body.appendChild(p); setTimeout(() => p.remove(), 1600);
    toast(`${t337('Bravo !')} ${n} ${t337(n > 1 ? 'livres lus' : 'livre lu')}`, 3500);
  }, 350);
}

/* ---------- Garde : en mode enfant, ces boutons (masqués) demandent le code s'ils sont atteints ---------- */
const GUARD337 = '#hSet,#mo325Set,#hSave,#mo325Save,#hSync,#mo325Sync,#hAI,#mo325AI,#reco85,#shDel20,#bEdit327,#tabs29 [data-tab=loan],[data-n355=loan]';
let pass337 = false;
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t) return;
  if (t.closest('#kid337')) { e.preventDefault(); parents337(); return; }
  if (pass337 || !kid337()) return;
  const g = t.closest(GUARD337); if (!g || Date.now() < MODE337.until) return;
  e.preventDefault(); e.stopImmediatePropagation();
  parent337('Réservé aux parents').then(ok => { if (ok && g.isConnected) { pass337 = true; try { g.click(); } finally { pass337 = false; } } });
}, true);

/* ---------- Paramètres › Mode d'utilisation ---------- */
const MODES337 = [
  ['full', 'Complet', 'Toutes les fonctions.'],
  ['simple', 'Simple', 'Cache les outils experts : détourage, tranches, rangement automatique, vues 3D avancées.'],
  ['kid', 'Enfant', 'Mode simple sans IA, sans partage ni sauvegarde. Supprimer et les paramètres demandent le code parent.']];
function mode337() {
  const m = MODE337.get(), w = document.createElement('div'); w.id = 'pMode337'; w.className = 'p337';
  w.innerHTML = `<div class="m337" role="radiogroup" aria-label="${esc(t337('Mode d’utilisation'))}">${MODES337.map(([k, t, s]) =>
      `<button type="button" class="m337b${k === m ? ' on' : ''}" role="radio" aria-checked="${k === m}" data-m337="${k}"><span class="i337" aria-hidden="true">${picto422(k)}</span><span><b>${esc(t337(t))}</b><small>${esc(t337(s))}</small></span></button>`).join('')}</div>
    <div class="pin337f" id="pinF337" hidden>
      <label for="pinA337">${esc(t337('Code parent (4 à 6 chiffres)'))}</label><input class="fld" id="pinA337" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="new-password">
      <label for="pinB337">${esc(t337('Confirmer le code'))}</label><input class="fld" id="pinB337" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="new-password">
      <p class="hint" id="pinMsg337" role="alert"></p>
      <div class="btns"><button type="button" class="btn p" id="pinGo337">${esc(t337(m === 'kid' ? 'Enregistrer le code' : 'Activer le mode enfant'))}</button></div></div>
    ${m === 'kid' ? `<div class="btns"><button type="button" class="btn s" id="pinChg337">${esc(t337('Changer le code parent'))}</button></div>` : ''}
    <p class="hint">${esc(t337('Réglage propre à cet appareil : il n’est pas synchronisé.'))}</p>`;
  return w;
}
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t || !t.closest('#pMode337')) return;
  const b = t.closest('[data-m337]'), f = $('#pinF337');
  if (b) { const k = b.dataset.m337;
    if (k === 'kid') { if (kid337()) return; f.hidden = false; $('#pinA337').focus(); return; }
    f.hidden = true; if (kid337() && !(await parent337('Quitter le mode enfant'))) return;
    MODE337.set(k); if (typeof modeSet342 === 'function') modeSet342(k);   // V3.42 : le mode suit le profil actif
    $$('#pMode337 [data-m337]').forEach(x => { const on = x.dataset.m337 === k; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); });
    const c = $('#pinChg337'); if (c) c.parentElement.remove();
    toast(t337(k === 'simple' ? 'Mode simple activé' : 'Mode complet activé'), 2500); return; }
  if (t.closest('#pinChg337')) { f.hidden = false; $('#pinA337').focus(); return; }
  if (t.closest('#pinGo337')) {
    const a = $('#pinA337').value.trim(), c = $('#pinB337').value.trim(), msg = $('#pinMsg337');
    if (!pinOK337(a)) { msg.textContent = t337('Le code doit faire 4 à 6 chiffres.'); return; }
    if (a !== c) { msg.textContent = t337('Les deux codes ne sont pas identiques.'); return; }
    await setPin337(a, true);
    if (kid337()) { f.hidden = true; $('#pinA337').value = $('#pinB337').value = ''; toast(t337('Code parent enregistré'), 2500); return; }
    MODE337.set('kid'); MODE337.until = 0; closeModal();
    toast(t337('Mode enfant activé. Pour en sortir : bouton Parents en haut.'), 6000);
  }
});

/* ---------- Styles ---------- */
(function css337() { if (document.getElementById('css337')) return; const st = document.createElement('style'); st.id = 'css337';
  st.textContent = `
html.simple337 #camBar .orig,html.simple337 #camBar .orig+.sep,html.simple337 #camBar [data-cam=left],html.simple337 #camBar [data-cam=right],
html.simple337 #camBar [data-cam=photo],html.simple337 #camBar [data-act=imports],
html.simple337 #upd34Btn,html.simple337 #camBar [data-act=sort],html.simple337 #zoom55 .z60-tab[data-grp60=spine],html.simple337 #bFace{display:none!important}
html.kid337 #hAI,html.kid337 #mo325AI,html.kid337 #hSave,html.kid337 #mo325Save,html.kid337 #hSync,html.kid337 #mo325Sync,html.kid337 #hSet,html.kid337 #mo325Set,
html.kid337 #mo325Rev,html.kid337 #viewSeg [data-v=review],html.kid337 #reco85,html.kid337 #camBar [data-act=shot],html.kid337 #ad29Cam,
html.kid337 #ad29Imp,html.kid337 #ad29Csv,html.kid337 #ad34Upd,html.kid337 #wkey326,html.kid337 #bIdent{display:none!important}
html.kid337 .grid{grid-template-columns:repeat(auto-fill,minmax(170px,1fr))}
@media (max-width:600px){html.kid337 .grid{grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}}
.star337{display:inline-flex;align-items:center;min-height:36px;padding:0 10px;border-radius:999px;background:rgba(255,215,90,.18);color:#ffd75a;font-weight:700;font-size:.9375rem;white-space:nowrap}
.kid337b{gap:6px;min-width:44px;min-height:44px}
@media (max-width:420px){.kid337b .lb{display:none}}
.p337 .m337{display:grid;gap:8px}
.m337b{display:flex;gap:12px;align-items:flex-start;text-align:left;width:100%;min-height:56px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:transparent;color:inherit;cursor:pointer;font:inherit}
.m337b .i337{flex:none;font-size:1.375rem;line-height:1.2;min-width:26px;text-align:center}
.m337b b{display:block;font-size:.9375rem}.m337b small{display:block;opacity:.8;font-size:.8125rem;line-height:1.35;margin-top:2px}
.m337b.on{border-color:var(--gold,#c9a24a);box-shadow:inset 0 0 0 1px var(--gold,#c9a24a)}
.pin337f{display:grid;gap:6px;margin:10px 0;padding:10px 12px;border:1px dashed var(--line);border-radius:12px}
.pin337f[hidden]{display:none}.pin337f label{font-size:.8125rem;font-weight:600}
#pin337 .fld{width:100%;font-size:1.375rem;letter-spacing:.3em;text-align:center;margin:6px 0}
#pin337 .pinW337{margin:0 0 4px;opacity:.85}#pin337 .pinM337{min-height:1.2em;margin:2px 0;color:#c0392b;font-weight:600}
#pin337 .lnk337{background:none;border:0;color:inherit;opacity:.75;text-decoration:underline;margin-top:10px;min-height:44px;cursor:pointer;font:inherit}
.pop337{position:fixed;left:50%;top:42%;z-index:9999;font-size:6rem;pointer-events:none;transform:translate(-50%,-50%) scale(.2);opacity:0;animation:pop337 1.5s ease-out forwards}
@keyframes pop337{25%{transform:translate(-50%,-50%) scale(1.15);opacity:1}60%{transform:translate(-50%,-60%) scale(1);opacity:1}100%{transform:translate(-50%,-90%) scale(.8);opacity:0}}
@media (prefers-reduced-motion:reduce){.pop337{animation-duration:.01s}}`;
  document.head.appendChild(st); })();

MODE337.apply();
document.addEventListener('DOMContentLoaded', () => setTimeout(() => MODE337.apply(), 0));
setInterval(() => { if (kid337() && !document.hidden) head337(); }, 5000);

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') sujet51('set', {k337: true, v: ['3.37'], t: 'Mode simple et mode enfant', s: 'Moins d’outils, ou un espace protégé par un code parent',
  kw: 'mode simple enfant parent code verrou controle parental cacher outils experts debutant senior famille etoile recompense',
  steps: [
    {x: 'Paramètres › « Famille et âge » › « Mode d’utilisation » : Complet (toutes les fonctions), Simple (les outils experts sont cachés : détourage, tranches, rangement automatique, vues 3D avancées) ou Enfant.',
      prep: async () => { if (typeof openSettings !== 'function') return; if (kid337()) return; openSettings(); if (typeof H51 !== 'undefined') H51.modal = true; await new Promise(r => setTimeout(r, 400));
        const d = document.querySelector('#mbox details[data-k=v97mode]'); if (d) d.open = true; $('#pMode337')?.scrollIntoView({block: 'center'}); await new Promise(r => setTimeout(r, 200)); }, sel: ['#pMode337', '#mbox']},
    {x: 'Mode enfant : choisissez un code parent de 4 à 6 chiffres. L’enfant garde sa bibliothèque, ses lectures et l’ajout par code-barres. L’IA, le partage, la sauvegarde et les paramètres disparaissent, et supprimer un livre demande le code.', sel: ['#pMode337 [data-m337="kid"]', '#pMode337']},
    {x: 'Chaque livre fini (« J’ai fini ») rapporte une étoile ; le compteur s’affiche en haut de l’écran.', sel: ['#star337', '#hHelp41']},
    {x: 'Pour sortir du mode enfant : bouton « Parents » en haut, puis le code. Code oublié : « Code oublié ? » demande le code de secours de 8 caractères remis à la création du code, puis choisissez un nouveau code.', sel: ['#kid337', '#hHelp41']}]});
if (typeof visite41 === 'function') visite41(function (S) {
  if (S.some(x => x && x.s337)) return S;
  S.splice(Math.max(0, S.length - 1), 0, {s337: true, t: 'Mode simple ou enfant', sel: ['#hSet', '#tabs29 [data-tab="more"]'],
    x: 'Trop d’outils ? Paramètres › « Famille et âge » propose un mode Simple, et un mode Enfant protégé par un code parent.'});
  return S;
});
