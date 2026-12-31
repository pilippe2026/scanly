/* =====================================================================
   LIBRAID V4.62 – COPIE EN LIGNE CHIFFRÉE AVEC UN CODE FAMILIAL
   Avant : la bibliothèque en ligne était dans un dépôt GitHub privé, mais lisible par GitHub et par quiconque avait la clé d'accès.
   Maintenant, si la famille l'active : tout est chiffré sur l'appareil avant de partir.
   - Code : 25 caractères tirés au hasard (125 bits), jamais choisi à la main, jamais envoyé à GitHub. Gardé dans scanly_fam462
     {c: code, r: dépôt}, transmis par le QR code familial (js/105_v346.js), ou tapé une fois.
   - HKDF-SHA-256 en tire deux clés : AES-256-GCM (contenu, avec le chemin du fichier comme donnée liée) et HMAC (noms des fichiers :
     l'empreinte d'une image connue ne se devine pas).
   - scanly-data/core-<8 caractères tirés du code>.enc remplace core.json ; scanly-data/enc/<nom>.txt remplace img/<empreinte>.txt.
     Le nom du fichier dit donc tout de suite si le code de cet appareil est le bon.
   - core.json présent = quelqu'un a envoyé en clair APRÈS (appareil pas à jour) : il est lu, fusionné, puis de nouveau chiffré.
   - Copie chiffrée et pas de code, ou un autre code : on n'écrit JAMAIS rien en ligne, on demande le code.
   L'historique GitHub garde les anciens envois en clair : l'écran le dit et explique comment s'en débarrasser.
   ===================================================================== */
'use strict';
const t462 = s => { s = VENTE379 ? String(s).replace(/ode familial/g, 'ode de secours') : s; return typeof T28 === 'function' ? T28(s) : s; };   // V4.84 : dans l'édition vendue, ce code ne sert plus qu'en secours
const CH462 = {KEY: 'scanly_fam462', ENC: DIR + '/enc/', RE: new RegExp('^' + DIR + '/core-([0-9a-f]{8})\\.enc$'), ABC: '0123456789ABCDEFGHJKMNPQRSTVWXYZ', memo: null, demande: false,
  get fam() { return lire461(this.KEY, null); }, set fam(v) { if (v) localStorage.setItem(this.KEY, JSON.stringify(v)); else localStorage.removeItem(this.KEY); this.memo = null; },
  get repo() { return SY.owner + '/' + SY.repo; }};
const err462 = m => Object.assign(new Error(t462(m)), {code462: true});

/* ---------- Code ---------- */
function nouveau462() { const u = crypto.getRandomValues(new Uint8Array(25)); return [...u].map(x => CH462.ABC[x & 31]).join(''); }
/* V4.82 : lettres jumelles venues d'un autre clavier ou d'un texte copié (cyrillique, grec, pleine chasse, Ø) : lues comme les nôtres */
const JUMELLES482 = {'А': 'A', 'В': 'B', 'С': 'C', 'Е': 'E', 'Н': 'H', 'К': 'K', 'М': 'M', 'О': '0', 'Р': 'P', 'Т': 'T', 'Х': 'X', 'У': 'Y', 'І': '1', 'Ј': 'J', 'Ѕ': 'S', 'Α': 'A', 'Β': 'B', 'Ε': 'E', 'Ζ': 'Z', 'Η': 'H', 'Ι': '1', 'Κ': 'K', 'Μ': 'M', 'Ν': 'N', 'Ο': '0', 'Ρ': 'P', 'Τ': 'T', 'Υ': 'Y', 'Χ': 'X', 'Ø': '0', '∅': '0'};
const net462 = s => String(s || '').normalize('NFKD').toUpperCase().replace(/[^\x00-\x7f]/g, c => JUMELLES482[c] || '').replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
const court482 = c => 'Le code compte 25 caractères : {0} lus. Vérifiez le code, ou lisez le QR code.'.replace('{0}', c.length);
const joli462 = c => c.replace(/(.{5})(?=.)/g, '$1-');

/* ---------- Chiffrement ---------- */
const b64de462 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
const deb64462 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
/* image « data:…;base64, » : rangée en octets (sinon le base64 serait compté deux fois) ; [1][longueur du type][type][octets], sinon [0][texte] */
function emballer462(s) {
  const T = new TextEncoder(), m = /^data:([\w/+.;=-]{1,200});base64,([A-Za-z0-9+/=]+)$/.exec(s);
  if (m) { const u = deb64462(m[2]); if (b64de462(u) === m[2]) { const t = T.encode(m[1]), o = new Uint8Array(2 + t.length + u.length); o[0] = 1; o[1] = t.length; o.set(t, 2); o.set(u, 2 + t.length); return o; } }
  const t = T.encode(s), o = new Uint8Array(1 + t.length); o.set(t, 1); return o;
}
function deballer462(o) { const D = new TextDecoder(); return o[0] === 1 ? 'data:' + D.decode(o.subarray(2, 2 + o[1])) + ';base64,' + b64de462(o.subarray(2 + o[1])) : D.decode(o.subarray(1)); }
/* coffre d'un code : noms des fichiers et contenu */
async function coffreDe462(code) {
  const T = new TextEncoder(), base = await crypto.subtle.importKey('raw', T.encode(code), 'HKDF', false, ['deriveKey']), sel = T.encode('LibraID famille');
  const tirer = (info, alg, us) => crypto.subtle.deriveKey({name: 'HKDF', hash: 'SHA-256', salt: sel, info: T.encode(info)}, base, alg, false, us);
  const aes = await tirer('contenu', {name: 'AES-GCM', length: 256}, ['encrypt', 'decrypt']), mac = await tirer('noms', {name: 'HMAC', hash: 'SHA-256', length: 256}, ['sign']);
  const nom = async s => [...new Uint8Array(await crypto.subtle.sign('HMAC', mac, T.encode(s)))].map(x => x.toString(16).padStart(2, '0')).join('');
  const C = {noms: new Map(), nuage: async () => ({i: (await nom('nuage numero')).slice(0, 32), s: await nom('nuage acces')}), core: `${DIR}/core-${(await nom('core')).slice(0, 8)}.enc`,
    async prevoir(L) { for (const k of L) if (!C.noms.has(k)) C.noms.set(k, `${CH462.ENC}${(await nom('img ' + k)).slice(0, 40)}.txt`); return C; },
    chemin: k => C.noms.get(k),
    async sceller(p, s) { const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv, additionalData: T.encode(p)}, aes, emballer462(s))), o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12); return b64de462(o); },
    async ouvrir(p, s) { const o = deb64462(s); try { return deballer462(new Uint8Array(await crypto.subtle.decrypt({name: 'AES-GCM', iv: o.subarray(0, 12), additionalData: T.encode(p)}, aes, o.subarray(12)))); } catch (e) { throw new Error(t462('Un fichier de la copie en ligne est abîmé : rien n’a été changé sur cet appareil.')); } }};
  return C;
}
async function coffre462() { const f = CH462.fam; if (!f || !f.c) return null; if (!CH462.memo || CH462.memo.c !== f.c) CH462.memo = {c: f.c, C: await coffreDe462(f.c)}; return CH462.memo.C; }

/* ---------- Appelé par la synchronisation (js/07_synchro.js, js/145_v439.js, js/133_v419.js) ---------- */
const chemin462 = (k, C) => (C ? C.chemin(k) : IMGP + k + '.txt');
/* avant tout envoi. paths : fichiers en ligne. Renvoie le coffre, ou null (bibliothèque en clair) ; refuse au moindre doute */
async function pourEnvoi462(paths) {
  const C = await coffre462(), enc = [...paths].filter(p => CH462.RE.test(p)), clair = paths.has(DIR + '/core.json');
  if (VENTE379 && !C) throw err462('Votre bibliothèque en ligne est chiffrée : saisissez le code familial.');   // V4.64 : jamais d'envoi en clair vers le serveur de LibraID
  if (enc.length && !C) throw err462('Votre bibliothèque en ligne est chiffrée : saisissez le code familial.');
  if (enc.length && !enc.includes(C.core)) throw err462('Le code familial de cet appareil n’est pas celui de la bibliothèque en ligne : saisissez le bon.');
  if (C && clair && !enc.length && CH462.fam.r !== CH462.repo) throw new Error(t462('Ce dépôt contient une autre bibliothèque, non chiffrée. Choisissez un dépôt vide.'));
  return C;
}
/* la bibliothèque en ligne ; map : chemin → blob ; null s'il n'y en a pas */
async function lireCore462(map) {
  const lire = async p => utf8b64((await gh('/git/blobs/' + map.get(p))).content), p = DIR + '/core.json';
  if (map.has(p)) return JSON.parse(await lire(p));
  const enc = [...map.keys()].filter(x => CH462.RE.test(x)); if (!enc.length) return null;
  const C = await pourEnvoi462(new Set(enc)); return JSON.parse(await C.ouvrir(C.core, await lire(C.core)));
}
/* où lire chaque image : en clair ou chiffrée ; k → chemin ou undefined */
async function ou462(L, map) { const C = await coffre462(); if (C) await C.prevoir(L); return k => [C && C.chemin(k), IMGP + k + '.txt'].find(p => p && map.has(p)); }
async function lireImg462(p, texte) { return p.startsWith(CH462.ENC) ? (await coffre462()).ouvrir(p, texte) : texte; }
/* envoi chiffré : fichiers en clair à retirer ; une image utilisée dont la version chiffrée n'est pas en ligne est gardée */
function clairs462(tree, core, C, refs, la) {
  if (!C || tree.truncated || (!core.books.length && !core.cases.length)) return [];
  return tree.tree.filter(x => x.type === 'blob' && (x.path === DIR + '/core.json' || (x.path.startsWith(IMGP) && !(refs.has(x.path.slice(IMGP.length, -4)) && !la.has(C.chemin(x.path.slice(IMGP.length, -4)))))));
}
function lie462(C) { const f = CH462.fam; if (C && f && f.r !== CH462.repo) { const m = CH462.memo; CH462.fam = {...f, r: CH462.repo}; CH462.memo = m; } }

/* ---------- Écrans ---------- */
const fen462 = (titre, corps) => { openModal(`<div class="dhead"><h3>${esc(t462(titre))}</h3><button class="x" data-close aria-label="${esc(t462('Fermer'))}">×</button></div><div class="mbody fam462">${corps}<p class="msg346" id="m462" role="status" aria-live="polite"></p></div>`, 'sm'); };
const dire462 = (s, tourne) => { const m = $('#m462'); if (m) m.innerHTML = (tourne ? '<span class="spin"></span> ' : '') + esc(t462(s)); };
const code462 = c => `<output class="code462" id="code462" data-no-i18n>${joli462(c)}</output><div class="btns"><button type="button" class="btn s" data-copie462>${esc(t462('Copier le code'))}</button></div>`;
document.addEventListener('click', async e => {
  const b = e.target && e.target.closest && e.target.closest('[data-copie462],[data-act462],[data-voir462],[data-saisir462]'); if (!b) return;
  if (b.dataset.copie462 !== undefined) { try { await navigator.clipboard.writeText($('#code462').textContent); toast(t462('Code copié. Rangez-le dans un endroit sûr, puis effacez-le du presse-papiers.'), 5000); } catch (er) { toast(t462('Copie impossible sur cet appareil.')); } }
  else if (b.dataset.act462 !== undefined) activer462(); else if (b.dataset.voir462 !== undefined) voir462(); else demander462(true);
});
function interdit462() {
  if (typeof kid337 === 'function' && kid337()) return true;
  if (typeof noc340 === 'function' && noc340()) { toast(t462('Synchronisation coupée : il faut d’abord l’accord d’un parent (Paramètres › Confidentialité et sécurité).'), 5000); return true; }
  return !syncOn();
}
async function activer462() {
  if (interdit462()) return; if (CH462.fam) return voir462();
  const c = nouveau462();
  fen462('Chiffrer la copie en ligne', `<p>${esc(t462('Personne ne pourra lire votre bibliothèque en ligne sans ce code, pas même GitHub. Notez-le sur papier ou dans un gestionnaire de mots de passe.'))}</p>${code462(c)}
    <p class="warn346">⚠︎ ${esc(t462('Si vous perdez le code et tous vos appareils, la copie en ligne sera illisible pour toujours.'))}</p>
    <p class="hint">${esc(t462('Ouvrez d’abord LibraID sur chaque appareil de la famille, pour qu’il se mette à jour. Ensuite, chacun demandera le code une seule fois.'))}</p>
    <label class="l" for="fin462">${esc(t462('Pour vérifier que vous l’avez noté, tapez les 5 derniers caractères'))}</label><input class="fld pin346" id="fin462" maxlength="7" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false">
    <div class="btns"><button type="button" class="btn p" id="ok462">${esc(t462('Chiffrer maintenant'))}</button></div>`);
  $('#ok462').onclick = async () => {
    if (net462($('#fin462').value) !== c.slice(-5)) return dire462('Ces 5 caractères ne correspondent pas à la fin du code.');
    const ok = $('#ok462'); ok.disabled = true; dire462('Synchronisation, puis chiffrement. Gardez l’application ouverte…', true);
    const stop = m => { if ($('#m462')) dire462(m); else toast(t462(m), 7000); if (ok.isConnected) ok.disabled = false; };
    for (let i = 0; SY.busy && i < 600; i++) await sleep(200);
    if (SY.busy) return stop('Une synchronisation est déjà en cours. Réessayez dans un moment.');
    if (CH462.fam && CH462.fam.c !== c) return stop('Un code familial existe déjà sur cet appareil.');
    if (!CH462.fam) { try { if (await enLigne462()) return stop('Votre bibliothèque en ligne est chiffrée : saisissez le code familial.'); } catch (e) { return stop(e.message); } CH462.fam = {c, r: CH462.repo}; }
    SY.dirty = true; await syncNow(); if (!SY.err && SY.dirty) await syncPush();   // reçoit d'abord ce que les autres ont envoyé ; le code étant posé, plus rien ne part en clair
    pane462(); renderSyncInfo();
    if (SY.err || SY.dirty) return stop(SY.err || 'Le chiffrement se terminera au prochain envoi.');
    fen462('Copie en ligne chiffrée', `<p class="ok346">✔ ${esc(t462('C’est fait. Livres, photos, notes, contacts et profils sont maintenant illisibles sans le code familial.'))}</p>
      <p>${esc(t462('Sur les autres appareils : tapez le code quand LibraID le demande, ou lisez de nouveau le QR code familial.'))}</p>
      <details><summary>${esc(t462('Effacer aussi les anciens envois'))}</summary><p>${esc(t462('GitHub garde dans son historique les envois faits avant le chiffrement. Pour les effacer : créez un nouveau dépôt privé, reliez-y vos appareils avec une nouvelle clé d’accès, vérifiez que tous vos livres y sont, puis supprimez l’ancien dépôt sur GitHub.'))}</p></details>
      <div class="btns"><button type="button" class="btn g" id="qr346">${esc(t462('Ajouter un appareil (QR code)'))}</button><button type="button" class="btn s" data-close>${esc(t462('Terminé'))}</button></div>`);
  };
}
function voir462() {
  const f = CH462.fam; if (interdit462() || !f) return;
  fen462('Code familial', `<p>${esc(t462('Ce code ouvre votre bibliothèque en ligne. Ne le donnez qu’aux personnes de la famille.'))}</p>${code462(f.c)}`);
}
/* chemins des bibliothèques chiffrées en ligne, ou null */
async function enLigne462() { const h = await headInfo(); if (h.empty) return null; const L = (await gh(`/git/trees/${h.tree}?recursive=1`)).tree.map(x => x.path).filter(p => CH462.RE.test(p)); return L.length ? L : null; }
/* copie chiffrée, code absent ou différent. bouton = demandé par la personne ; sinon une fois par ouverture, quand l'écran est libre */
async function demander462(bouton) {
  if ((typeof kid337 === 'function' && kid337()) || !syncOn()) return;
  if (VENTE379 && bouton) return saisir464();
  if (!bouton) { if (CH462.demande) return; CH462.demande = true; while (busy326()) await sleep(1000); if (VENTE379) return saisir464(); }
  fen462('Code familial', `<p>${esc(t462('Votre bibliothèque en ligne est chiffrée. Tapez le code familial, ou lisez le QR code sur un appareil déjà relié.'))}</p>
    <label class="l" for="in462">${esc(t462('Code familial (25 caractères)'))}</label><input class="fld in462" id="in462" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX">
    <div class="btns"><button type="button" class="btn p" id="go462">${esc(t462('Ouvrir la bibliothèque'))}</button><button type="button" class="btn s" id="jn346">${esc(t462('Lire le QR code'))}</button></div>
    <p class="hint">${esc(t462('Où le trouver : sur un appareil relié, Paramètres › Sauvegarde et synchronisation › « Voir le code familial ».'))}</p>`);
  $('#in462').oninput = () => { dire462(''); };
  const go = async () => {
    const c = net462($('#in462').value); if (c.length !== 25) return dire462(court482(c));
    dire462('Vérification…', true);
    try { const L = await enLigne462(), C = await coffreDe462(c); if (L && !L.includes(C.core)) return dire462('Ce n’est pas le code de cette bibliothèque.');
      if (!L) return dire462('La bibliothèque en ligne n’est pas chiffrée : aucun code n’est nécessaire.'); }
    catch (e) { return dire462(e.message); }
    CH462.fam = {c, r: CH462.repo}; SY.err = ''; closeModal(); toast(t462('Code familial accepté.') + ' ' + t462('Récupération en cours…'), 4000); syncNow();
  };
  $('#go462').onclick = go; $('#in462').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
}
/* Paramètres › Sauvegarde et synchronisation (appelé par bindSyncSettings) */
function pane462() {
  const a = $('#pJoin346'); let el = $('#ch462'); if (!a || VENTE379) return; if (!syncOn()) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'ch462'; a.after(el); }
  const btn = (k, t, c) => `<button type="button" class="btn ${c}" data-${k}462>${esc(t462(t))}</button>`;
  el.innerHTML = CH462.fam ? `<p class="ok346">✔ ${esc(t462('Copie en ligne chiffrée'))}</p>${btn('voir', 'Voir le code familial', 's')} ${btn('saisir', 'Saisir un autre code', 's')}`
    : `${btn('act', 'Chiffrer la copie en ligne', 'g')} ${btn('saisir', 'Saisir le code familial', 's')}<p class="hint">${esc(t462('Sans chiffrement, la copie est privée, mais GitHub ou une personne qui aurait votre clé d’accès pourrait la lire.'))}</p>`;
}
{ const s = document.createElement('style'); s.id = 'css462'; s.textContent = `#ch462{margin:10px 0}#ch462 .btn,.fam462 .btn{min-height:44px;margin:0 6px 6px 0}
.code462{display:block;margin:12px 0;padding:14px 10px;border:1px solid var(--gold2);border-radius:12px;text-align:center;font:600 1.125rem/1.7 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.04em;overflow-wrap:break-word;user-select:all;-webkit-user-select:all}
.fam462 .in462{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:1rem}.fam462 summary{min-height:44px;display:flex;align-items:center;cursor:pointer;color:var(--gold2)}`; document.head.appendChild(s); }

/* ---------- Aide ---------- */
if (typeof sujet51 === 'function') { const prep = () => settings51('#ch462');
  sujet51('save', {k462: true, v: ['4.62'], t: 'Chiffrer la copie en ligne', s: 'Un code familial protège votre bibliothèque',
    kw: 'chiffrer chiffrement code familial secret confidentialite securite prive github contacts enfants mot de passe perdu', steps: [
      {x: '« Chiffrer la copie en ligne » crée un code familial de 25 caractères. Notez-le : sans lui, personne ne peut lire votre bibliothèque en ligne, pas même GitHub.', prep, sel: ['#ch462', '#pJoin346', '#mbox']},
      {x: 'Chaque autre appareil demande le code une seule fois. Le QR code familial le transmet aussi : rien à taper.', prep, sel: ['#pJoin346', '#mbox']},
      {x: '« Voir le code familial » le montre à nouveau sur un appareil relié. Si le code et tous les appareils sont perdus, la copie en ligne reste illisible.', prep, sel: ['#ch462', '#pJoin346', '#mbox']}]}); }
if (typeof visite41 === 'function') visite41(S => { const d = S.find(s => s.s439); if (d && !d.s462) { d.s462 = true; d.x = t462(d.x) + ' ' + t462('Un code familial peut chiffrer cette copie en ligne (Paramètres › Sauvegarde et synchronisation).'); } return S; });
