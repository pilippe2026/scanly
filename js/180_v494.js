/* =====================================================================
   LibraID V4.96 – LES COUVERTURES MANQUANTES REVIENNENT SEULES (développée sous le numéro 4.94, d’où les noms en 494)
   Constat (utilisateur, « Absolu » tome 1) : couverture dessinée à la place de la vraie, livre absent de « Sans couverture », et il fallait
   « Identifier avec l'IA » puis « Couverture incorrecte ? » livre par livre. Trois causes :
   1. une adresse impossible à afficher comptait comme une couverture (masque494, js/01_base.js) ;
   2. rien ne cherchait en arrière-plan une couverture manquante : ni après un changement d'édition, ni après un premier échec (ici) ;
   3. la couverture du catalogue de la BnF ne servait qu'à « Couverture incorrecte ? » (moteur477, js/169_v477.js).
   Jamais touchés : une couverture visible, une couverture retirée exprès (b.sans494), une fiche validée sans couverture ni ISBN (V5.10).
   ===================================================================== */
'use strict';
const C494 = {busy: false, timer: 0, n: 0, tot: 0, trouve: 0, FAIL: 'scanly_couv494', RETRY: 7 * 864e5};
/* l'image d'un site qui interdit la copie : existe-t-elle encore ? */
function sonde494(u) {
  if (!srcOk379(u)) return Promise.resolve();
  return new Promise(ok => { const i = new Image(), t = setTimeout(fin, 8000); function fin() { clearTimeout(t); i.onload = i.onerror = null; ok(); }
    i.referrerPolicy = 'no-referrer'; i.onload = () => { vivante494(u); fin(); }; i.onerror = () => { echec494(u); fin(); }; i.src = u; });
}
function rate494(id, t) { const f = lire461(C494.FAIL, {}); if (t) f[id] = t; else if (f[id]) delete f[id]; else return; ecrire461(C494.FAIL, f); }
/* celles qu'on ne voit plus d'abord ; un livre ajouté à l'instant est déjà en cours de recherche */
function todo494() {
  const f = lire461(C494.FAIL, {}), now = Date.now();
  return pasAutre461(books).filter(b => b.title && !b.unknown && !b.sans494 && !hasImg360(b, 'cover') && !b.coverManual && !b.coverPick87 && !(f[b.id] && now - f[b.id] < C494.RETRY)
    && now - (+b.addedAt || 0) > 10 * 60000 && !(validated360(b) && !perdue494(b) && !i476(b))).sort((a, b) => !!b.cov494 - !!a.cov494);
}
async function run494() {
  if (C494.busy || V476.busy || C477.on || RC95.on || COV69.running || typeof books === 'undefined' || !DB.db || EXEMPLE444.on) return 0;
  C494.busy = true; C494.trouve = 0; let vus = 0;
  try { await pret461(); const L = todo494(); C494.n = 0; C494.tot = L.length; peint476();
    for (const b of L) {
      while (!repos476() || C477.on || RC95.on || COV69.running) { await sleep(1500); if (document.visibilityState === 'hidden' || navigator.onLine === false) return C494.trouve; }
      if (books.includes(b) && !hasImg360(b, 'cover')) {
        /* V5.02 : l'image d'origine répond de nouveau ? Elle revient, avec le choix de l'utilisateur, avant d'en chercher une autre */
        if (b.cov494 && srcOk379(b.cov494.u)) { await sonde494(b.cov494.u); masque494(b); if (hasImg360(b, 'cover')) { C494.trouve++; rate494(b.id, 0); C494.n++; continue; } }
        const val = validated360(b); let r = 'panne'; try { r = await couverture477(b); } catch (e) { console.warn('LibraID V4.96', e); }
        if (r === 'neuve') { C494.trouve++; rate494(b.id, 0); await garde477(b, val); if (C494.trouve - vus >= 8 && !$('#drawer').classList.contains('on')) { vus = C494.trouve; renderAll(); } }
        else if (r === 'rien' && navigator.onLine !== false && SRC84.some(s => !s.web && !down84(s.id))) rate494(b.id, Date.now());
      }
      C494.n++; peint476(); if (!navigator.webdriver) await sleep(400);
    }
  } finally { C494.busy = false; peint476(); if (C494.trouve > vus) { try { renderAll(); } catch (e) {} } if (C494.n) noter461(); }
  return C494.trouve;
}
C494.run = run494;
C494.schedule = (ms = 15000) => { clearTimeout(C494.timer); if (!navigator.webdriver) C494.timer = setTimeout(() => IA.inBg(run494), ms); };

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k494: true, v: ['4.96'], t: 'Couvertures manquantes', s: 'LibraID les cherche seul et vous dit ce qui reste',
  kw: 'couverture manque disparue absente perdue sans image dessinee retrouver automatique site', steps: [
    {x: 'Une couverture peut ne plus s’afficher : son site l’interdit, ou a retiré l’image. LibraID en cherche une autre dans les bases de livres, quand vous ne touchez pas l’écran.'},
    {x: 'Ce qui reste est dans « À vérifier », puce « Sans couverture », même si la fiche était validée. Photographiez alors la couverture.', prep: async () => { await view51('review'); REVIEW18.filter = 'cover'; renderReviewQueue18(); }, sel: ['#v-review [data-f72="cover"]', '#v-review']}]});
if (typeof visite41 === 'function') visite41(S => { const d = S.find(s => /couverture/i.test(s.x || '') && s.t === 'Ajouter des livres'); if (d && !d.s494) { d.s494 = true; d.x = T28(d.x) + ' ' + T28('Une couverture manquante est cherchée seule.'); } return S; });
