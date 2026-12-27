'use strict';
/* =====================================================================
   LibraID V4.44 – ESSAYER SANS RIEN SAISIR
   Constat (critique de la V4.42) : sans livre sous la main, un visiteur ne voyait qu'une pièce vide.
   Une bibliothèque d'exemple de 48 livres inventés (titres, auteurs et couvertures créés pour la vidéo) s'ouvre en un appui.
   - L'étanchéité est dans js/00_exemple.js : rangements à part, réseau coupé. Ici : contenu, boutons, aide.
   - Entrées : accueil (#ess444), assistant du premier lancement (lien444, js/101_v342.js), adresse « ?exemple ».
   - Contenu : assets/exemple/livres-1.json (images comprises). Le cache des images étant permanent (sw.js),
     tout changement de contenu prend un NOUVEAU nom de fichier.
   - Ajouter, scanner, IA, sauvegarde, paramètres, synchronisation : exemple444() propose de commencer la sienne.
   ===================================================================== */
const t444 = s => (typeof T28 === 'function' ? T28(s) : s);
const SRC444 = 'assets/exemple/livres-1.json';
const fin444 = () => t444(EXEMPLE444.reel ? 'Quitter l’exemple' : 'Commencer la mienne');

/* premier affichage de l'exemple : crée le meuble et les livres dans les rangements d'exemple */
async function semer444() {
  if (!EXEMPLE444.on) return;
  try {
    const r = await fetch(SRC444); if (!r.ok) throw new Error('HTTP ' + r.status);
    const D = await r.json(), j = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('sv-SE'); };
    const RANGS = 4, c = {id: 'ex-meuble', name: t444(D.meuble), photos: [], rows: RANGS, createdAt: Date.now()};
    const places = D.livres.filter(x => !x.souhait).length, par = Math.ceil(places / RANGS); let n = 0;
    const L = D.livres.map((x, i) => {
      const b = newBook({id: 'ex-' + i, title: x.title, author: x.author, genre: x.genre, publisher: x.publisher, year: x.year, pages: x.pages,
        price: x.price, dimH: x.dimH, dimL: x.dimL, dimE: x.dimE, description: x.description, cover: x.cover, coverManual: true, spineImg: x.spine,
        addedAt: Date.now() - (D.livres.length - i) * 36e5});
      if (x.souhait) return Object.assign(b, {wish: true});
      Object.assign(b, {caseId: c.id, row: Math.floor(n / par) + 1, position: n % par + 1}); n++;
      if (x.st === 'l') Object.assign(b, {status: 'Lu', readStart: j(x.j + 9), readDate: j(x.j), rating: x.note});
      if (x.st === 'c') Object.assign(b, {status: 'En cours', readStart: j(x.j), page: Math.round(x.pages * (.25 + x.j / 15))});
      if (x.cit) b.quotes338 = [{t: x.cit[0], p: x.cit[1], d: j(x.j)}];
      if (x.pret) Object.assign(b, {loanTo: x.pret, loanDate: j(8), loanDue: j(-20)});
      return b; });
    await DB.put('cases', c); await DB.putMany('books', L);
    V27.goals = {[new Date().getFullYear() + '|' + V27.me]: 24};
    localStorage.setItem('scanly_case', c.id); curCase = c.id; await load();
  } catch (e) { console.warn('LibraID exemple', e); EXEMPLE444.sortir(true); }
}

/* entrée : le contenu est d'abord téléchargé (hors ligne : on le dit et on reste où l'on est) */
let entre444 = false;
async function ouvrir444(bt) {
  if (entre444) return; entre444 = true;
  const s = bt && bt.querySelector('span'), avant = s && s.textContent; if (s) s.textContent = t444('Ouverture…'); if (bt) bt.setAttribute('aria-busy', 'true');
  try { const r = await fetch(SRC444); if (!r.ok) throw new Error('HTTP ' + r.status); await r.arrayBuffer(); EXEMPLE444.entrer(); }
  catch (e) { entre444 = false; if (s) s.textContent = avant; if (bt) bt.removeAttribute('aria-busy');
    toast(t444('La bibliothèque d’exemple n’a pas pu s’ouvrir : vérifiez votre connexion, puis réessayez.'), 5000); }
}
document.addEventListener('click', e => { const t = e.target && e.target.closest ? e.target : null; if (!t) return;
  const o = t.closest('[data-ouvrir444]'); if (o) { e.preventDefault(); e.stopPropagation(); return ouvrir444(o); }
  if (t.closest('[data-fin444]')) { e.preventDefault(); e.stopPropagation(); EXEMPLE444.sortir(); } }, true);
/* premier écran de l'assistant (js/101_v342.js) */
function lien444() { return `<p class="lien444"><button type="button" class="btn s" data-ouvrir444>${I424('book')} <span>${esc(t444('Voir d’abord une bibliothèque d’exemple'))}</span></button></p>`; }

/* gardes des fonctions qui ajoutent, exportent ou règlent : vrai = on est dans l'exemple, la fonction s'arrête */
function exemple444() {
  if (!EXEMPLE444.on) return false;
  try { closeModal(); } catch (e) {}
  const old = document.getElementById('ask444'); if (old) old.remove();
  const el = document.createElement('div'); el.id = 'ask444'; el.className = 'a312';
  el.innerHTML = `<div class="a312-box" role="dialog" aria-modal="true" aria-labelledby="aT444"><p class="a312-t" id="aT444">${esc(t444('Ici, c’est une bibliothèque d’exemple'))}</p>
    <p class="hint">${esc(t444('Ajouter vos livres, les sauvegarder et régler l’application se fait dans la vôtre. L’exemple sera effacé.'))}</p>
    <div class="a312-b"><button type="button" class="btn s" data-suite444>${esc(t444('Continuer la visite'))}</button><button type="button" class="btn p" data-fin444>${esc(fin444())}</button></div></div>`;
  const fermer = () => { document.removeEventListener('keydown', touche, true); el.remove(); };
  const touche = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fermer(); } };
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-suite444]')) fermer(); });
  document.addEventListener('keydown', touche, true); document.body.appendChild(el); setTimeout(() => el.querySelector('[data-fin444]').focus(), 30);
  return true;
}

function pose444() {
  if (EXEMPLE444.on) {
    const h = document.querySelector('header .hright');
    if (h && !document.getElementById('fin444')) { const b = document.createElement('button'); b.type = 'button'; b.id = 'fin444'; b.className = 'hbtn gold'; b.dataset.fin444 = '';
      b.title = t444('Effacer l’exemple et ouvrir votre bibliothèque'); b.textContent = fin444(); h.appendChild(b); }
    const g = document.querySelector('header .tag'); if (g) g.textContent = t444('Bibliothèque d’exemple');
    tip326(t444('Bibliothèque d’exemple : touchez un livre pour l’ouvrir, ou changez l’ambiance de la pièce.'), 6000);
    let clic = 0, dit = 0; document.addEventListener('click', () => { clic = Date.now(); }, true);
    document.addEventListener('securitypolicyviolation', () => { const t = Date.now(); if (t - clic > 8000 || t - dit < 20000) return; dit = t;
      toast(t444('Pas de recherche en ligne dans la bibliothèque d’exemple.'), 4000); });
    return;
  }
  if (EXEMPLE444.echec) toast(t444('La bibliothèque d’exemple n’a pas pu s’ouvrir : vérifiez votre connexion, puis réessayez.'), 5000);
  const w = document.getElementById('welcome'), c = w && w.querySelector('.wcards'); if (!c || document.getElementById('ess444')) return;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'ess444'; b.dataset.ouvrir444 = '';
  b.innerHTML = `${I424('book')} <span>${esc(t444('Essayer avec une bibliothèque d’exemple'))}</span>`; c.after(b);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pose444); else pose444();

/* ---------- Aide « ? » et visite complète ---------- */
if (typeof sujet51 === 'function') sujet51('start', {k444: true, v: ['4.44'], t: 'Essayer avec une bibliothèque d’exemple', s: 'Une pièce remplie, sans rien saisir',
  kw: 'essayer exemple demonstration demo decouvrir test visiteur sans rien saisir effacer quitter',
  steps: [
    {x: 'À l’accueil d’une bibliothèque vide, « Essayer avec une bibliothèque d’exemple » ouvre une pièce remplie de livres inventés. Ouvrez un livre, changez d’ambiance, parcourez les vues.', sel: ['#ess444', '#viewport']},
    {x: '« Commencer la mienne », en haut, efface l’exemple en un appui et ouvre votre bibliothèque.', sel: ['#fin444', '#hHelp41']},
    {x: 'L’exemple est gardé à part : il ne se mélange jamais à vos livres et ne part ni dans vos sauvegardes ni dans la synchronisation.', sel: ['#fin444', '#hHelp41']}]});
if (typeof visite41 === 'function') visite41(function (S) {   // seulement tant que la bibliothèque est vide
  if (books.length || S.some(x => x && x.s444)) return S; const i = S.findIndex(x => x && x.t === 'Ajouter des livres');
  S.splice(i >= 0 ? i + 1 : S.length, 0, {s444: true, t: 'Essayer avec une bibliothèque d’exemple', sel: ['#ess444', '#hHelp41'],
    x: 'Pas de livre sous la main ? L’accueil propose une bibliothèque d’exemple, effacée en un appui.'});
  return S;
});

/* ---------- Styles (rem) ---------- */
(function css444() { const st = document.createElement('style'); st.id = 'css444';
  st.textContent = `#ess444{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:12px 0 0;min-height:48px;padding:10px 16px;border-radius:12px;border:1px solid var(--gold);background:rgba(212,175,124,.16);color:#F8F6F0;font:600 1rem var(--fB);cursor:pointer}
#ess444:hover{background:rgba(212,175,124,.28)}#ess444[aria-busy],.lien444 [aria-busy]{opacity:.7;cursor:progress}
.lien444{margin:12px 0 0;text-align:center}.lien444 .btn{width:100%;min-height:44px;justify-content:center}
#fin444{flex:none;width:auto;min-height:40px;padding:0 14px;white-space:nowrap;font-weight:600;font-size:.875rem}
@media(min-width:800px){#welcome .wcards{flex-wrap:nowrap}#welcome .wcard{width:auto;flex:1 1 0}}
html.ex444 :is(#hScan,#hAI,#hSync,#hSave,#hSet,#hHelp41,#bgJob,#hcount,#fab,#mo341Sug,#mo325Save,#mo325Set,#viewSeg [data-v=sug]){display:none!important}`;
  document.head.appendChild(st); })();
