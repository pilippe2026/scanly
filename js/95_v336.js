/* =====================================================================
   SCANIBOOK V3.36 – « Lisible par tous » (critique par âges de la V3.35, version 1)
   1. Zoom de la page autorisé (index.html : plus de maximum-scale=1 ni user-scalable=no). Les champs de
      saisie gardent au moins 16 px sur écran tactile pour qu'iOS ne zoome pas tout seul à chaque saisie,
      et le double-tapotement ne zoome plus (touch-action:manipulation) ; le pincement reste libre.
   2. Tailles de texte en rem (scanly.css + styles écrits par les scripts) : 1rem suit la taille du texte
      du navigateur (réglage du téléphone sur Android, du navigateur sur Mac/PC) et le réglage
      « Taille du texte » de SCANIBOOK : Normal (100 %), Grand (115 %), Très grand (130 %).
      Restent en px : le meuble 3D (tranches, étiquettes d'étagère), les vignettes de couverture, le logo.
   3. Contraste élevé : Automatique (suit « Augmenter le contraste » de l'appareil), Standard, Élevé.
      Textes secondaires et filets plus foncés (clair) ou plus clairs (sombre), plus de texte pâli.
   4. Lecteurs d'écran (VoiceOver, TalkBack) : chaque bouton fait d'une icône reçoit un libellé
      (title, sinon dictionnaire SYM336), chaque champ sans étiquette reçoit son texte d'exemple.
      Contour de focus visible au clavier.
   5. Cibles tactiles : au moins 44 px sur écran tactile pour les boutons, puces et menus hors du meuble 3D.
   Réglages appliqués dès le chargement par js/00_splash.js (pas de saut d'affichage).
   ===================================================================== */
const TXT336 = {
  K: 'scanly_txt336', L: [['0', 'Normal'], ['1', 'Grand'], ['2', 'Très grand']],
  get() { const v = localStorage.getItem(this.K); return v === '1' || v === '2' ? v : '0'; },
  apply() { const h = document.documentElement, v = this.get(); h.classList.toggle('ts336-1', v === '1'); h.classList.toggle('ts336-2', v === '2'); },
  set(v) { localStorage.setItem(this.K, v); this.apply(); paint336(); try { dispatchEvent(new Event('resize')); } catch (e) {} }
};
const HC336 = {
  K: 'scanly_hc336', L: [['auto', 'Automatique'], ['off', 'Standard'], ['on', 'Élevé']],
  mq: matchMedia('(prefers-contrast: more)'),
  get() { const v = localStorage.getItem(this.K); return v === 'on' || v === 'off' ? v : 'auto'; },
  on() { const v = this.get(); return v === 'on' || (v === 'auto' && this.mq.matches); },
  apply() { document.documentElement.classList.toggle('hc336', this.on()); },
  set(v) { localStorage.setItem(this.K, v); this.apply(); paint336(); }
};
TXT336.apply(); HC336.apply();
try { HC336.mq.addEventListener('change', () => HC336.apply()); } catch (e) { try { HC336.mq.addListener(() => HC336.apply()); } catch (e2) {} }

/* Bloc « Lisibilité » des Paramètres (thème Apparence et langue, js/63_v297.js regroup97) */
function lisible336() {
  const tr = s => (typeof T28 === 'function' ? T28(s) : s);
  const grp = (id, lab, L, cur, attr) => `<div class="r336" id="${id}"><span class="l336">${tr(lab)}</span><div class="mode29 g336" role="radiogroup" aria-label="${tr(lab)}">`
    + L.map(([k, l]) => `<button type="button" role="radio" ${attr}="${k}" aria-checked="${cur === k}" class="${cur === k ? 'on' : ''}">${tr(l)}</button>`).join('') + '</div></div>';
  const d = document.createElement('div'); d.className = 'lis336';
  d.innerHTML = grp('pTxt336', 'Taille du texte', TXT336.L, TXT336.get(), 'data-txt336')
    + `<p class="ex336" aria-hidden="true">${tr('Aperçu : Le Petit Prince, Antoine de Saint-Exupéry')}</p>`
    + grp('pHc336', 'Contraste', HC336.L, HC336.get(), 'data-hc336') + (typeof set425 === 'function' ? set425(grp) : '')
    + `<p class="hint">${tr('Le zoom à deux doigts fonctionne aussi partout. « Automatique » suit le réglage « Augmenter le contraste » de l’appareil.')}</p>`;
  return [d];
}
function paint336() {
  const t = TXT336.get(), c = HC336.get();
  $$('[data-txt336]').forEach(b => { const on = b.dataset.txt336 === t; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  $$('[data-hc336]').forEach(b => { const on = b.dataset.hc336 === c; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-txt336],[data-hc336]'); if (!t) return;
  if (t.dataset.txt336) TXT336.set(t.dataset.txt336); else HC336.set(t.dataset.hc336);
});

/* Libellés pour les lecteurs d'écran : boutons faits d'une icône, champs sans étiquette */
const SYM336 = {'✕': 'Fermer', '×': 'Fermer', '✖': 'Fermer', '↶': 'Annuler', '↷': 'Rétablir', '?': 'Aide', '✦': 'Assistant IA', '⚙': 'Paramètres', '⚙️': 'Paramètres',
  '☰': 'Menu', '＋': 'Ajouter', '+': 'Ajouter', '−': 'Réduire', '-': 'Réduire', '‹': 'Précédent', '›': 'Suivant', '<': 'Précédent', '>': 'Suivant', '◀': 'Précédent', '▶': 'Suivant',
  '▾': 'Afficher les options', '▴': 'Masquer les options', '🔧': 'Outils', '🔍': 'Rechercher', '⋯': 'Plus d’options', '…': 'Plus d’options', '🗑': 'Supprimer', '✎': 'Modifier',
  '✏️': 'Modifier', '✓': 'Valider', '✔': 'Valider', '⤢': 'Voir tout', '🎤': 'Recherche vocale', '📷': 'Photographier', '☆': 'Noter', '★': 'Noter', '⇅': 'Ranger', '↻': 'Recommencer'};
function label336(root) {
  const tr = s => (typeof T28 === 'function' ? T28(s) : s);
  const B = root.matches && root.matches('button,[role=button],a[href],summary') ? [root] : [];
  for (const b of B.concat([...root.querySelectorAll('button,[role=button],a[href],summary')])) {
    if (b.hasAttribute('aria-label') || b.hasAttribute('aria-labelledby')) continue;
    const t = (b.textContent || '').replace(/\s+/g, ' ').trim();
    if (/[A-Za-zÀ-ÿ0-9\u3131-\uD79D]{2}/.test(t)) continue;        // déjà un texte lisible
    const img = b.querySelector('img[alt]'), l = b.title || SYM336[t] || (img && img.alt) || '';
    if (l) b.setAttribute('aria-label', tr(l.trim()));
  }
  for (const i of root.querySelectorAll('input:not([type=hidden]):not([aria-label]),select:not([aria-label]),textarea:not([aria-label])')) {
    if ((i.labels && i.labels.length) || i.hasAttribute('aria-labelledby')) continue;
    const l = i.placeholder || i.title; if (l) i.setAttribute('aria-label', l);
  }
}
const Q336 = new Set(); let tm336 = 0;
function flush336() { tm336 = 0; const L = [...Q336]; Q336.clear(); for (const n of L) if (n.isConnected) try { label336(n); } catch (e) {} }
label336(document.body);
new MutationObserver(ms => {
  for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.id !== 'unit' && !(n.closest && n.closest('#unit'))) Q336.add(n);
  if (Q336.size && !tm336) tm336 = setTimeout(flush336, 300);
}).observe(document.body, {childList: true, subtree: true});

/* Aide intégrée */
if (typeof sujet51 === 'function') sujet51('look', {k336: true, v: ['3.36'], t: 'Lisible par tous', s: 'Taille du texte, contraste, zoom, lecteur d’écran',
  kw: 'lisible lisibilite taille texte grand tres grand police caracteres zoom pincer contraste eleve malvoyant senior voiceover talkback lecteur ecran accessibilite',
  steps: [
    {x: 'Paramètres › Apparence et langue › Lisibilité : choisissez la taille du texte (Normal, Grand ou Très grand). Toute l’application suit, sauf les tranches du meuble 3D qui gardent la taille des livres.', prep: () => (typeof settings51 === 'function' ? settings51('#pTxt336') : null), sel: '#pTxt336'},
    {x: 'Contraste : « Élevé » fonce les textes secondaires et les filets (ou les éclaircit en mode sombre). « Automatique » suit le réglage « Augmenter le contraste » de l’iPhone, de l’iPad ou du Mac.', prep: () => (typeof settings51 === 'function' ? settings51('#pHc336') : null), sel: '#pHc336'},
    {x: 'Le zoom à deux doigts fonctionne partout (sauf dans le meuble 3D, qui a son propre zoom). Sur Android, la taille du texte du téléphone est aussi suivie.'},
    {x: 'Avec VoiceOver ou TalkBack, chaque bouton en icône (✦, ↶, 🔧, ✕…) annonce ce qu’il fait. Sur écran tactile, les boutons font au moins 44 points de haut.'}]});
