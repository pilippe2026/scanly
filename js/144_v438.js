/* =====================================================================
   LibraID V4.38 – DOS BOMBÉS ET ANCIENS CADRES
   Détection : creux sombres entre deux livres (js/130_v415.js, grooves415 et groove415).
   Cadre proposé à l'ouverture, cadres déjà bons laissés tels quels : js/06_demarrage.js.
   ===================================================================== */
if (typeof sujet51 === 'function') sujet51('add', {k438: true, v: ['4.38'], t: 'Cadre trop large ou ancien', s: 'Dos arrondis et livres scannés il y a longtemps',
  kw: 'detourage cadre large dos arrondi bombe cuir voisin ancien vieux scan photo recalculer redresser proposer',
  steps: [{x: 'Un cadre garde la forme calculée le jour du scan. Quand vous ouvrez « Ajuster le détourage », un cadre plus juste est proposé s’il existe : « Appliquer » le garde, « Revenir au cadre enregistré » le refuse.'},
    {x: 'Les dos arrondis (reliures en cuir) sont délimités par le creux sombre qui les sépare de leurs voisins.'},
    {x: 'Pour tous vos livres d’un coup : Paramètres › Couvertures et tranches › « Redresser toutes les tranches photo ». Les cadres déjà bons et ceux que vous avez appliqués à la main ne changent pas.', prep: () => settings51('#pStraight'), sel: '#pStraight'}]});
if (typeof visite41 === 'function') visite41(function (S) {
  if (S.some(x => x && x.s438)) return S; const i = S.findIndex(x => x && x.s415);
  S.splice(i >= 0 ? i + 1 : S.length, 0, {s438: true, t: 'Anciens cadres corrigés', sel: ['#hMenu', '#tabs29 [data-tab="more"]'],
    x: 'Un livre scanné il y a longtemps est mal cadré ? Ouvrez « Ajuster le détourage » : un cadre plus juste vous est proposé.'});
  return S;
});
