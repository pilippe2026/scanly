/* SCANIBOOK V3.56 « Montants éclairés »
   Demande : des étagères comme sur la photo (niches en bois, léger relief, éclairage LED qui renforce la 3D),
   parois identiques aux tablettes, couleurs selon l'univers, en vue de face, 3D gauche et 3D droite.
   Style retenu par l'utilisateur sur les rendus 3D : n° 3 « Montants éclairés » (LED verticales dans les parois).
   1. meuble356() (appelée par renderRoom, js/02_piece.js, hors vue d'ensemble) ajoute au meuble :
      - un fond de niche par étagère (.nb356), dans le même plan que les livres (.plan504, V5.04),
        bois veiné (assets/bois356.webp multiplié par les teintes --w356a/b/c de l'univers) et lueur des LED
        venant des deux côtés (::after, opacité --ledOn : plus forte en mode Nuit) ;
      - deux parois intérieures (.sw356) en profondeur (rotateY), avec la bande LED verticale près du bord avant ;
      - deux bandes LED (.ld356) juste derrière le cadre, visibles de face ;
      - deux flancs extérieurs (.so356), visibles en 3D gauche / 3D droite, et un plafond (.ce356).
   2. #unit.m356 : le cadre (::before, même bois que les tablettes) passe à l'avant des niches et s'épaissit ;
      les LED sous les tablettes (sh-bot::after, sh-glow) s'effacent au profit des montants.
   3. Mode éco (iPhone) : le fond reste à plat dans le meuble ; seulement 7 petits plans transformés en plus.
   4. Vue d'ensemble : inchangée (budget de calques, V2.88/V2.98). */
const M356 = {D: 118};
function meuble356(Wu, H, TOP, rowH, rowsN, UT) {
  const T = UT || (typeof U !== 'undefined' ? U.T : 16), D = typeof U !== 'undefined' ? U.D : M356.D; let fonds = '', h = '', y0 = 0;
  for (let i = 0; i < rowsN; i++) {
    const y = Math.round(TOP + (i + 1) * rowH - T);
    fonds += `<i class="nb356" aria-hidden="true" style="left:0;top:${y0}px;width:${Wu}px;height:${Math.max(0, y - y0)}px"></i>`;
    y0 = y + T;
  }
  h += `<i class="sw356" aria-hidden="true" style="left:0;top:0;width:${D}px;height:${H}px"></i>`;
  h += `<i class="sw356 r356" aria-hidden="true" style="left:${Wu}px;top:0;width:${D}px;height:${H}px"></i>`;
  h += `<i class="so356" aria-hidden="true" style="left:-16px;top:-12px;width:${D}px;height:${H + 24}px"></i>`;
  h += `<i class="so356" aria-hidden="true" style="left:${Wu + 16}px;top:-12px;width:${D}px;height:${H + 24}px"></i>`;
  h += `<i class="ld356" aria-hidden="true" style="left:4px;top:0;width:6px;height:${H}px"></i><i class="ld356" aria-hidden="true" style="left:${Wu - 10}px;top:0;width:6px;height:${H}px"></i>`;
  h += `<i class="ce356" aria-hidden="true" style="left:0;top:0;width:${Wu}px;height:${D}px"></i>`;
  return {fonds, parois: h};
}

/* V5.04 : sur Mac, les livres d'un meuble de plus de 250 livres (mode économie) ont disparu derrière le fond des niches : fonds et étagères
   étaient deux calques 3D distincts à la MÊME profondeur, et leur ordre dépendait de la carte graphique et du navigateur.
   RÈGLE : ce qui est à plat dans le meuble va dans .plan504, un seul plan peint dans l'ordre du HTML (fonds, puis étagères et livres).
   aplat504 retire de ce plan les profondeurs, sans effet dans un plan plat, mais qui créaient un calque chacune. */
const aplat504 = html => document.documentElement.classList.contains('eco52') ? html.replace(/translateZ\([^()]*\)/g, '') : html;

/* V3.57 : avec le cadre à l'avant des niches, la rotation de la pièce (±7°) ne se voyait presque plus sur iPhone
   (avant, les livres se décalaient par rapport au cadre placé au fond). En 3D gauche / droite devant un meuble à niches,
   applyCam (js/02_piece.js) prend un angle plus fort, ROT356 degrés : on voit les parois, les flancs et la profondeur. */
const ROT356 = 16;
function camBase356() { const u = document.getElementById('unit'); return u && u.classList.contains('m356') ? ROT356 : 7; }
/* V3.58 : sur iPhone / iPad / Mac (Safari), les calques 3D sont triés par la profondeur de leur CENTRE, sans découpe des plans.
   Le mur (#wall) et le voile de nuit (#dusk), immenses et à z = 0, passaient alors DEVANT les livres éloignés du centre dès que la
   pièce tournait ou qu'on dézoomait : livres qui disparaissent, parois et flancs cachés (« pas de 3D »). On les recule de WZ356 px,
   avec une mise à l'échelle qui compense exactement la perspective : de face, l'image est identique (Chrome déjà correct). */
const WZ356 = 600;
let O356 = [0, 0];
function wall356(ox, oy) {
  if (ox === undefined) [ox, oy] = O356; else O356 = [ox, oy]; // sans argument (applyCam) : dernier cadrage connu
  const on = !!(document.getElementById('unit') || {classList: {contains: () => false}}).classList.contains('m356'), P = 1700, s = (P + WZ356) / P;
  /* V4.35 : mode économie, le mur et le voile de nuit gardent la taille de leur image (≈ 1 650 × 1 150) et sont agrandis par la carte
     graphique, au lieu d'être dessinés à la taille de la pièce (5 700 × 3 840 devant un meuble de 500 livres). Même rendu à l'écran. */
  const q = document.documentElement.classList.contains('eco52') ? Math.max(1, VIEW.R) : 1, small = q > 1.01, k = on ? s : 1;
  ['wall', 'dusk'].forEach(id => { const e = document.getElementById(id); if (!e) return;
    const w = small ? ((1536 * VIEW.R + 120) / q).toFixed(1) + 'px' : '', h = small ? ((1024 * VIEW.R + 120) / q).toFixed(1) + 'px' : '';
    if (e.style.width !== w) { e.style.width = w; e.style.height = h; e.style.setProperty('--q435', small ? q.toFixed(3) : '1'); }
    if (small) { e.style.transformOrigin = '0 0';
      e.style.transform = (on ? `translateZ(-${WZ356}px) translate(${((ox + 60) * (1 - s)).toFixed(1)}px,${((oy + 60) * (1 - s)).toFixed(1)}px) ` : '') + `scale(${(k * q).toFixed(5)})`; return; }
    e.style.transformOrigin = on ? `${(ox + 60).toFixed(0)}px ${(oy + 60).toFixed(0)}px` : '';
    e.style.transform = on ? `translateZ(-${WZ356}px) scale(${s.toFixed(4)})` : ''; });
}

/* ---------- Aide « ? » et visite complète ---------- */
const t356 = s => (typeof T28 === 'function' ? T28(s) : s);
if (typeof sujet51 === 'function') {
  sujet51('look', {k356: true, v: ['3.56', '3.57', '3.58'], t: 'Étagères éclairées', s: 'Niches en bois et montants lumineux, aux couleurs de l’univers',
    kw: 'etagere etageres eclairage lumiere led montants parois niche relief 3d bois meuble nuit univers ambiance',
    steps: [
      {x: 'Chaque étagère est une niche en bois : des LED cachées dans les parois éclairent le fond et donnent du relief. Le bois et la couleur de la lumière suivent l’univers choisi.',
        prep: async () => { if (typeof setView === 'function') setView('lib'); await new Promise(r => setTimeout(r, 250)); }, sel: ['#unit', '#themeBar']},
      {x: 'Tournez le meuble avec « 3D gauche » ou « 3D droite » pour voir la profondeur des niches et les montants lumineux. En mode Nuit, la lumière est plus forte.',
        sel: ['#camBar [data-cam="left"]', '#camBar [data-cam="dusk"]', '#camBar']}]});
}
if (typeof visite41 === 'function') visite41(function (S) {
  const a = S.find(s => s && /univers|ambiance/i.test((s.t || '') + ' ' + (s.x || '')));
  if (a && !a.s356) { a.s356 = true; a.x = (a.x || '') + ' ' + t356('Les étagères sont des niches éclairées par des LED dans les parois : leur bois et leur lumière changent avec l’univers.'); }
  return S;
});

/* ---------- Styles ---------- */
(function css356() { if (document.getElementById('css356')) return; const st = document.createElement('style'); st.id = 'css356';
  st.textContent = `#v-lib{--w356a:#d9b386;--w356b:#b98a59;--w356c:#9c7146}
#v-lib.th-futur{--w356a:#2a3a4f;--w356b:#111a26;--w356c:#0a1019}
#v-lib.th-magie{--w356a:#7a4d28;--w356b:#56341a;--w356c:#3a2210}
#v-lib.th-bnf{--w356a:#c18a5c;--w356b:#9b633c;--w356c:#633b25}
#v-lib.th-canopee{--w356a:#f0dbb8;--w356b:#c69c69;--w356c:#997348}
#v-lib.th-loft{--w356a:#bc9065;--w356b:#855c39;--w356c:#4c3423}
#v-lib.th-palais{--w356a:#2a6a60;--w356b:#17463f;--w356c:#0b2a26}
#v-lib.th-hauss{--w356a:#fbf9f4;--w356b:#e4dfd5;--w356c:#bfb8ab}
#v-lib.th-club{--w356a:#8a3b1e;--w356b:#5e2412;--w356c:#3a1408}
#v-lib.th-zen{--w356a:#e6cca2;--w356b:#c8a679;--w356c:#a07e54}
#v-lib.th-serre{--w356a:#b88a58;--w356b:#94693f;--w356c:#6b4a2b}
#v-lib.th-chalet{--w356a:#9a6232;--w356b:#74451f;--w356c:#4e2c12}
#v-lib.th-medit{--w356a:#fbf8f1;--w356b:#ebe4d6;--w356c:#cfc5b3}
#v-lib.th-nordique{--w356a:#f4efe6;--w356b:#e3d9c8;--w356c:#c4b59c}
#v-lib.th-elfes{--w356a:#8a6438;--w356b:#664623;--w356c:#432c14}
#v-lib.th-steam{--w356a:#7a4422;--w356b:#572d14;--w356c:#38190a}
#v-lib.th-obs{--w356a:#6e3e1e;--w356b:#4f2a12;--w356c:#321808}
#v-lib.th-automne{--w356a:#a45f2a;--w356b:#7d431b;--w356c:#55290d}
#v-lib.th-noel{--w356a:#7a4a26;--w356b:#5a3418;--w356c:#3a200c}
#v-lib.th-printemps{--w356a:#fbf8f6;--w356b:#ece4e2;--w356c:#cfc2bf}
#v-lib.th-ete{--w356a:#fcfaf5;--w356b:#ece6d8;--w356c:#cfc5b0}
#unit .nb356,#unit .sw356,#unit .so356,#unit .ce356,#unit .ld356{position:absolute;display:block;pointer-events:none;-webkit-backface-visibility:visible;backface-visibility:visible}
#unit .nb356{background:url(assets/bois356.webp) 0 0/220px 220px,linear-gradient(180deg,var(--w356b),var(--w356c));background-blend-mode:multiply;box-shadow:inset 0 10px 18px -6px rgba(0,0,0,.45),inset 0 -6px 10px -6px rgba(0,0,0,.35)}
#unit .nb356::after{content:"";position:absolute;top:0;right:0;bottom:0;left:0;background:radial-gradient(ellipse 30% 100% at 0 50%,var(--led),var(--ledGlow) 18%,var(--glow) 45%,transparent 85%),radial-gradient(ellipse 30% 100% at 100% 50%,var(--led),var(--ledGlow) 18%,var(--glow) 45%,transparent 85%);opacity:calc(.45 + var(--ledOn,.7) * .55);transition:opacity .6s}
#unit .sw356{transform-origin:0 0;transform:rotateY(-90deg);background:url(assets/bois356.webp) 0 0/220px 220px,linear-gradient(90deg,var(--w356c),var(--w356b) 60%,var(--w356a));background-blend-mode:multiply}
#unit .sw356::before{content:"";position:absolute;top:0;bottom:0;left:0;width:70%;background:linear-gradient(90deg,transparent 30%,var(--glow) 88%,var(--ledGlow));opacity:calc(.4 + var(--ledOn,.7) * .6)}
#unit .sw356::after{content:"";position:absolute;top:0;bottom:0;left:70%;width:5%;border-radius:2px;background:var(--led);box-shadow:0 0 10px 4px var(--ledGlow),0 0 26px 10px var(--glow);opacity:calc(.55 + var(--ledOn,.7) * .45)}
#unit .so356{transform-origin:0 0;transform:rotateY(-90deg);background:url(assets/bois356.webp) 0 0/220px 220px,linear-gradient(90deg,var(--w356c),var(--w356b));background-blend-mode:multiply;filter:brightness(.8)}
#unit .ce356{transform-origin:0 0;transform:rotateX(90deg);background:url(assets/bois356.webp) 0 0/220px 220px,linear-gradient(180deg,var(--w356c),var(--w356b));background-blend-mode:multiply;filter:brightness(.75)}
#unit.m356::before{transform:translateZ(117px);border-width:18px;top:-14px;right:-16px;bottom:-14px;left:-16px;inset:-14px -16px;box-shadow:0 24px 40px #0006}
#unit.m356 .sh-glow{display:none}
#unit.m356 .sh-bot::after{opacity:0}
#unit.m356 .sh-front{box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 2px 6px rgba(0,0,0,.35)}
#unit .ld356{transform:translateZ(104px);border-radius:3px;background:linear-gradient(90deg,var(--glow),var(--led) 35% 65%,var(--glow));box-shadow:0 0 6px 2px var(--led),0 0 16px 6px var(--ledGlow),0 0 44px 18px var(--glow);opacity:calc(.75 + var(--ledOn,.7) * .25)}
html.eco52 #unit .so356,html.eco52 #unit .ce356{filter:none}
#unit .plan504{position:absolute;left:0;top:0;width:100%;height:100%;transform-style:preserve-3d}
html.eco52 #unit .plan504{transform-style:flat;transform:translateZ(.1px)}
html.eco52 #unit .plan504 .shelf{transform-style:flat}
html.eco52 #unit .plan504 .sh-top,html.eco52 #unit .plan504 .sh-bot,html.eco52 #unit .plan504 .bookend>i[style*="90deg"]{display:none}
html.eco52 #unit .plan504 .plaque{transform:translateX(-50%);z-index:1}
html.eco52 #unit .plan504 .shgrip,html.eco52 #unit .plan504 .rowsel{transform:none}
html.eco52 #unit .plan504 .shgrip:hover{transform:scale(1.12)}`;
  document.head.appendChild(st); })();
