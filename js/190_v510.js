/* =====================================================================
   LibraID V5.10 – COUVERTURE PAS ENCORE EN LIGNE, NOM DE SÉRIE SANS L'AUTEUR
   Constat (utilisateur, « Rogues », À la recherche de l'esprit renard, tome 2) : couverture introuvable. Vérifié sur les vrais sites : livre et
   ISBN reconnus, mais ni la BnF ni Open Library n'ont l'image (celle du tome 1 existe). Ce n'est pas la recherche, mais :
   1. rien ne le disait à l'utilisateur (absente510, fenêtre « Couverture incorrecte ? ») ;
   2. une fiche validée sans couverture n'était jamais cherchée de nouveau (todo494) ;
   3. la BnF répète la zone 461 $t (série, puis auteur) : la série devenait « À la recherche de l'esprit renard Alix Naudot Guillerm ».
   ===================================================================== */
'use strict';
const absente510 = b => !!(i476(b) && !hasImg360(b, 'cover') && !b.sans494 && b.title && !b.unknown);
/* « Série Auteur » devient « Série » ; « Le meilleur de Stephen King » reste entier */
function serie510(b) {
  const s = String(b.series || '').trim(), a = String(b.author || '').split(',')[0].trim(); if (!s || a.split(/\s+/).length < 2 || s.length <= a.length + 1 || norm(s.slice(-a.length)) !== norm(a) || !/\s/.test(s[s.length - a.length - 1])) return s;
  const r = s.slice(0, -a.length).trim(); return norm(r).length < 3 || /(^|[\s’'])(de|du|des|d|par|et|avec|selon|chez|by|of|and|with|the|von|und|y|e)[’']?$|[’'&,:;(-]$/i.test(r) ? s : r;
}
function repare510() {
  if (localStorage.getItem('scanly_relance510')) return 0; localStorage.setItem('scanly_relance510', '1');
  const L = books.filter(b => serie510(b) !== String(b.series || '').trim()); L.forEach(b => { const v = validated360(b); b.series = serie510(b); if (b.sur478) b.sur478.series = b.series; if (v) { reviewCache18.delete(b.id); b.reviewValidated = fp52(b, true); } });
  if (L.length) DB.putMany('books', L).then(renderAll, () => {}); return L.length;
}
{ const boot = () => { if (typeof books !== 'undefined' && books.length && DB.db) { if (!EXEMPLE444.on) repare510(); } else setTimeout(boot, 3000); }; if (!navigator.webdriver) setTimeout(boot, 3000); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k510: true, v: ['5.10'], t: 'Pourquoi une couverture reste introuvable', s: 'Le livre est reconnu, mais son image n’existe pas encore',
  kw: 'couverture introuvable absente pourquoi recent petit editeur image pas encore photographier', steps: [
    {x: 'Un livre récent ou peu diffusé peut être connu des bibliothèques sans que son image soit en ligne. LibraID réessaie seul chaque semaine.'},
    {x: 'Pour l’avoir tout de suite, photographiez la couverture : elle est gardée sur l’appareil.', prep: () => fiche51('#bCoverOpen'), sel: ['#bCoverOpen', '#dBody']}]});
