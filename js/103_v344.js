/* =====================================================================
   SCANIBOOK V3.44 – DÉMARRAGE SANS CLÉ (proposition 3 de la critique de la V3.40)
   1. Premier livre par code-barres : l'accueil (bibliothèque vide) met « Scanner un code-barres » en tête.
      firstBar344() crée au besoin un premier meuble « Ma bibliothèque », puis ouvre le lecteur de code-barres
      (openBarcode) : la fiche du livre s'ouvre remplie par les bases (Google Books, BnF, Open Library…), sans IA.
   2. La clé IA n'est demandée qu'au premier usage de la photo d'étagère : openScan (js/04_scan.js) appelle
      askKey344(suite) au lieu d'ouvrir les Paramètres. Fenêtre courte : à quoi sert la clé, un champ pour la
      coller (Gemini « AQ.… » ou « AIza… », ou Claude « sk-ant-… », reconnue toute seule), puis la photo reprend.
      « Scanner des codes-barres » reste proposé à la place. Plus de rappel de clé dans l'accueil ni au démarrage.
      Mineurs et mode enfant (IA.kid) : pas de clé proposée, direction les codes-barres.
   3. Visite guidée découpée par profil : à la première ouverture et par « Visite courte », visiteCourte344(S)
      garde l'essentiel du profil (Complet 7 étapes, Simple / moins de 18 ans 5, Enfant 4, au tutoiement).
      La dernière étape propose « Visite complète (+N) » ; l'aide garde « Visite guidée complète ».
      steps41() renvoie toujours toutes les étapes (js/14_v241.js tourSteps41).
   ===================================================================== */
'use strict';
const t344 = s => (typeof T28 === 'function' ? T28(s) : s);
const kid344 = () => { try { return typeof IA !== 'undefined' && IA.kid(); } catch (e) { return false; } };
const profil344 = () => { const m = typeof MODE337 !== 'undefined' ? MODE337.get() : 'full';
  if (m === 'kid') return 'kid'; if (m === 'simple' || (typeof IA !== 'undefined' && IA.minor && IA.minor())) return 'simple'; return 'full'; };

/* ---------- 1. Premier livre par code-barres ---------- */
async function firstBar344() {
  if (typeof openBarcode !== 'function') return addManual();
  if (kid344() && typeof openRafale27 === 'function') { // V3.67 : moins de 18 ans, directement le scan en série (un seul livre = sa fiche)
    try { if (!cases.length) { const c = await newCase(t344('Ma bibliothèque'), 4); curCase = c.id; } } catch (e) { console.warn('LibraID premier meuble', e); }
    return openRafale27({solo: true}); }
  openBarcode(async code => {
    try { if (!cases.length && typeof newCase === 'function') { const c = await newCase(t344('Ma bibliothèque'), 4); curCase = c.id; } } catch (e) { console.warn('LibraID premier meuble', e); }
    return typeof newFromIsbn73 === 'function' ? newFromIsbn73(code) : newFromIsbn(code);
  });
}

/* ---------- 2. La clé IA, seulement pour la photo d'étagère ---------- */
const KEY344 = {
  kind(v) { v = String(v || '').trim(); return /^sk-ant-/i.test(v) ? 'claude' : /^(AIza[\w-]{20,}|AQ\.[\w.-]{20,})$/.test(v) ? 'gemini' : ''; },
  save(v) { v = String(v || '').trim(); const k = KEY344.kind(v); if (!k) return false;
    try { if (k === 'claude') { localStorage.setItem('scanly_claude_key', v); localStorage.setItem('scanly_ia_provider', 'claude'); }
      else { localStorage.setItem('scanly_key', v); localStorage.setItem('scanly_ia_provider', 'gemini'); }
      localStorage.removeItem('scanly_ia_mode'); } catch (e) { return false; }
    return !!cfg.key; }
};
function askKey344(next) {
  if (kid344()) { toast(t344('Ici, on scanne en série : un bip par livre, et toute l’étagère arrive dans l’appli !'), 5000);
    if (typeof openRafale27 === 'function') openRafale27(); return; }
  if (IA.refus()) return void accorder463().then(ok => { if (!ok) return; if (cfg.key) { if (typeof next === 'function') next(); } else askKey344(next); });   // V4.63
  if (VENTEIA488) return code400(next);   // V4.0 : édition vendue
  openModal(`<div class="dhead"><h3>${esc(t344('Photo d’étagère : une clé IA à ajouter'))}</h3><button class="x" data-close>×</button></div><div class="mbody k344">
    <p>${esc(t344('Pour reconnaître toute une rangée de tranches sur une photo, LibraID utilise une intelligence artificielle (Google Gemini ou Claude) avec votre propre clé. Tout le reste fonctionne sans clé : codes-barres, ISBN, saisie, lectures, prêts.'))}</p>
    <label class="l" for="k344">${esc(t344('Collez votre clé (Gemini ou Claude)'))}</label>
    <input class="fld" id="k344" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="AQ.…  /  AIza…  /  sk-ant-…">
    <p class="hint" id="k344m" aria-live="polite">${esc(t344('Clé Gemini : aistudio.google.com › « Get API key ». En Europe, Google demande d’activer la facturation. La clé reste sur cet appareil.'))}</p>
    <div class="btns k344b"><button type="button" class="btn p" id="k344ok" disabled>${esc(t344('Enregistrer et continuer'))}</button>
      <button type="button" class="btn s" id="k344bar">${esc(t344('Scanner des codes-barres à la place'))}</button>
      <button type="button" class="btn s" id="k344set">${esc(t344('Autres choix (relais, modèle)…'))}</button></div></div>`, 'sm');
  const inp = $('#k344'), ok = $('#k344ok'), msg = $('#k344m');
  inp.addEventListener('input', () => { const k = KEY344.kind(inp.value); ok.disabled = !k;
    if (inp.value.trim() && !k) msg.textContent = t344('Ce n’est pas une clé reconnue : une clé Gemini commence par « AQ. » ou « AIza », une clé Claude par « sk-ant- ».');
    else if (k) msg.textContent = k === 'claude' ? t344('Clé Claude reconnue.') : t344('Clé Gemini reconnue.'); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !ok.disabled) { e.preventDefault(); ok.click(); } });
  ok.addEventListener('click', () => { if (!KEY344.save(inp.value)) { msg.textContent = t344('Enregistrement impossible sur cet appareil.'); return; }
    closeModal(); toast(t344('Clé enregistrée : la photo d’étagère est prête.'), 3500); if (typeof next === 'function') setTimeout(next, 60); });
  $('#k344bar').addEventListener('click', () => { closeModal(); if (typeof openRafale27 === 'function') openRafale27(); else firstBar344(); });
  $('#k344set').addEventListener('click', () => { closeModal(); openSettings();
    setTimeout(() => { const d = $('#pKey')?.closest('details'); if (d) d.open = true; $('#pKey')?.scrollIntoView({block: 'center'}); }, 250); });
  if (!IS_TOUCH) setTimeout(() => inp.focus(), 50);
}

/* ---------- 3. Visite guidée courte, par profil ---------- */
const COURTE344 = {
  full: ['La pièce 3D', 'Ajouter des livres', 'Rechercher', 'Vos meubles', 'Les vues', 'Paramètres'],
  simple: ['La pièce 3D', 'Ajouter des livres', 'Rechercher', 'Mes lectures'],
  kid: ['La pièce 3D', 'Ajouter des livres', 'Mes lectures']
};
function visiteCourte344(S) {
  const p = profil344(), keep = COURTE344[p], first = S[0], last = S.find(s => s && s.last) || S[S.length - 1];
  const mid = keep.map(t => S.find(s => s && s.t === t)).filter(Boolean).map(s => ({...s, last: false}));
  const add = mid.find(s => s.t === 'Ajouter des livres'), lib = mid.find(s => s.t === 'La pièce 3D'), reads = mid.find(s => s.t === 'Mes lectures');
  const n = mid.length + 1;
  const out = [{...first, x: p === 'kid' ? t344('Ta bibliothèque en 3D, rangée comme chez toi. Petite visite en {0} étapes.').replace('{0}', n)
    : t344('Votre bibliothèque en 3D, rangée comme chez vous. Visite courte en {0} étapes, adaptée à votre profil.').replace('{0}', n)}];
  if (add) add.x = p === 'kid' ? t344('Touche « Ajouter », puis scanne le code-barres au dos de ton livre : il arrive tout seul sur l’étagère.')
    : p === 'simple' && kid344() ? t344('Le plus rapide : « Ajouter » › scanner le code-barres d’un livre. Sa fiche se remplit toute seule. Vous pouvez aussi taper un titre ou un ISBN.')
    : t344('Le plus rapide pour commencer : « Ajouter » › scanner le code-barres d’un livre, sans aucun réglage. La photo d’étagère reconnaît toute une rangée d’un coup : la clé IA est demandée à ce moment-là.');
  // V3.54 : visite courte = 40 mots au plus par étape (le détail reste dans la visite complète et l'aide)
  if (lib && p !== 'kid') lib.x = IS_TOUCH ? t344('Pincez pour zoomer, glissez pour vous déplacer, touchez un livre pour ouvrir sa fiche.') : t344('Molette pour zoomer, glissez pour vous déplacer, cliquez sur un livre pour ouvrir sa fiche.');
  { const v = mid.find(s => s.t === 'Les vues'); if (v) v.x = t344('Changez de vue en haut : Pièce 3D, Catalogue, Liste ou Séries. Lectures, prêts, souhaits et « À vérifier » ont aussi leur place.'); }
  if (reads && p !== 'kid') reads.x = t344('Vos livres en cours, votre objectif de l’année et l’historique. Dans la fiche d’un livre, « Je commence » et « J’ai fini » suffisent.');
  { const st = mid.find(s => s.t === 'Paramètres'); if (st) st.x = t344('Tous les réglages, rangés par thèmes : apparence, clé IA, couvertures, sauvegarde et synchronisation.'); }
  if (lib && p === 'kid') lib.x = t344('Glisse pour te déplacer, pince pour zoomer, touche un livre pour ouvrir sa fiche.');
  if (reads && p === 'kid') reads.x = t344('« Mes lectures » : marque « J’ai fini » quand tu as lu un livre, tu gagnes une étoile.');
  out.push(...mid);
  out.push({...last, last: true, x: p === 'kid' ? t344('Le bouton « ? » t’aide à tout moment.') : t344('Touchez « ? » à tout moment : sujets par thème, recherche, et la visite complète de toutes les fonctions.')});
  return out;
}
if (typeof visite41 === 'function') visite41(function (S) {   // visite complète : l'étape « Ajouter » dit qu'on peut commencer sans clé
  const a = S.find(s => s && s.t === 'Ajouter des livres');
  if (a && !a.s344) { a.s344 = true; a.x = (a.x || '') + ' ' + t344('Sans clé IA, commencez par les codes-barres : la clé n’est demandée qu’à la première photo d’étagère.'); }
  return S;
});

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') {
  sujet51('start', {k344: true, v: ['3.44'], t: 'Démarrer sans clé IA', s: 'Premier livre par code-barres, clé demandée pour la photo seulement',
    kw: 'debut demarrer commencer premier livre code barre isbn cle ia gemini claude sans cle visite courte complete profil',
    steps: [
      {x: 'Bibliothèque vide : « Scanner un code-barres » est en tête de l’accueil. Visez le code-barres au dos d’un livre : sa fiche se remplit toute seule (titre, auteur, couverture), sans clé et sans réglage.',
        prep: async () => { if (typeof setView === 'function') setView('lib'); await new Promise(r => setTimeout(r, 250)); }, sel: ['#welcome [data-act=bar]', '#tabs29 [data-tab="add"]', '#hScan', '#hMenu']},
      {x: 'La clé IA (Gemini ou Claude) n’est demandée qu’en touchant « Photographier une étagère » : collez-la dans la fenêtre qui s’ouvre et la photo reprend aussitôt. « Scanner des codes-barres à la place » reste possible.',
        sel: ['#tabs29 [data-tab="add"]', '#hScan', '#hMenu']},
      {x: 'La visite guidée proposée à la première ouverture est courte et suit votre profil (Complet, Simple, Enfant). « ? » › « Visite guidée complète » montre toutes les fonctions.', sel: '#hHelp41'}]});
}

/* ---------- Styles (tailles en rem, V3.36) ---------- */
(function css344() { if (document.getElementById('css344')) return; const st = document.createElement('style'); st.id = 'css344';
  st.textContent = `#welcome .wcard.bar344{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset}
#welcome .wcard.bar344 .ic{background:var(--gold);color:#0B1F44}
.k344 p{margin:0 0 10px;line-height:1.45}.k344 .hint{font-size:.8125rem;margin-top:6px}
.k344b{flex-wrap:wrap;gap:8px}.k344b .btn{min-height:44px}
#tuto41 .t41-full{margin-left:auto}`;
  document.head.appendChild(st); })();
