/* =====================================================================
   LibraID V4.63 – SOCLE POUR LES BOUTIQUES (App Store, Google Play)
   1. Accord avant le premier envoi à l'IA : accorder463(fond) → promesse vrai/faux, appelée par IA.gate (js/01_ia.js).
      La fenêtre dit ce qui part et chez qui ; « Refuser » coupe l'IA (IA.refus) et rien d'autre. Réglage : accordHTML463().
      Un travail de fond attend que l'écran soit libre pour poser la question, et la réponse pour continuer.
   2. Application iPhone / Android (natif463, js/01_base.js) : partage et enregistrement passent par le téléphone
      (extensions Capacitor Filesystem et Share). navigator.share est remplacé : les écrans existants ne changent pas.
      Dans un navigateur, rien ne change.
   ===================================================================== */
'use strict';
const t463 = s => (typeof T28 === 'function' ? T28(s) : s);

/* ---------- 1. Accord pour l'IA ---------- */
const AC463 = {p: null, ouvrir: null};
const chez463 = () => VENTEIA488 ? t463('Claude, d’Anthropic (États-Unis), par le serveur de LibraID')
  : (IA.provider() === 'claude' ? t463('Claude, d’Anthropic (États-Unis)') : t463('Gemini, de Google (États-Unis)')) + (IA.relay() ? ' ' + t463('par votre serveur relais') : '');
function noter463(ok, prov = IA.provider()) { const A = IA.accords(); A[prov] = ok ? new Date().toISOString().slice(0, 10) : 'non'; try { localStorage.setItem('scanly_accord463', JSON.stringify(A)); } catch (e) {} }
function fenetre463() {
  return new Promise(res => {
    const avant = document.activeElement, prov = IA.provider(), el = document.createElement('div'); el.id = 'ac463'; el.className = 'a312';
    el.innerHTML = `<div class="a312-box" role="dialog" aria-modal="true" aria-labelledby="ac463t"><h3 id="ac463t" tabindex="-1">${esc(t463('Utiliser l’intelligence artificielle ?'))}</h3>
      <p>${esc(t463('Pour reconnaître vos livres, LibraID envoie des données à :'))} <b>${esc(chez463())}</b>.</p>
      <ul><li>${esc(t463('Les photos d’étagères, de couvertures et de codes-barres à lire.'))}</li>
        <li>${esc(t463('Les titres, auteurs et résumés à chercher, compléter ou traduire.'))}</li>
        <li>${esc(t463('Pour l’assistant : votre question et la liste de vos livres, avec vos notes, prix et prêts (nom de l’emprunteur compris).'))}</li></ul>
      <p>${esc(t463('Si vous refusez, tout le reste fonctionne : codes-barres, ISBN, saisie, lectures, prêts. Vous pourrez changer d’avis dans Paramètres › Intelligence artificielle.'))}</p>
      <div class="a312-b"><button type="button" class="btn s" data-r463="0">${esc(t463('Refuser'))}</button><button type="button" class="btn p" data-r463="1">${esc(t463('Accepter'))}</button></div></div>`;
    const fin = ok => { document.removeEventListener('keydown', touche, true); el.remove(); noter463(ok, prov); if (!ok) toast(IA.refusWhy(), 6000); try { avant && avant.focus && avant.focus({preventScroll: true}); } catch (e) {} res(ok); };
    /* le clavier reste dans la fenêtre ; Échap ne répond pas à la place de la personne */
    const touche = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); } else if (e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); const B = [...el.querySelectorAll('button')], i = B.indexOf(document.activeElement); B[i < 0 ? (e.shiftKey ? B.length - 1 : 0) : (i + 1) % B.length].focus(); } };
    el.addEventListener('click', e => { const b = e.target.closest('[data-r463]'); if (b) fin(b.dataset.r463 === '1'); });
    document.addEventListener('keydown', touche, true); document.body.appendChild(el); setTimeout(() => { const h = el.querySelector('h3'); if (h) h.focus({preventScroll: true}); }, 30);   // aucun bouton mis en avant
  });
}
/* une seule question à la fois ; une demande de la personne n'attend pas que l'écran soit libre */
function accorder463(fond = false) {
  if (IA.accord() === 'oui') return Promise.resolve(true);
  if (fond && IA.accord() === 'non') return Promise.resolve(false);
  if (!AC463.p) AC463.p = (async () => {
    try { if (fond) { let vite = false; AC463.ouvrir = () => { vite = true; }; while (!vite && busy326()) await sleep(500); }
      return IA.accord() === 'oui' || await fenetre463(); }
    finally { AC463.p = AC463.ouvrir = null; }
  })();
  else if (!fond && AC463.ouvrir) AC463.ouvrir();
  return AC463.p;
}
/* Paramètres › Intelligence artificielle */
function accordHTML463() {
  if (IA.kid()) return '';
  const a = IA.accord(), d = a === 'oui' ? fmtD(IA.accords()[IA.provider()]) : '';
  return `<div id="pAc463"><p class="hint"><b>${esc(t463(a === 'oui' ? 'Accord donné pour l’envoi à l’IA' : a === 'non' ? 'Envoi à l’IA refusé' : 'Accord demandé avant le premier envoi à l’IA'))}</b>${d ? ` <span data-no-i18n>(${esc(d)})</span>` : ''} : ${esc(chez463())}.</p>
    ${a ? `<div class="btns"><button type="button" class="btn s" data-ac463="${a === 'oui' ? 'non' : 'oui'}">${esc(t463(a === 'oui' ? 'Retirer mon accord' : 'Donner mon accord'))}</button></div>` : ''}</div>`;
}
const majAccord463 = () => { const z = $('#pAc463'); if (!z) return; const d = document.createElement('div'); d.innerHTML = accordHTML463(); if (d.firstElementChild) z.replaceWith(d.firstElementChild); else z.remove(); };
document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-ac463]'); if (!b) return;
  if (b.dataset.ac463 === 'non') { noter463(false); toast(t463('Accord retiré : plus rien n’est envoyé à l’IA.'), 4000); } else await accorder463();
  majAccord463(); });
{ const s = document.createElement('style'); s.id = 'css463'; s.textContent = `#ac463 .a312-box{max-width:460px;max-height:100%;overflow:auto;-webkit-overflow-scrolling:touch}
#ac463 h3{margin:0 0 10px;font-size:1.125rem}#ac463 p,#ac463 li{font-size:.9375rem;line-height:1.45}#ac463 p{margin:0 0 10px}#ac463 ul{margin:0 0 12px;padding-left:20px}#ac463 li{margin:0 0 6px}
#ac463 .a312-b{position:sticky;bottom:-14px;margin:0 -18px -14px;padding:10px 18px 14px;background:var(--paper,#fff);flex-wrap:nowrap}html[data-mode29=dark] #ac463 .a312-b{background:#13244b}
#ac463 .a312-b .btn{flex:1 1 50%;min-width:0;box-sizing:border-box}#ac463 h3:focus{outline:none}#pAc463{margin:0 0 12px}#pAc463 .btn{min-height:44px}`; document.head.appendChild(s); }

/* ---------- 2. Application iPhone / Android : partager et enregistrer ---------- */
const ext463 = n => { const P = window.Capacitor && window.Capacitor.Plugins; return P && P[n]; };
const arret463 = m => { const e = new Error(m); e.name = 'AbortError'; return e; };
/* par morceaux de 1,5 Mo (multiple de 3 : les morceaux en base64 se suivent) : une grosse sauvegarde ne sature pas la mémoire */
async function deposer463(f) {
  const F = ext463('Filesystem'), T = 1572864, path = 'partage/' + (String(f.name || 'fichier').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-').replace(/^\.+/, '') || 'fichier');
  const b64 = b => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => ko(r.error); r.readAsDataURL(b); });
  const {uri} = await F.writeFile({path, directory: 'CACHE', recursive: true, data: await b64(f.slice(0, T))});
  for (let i = T; i < f.size; i += T) await F.appendFile({path, directory: 'CACHE', data: await b64(f.slice(i, i + T))});
  return uri;
}
async function partager463(d = {}) {
  const S = ext463('Share'); if (!S || (d.files && d.files.length && !ext463('Filesystem'))) throw new Error(t463('Partage indisponible dans cette version de l’application.'));
  const o = {}; ['title', 'text', 'url'].forEach(k => { if (d[k]) o[k] = String(d[k]); });
  if (d.files && d.files.length) { o.files = []; for (const f of d.files) o.files.push(await deposer463(f)); }
  try { await S.share(o); } catch (e) { throw /cancel/i.test(String((e && e.message) || e)) ? arret463('Partage annulé') : e; }
}
if (natif463() && ext463('Share')) { try {
  Object.defineProperty(navigator, 'share', {configurable: true, value: partager463});
  Object.defineProperty(navigator, 'canShare', {configurable: true, value: d => !!d && (!d.files || !d.files.length || !!ext463('Filesystem'))});
} catch (e) { console.warn('LibraID V4.63 partage', e); } }

/* ---------- Aide ---------- */
if (typeof sujet51 === 'function') { const prep = () => settings51('#pAc463');
  sujet51('set', {k463: true, v: ['4.63'], t: 'Votre accord pour l’IA', s: 'Ce qui est envoyé, accepter ou refuser',
    kw: 'accord consentement ia intelligence artificielle refuser accepter retirer envoi photo donnees confidentialite vie privee', steps: [
      {x: 'Avant le premier envoi à l’IA, LibraID dit ce qui part et chez qui, puis attend votre réponse. Si vous refusez, tout le reste fonctionne.', prep, sel: ['#pAc463', '#mbox']},
      {x: 'Vous changez d’avis ici : « Retirer mon accord » arrête tout envoi à l’IA, « Donner mon accord » la remet en route.', prep, sel: ['#pAc463', '#mbox']}]}); }
if (typeof visite41 === 'function') visite41(S => { const a = S.find(s => s && s.t === 'Ajouter des livres'); if (a && !a.s463) { a.s463 = true; a.x = (a.x || '') + ' ' + t463('Votre accord est demandé avant le premier envoi à l’IA.'); } return S; });
