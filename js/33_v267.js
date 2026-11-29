/* =====================================================================
   SCANIBOOK V2.67 – « Ajuster le détourage » (et recadrage de couverture) tient dans l'écran.
   Avant : la photo avait une hauteur fixe (46 % ou 62 % de l'écran) ; avec l'aide, la comparaison
   et la barre du bas, les boutons « Détection automatique » / « Rectangle droit » passaient sous la
   barre sur iPhone (il fallait faire défiler). Maintenant la photo prend la place qui reste, les
   réglages sont plus compacts, et tout est visible sans défiler (iPhone, iPad, Mac, PC).
   ===================================================================== */
(() => {
  const prev = openModal;
  openModal = function (html, size) { const r = prev.apply(this, arguments); try { const m = $('#mbox'); if (m && m.querySelector('.fe20-area')) m.classList.add('fe67'); } catch (e) {} return r; };
  const css = `
#mbox.fe67>.mbody{display:flex;flex-direction:column;gap:6px;padding-top:8px;padding-bottom:8px}
#mbox.fe67>.mbody>*{margin-top:0;margin-bottom:0;flex-shrink:0}
#mbox.fe67>.mbody>.hint{font-size:12px;line-height:1.35}
#mbox.fe67 .fe20-wrap{flex:1 1 0;min-height:170px;margin:0;flex-wrap:nowrap;overflow:hidden}
#mbox.fe67 .fe20-area{height:auto;min-height:160px;align-self:stretch}
#mbox.fe67 .fe20-side{min-height:0;align-self:stretch}
#mbox.fe67 .fe20-side img{flex:1 1 0;height:auto;min-height:0;object-fit:contain}
#mbox.fe67 .fe20-tools{margin-top:0;gap:5px}
#mbox.fe67 .fe20-info{flex-basis:100%;margin:0;font-size:11.5px;line-height:1.2}
#mbox.fe67 .btns{margin:0;gap:6px;flex-wrap:wrap}
#mbox.fe67 details>summary{padding-top:4px;padding-bottom:4px}
#mbox.fe67 details.enhance-help,#mbox.fe67 details.enhance-compare{margin:0}
@media (min-width:701px){#mbox.fe67 .fe20-wrap{min-height:clamp(170px,calc(100vh - 430px),640px)}}
@media (max-width:700px){
 #mbox.fe67 .fe20-tools{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
 #mbox.fe67 .fe20-pad{display:contents}
 #mbox.fe67 .fe20-tools .btn{min-width:0;min-height:42px;padding-left:4px;padding-right:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #mbox.fe67 .fe20-info{display:none}
 #mbox.fe67 .btns .btn{flex:1 1 0;min-width:0;min-height:44px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-left:8px;padding-right:8px}
 #mbox.fe67 .btns .tsp{display:none}
}
@media (max-height:500px) and (orientation:landscape){
 #mbox.fe67>.mbody{flex-direction:row;flex-wrap:wrap;align-content:flex-start;overflow:hidden}
 #mbox.fe67>.mbody>.hint,#mbox.fe67>.mbody>details{display:none}
 #mbox.fe67 .fe20-wrap{flex:0 0 100%;min-height:0;height:calc(100% - 52px)}
 #mbox.fe67 .fe20-area{min-height:0}
 #mbox.fe67 .fe20-tools{display:flex;flex-wrap:nowrap;flex:1 1 auto;min-width:0}
 #mbox.fe67 .fe20-pad{display:contents}
 #mbox.fe67 .fe20-tools .btn,#mbox.fe67 .btns .btn{min-height:40px;min-width:0;flex:1 1 auto;padding-left:6px;padding-right:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #mbox.fe67 .fe20-info{display:none}
 #mbox.fe67 .btns{flex:0 1 auto;flex-wrap:nowrap}
}`;
  const st = document.createElement('style'); st.id = 'v267css'; st.textContent = css; document.head.appendChild(st);
})();
/* ---------- Aide (V2.61 : chaque version est expliquée) ---------- */
if (typeof themes51 === 'function') {
  const themesBefore67 = themes51;
  themes51 = function () {
    const T = themesBefore67(), all = T.flatMap(t => t.topics || []);
    const adj = all.find(p => /tranche agrandir loupe detourage coins/.test(p.kw || ''));
    if (adj && adj.steps && !adj.steps.some(s => s.s67)) {
      adj.steps.push({s67: true, x: 'La fenêtre « Ajuster le détourage » tient entièrement dans l’écran, même sur iPhone : la photo prend la place libre, et les boutons « Détection automatique » et « Rectangle droit » restent visibles sans faire défiler. « Détection automatique » part du cadre actuel : s’il ne couvre que la moitié du livre, élargissez-le d’abord à peu près, puis touchez le bouton.',
        prep: () => fiche61('#bQuad', true), sel: ['#bQuad', '#drawer [data-sec="images"]', '#drawer']});
      adj.kw = (adj.kw || '') + ' ecran defiler deborde detection automatique';
      adj.v = [...new Set([...(adj.v || []), '2.67'])];
    }
    const rec = all.find(p => /^verifier identifier erreur corriger recadrer/.test(p.kw || ''));
    if (rec && rec.steps && !rec.steps.some(s => s.s67)) {
      rec.steps.push({s67: true, x: 'Romans d’une même série aux tranches larges et illustrées : chaque livre a maintenant un seul cadre, même quand le dessin de la tranche contient des traits verticaux. La bande sombre du côté d’un livre vu de biais n’est plus prise pour un livre.'});
      rec.kw = (rec.kw || '') + ' serie roman large illustree coupe moitie deux cadres';
      rec.v = [...new Set([...(rec.v || []), '2.67'])];
    }
    return T;
  };
}
