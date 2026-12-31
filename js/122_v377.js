/* =====================================================================
   SCANIBOOK V3.77 – CONFIDENTIALITÉ EXACTE
   1. « Tout effacer de cet appareil » (Paramètres › Confidentialité et sécurité, et › Avancé) : effacer377.
      Pose la marque scanly_effacer377 et recharge ; js/00_splash.js retire alors toutes les clés scanly* et
      les 4 bases du navigateur AVANT leur ouverture. Code parent demandé s'il existe. « Vider la
      bibliothèque » (#pWipe) ne retire toujours que les livres et les meubles.
   2. Moins de 15 ans sans accord parental (noc340) : verrou377 ajoute une politique de sécurité (CSP) qui
      interdit au navigateur toute requête et toute image venues d'un autre site : aucune recherche, d'où
      qu'elle parte, ne peut sortir. Une politique ajoutée ne se retire pas : quand l'accord est donné (ou
      qu'un autre lecteur prend l'appareil), la page se recharge une fois les fenêtres fermées.
   3. Page Confidentialité (js/85_v325.js) accessible dès le premier écran : lien377 / ouvrir377.
   ===================================================================== */
'use strict';
const t377 = s => (typeof T28 === 'function' ? T28(s) : s);

/* ---------- 1. Tout effacer ---------- */
function bouton377(host) {
  if (!host || host.querySelector('[data-effacer377]')) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn k'; b.dataset.effacer377 = ''; b.textContent = t377('Tout effacer de cet appareil'); host.appendChild(b);
}
async function effacer377() {
  if (hasPin340() && !(await pinAsk340('Pour tout effacer, un parent saisit son code.'))) return;
  if (!await ask312(t377('Tout effacer de cet appareil ? Livres, photos, contacts, profils, clés, réglages, corbeille et points de sécurité seront supprimés. Enregistrez une sauvegarde avant si vous voulez garder vos livres.'))) return;
  const sync = typeof SY !== 'undefined' && SY.token ? ' ' + t377(VENTE379 ? 'La copie en ligne de la famille n’est pas supprimée : pour l’effacer aussi, passez d’abord par Paramètres › Sauvegarde et synchronisation.' : 'La copie en ligne sur GitHub n’est pas supprimée : effacez aussi le dépôt sur GitHub.') : '';
  if (!await ask312(t377('Confirmer ? Cette action est définitive.') + sync, {ok: t377('Tout effacer')})) return;
  try { localStorage.setItem('scanly_effacer377', '1'); } catch (e) {}
  location.reload();
}
document.addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('[data-effacer377]')) effacer377(); });

/* ---------- 2. Rien en ligne sans l'accord d'un parent ---------- */
const CSP377 = "connect-src 'self' data: blob:; img-src 'self' data: blob:";
let relance377 = null, clic377 = 0, dit377 = 0;
function verrou377() {
  const m = document.getElementById('verrou377');
  if (noc340()) {
    if (relance377) { clearInterval(relance377); relance377 = null; }
    if (m) return;
    const n = document.createElement('meta'); n.id = 'verrou377'; n.httpEquiv = 'Content-Security-Policy'; n.content = CSP377; document.head.appendChild(n);
    return;
  }
  if (!m || relance377) return;
  /* les recherches bloquées ne doivent pas rester notées comme des échecs */
  const net = () => ['scanly_cov75fail', 'scanly_isbn319fail', 'scanly_back300fail', 'scanly_bib84_st'].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
  relance377 = setInterval(() => {
    if (document.querySelector('.a312,#modal.on,#drawer.on')) return;   // code de secours à noter, fiche en cours…
    clearInterval(relance377); net(); location.reload();
  }, 700);
}
if (noc340()) verrou377();
/* une recherche demandée par la personne et bloquée : dire pourquoi (pas pour les recherches de fond) */
document.addEventListener('click', () => { clic377 = Date.now(); }, true);
document.addEventListener('securitypolicyviolation', () => {
  const t = Date.now(); if (!noc340() || t - clic377 > 8000 || t - dit377 < 60000) return; dit377 = t;
  toast(t377('Recherche en ligne coupée : il faut d’abord l’accord d’un parent (Paramètres › Famille et âge).'), 6000);
});

/* ---------- 3. La page Confidentialité dès le premier écran ---------- */
const lien377 = () => `<p class="lien377"><button type="button" class="linkbtn20" data-priv377>${esc(t377('Vos données : ce que fait LibraID'))}</button></p>`;
function ouvrir377() {
  const old = document.getElementById('priv377'); if (old) old.remove();
  const en = !/^fr/i.test(lang325()), el = document.createElement('div'), avant = document.activeElement; el.id = 'priv377'; el.className = 'a312';
  el.innerHTML = `<div class="a312-box" role="dialog" aria-modal="true" aria-labelledby="pvT377"><p class="a312-t" id="pvT377" data-no-i18n>${en ? 'Privacy, sources and about' : 'Confidentialité, sources et à propos'}</p>
    <div class="corps377" tabindex="0">${privacyHTML325(en)}</div><div class="a312-b"><button type="button" class="btn p" data-ferme377>${esc(t377('Fermer'))}</button></div></div>`;
  const fin = () => { el.remove(); if (avant && avant.isConnected) avant.focus(); };
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-ferme377]')) fin(); });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fin(); } });
  document.body.appendChild(el); setTimeout(() => el.querySelector('[data-ferme377]').focus(), 30);
}
document.addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('[data-priv377]')) ouvrir377(); });

{ const st = document.createElement('style'); st.id = 'css377'; st.textContent =
    '.lien377{margin:8px 0 0;text-align:center}.lien377 .linkbtn20{min-height:44px}'
  + '.pv325 summary h4{color:inherit}#priv377{z-index:100000}#priv377 .a312-box{max-width:560px;max-height:100%;display:flex;flex-direction:column}#priv377 .corps377{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch}';
  document.head.appendChild(st); }
