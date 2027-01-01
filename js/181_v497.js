/* =====================================================================
   LibraID V4.97 – ABONNEMENT DANS L'APPLICATION IPHONE (App Store)
   Apple interdit les codes d'accès et le paiement ailleurs : dans l'application (BOUT497), l'IA s'active
   - par un abonnement acheté dans l'App Store (extension « Abonnement » : mobile/ios/App/App/AbonnementPlugin.swift) ;
   - ou par l'essai gratuit, un par compte Apple.
   L'achat signé par Apple part au serveur (vente/apple.mjs), qui rend un code gardé ici et jamais montré : le reste de l'IA ne change pas.
   L'achat est relu à l'ouverture : un abonnement renouvelé, repris ou pris sur un autre appareil du même compte est retrouvé seul.
   Site et bêta : rien ne change.
   ===================================================================== */
'use strict';
const t497 = s => (typeof T28 === 'function' ? T28(s) : s);
const AB497 = {KEY: 'scanly_abo497', MOIS: 'fr.libraid.app.ia.mois', AN: 'fr.libraid.app.ia.an', offres: null, p: null, get x() { return ext463('Abonnement'); },
  get v() { try { return JSON.parse(localStorage.getItem(this.KEY) || '{}') || {}; } catch (e) { return {}; } }, set v(o) { localStorage.setItem(this.KEY, JSON.stringify(o)); }};
const CGU497 = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
const repond497 = (p, ms = 20000) => Promise.race([p, sleep(ms).then(() => { throw new Error(t497('L’App Store ne répond pas. Vérifiez la connexion internet, puis réessayez.')); })]);
const pont497 = () => { if (!AB497.x) throw new Error(t497('L’App Store ne répond pas. Vérifiez la connexion internet, puis réessayez.')); return AB497.x; };

/* ---------- 1. Achat, essai, suivi ---------- */
async function serveur497(op, corps) {
  let r, d = {}; try { r = await fetchT(IA.relay() + '/apple/' + op, {method: 'POST', cache: 'no-store', headers: {'content-type': 'application/json'}, body: JSON.stringify(corps)}, 20000); d = await r.json(); }
  catch (e) { throw new Error(t497('Le serveur de LibraID ne répond pas : vérifiez la connexion internet, puis réessayez.')); }
  if (!r.ok) throw new Error(t497((d.error && d.error.message) || 'Service IA momentanément indisponible.')); return d;
}
function ouvrir497(code) { localStorage.setItem('scanly_ia_relay_token', code); localStorage.removeItem('scanly_ia_stop400'); try { if (typeof AUTO84 !== 'undefined') localStorage.removeItem(AUTO84.pauseKey); } catch (e) {} }
const fermer497 = etat => { localStorage.removeItem('scanly_ia_relay_token'); localStorage.removeItem('scanly_ia_stop400'); AB497.v = {etat, essaye: etat === 'essai_fini' || AB497.v.essaye}; };
/* l'achat signé par Apple → accès ouvert, prolongé ou fermé */
async function livrer497(jws) {
  const d = await serveur497('achat', {transaction: jws}), essaye = AB497.v.essaye;
  if (d.etat === 'actif') { ouvrir497(d.code); AB497.v = {etat: 'actif', fin: d.fin, formule: d.formule, abo: d.abo, vu: Date.now(), jws: jws.slice(-24), essaye}; } else fermer497('termine');
  return d.etat === 'actif';
}
/* à l'ouverture, au retour dans l'application et quand l'App Store signale un changement */
function suivre497(force) {
  if (!natif463() || !AB497.x || IA.kid()) return Promise.resolve(false);
  if (!AB497.p) AB497.p = (async () => {
    try { const {jws} = await repond497(AB497.x.etat()), v = AB497.v;
      if (jws) { if (force || v.etat !== 'actif' || v.jws !== jws.slice(-24) || Date.now() - v.vu > 864e5) return await livrer497(jws); return true; }
      if (v.etat === 'actif' && v.fin < new Date(Date.now() - 864e5).toISOString().slice(0, 10)) { fermer497('termine'); maj497(); } return false;
    } finally { AB497.p = null; } })();
  return AB497.p;
}
async function acheter497(id) {
  const r = await pont497().acheter({id});   // la fenêtre d'Apple : pas de limite de temps
  if (r.etat === 'annule') return 'annule'; if (r.etat === 'attente') return 'attente';
  try { await livrer497(r.jws); } catch (e) { throw new Error(t497('Votre achat est bien enregistré par Apple, mais LibraID n’a pas pu l’activer. Il réessaiera tout seul à la prochaine ouverture.')); }
  return 'actif';
}
async function restaurer497() { const {jws} = await pont497().restaurer(); return jws ? livrer497(jws) : false; }
async function essai497() {
  const {jws} = await repond497(pont497().application()), d = await serveur497('essai', {application: jws}), c = await compte400(d.code);
  if (c.utilise >= 100) { fermer497('essai_fini'); maj497(); throw new Error(t497('L’essai gratuit a déjà servi avec ce compte Apple.')); }
  ouvrir497(d.code); AB497.v = {etat: 'essai', essaye: true};
}
/* appelé par js/01_ia.js quand le serveur annonce la fin de l'essai */
function finEssai497() { if (AB497.v.etat === 'essai') { fermer497('essai_fini'); maj497(); } }

/* ---------- 2. Écrans ---------- */
const lg497 = () => (window.SCANLY_I18N && SCANLY_I18N.get && SCANLY_I18N.get()) || 'fr';
const parMois497 = o => { try { return new Intl.NumberFormat(lg497(), {style: 'currency', currency: o.devise}).format(Math.floor(o.valeur / 12 * 100) / 100); } catch (e) { return ''; } };
const LIENS497 = () => `<p class="n497 li497"><a href="${CGU497}" target="_blank" rel="noopener">${esc(t497('Conditions d’utilisation'))}</a> · <button type="button" class="linkbtn20" data-priv497>${esc(t497('Confidentialité'))}</button></p>`;
function offresHTML497() {
  const O = AB497.offres; if (!O) return `<p class="n497">${esc(t497('Lecture des prix dans l’App Store…'))}</p>`;
  const L = [[AB497.AN, 'Un an', 'par an'], [AB497.MOIS, 'Un mois', 'par mois']].map(([id, n, p]) => [O.find(o => o.id === id), n, p]).filter(x => x[0]);
  if (!L.length) return `<p class="n497">${esc(t497('Les prix ne s’affichent pas : l’App Store ne répond pas.'))}</p><div class="btns"><button type="button" class="btn s" data-lire497>${esc(t497('Réessayer'))}</button></div>`;
  return `<div class="of497">${L.map(([o, n, p], i) => `<button type="button" class="btn ${i ? 's' : 'p'}" data-ach497="${esc(o.id)}"><span>${esc(t497('S’abonner'))} · ${esc(t497(n))}</span><b><span data-no-i18n>${esc(o.prix)}</span> ${esc(t497(p))}</b>${o.id === AB497.AN && parMois497(o) ? `<small>${esc(t497('soit'))} <span data-no-i18n>${esc(parMois497(o))}</span> ${esc(t497('par mois'))}</small>` : ''}</button>`).join('')}</div>
    <p class="n497">${esc(t497('Renouvelé automatiquement au même prix, jusqu’à ce que vous l’arrêtiez. Le paiement passe par votre compte Apple. Vous pouvez l’arrêter à tout moment, au plus tard 24 heures avant la fin de la période.'))}</p>`;
}
function abo497() {
  if (IA.kid()) return `<div id="ia400"><p class="n497">${esc(t497('L’intelligence artificielle est réservée aux 18 ans et plus.'))}</p></div>`;
  const v = AB497.v, c = IA.code(), on = c && v.etat === 'actif';
  return `<div id="ia400" class="ab497"><p>${esc(t497('L’abonnement IA de LibraID comprend :'))}</p><ul><li>${esc(t497('toute une étagère reconnue sur une photo'))}</li><li>${esc(t497('les fiches complétées et les résumés traduits'))}</li><li>${esc(t497('l’assistant, qui connaît votre bibliothèque'))}</li></ul><p class="n497">${esc(t497('Un forfait d’IA est compté chaque mois. Le reste de LibraID est gratuit.'))} ${esc(t400(VERIF400))}</p>
    ${on ? `<p><b>${esc(t497(v.formule === 'an' ? 'Abonnement d’un an actif' : 'Abonnement d’un mois actif'))}</b></p><div id="f400" class="use328" aria-live="polite"></div><div class="btns"><button type="button" class="btn s" data-gerer497>${esc(t497('Gérer ou arrêter l’abonnement'))}</button></div>`
      : `${c ? `<p><b>${esc(t497('Essai gratuit en cours'))}</b></p><div id="f400" class="use328" aria-live="polite"></div>` : v.etat === 'termine' ? `<p><b>${esc(t497('Votre abonnement est terminé.'))}</b></p>` : v.etat === 'essai_fini' ? `<p><b>${esc(t497('Votre essai gratuit est terminé.'))}</b></p>` : ''}
        ${c || v.essaye ? '' : `<div class="btns"><button type="button" class="btn g" data-essai497>${esc(t497('Essayer gratuitement'))}</button></div><p class="n497">${esc(t497('De quoi lire une première étagère, sans payer et sans abonnement à arrêter.'))}</p>`}
        <div id="of497">${offresHTML497()}</div><div class="btns"><button type="button" class="btn s" data-rest497>${esc(t497('Restaurer mes achats'))}</button></div>`}
    ${LIENS497()}<p class="n497" id="m400" role="status" aria-live="polite"></p></div>`;
}
const dire497 = s => { const m = $('#m400'); if (m) m.textContent = s; };
function maj497() { const z = $('#ia400'); if (!z || !natif463()) return; const d = document.createElement('div'); d.innerHTML = abo497(); z.replaceWith(d.firstElementChild); brancher497(); }
async function lire497() { try { AB497.offres = (await repond497(pont497().offres({ids: [AB497.AN, AB497.MOIS]}))).offres || []; } catch (e) { AB497.offres = []; } const z = $('#of497'); if (z) z.innerHTML = offresHTML497(); if (!AB497.offres.length) AB497.offres = null; }
function brancher497() {
  if (!$('#ia400')) return; if ($('#of497') && !AB497.offres) lire497();
  const f = $('#f400'), c = IA.code(); if (!f || !c) return;
  compte400(c).then(d => { if (!f.isConnected) return; if (d.utilise < 100) localStorage.removeItem('scanly_ia_stop400'); else if (d.essai) return finEssai497();
    f.innerHTML = d.essai ? `<div class="u328row"><b>${esc(t497('Essai gratuit'))}</b> : <span data-no-i18n>${d.utilise} %</span> ${esc(t400('utilisé'))}</div><div class="u328bar" aria-hidden="true"><i style="width:${d.utilise}%"></i></div>` : forfait400(d); }, e => { if (f.isConnected) dire497(e.message); });
}
/* fenêtre d'abonnement : première photo d'étagère (code400) ou partage en famille (creer464) ; « next » reprend une fois l'IA active */
function offre497(next, titre) {
  openModal(`<div class="dhead"><h3>${esc(t497(titre || 'Photo d’étagère : activer l’IA'))}</h3><button class="x" data-close>×</button></div><div class="mbody k344 f497">${abo497()}
    ${titre ? '' : `<div class="btns k344b"><button type="button" class="btn s" id="k400bar">${esc(t400('Scanner des codes-barres à la place'))}</button></div>`}</div>`, 'sm');
  AB497.next = typeof next === 'function' ? next : null; brancher497();
  if (!titre) $('#k400bar').addEventListener('click', () => { closeModal(); if (typeof openRafale27 === 'function') openRafale27(); else firstBar344(); });
}
if (natif463()) {
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-ach497],[data-essai497],[data-rest497],[data-gerer497],[data-lire497],[data-priv497]'); if (!b || b.disabled) return;
    if ('priv497' in b.dataset) return openPrivacy325(); if ('lire497' in b.dataset) { AB497.offres = null; $('#of497').innerHTML = offresHTML497(); return lire497(); }
    const B = [...document.querySelectorAll('#ia400 button')]; B.forEach(x => { x.disabled = true; }); dire497(t497('Un instant…')); let dit = '', ouvert = false;
    try {
      if (b.dataset.ach497) { const r = await acheter497(b.dataset.ach497); ouvert = r === 'actif'; dit = r === 'attente' ? 'Achat en attente d’accord : l’IA s’activera dès qu’il sera accepté.' : r === 'annule' ? '' : 'Merci ! L’IA est activée.'; }
      else if ('essai497' in b.dataset) { await essai497(); ouvert = true; dit = 'L’essai gratuit est ouvert.'; }
      else if ('rest497' in b.dataset) { ouvert = await restaurer497(); dit = ouvert ? 'Votre abonnement est retrouvé.' : 'Aucun abonnement en cours avec ce compte Apple.'; }
      else { await pont497().gerer(); await suivre497(true).catch(() => {}); }
    } catch (x) { dit = /annul|cancel/i.test(x.message) ? '' : x.message || String(x); }
    const next = AB497.next; AB497.next = null;
    if (ouvert && next && $('#modal.on .f497')) { closeModal(); toast(t497(dit), 3500); return setTimeout(next, 60); }
    AB497.next = next; B.forEach(x => { x.disabled = false; }); maj497(); dire497(t497(dit)); });
  const suivre = () => suivre497().catch(e => console.warn('LibraID V4.97', e));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) suivre(); }); setTimeout(suivre, 4000);
  try { AB497.x && AB497.x.addListener('change', () => { suivre497(true).then(maj497, () => {}); }); } catch (e) { console.warn('LibraID V4.97', e); }
}
{ const s = document.createElement('style'); s.id = 'css497'; s.textContent = `.n497{font-size:.875rem;line-height:1.45;color:var(--mut,#5b6780);margin:8px 0}html[data-mode29=dark] .n497{color:#c9d2e6}.li497 a{color:inherit}.ab497 ul{margin:6px 0 10px;padding-left:20px}.ab497 li{margin:0 0 4px}.of497{display:grid;gap:10px;margin:12px 0}
.of497 .btn{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:64px;padding:10px;white-space:normal}.of497 b{font-size:1.1875rem}.of497 small{font-size:.8125rem;opacity:.85}.li497 a,.li497 button{display:inline-block;padding:12px 4px;font-size:inherit}`; document.head.appendChild(s); }
