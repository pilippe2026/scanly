/* =====================================================================
   SCANIBOOK V3.80 – ÉCOUTER LE RÉSUMÉ : BOUTON DISCRET, VOIX NATURELLE
   1. Bouton (#lire367, js/117_v367.js) : un petit haut-parleur au trait, dans le coin du résumé, au lieu d'un grand
      bouton avec un émoji. La zone à toucher reste de 44 px. En mode enfant, le bouton garde son texte.
   2. Voix naturelle : IA.voix() (js/01_ia.js) demande la lecture à Google Gemini avec la clé déjà enregistrée. Le son
      arrive au fil de l'eau (PCM 16 bits, 24 kHz) et démarre avant la fin. Réglage scanly_voix380 : nom de la voix,
      ou 'app' = voix de l'appareil (rien n'est envoyé). Sans clé, hors connexion ou avant 18 ans : voix de l'appareil.
   3. Le son est gardé sur l'appareil (base SCANIBOOK_Voix380, effacée par « Tout effacer ») : réécouter est gratuit.
   Safari ne donne aux pages web ni les voix Siri ni les voix améliorées téléchargées ; voix367 écarte au moins
   les voix synthétiques anciennes (Eloquence), qui arrivaient parfois en premier.
   ===================================================================== */
'use strict';
const t380 = s => (typeof T28 === 'function' ? T28(s) : s);
const VOIX380 = [['Achird', 'Masculine, amicale'], ['Charon', 'Masculine, posée'], ['Sulafat', 'Féminine, chaleureuse'], ['Vindemiatrix', 'Féminine, douce']];
const DEFAUT380 = 'app'; // voix tant que rien n'est choisi dans les Paramètres
const NAT380 = {db: null, ctx: null, src: new Set(), stop: null, off: 0, MAX: 40e6, HZ: 24000};

/* ---------- Réglage ---------- */
const choix380 = () => { const v = localStorage.getItem('scanly_voix380'); return v === 'app' || VOIX380.some(x => x[0] === v) ? v : DEFAUT380; };
const possible380 = () => IA.voixOK() && !!(window.AudioContext || window.webkitAudioContext);
const naturelle380 = () => choix380() !== 'app' && possible380() && Date.now() > NAT380.off;
const lisible380 = () => 'speechSynthesis' in window || naturelle380();
function reglage380() {
  const c = choix380(), L = [['app', t380('Voix de l’appareil')], ...VOIX380.map(([v, t]) => [v, t380(t)])].sort((a, b) => a[1].localeCompare(b[1]));
  return `<div class="sub97">${t380('Lecture des résumés')}</div>
    <label class="l" for="pVoix380">${t380('Voix')}</label><select class="fld" id="pVoix380"${possible380() ? '' : ' disabled'}>${L.map(([v, t]) => `<option value="${v}" ${(possible380() ? c : 'app') === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
    <p class="hint">${possible380() ? t380('Les voix masculines et féminines sont celles de Google Gemini : le résumé écouté est envoyé à Google, pour 1 à 3 centimes par minute. Réécouter est gratuit. La voix de l’appareil n’envoie rien à SCANIBOOK ni à Google Gemini.') : t380('Les voix naturelles demandent une clé Gemini et sont réservées aux adultes. La voix de l’appareil est utilisée.')}</p>`;
}
document.addEventListener('change', e => { if (e.target && e.target.id === 'pVoix380') { localStorage.setItem('scanly_voix380', e.target.value); NAT380.off = 0; } });

/* ---------- Sons gardés sur l'appareil ---------- */
function base380() {
  if (NAT380.db) return Promise.resolve(NAT380.db);
  return new Promise(res => { try { const r = indexedDB.open('SCANIBOOK_Voix380', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('s', {keyPath: 'k'});
    r.onsuccess = () => { NAT380.db = r.result; r.result.onversionchange = () => { r.result.close(); NAT380.db = null; }; res(r.result); }; r.onerror = () => res(null); } catch (e) { res(null); } });
}
const cle380 = (voix, txt) => voix + '|' + hash328([{text: txt}]);
async function garde380(k) {
  const db = await base380(); if (!db) return null;
  return new Promise(res => { try { const q = db.transaction('s').objectStore('s').get(k); q.onsuccess = () => res(q.result ? q.result.pcm : null); q.onerror = () => res(null); } catch (e) { res(null); } });
}
async function ranger380(k, pcm) { // les plus anciens laissent la place au-delà de 40 Mo
  const db = await base380(); if (!db) return;
  try { const s = db.transaction('s', 'readwrite').objectStore('s'); s.put({k, pcm, t: Date.now()});
    const q = s.getAll(); q.onsuccess = () => { let n = 0; q.result.sort((a, b) => b.t - a.t).forEach(x => { n += x.pcm.byteLength; if (n > NAT380.MAX && x.k !== k) s.delete(x.k); }); }; } catch (e) {}
}

/* ---------- Lecture ---------- */
function contexte380() { // créé pendant le toucher : iPhone refuse le son sinon
  const C = window.AudioContext || window.webkitAudioContext;
  if (!NAT380.ctx || NAT380.ctx.state === 'closed') { try { NAT380.ctx = new C({sampleRate: NAT380.HZ}); } catch (e) { NAT380.ctx = new C(); } }
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // audible même si l'iPhone est en silencieux
  NAT380.ctx.resume(); return NAT380.ctx;
}
function silence380() {
  if (NAT380.stop) { NAT380.stop.abort(); NAT380.stop = null; }
  NAT380.src.forEach(s => { s.onended = null; try { s.stop(); } catch (e) {} }); NAT380.src.clear();
  if (NAT380.ctx && NAT380.ctx.state === 'running') NAT380.ctx.suspend(); // ne garde pas le haut-parleur occupé
  try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (e) {}
}
/* lit txt ; debut() au premier son, fin(erreur) une seule fois. Appelée pendant le toucher. */
async function dire380(txt, debut, fin) {
  silence380();
  const ctx = contexte380(), ac = NAT380.stop = new AbortController(), voix = choix380(), k = cle380(voix, txt), parts = [];
  let at = 0, reste = null, livre = false, recu = 0;
  const vu = () => NAT380.stop === ac, clos = err => { if (!vu()) return; silence380(); fin(err); };
  const joue = u8 => {
    if (!vu()) return;
    if (reste) { const j = new Uint8Array(reste.length + u8.length); j.set(reste); j.set(u8, reste.length); u8 = j; reste = null; }
    if (u8.length % 2) { reste = u8.slice(-1); u8 = u8.slice(0, -1); } // un échantillon = 2 octets
    const n = u8.length / 2; if (!n) return;
    const d = new DataView(u8.buffer, u8.byteOffset, u8.length), buf = ctx.createBuffer(1, n, NAT380.HZ), f = buf.getChannelData(0);
    for (let i = 0; i < n; i++) f[i] = d.getInt16(i * 2, true) / 32768;
    const s = ctx.createBufferSource(); s.buffer = buf; s.connect(ctx.destination);
    if (at < ctx.currentTime + .05) at = ctx.currentTime + (recu ? .25 : .1); // réseau lent : courte reprise d'avance
    if (!recu) debut(); recu += n;
    s.start(at); at += buf.duration; NAT380.src.add(s);
    s.onended = () => { NAT380.src.delete(s); if (livre && !NAT380.src.size) clos(); };
  };
  try {
    const deja = await garde380(k); if (!vu()) return;
    if (deja) joue(new Uint8Array(deja));
    else {
      await IA.voix(txt, {voix, style: 'warm, natural audiobook narrator, calm pace', signal: ac.signal, morceau: u8 => { parts.push(u8); joue(u8); }});
      if (!recu) throw new Error('vide');
      const tout = new Uint8Array(parts.reduce((s, p) => s + p.length, 0)); let o = 0; parts.forEach(p => { tout.set(p, o); o += p.length; }); ranger380(k, tout.buffer);
    }
    livre = true; if (!NAT380.src.size) clos();
  } catch (e) { clos(e); }
}

/* ---------- Bouton ---------- */
const ICO380 = {
  lire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7.5" y="7.5" width="9" height="9" rx="1.5"/></svg>',
  attend: '<svg class="tour380" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4a8 8 0 1 1-8 8"/></svg>'
};
{ const st = document.createElement('style'); st.id = 'css380';
  st.textContent = `.lire367{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:44px;min-width:44px;height:44px;min-height:44px;margin:10px 0 -54px auto;padding:0;position:relative;z-index:1;border:0;background:none;color:var(--gold);font:600 .875rem var(--fB);cursor:pointer;-webkit-tap-highlight-color:transparent}
.lire367 i{display:flex;align-items:center;justify-content:center;width:30px;height:30px;border:1px solid currentColor;border-radius:50%}
.lire367:hover i{background:rgba(184,145,58,.16)}.lire367.on i{background:var(--gold);border-color:var(--gold);color:#0B1F44}
.lire367 svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}.lire367.on rect{fill:currentColor}
.det-top.hero29 .lire367{color:#E3C789}.det-top.hero29 .lire367.on i{color:#0B1F44}
html:not(.kid337) .lire367 span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
html:not(.kid337) .lire367+.desc::before{content:"";float:right;width:32px;height:30px}
.tour380{animation:tour380 .9s linear infinite}@keyframes tour380{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.tour380{animation-duration:3s}}
html.kid337 .lire367,html.kid337 .det-top.hero29 .lire367{display:inline-flex;gap:8px;width:auto;margin:10px 0 0;padding:0 18px 0 10px;border-radius:999px;background:var(--gold);color:#0B1F44;font-size:1rem}
html.kid337 .lire367 i{border:0}`;
  document.head.appendChild(st); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') {
  const fiche = async () => { RD327.edit = null; const b = books.find(x => !x.wish && !x.unknown && x.description) || books[0]; if (!b) return; openBook(b.id); await new Promise(r => setTimeout(r, 600)); };
  const regl = async () => { openSettings(); await new Promise(r => setTimeout(r, 400)); const s = document.querySelector('#pVoix380'), d = s && s.closest('details'); if (d) d.open = true; if (s) s.scrollIntoView({block: 'center'}); await new Promise(r => setTimeout(r, 200)); };
  sujet51('read', {k380: true, v: ['3.80'], t: 'Écouter un résumé avec une voix naturelle', s: 'Le haut-parleur de la fiche, le choix de la voix',
    kw: 'ecouter resume voix naturelle robot haut-parleur audio lecture gemini masculine feminine silencieux',
    steps: [
      {x: 'Dans la fiche d’un livre, touchez le petit haut-parleur dans le coin du résumé pour l’écouter. Touchez-le de nouveau pour arrêter.', prep: fiche, sel: ['#lire367', '#dBody']},
      {x: 'Paramètres › Intelligence artificielle › « Lecture des résumés » : choisissez une voix. Les voix naturelles envoient le résumé écouté à Google Gemini, avec votre clé (1 à 3 centimes par minute, réécoute gratuite). La voix de l’appareil est utilisée sans clé, hors connexion et avant 18 ans.', prep: regl, sel: ['#pVoix380', '#mbox']}]});
}
