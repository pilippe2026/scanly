/* =====================================================================
   SCANIBOOK V2.89 – « Enregistrer » ne ferme plus la fiche ouvrage.
   - Un appui sur « Enregistrer » (ou Ctrl/⌘ + Entrée) enregistre et LAISSE la fiche ouverte : elle est
     redessinée à jour (titre, livre 3D, badges) à la même hauteur de défilement, et le bouton affiche
     « ✓ Enregistré » un court instant.
   - On quitte la fiche avec la croix ✕, « ‹ Retour » ou en touchant/cliquant à côté de la fiche (voile).
     S'il reste des modifications non enregistrées, on propose de les enregistrer avant de fermer.
   - Inchangé : « Ajouter à ma bibliothèque » (nouveau livre) et « Enregistrer et suivant » (passe au livre suivant).
   SCANIBOOK V2.89 – Le dos du livre (4e de couverture) est cherché sur Internet EN MÊME TEMPS que la couverture.
   - Livre 3D › Couverture › « Chercher la couverture et le dos sur Internet » : si le livre n'a pas encore de dos,
     recherche web IA dédiée (clé Gemini) : pages de l'éditeur, de l'auteur, des libraires et sites d'occasion qui
     montrent le verso ; l'IA ouvre les pages et recopie l'adresse exacte de l'image ; 2e lecture des pages si besoin.
   - Vérification comme pour la couverture (imgOk86 : l'image se charge, taille et format de couverture) + ce n'est
     pas la même image que la couverture. La page d'origine est notée (b.backSrc89).
   - Un dos déjà présent (photo personnelle) n'est jamais remplacé.
   ===================================================================== */
'use strict';
const K89 = {keep: false, skipped: false, busy: false};
{ const cd89 = closeDrawer;
  closeDrawer = function () { if (K89.keep) { K89.skipped = true; return; } return cd89.apply(this, arguments); }; }

/* le bouton affiche déjà « ✓ Enregistré » : pas de bulle par-dessus les boutons */
{ const toast89 = toast; toast = function (m) { if (K89.keep && /^Enregistré$/.test(String(m || ''))) return; return toast89.apply(this, arguments); }; }
function ficheOn89() { return $('#drawer').classList.contains('on') && !!$('#drawer #bSave') && !!NAV.cur; }

function savedFlash89() {
  const s = $('#drawer #bSave'); if (!s) return;
  const t = s.textContent; s.classList.add('ok89'); s.textContent = '✓ ' + T28('Enregistré');
  clearTimeout(K89.t); K89.t = setTimeout(() => { const s2 = $('#drawer #bSave'); if (s2 && s2.classList.contains('ok89')) { s2.classList.remove('ok89'); s2.textContent = t; } }, 1600);
}

/* Enregistrer en restant sur la fiche */
async function saveStay89(s, ev) {
  if (K89.busy || s.disabled || typeof s.onclick !== 'function') return;
  const id = NAV.cur, body = $('#dBody'), top = body.scrollTop;
  K89.busy = true; K89.keep = true; K89.skipped = false;
  try { await s.onclick.call(s, ev); }
  finally { K89.keep = false; K89.busy = false; }
  if (!K89.skipped) return; // titre manquant, annulation… : rien n'a été fermé
  if (!$('#drawer').classList.contains('on') || NAV.cur !== id || !books.some(b => b.id === id)) return;
  openBook(id, false, true);
  const b2 = $('#dBody'), back = () => { if (b2.isConnected && NAV.cur === id) b2.scrollTop = top; }; back(); requestAnimationFrame(back); setTimeout(back, 250);
  savedFlash89();
}
document.addEventListener('click', ev => {
  const s = ev.target && ev.target.closest && ev.target.closest('#bSave'); if (!s || !s.closest('#drawer')) return;
  if (!NAV.cur || NAV.after) return; // nouveau livre ou « Enregistrer et suivant » : comportement d'origine
  ev.stopPropagation(); ev.preventDefault(); saveStay89(s, ev);
}, true);

/* Fermer : ✕, « ‹ Retour », toucher à côté de la fiche – en proposant d'enregistrer si besoin */
async function closeFiche89() {
  if (ficheOn89() && bookDirty && !K89.busy) {
    if (await ask312(T28('Tu as modifié cette fiche. Enregistrer avant de la fermer ?') + '\n' + T28('OK = enregistrer · Annuler = fermer sans enregistrer'))) {
      const s = $('#drawer #bSave'); K89.busy = true; try { await s.onclick.call(s); } finally { K89.busy = false; }
      return; // l'enregistrement d'origine ferme la fiche (s'il n'aboutit pas, on reste)
    }
    bookDirty = false;
  }
  closeDrawer();
}
$('#dClose').onclick = () => closeFiche89(); $('#scrim').onclick = () => closeFiche89(); $('#dBack').onclick = () => closeFiche89();

{ const st = document.createElement('style'); st.id = 'css89';
  st.textContent = /* iPhone couché : la fiche laissait 0 px « à côté » → on garde une bande de la pièce à gauche, touchable pour fermer */
    '@media (max-width:900px) and (max-height:500px) and (orientation:landscape){html:not(.full53) .drawer{width:min(620px,calc(100% - 150px))}}\n' +
    '#bSave.ok89{background:#2e7d4f!important;border-color:#2e7d4f!important;color:#fff!important;transition:background .2s}';
  document.head.appendChild(st); }

/* ---------- Dos du livre trouvé avec la couverture ---------- */
const BACK89 = {want: null, last: null, calls: 0};
async function backWeb89(b, opt = {}) {
  if (!b || !cfg.key || !navigator.onLine || typeof geminiWeb80 !== 'function' || typeof pick86 !== 'function') return null;
  const step = opt.onStep || (() => {}), orig = u => (typeof COV75 !== 'undefined' && COV75.origOf ? COV75.origOf(u) : u);
  const tried = new Set([opt.cover, b.cover, b.coverUrl75, orig(b.cover)].filter(Boolean).map(cleanUrl86).filter(Boolean)); // jamais la couverture elle-même
  const front = new Set(tried);
  const D = desc86(b), S = sites86(b).join(', ');
  const web = async p => { BACK89.calls++; const {o} = await geminiWeb80(p); return o || {}; };
  const done = (u, src) => (BACK89.last = {url: u, src});
  step(t86('Recherche du dos du livre (4e de couverture) sur le web…'));
  let o = {};
  try { o = await web(`Trouve sur le web la QUATRIÈME DE COUVERTURE (le dos, le verso, « back cover ») de ce livre : ${JSON.stringify(D)}.
Ce n'est PAS la première de couverture : c'est la face arrière, avec en général le résumé, le code-barres et le prix.
Cherche par ISBN s'il est connu, sinon par titre + auteur (+ éditeur, collection, tome). Site de l'éditeur ou de l'auteur (« feuilleter », « 4e de couverture »), puis libraires et sites d'occasion qui montrent plusieurs photos du livre, dans cet ordre : ${S}.
OUVRE les pages trouvées et recopie EXACTEMENT, caractère pour caractère, l'adresse https de l'image du DOS telle qu'elle est écrite dans la page (image de la galerie produit dont le nom ou le texte alternatif évoque verso, dos, 4e, back, ou 2e image du produit). N'invente et ne reconstruis JAMAIS une adresse. Vérifie que la page décrit bien ce livre (titre, auteur, tome).
Réponds UNIQUEMENT par un objet JSON : {"pages":[{"page":"adresse de la page","site":"nom du site","dos":"adresse exacte de l'image du dos ou null","couverture":"adresse de l'image de la 1re de couverture ou null"}]} (6 pages au plus, la plus fiable d'abord).`); } catch (e) { return null; }
  const pages = (Array.isArray(o.pages) ? o.pages : []).filter(p => p && typeof p === 'object').slice(0, 8);
  pages.forEach(p => { const c = cleanUrl86(p.couverture); if (c) { tried.add(c); front.add(c); } });
  { const u = await pick86(pages.map(p => p.dos), tried); if (u && !front.has(u)) { const p = pages.find(x => cleanUrl86(x.dos) === u); return done(u, p && (p.site || p.page) || 'web'); } }
  const pl = pages.map(p => cleanUrl86(p.page)).filter(Boolean).slice(0, 5);
  if (opt.deep === false || !pl.length) return null;
  step(t86('Lecture des pages trouvées…'));
  try { const o2 = await web(`Ouvre chacune de ces pages et recopie EXACTEMENT, caractère pour caractère, l'adresse de l'image de la QUATRIÈME DE COUVERTURE (dos, verso) du livre « ${D.titre || ''} »${D.auteur ? ' de ' + D.auteur : ''} : image de la galerie du produit qui montre l'arrière du livre (attribut src, data-src, data-zoom ou lien vers la grande image). Pas la 1re de couverture. Adresses absolues en https. N'invente rien : null si la page ne montre pas le dos.
Pages : ${JSON.stringify(pl)}
JSON : {"images":[{"page":"…","dos":"…","couverture":"… ou null"}]}`);
    const L = Array.isArray(o2.images) ? o2.images.filter(x => x && typeof x === 'object') : [];
    L.forEach(x => { const c = cleanUrl86(x.couverture); if (c) { tried.add(c); front.add(c); } });
    const u = await pick86(L.map(x => x.dos), tried); if (u && !front.has(u)) { const x = L.find(y => cleanUrl86(y.dos) === u); return done(u, x && x.page || 'web'); }
  } catch (e) {}
  return null;
}
window.addEventListener('click', e => { const btn = e.target.closest && e.target.closest('#bCoverFind69'); if (btn && !btn.disabled) BACK89.want = NAV.cur; }, true);
{ const cf89 = coverFor;
  coverFor = async function (b, avoid) {
    let u = null; try { u = await cf89.apply(this, arguments); } catch (e) {}
    if (!b || b.id !== BACK89.want) return u;
    BACK89.want = null;
    if (b.backCover || !cfg.key) return u;
    try {
      const r = await backWeb89(b, {cover: u, onStep: m => toast(m, 7000)});
      if (r && !b.backCover) {
        b.backCover = r.url; b.backSrc89 = r.src;
        if (!u && books.some(x => x.id === b.id)) { // pas de couverture : le dos est enregistré seul
          await saveBook(b); setTimeout(() => { try { renderAll(); } catch (e) {} if (NAV.cur === b.id && $('#drawer').classList.contains('on')) openBook(b.id, false, true);
            toast(t86('Aucune couverture trouvée, mais le dos du livre a été ajouté.'), 8000); }, 60);
        } else setTimeout(() => toast(t86('Couverture et dos du livre trouvés.'), 6000), 80);
      }
    } catch (e) {}
    return u;
  }; }
{ const ob89 = openBook;
  openBook = function () { const r = ob89.apply(this, arguments);
    try { const bt = $('#dBody #bCoverFind69'); const b = books.find(x => x.id === NAV.cur); if (bt && !bt.disabled && cfg.key && b && !b.backCover) bt.textContent = T28('Chercher la couverture et le dos sur Internet'); } catch (e) {}
    return r; }; }

/* ---------- Aide intégrée + visite guidée ---------- */
const HELP89 = 'Dans la fiche, « Enregistrer » enregistre vos modifications et vous laisse sur la fiche : le bouton affiche « ✓ Enregistré ». Pour sortir, touchez la croix ✕ en haut, « ‹ Retour », ou touchez à côté de la fiche. S’il reste des modifications non enregistrées, SCANIBOOK propose de les enregistrer avant de fermer.';
if (typeof themes51 === 'function') {
  const themesBefore89 = themes51;
  themes51 = function () {
    const T = themesBefore89.apply(this, arguments), all = T.flatMap(t => t.topics || []);
    const p = all.find(x => x.k78);
    if (p && p.steps && !p.steps.some(s => s.s89)) {
      p.steps.push({s89: true, x: HELP89, prep: async () => { if (typeof Z55 !== 'undefined' && Z55.open && typeof closeZoom55 === 'function') closeZoom55(); if (typeof fiche51 === 'function') await fiche51('#bSave'); $('#drawer #bSave')?.scrollIntoView({block: 'center'}); }, sel: ['#drawer #bSave', '#dClose']});
      p.kw = (p.kw || '') + ' enregistrer sauvegarder fermer croix quitter rester';
      p.v = [...new Set([...(p.v || []), '2.89'])];
    }
    const p86 = all.find(x => x.k86);
    if (p86 && p86.steps && !p86.steps.some(s => s.s89)) {
      p86.steps.push({s89: true, x: 'Le dos du livre (4e de couverture) est cherché en même temps, si le livre n’en a pas encore : le bouton devient « Chercher la couverture et le dos sur Internet ». L’IA cherche une page qui montre le verso, et l’image est vérifiée comme la couverture (elle s’affiche, format de couverture, différente de la couverture). Un dos photographié par vous n’est jamais remplacé.'});
      p86.kw = (p86.kw || '') + ' dos verso quatrieme 4e de couverture';
      p86.v = [...new Set([...(p86.v || []), '2.89'])];
    }
    return T;
  };
}
if (typeof steps41 === 'function') {
  const stepsBefore89 = steps41;
  steps41 = function () {
    const S = stepsBefore89.apply(this, arguments);
    const d = S.find(s => /fiche/i.test(s.t || '') || /fiche/i.test(s.x || ''));
    if (d && !/✓ Enregistré/.test(d.x)) d.x += ' « Enregistrer » garde la fiche ouverte (« ✓ Enregistré ») ; on la ferme avec ✕ ou en touchant à côté.';
    return S;
  };
}
