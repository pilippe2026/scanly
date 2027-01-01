/* =====================================================================
   SCANIBOOK V4.0 – ÉDITION VENDUE
   Le même code sert à la bêta et à l'édition vendue. EDITION400 (js/01_base.js) dit laquelle : la bêta par défaut ;
   « node outils/edition_vendue.js » fabrique l'autre dans dist/ (réglages : vente/edition.json, serveur : vente/serveur.mjs).
   Dans l'édition vendue (VENTE379) :
   1. l'IA est Claude, par le serveur de SCANIBOOK (/ia sur le même site). Le client saisit UN code d'accès, pas de clé :
      ia400() dans les Paramètres, code400(suite) à la première photo d'étagère. Le serveur tient le forfait du mois ;
   2. la page « Confidentialité » décrit ce serveur, l'éditeur et l'hébergeur (iaPriv400, heb400, contact400) ;
   3. l'aide ne parle plus de clé Gemini, de Google Books ni de sites marchands.
   Dans la bêta, ce fichier ne change rien à l'écran.
   ===================================================================== */
'use strict';
const t400 = s => (typeof T28 === 'function' ? T28(s) : s);
/* éditeur et contact remplis : l'édition peut être présentée à des clients */
const pret400 = () => EDITION400.pret === true;
/* V4.1 : liens vers les pages de vente du même site (outils/edition_vendue.js, vente/pages) */
const lien410 = (p, t) => `<a href="/vente/${p}" target="_blank" rel="noopener">${esc(t400(t))}</a>`;
const offre410 = () => pret400() && !natif463() ? `<p class="hint">${esc(t400('Pas encore de code ?'))} ${lien410('', 'Voir l’abonnement IA')}</p>` : '';
const droits410 = () => natif463() ? '' : `<div class="sub97">${esc(t400('Achat et droits du client'))}</div><p class="droits410">${lien410('resiliation/', 'Résilier votre contrat')} · ${lien410('retractation/', 'Renoncer au contrat ici')} · ${lien410('conditions/', 'Conditions de vente')} · ${lien410('mentions/', 'Mentions légales')}</p>`;

/* ---------- 1. Le code d'accès ---------- */
/* même règle que normaliser() dans vente/serveur.mjs : espaces et tirets libres, O = 0, I et L = 1 */
function lire400(v) {
  const s = String(v || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/^SB(?=.{16}$)/, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  return /^[0-9A-HJKMNP-TV-Z]{16}$/.test(s) ? 'SB-' + s.replace(/(.{4})(?=.)/g, '$1-') : '';
}
async function compte400(code) {
  let r, d = {};
  try { r = await fetchT(IA.relay() + '/compte', {method: 'POST', cache: 'no-store', headers: {'x-scanibook-relais': code}}, 15000); d = await r.json(); }
  catch (e) { throw new Error(t400('Le serveur de LibraID ne répond pas : vérifiez la connexion internet, puis réessayez.')); }
  if (!r.ok) throw new Error(t400((d.error && d.error.message) || 'Service IA momentanément indisponible.'));
  return d;
}
async function activer400(v) {
  const c = lire400(v); if (!c) throw new Error(t400('Ce code est incomplet : il a 16 lettres et chiffres après « SB ».'));
  const d = await compte400(c);
  localStorage.setItem('scanly_ia_relay_token', c); if (d.utilise < 100) localStorage.removeItem('scanly_ia_stop400');
  try { if (typeof AUTO84 !== 'undefined') localStorage.removeItem(AUTO84.pauseKey); } catch (e) {}
  return d;
}
function forfait400(d) {
  const lang = (window.SCANLY_I18N && SCANLY_I18N.get && SCANLY_I18N.get()) || 'fr', [y, m] = d.mois.split('-').map(Number);
  const D = t => { try { return new Date(t).toLocaleDateString(lang, {day: 'numeric', month: 'long', timeZone: 'UTC'}); } catch (e) { return new Date(t).toLocaleDateString(); } };
  return `<div class="u328row"><b>${esc(t400('Forfait IA du mois'))}</b> : <span data-no-i18n>${d.utilise} %</span> ${esc(t400('utilisé'))}</div><div class="u328bar" aria-hidden="true"><i style="width:${d.utilise}%"></i></div>
    <p class="hint">${esc(t400('Remis à zéro le'))} <span data-no-i18n>${esc(D(Date.UTC(y, m, 1)))}</span>.${d.fin ? ` ${esc(t400(d.abo === 'actif' ? 'Abonnement renouvelé le' : 'Accès valable jusqu’au'))} <span data-no-i18n>${esc(D(d.fin + 'T00:00:00Z'))} ${esc(d.fin.slice(0, 4))}</span>.` : ''}</p>`;
}
const CHAMP400 = id => `<label class="l" for="${id}">${esc(t400('Votre code d’accès'))}</label><input class="fld" id="${id}" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="SB-XXXX-XXXX-XXXX-XXXX" data-no-i18n>`;
const VERIF400 = 'L’IA (Claude, d’Anthropic) peut se tromper : vérifiez ses réponses.';

function ia400() {
  if (IA.kid()) return `<div id="ia400"><p class="hint">${esc(t400('L’intelligence artificielle est réservée aux 18 ans et plus.'))}</p></div>`;
  if (natif463()) return abo497();   // V4.97 : application iPhone, abonnement Apple
  const c = IA.code();
  return `<div id="ia400"><p class="hint">${esc(t400('L’IA reconnaît les tranches d’une étagère en photo, traduit les résumés et complète les fiches. Elle s’active avec le code reçu avec LibraID. Le même code sert sur tous vos appareils.'))} ${esc(t400(VERIF400))}</p>
    ${c ? `<p>${esc(t400('Code enregistré'))} : <b data-no-i18n>SB-…${esc(c.slice(-4))}</b></p><div id="f400" class="use328" aria-live="polite"></div><div class="btns"><button type="button" class="btn s" id="x400">${esc(t400('Retirer le code de cet appareil'))}</button></div>`
      : `${CHAMP400('c400')}<div class="btns"><button type="button" class="btn p" id="ok400">${esc(t400('Activer l’IA'))}</button></div>${offre410()}`}
    <p class="hint" id="m400" role="status" aria-live="polite"></p></div>`;
}
function brancher400() {
  if (natif463()) return brancher497();
  const z = $('#ia400'); if (!z) return;
  const refaire = () => { const n = document.createElement('div'); n.innerHTML = ia400(); z.replaceWith(n.firstChild); brancher400(); };
  const dire = t => { const m = $('#m400'); if (m) m.textContent = t; };
  const ok = $('#ok400'), x = $('#x400'), f = $('#f400');
  if (ok) { const go = async () => { ok.disabled = true; dire(t400('Vérification…')); try { await activer400($('#c400').value); refaire(); dire(t400('L’IA est activée.')); } catch (e) { ok.disabled = false; dire(e.message); } };
    ok.addEventListener('click', go); $('#c400').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } }); }
  if (x) x.addEventListener('click', async () => { if (!await ask312(t400('Retirer le code d’accès de cet appareil ? L’IA s’arrête ici jusqu’à ce que vous le saisissiez à nouveau.'))) return;
    localStorage.removeItem('scanly_ia_relay_token'); localStorage.removeItem('scanly_ia_stop400'); if ($('#ia400')) refaire(); });
  if (f) compte400(IA.code()).then(d => { if (d.utilise < 100) localStorage.removeItem('scanly_ia_stop400'); if (f.isConnected) f.innerHTML = forfait400(d); }, e => { if (f.isConnected) dire(e.message); });
}
/* première photo d'étagère sans code (appelée par askKey344, js/103_v344.js) : la photo reprend après l'activation */
function code400(next) {
  if (natif463()) return offre497(next);
  openModal(`<div class="dhead"><h3>${esc(t400('Photo d’étagère : activer l’IA'))}</h3><button class="x" data-close>×</button></div><div class="mbody k344">
    <p>${esc(t400('Pour reconnaître toute une rangée de tranches sur une photo, LibraID utilise une intelligence artificielle. Saisissez le code reçu avec LibraID. Tout le reste fonctionne sans code : codes-barres, ISBN, saisie, lectures, prêts.'))}</p>
    ${CHAMP400('k400')}<p class="hint">${esc(t400('La photo passe par le serveur de LibraID, qui l’envoie à Claude sans la garder.'))}</p><p class="hint">${esc(t400(VERIF400))}</p><p class="hint" id="k400m" role="status" aria-live="polite"></p>
    ${offre410()}
    <div class="btns k344b"><button type="button" class="btn p" id="k400ok">${esc(t400('Activer et continuer'))}</button>
      <button type="button" class="btn s" id="k400bar">${esc(t400('Scanner des codes-barres à la place'))}</button></div></div>`, 'sm');
  const inp = $('#k400'), ok = $('#k400ok'), m = $('#k400m');
  const go = async () => { ok.disabled = true; m.textContent = t400('Vérification…');
    try { await activer400(inp.value); } catch (e) { ok.disabled = false; m.textContent = e.message; return; }
    if (!inp.isConnected) return; closeModal(); toast(t400('L’IA est activée.'), 3000); if (typeof next === 'function') setTimeout(next, 60); };
  ok.addEventListener('click', go); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  $('#k400bar').addEventListener('click', () => { closeModal(); if (typeof openRafale27 === 'function') openRafale27(); else firstBar344(); });
  if (!IS_TOUCH) setTimeout(() => inp.focus(), 50);
}

/* ---------- 2. Page « Confidentialité » (js/85_v325.js) ---------- */
const iaPriv400 = (L, a) => `<li>${natif463() ? L('Intelligence artificielle : si vous prenez l’abonnement ou l’essai gratuit, les photos (étagères, couvertures, codes-barres) et les textes nécessaires passent par le serveur de LibraID, qui les transmet à Claude (Anthropic, États-Unis). Le serveur ne garde ni photo ni texte. Il garde le numéro d’abonnement ou d’essai donné par Apple, ses dates et, mois par mois (13 mois au plus), le nombre de demandes et leur coût. Ne photographiez pas de documents personnels. L’IA peut se tromper : vérifiez ses réponses. Un résumé traduit par elle porte la mention « Traduit par IA ».',
  'Artificial intelligence: if you take the subscription or the free trial, the photos (shelves, covers, barcodes) and texts it needs go through the LibraID server, which passes them to Claude (Anthropic, United States). The server keeps no photo and no text. It keeps the subscription or trial number given by Apple, its dates and, month by month (13 months at most), the number of requests and their cost. Do not photograph personal documents. AI can be wrong: check its answers. A summary it translated is marked “Translated by AI”.') : L('Intelligence artificielle : si vous saisissez un code d’accès, les photos (étagères, couvertures, codes-barres) et les textes nécessaires passent par le serveur de LibraID, qui les transmet à Claude (Anthropic, États-Unis). Le serveur ne garde ni photo ni texte. Il garde, pour chaque code : le nom ou le numéro de commande, la date de création et de fin, et, mois par mois (13 mois au plus), le nombre de demandes et leur coût. Ne photographiez pas de documents personnels. L’IA peut se tromper : vérifiez ses réponses. Un résumé traduit par elle porte la mention « Traduit par IA ».',
  'Artificial intelligence: if you enter an access code, the photos (shelves, covers, barcodes) and texts it needs go through the LibraID server, which passes them to Claude (Anthropic, United States). The server keeps no photo and no text. For each code it keeps: the name or order number, the creation and end dates and, month by month (13 months at most), the number of requests and their cost. Do not photograph personal documents. AI can be wrong: check its answers. A summary it translated is marked “Translated by AI”.')} ${a('https://www.anthropic.com/legal/commercial-terms', L('Conditions d’Anthropic', 'Anthropic terms'))}</li>`;
const heb400 = L => `<li>${L('Hébergement : ', 'Hosting: ')}${esc(EDITION400.hebergeur || L('à compléter', 'to be completed'))}. ${L('L’hébergeur voit l’adresse internet (IP) des appareils pour servir l’application et la protéger.', 'The host sees devices’ internet (IP) addresses to serve and protect the app.')}</li>`;
const contact400 = L => { const c = String(EDITION400.contact || ''), mail = /^[^\s@]+@[^\s@]+$/.test(c);
  return `<p>${natif463() ? `${L('Abonnement : le paiement est fait par Apple. LibraID ne reçoit ni votre nom, ni votre e-mail, ni vos données de paiement.', 'Subscription: payment is handled by Apple. LibraID receives neither your name, your e-mail nor your payment details.')} <a href="${CGU497}" target="_blank" rel="noopener">${L('Conditions d’utilisation', 'Terms of use')}</a></p>` : `${L('Abonnement : le paiement est fait chez Stripe, qui reçoit votre nom, votre e-mail et vos données de paiement ; LibraID garde le numéro de commande, les dates, le montant et une empreinte de l’e-mail.', 'Subscription: payment takes place at Stripe, which receives your name, e-mail and payment details; LibraID keeps the order number, dates, amount and a fingerprint of the e-mail.')} ${lien410('conditions/', 'Conditions de vente')} · ${lien410('mentions/', 'Mentions légales')} · ${lien410('resiliation/', 'Résilier votre contrat')} · ${lien410('retractation/', 'Renoncer au contrat ici')}</p>`}
  <p>${L('Éditeur, responsable de vos données : ', 'Publisher, responsible for your data: ')}<b>${esc(EDITION400.editeur || L('à compléter avant la vente', 'to be completed before sale'))}</b>. ${L('Une question, une demande sur vos données, un retrait d’image : ', 'A question, a request about your data, an image removal: ')}${mail ? `<a href="mailto:${esc(c)}">${esc(c)}</a>` : esc(c || L('à compléter avant la vente', 'to be completed before sale'))}</p>`; };

/* ---------- 3. Aide de l'édition vendue ---------- */
if (VENTE379 && typeof aide51 === 'function') aide51(function (T) {
  const non = VENTEIA488 ? /Gemini|Google Books|console\.cloud|Amazon|Leclerc|Fournisseur d’IA|serveur relais|Plafonds? :/i : /Google Books|console\.cloud|Amazon|Leclerc/i, ia = async () => { if (typeof settings51 === 'function') await settings51('#ia400'); };
  for (const th of T) { th.topics = (th.topics || []).filter(p => !p.k379);
    for (const p of th.topics) if (p.k328 && VENTEIA488 && natif463()) { p.t = 'Abonnement à l’IA'; p.s = 'Essayer, s’abonner, arrêter'; p.kw = 'abonnement ia intelligence artificielle claude essai gratuit prix arreter resilier restaurer achat app store apple'; p.v = ['4.97'];
        p.steps = [{x: 'L’IA reconnaît toute une étagère sur une photo, complète les fiches et répond à vos questions. Essayez-la gratuitement, puis choisissez l’abonnement d’un mois ou d’un an. Les 18 ans et plus seulement.', prep: ia, sel: ['#ia400', '#mbox']},
          {x: 'Abonné sur un autre appareil du même compte Apple ? L’abonnement est retrouvé tout seul. Sinon, touchez « Restaurer mes achats ».', prep: ia, sel: ['#ia400', '#mbox']},
          {x: 'Pour arrêter : « Gérer ou arrêter l’abonnement », ou Réglages du téléphone › votre nom › Abonnements. Les remboursements se demandent à Apple, sur reportaproblem.apple.com.', prep: ia, sel: ['#ia400', '#mbox']}]; }
      else if (p.k328 && VENTEIA488) { p.t = 'Code d’accès à l’IA'; p.s = 'Activer la reconnaissance et l’assistant'; p.kw = 'code acces ia intelligence artificielle claude activer forfait';
        p.steps = [{x: 'Paramètres › Intelligence artificielle : saisissez le code reçu avec LibraID, puis « Activer l’IA ». Le même code sert sur tous vos appareils. Les 18 ans et plus seulement.', prep: ia, sel: ['#ia400', '#mbox']},
          {x: 'Le forfait IA est mensuel : la barre montre la part déjà utilisée. Une fois épuisé, l’IA revient le mois suivant ; tout le reste de l’application continue de fonctionner.', prep: ia, sel: ['#ia400', '#mbox']},
          {x: 'S’abonner, relire les conditions, résilier à tout moment ou se rétracter dans les 14 jours : Paramètres › Confidentialité et sécurité › « Achat et droits du client ». Gardez le numéro de commande, il est sur la facture.', prep: async () => { if (typeof settings51 === 'function') await settings51('.droits410'); }, sel: ['.droits410', '#mbox']}]; }
      else p.steps = (p.steps || []).filter(s => !non.test(s.x || ''));
    th.topics = th.topics.filter(p => p.steps.length && !(p.k328c && VENTEIA488)); }
  return T;
});
