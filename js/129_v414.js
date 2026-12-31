/* =====================================================================
   SCANIBOOK V4.14 – L'IA COUPÉE DIT POURQUOI
   - IA coupée par l'âge ou le mode enfant : le vrai motif, plus « Clé API manquante » (IA.noKey, IA.why, js/01_ia.js).
   - Passer d'un profil mineur à un profil sans âge : l'âge est demandé (setWho339, js/98_v339.js).
   - « 18 ans ou plus » : la confirmation (#ask312) s'ouvrait cachée derrière la fenêtre des âges, l'âge restait bloqué (js/99_v340.js).
   - Nouvelles clés Google « AQ.… » acceptées (KEY344, js/103_v344.js) et masquées dans le journal (LOG361, js/01_base.js).
   Ce fichier ne contient que l'aide.
   ===================================================================== */
'use strict';
if (typeof sujet51 === 'function' && !VENTEIA488) {
  const prep = id => async () => { openSettings(); if (typeof H51 !== 'undefined') H51.modal = true; await new Promise(r => setTimeout(r, 300));
    const d = document.querySelector(id)?.closest('details'); if (d) d.open = true; document.querySelector(id)?.scrollIntoView({block: 'center'}); await new Promise(r => setTimeout(r, 200)); };
  sujet51('set', {k414: true, v: ['4.14'], t: 'L’IA ne répond pas ?', s: 'Âge du lecteur, clé Gemini',
    kw: 'ia intelligence artificielle cle api gemini manquante refusee age mineur lecteur profil tester connexion aq aiza',
    steps: [
      {x: 'L’IA est réservée aux 18 ans et plus : elle se coupe quand le lecteur actif est plus jeune, même avec une clé enregistrée. Vérifiez la tranche d’âge ici.', prep: prep('#pAge340'), sel: ['#pAge340', '#mbox']},
      {x: 'Une clé Gemini commence par « AQ. » (nouvelles clés) ou « AIza » (anciennes clés). « Tester la connexion » dit ce qui bloque.', prep: prep('#pTest'), sel: ['#pTest', '#mbox']}]});
}
