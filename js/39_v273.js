/* =====================================================================
   SCANIBOOK V2.73 – Saisie manuelle de l'ISBN réparée.
   Le bug : dans « Ajouter un livre », les champs « code-barres / ISBN », « titre /
   auteur » et « Ou saisis l'ISBN » (fenêtre code-barres) avaient
     champ.onkeydown = e => e.key === 'Enter' && go();
   Pour toute touche autre qu'Entrée, la fonction renvoyait false, et un gestionnaire
   « onkeydown » qui renvoie false ANNULE la touche : rien ne s'écrivait (iPhone, iPad,
   Mac, PC). Seul le collage fonctionnait. Corrigé à la source (03_fiche.js,
   06_demarrage.js : plus de valeur de retour).
   En plus ici :
   - champs ISBN adaptés au clavier iPhone (pas de correction automatique ni de
     majuscule, touche « Rechercher » du clavier), tirets, espaces et X acceptés ;
   - message sous le champ : nombre de chiffres, ISBN valide ✓ ou clé de contrôle fausse
     (on peut continuer quand même) ;
   - « Rechercher » montre la recherche en cours ; si les catalogues ne répondent pas,
     la fiche s'ouvre quand même avec l'ISBN tapé (rien n'est perdu).
   Données : aucune modification.
   ===================================================================== */
'use strict';
const isbnState73 = raw => { const c = cleanIsbn(raw), n = c.length;
  if (!n) return {c, ok: false, msg: ''};
  if (/X/.test(c.slice(0, -1)) || (n === 13 && /X/.test(c))) return {c, ok: false, bad: true, msg: tr73('Le X n’est possible qu’à la fin d’un ISBN à 10 caractères.')};
  if (n === 10 || n === 13) return SCANLY_SOURCES.validISBN(c) ? {c, ok: true, msg: '✓ ' + tr73('ISBN valide') + ' (' + n + ')'} : {c, ok: false, key: true, msg: tr73('Clé de contrôle incorrecte : vérifiez les chiffres.')};
  if (n > 13) return {c, ok: false, bad: true, msg: tr73('Trop de chiffres') + ' (' + n + ')'};
  return {c, ok: false, msg: n + ' ' + tr73('chiffres sur 13 (ou 10)')};
};
const tr73 = s => (typeof T28 === 'function' ? T28(s) : s);
function isbnField73(el) { if (!el || el.dataset.f73) return; el.dataset.f73 = '1';
  Object.entries({type: 'text', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'characters', spellcheck: 'false', enterkeyhint: 'search', maxlength: '20', 'aria-label': 'ISBN'}).forEach(([k, v]) => el.setAttribute(k, v)); }

async function newFromIsbn73(isbn, btn) {
  const old = btn ? btn.innerHTML : ''; if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin"></span>'; }
  try { await newFromIsbn(isbn); }
  catch (e) { const b = newBook({caseId: defaultCase(), isbn}); toast(tr73('Recherche impossible pour le moment : complétez la fiche à la main.'), 5000); closeModal(); openBook(b, true); }
  finally { if (btn && btn.isConnected) { btn.disabled = false; btn.innerHTML = old; } }
}

const addManual73 = addManual;
addManual = function () {
  addManual73.apply(this, arguments);
  const inp = $('#aIsbn'), go = $('#aGo'); if (!inp || !go) return;
  isbnField73(inp); inp.placeholder = '978…'; inp.parentElement.classList.add('row73'); // iPhone SE : champ sur toute la largeur, boutons dessous
  let msg = $('#aMsg73'); if (!msg) { msg = document.createElement('p'); msg.id = 'aMsg73'; msg.className = 'hint'; msg.setAttribute('aria-live', 'polite'); msg.style.margin = '6px 0 0'; inp.parentElement.after(msg); }
  const show = () => { const s = isbnState73(inp.value); msg.textContent = s.msg; msg.classList.toggle('bad73', !!(s.bad || s.key)); msg.classList.toggle('ok73', s.ok); return s; };
  inp.addEventListener('input', show);
  go.onclick = async () => { const s = show();
    if (!s.c) { msg.textContent = tr73('Tapez l’ISBN (13 chiffres, au dos du livre au-dessus du code-barres).'); inp.focus(); return; }
    if (s.bad || (s.c.length !== 10 && s.c.length !== 13)) { msg.classList.add('bad73'); if (!s.bad) msg.textContent = tr73('ISBN incomplet') + ' : ' + s.c.length + ' ' + tr73('chiffres sur 13 (ou 10)'); inp.focus(); return; }
    if (s.key && !await ask312(tr73('Le code') + ' ' + s.c + ' ' + tr73('semble incorrect (clé de contrôle). Continuer quand même ?'))) return;
    inp.blur(); return newFromIsbn73(s.c, go); };
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go.onclick(); } }; // jamais « return false »
  $('#aCam').onclick = () => openBarcode(c => newFromIsbn73(c));
};
const openBarcode73 = openBarcode;
openBarcode = function () { const r = openBarcode73.apply(this, arguments); isbnField73($('#bcIn')); return r; };

(function css73() { if ($('#css73')) return; const st = document.createElement('style'); st.id = 'css73';
  st.textContent = '#aMsg73{min-height:1.2em;font-size:13px}#aMsg73.ok73{color:#2e7d4f}#aMsg73.bad73{color:#b3412e}html[data-mode29=dark] #aMsg73.ok73{color:#7fd3a0}html[data-mode29=dark] #aMsg73.bad73{color:#ff9d8a}#aIsbn{min-width:0;flex:1 1 auto;font-size:16px}#bcIn{font-size:16px}@media(max-width:480px){.row73{flex-wrap:wrap}.row73 #aIsbn{flex:1 1 100%}.row73 .btn{flex:1 1 0}}';
  document.head.appendChild(st); })();

/* ---------- Aide (V2.61 : chaque version est expliquée) ---------- */
if (typeof themes51 === 'function') {
  const themesBefore73 = themes51;
  themes51 = function () {
    const T = themesBefore73(), add = T.find(t => t.k === 'add');
    const tp = add && add.topics.find(p => /^manuel saisie/.test(p.kw || ''));
    if (tp && !tp.g73) { tp.g73 = true; tp.v = [...(tp.v || []), '2.73']; tp.kw += ' taper numero chiffres code barre clavier';
      tp.steps = [
        {x: 'Touchez « ＋ Ajouter » puis « Ajouter un livre ». Tapez un titre ou un auteur et « Rechercher » : choisissez le bon livre dans la liste.', prep: addSheet51, sel: ['#ad29Man', '#fabAdd']},
        {x: 'Ou tapez l’ISBN (13 chiffres au dos du livre, au-dessus du code-barres ; tirets et espaces acceptés, X possible à la fin d’un ISBN à 10). Le message sous le champ indique s’il est complet et valide. « Rechercher » (ou la touche du clavier) ouvre la fiche remplie ; il ne reste qu’à choisir où ranger le livre.', prep: async () => { addManual(); H51.modal = true; await wait51(150); $('#aIsbn')?.scrollIntoView({block: 'center'}); await wait51(250); }, sel: ['#aIsbn', '#aGo']}
      ]; }
    return T;
  };
}
/* ---------- Visite guidée ---------- */
if (typeof steps41 === 'function') {
  const stepsBefore73 = steps41;
  steps41 = function () {
    const S = stepsBefore73.apply(this, arguments), d = S.find(s => s.t === 'Ajouter des livres');
    if (d && !/ISBN/.test(d.x)) d.x += ' « Ajouter un livre » permet aussi de taper un ISBN à la main.';
    return S;
  };
}
