/* =====================================================================
   SCANIBOOK V3.06 – EN-TÊTE QUI TIENT SUR TOUS LES ÉCRANS
   Avant (iPhone) : pendant une recherche en arrière-plan, la pastille
   « Couvertures 9/120 · 3 trouvée(s) » (ou Fiches, Web, IA tranches…) poussait
   l'en-tête hors de l'écran : la pastille était coupée et le bouton « ? »
   disparaissait à droite.
   Maintenant : la pastille se raccourcit d'elle-même selon la place libre
     0 : texte complet  « Couvertures 9/120 · 3 trouvée(s) »
     1 : sans le détail « Couvertures 9/120 »
     2 : compacte       « ◌ 9/120 » (ou « ✓ 3 » quand c'est fini)
     Si même la forme compacte ne tient pas, le nom ScaniBook se cache (le
     logo reste) le temps du travail, et la pastille reprend le texte le plus
     long qui tient ; en dernier recours, espaces resserrés et « … ».
   Toucher la pastille raccourcie affiche le texte complet.
   Recalcul à chaque mise à jour de la pastille, rotation, redimensionnement,
   et quand un bouton de l'en-tête apparaît ou disparaît (synchro, aide…).
   ===================================================================== */
'use strict';
const BGJ306 = {full: '', lvl: 0, mo: null, fitting: false};

function parts306(html) {
  const d = document.createElement('div'); d.innerHTML = html || '';
  const spin = !!d.querySelector('.spin'); d.querySelectorAll('.spin').forEach(s => s.remove());
  const txt = (d.textContent || '').replace(/\s+/g, ' ').trim();
  const short = txt.split(' · ')[0].trim();
  const cnt = (txt.match(/\d+\s*\/\s*\d+/) || [])[0];
  const num = (txt.match(/\d+/) || [])[0];
  const tiny = cnt ? cnt.replace(/\s+/g, '') : num ? (spin ? num : '✓ ' + num) : (short.split(' ')[0] || '');
  return {spin, txt, short, tiny};
}

function html306(lvl) {
  const P = parts306(BGJ306.full), sp = P.spin ? '<span class="spin"></span>' : '';
  if (lvl <= 0) return BGJ306.full;
  return sp + `<span class="t306">${esc(lvl === 1 ? P.short : P.tiny)}</span>`;
}

function over306() {
  const h = $('header'), r = $('header .hright'); if (!h || !r) return false;
  const cs = getComputedStyle(h), lim = h.getBoundingClientRect().right - (parseFloat(cs.paddingRight) || 0) + 0.5;
  const vw = document.documentElement.clientWidth + 0.5;
  let max = r.getBoundingClientRect().right;
  for (const c of r.children) { if (c.offsetParent === null) continue; const b = c.getBoundingClientRect(); if (b.width) max = Math.max(max, b.right); }
  const p = $('#bgJob'), clip = p && p.offsetParent !== null && p.scrollWidth > p.clientWidth + 1;
  return clip || max > Math.min(lim, vw) || r.scrollWidth > r.clientWidth + 1;
}

function fit306() {
  const p = $('#bgJob'), h = $('header'); if (!p || !h || BGJ306.fitting) return;
  BGJ306.fitting = true;
  try {
    h.classList.remove('nw306', 'sq306');
    const on = !!BGJ306.full && p.style.display !== 'none';
    let lvl = 0;
    const tryLv = () => { for (let l = 0; l <= 2; l++) { lvl = l; p.innerHTML = html306(l); p.classList.toggle('c306', l > 0); p.classList.toggle('x306', l === 2); if (!over306()) return true; } return false; };
    if (on ? !tryLv() : over306()) {
      h.classList.add('nw306');                    // 3 : le logo seul, puis on réessaie le texte le plus long possible
      if (on ? !tryLv() : over306()) h.classList.add('sq306');   // 4 : espaces resserrés + « … »
    }
    BGJ306.lvl = on ? lvl : 0;
    const P = parts306(BGJ306.full);
    if (on && lvl > 0) { p.title = P.txt; p.setAttribute('aria-label', P.txt); p.setAttribute('role', 'button'); }
    else { p.title = T28('Complétion des fiches en arrière-plan'); p.removeAttribute('aria-label'); p.removeAttribute('role'); }
  } finally { if (BGJ306.mo) BGJ306.mo.takeRecords(); BGJ306.fitting = false; }
}

/* la pastille passe par ici : on garde le texte complet, puis on l'ajuste */
bgPill = function (txt) {
  const p = $('#bgJob'); if (!p) return;
  BGJ306.full = txt || ''; BGJ306.demo = false;
  p.style.display = txt ? 'inline-flex' : 'none';
  p.innerHTML = BGJ306.full; p.classList.remove('c306', 'x306');
  fit306();
};

(function init306() {
  const p = $('#bgJob'); if (!p) return;
  p.addEventListener('click', e => {
    if (!BGJ306.full || BGJ306.lvl === 0) return;
    e.stopPropagation(); toast(parts306(BGJ306.full).txt, 4000);
  });
  let raf = 0; const later = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; fit306(); }); };
  addEventListener('resize', later); addEventListener('orientationchange', () => setTimeout(fit306, 350));
  const r = $('header .hright');
  if (r && typeof MutationObserver === 'function') {
    BGJ306.mo = new MutationObserver(() => { if (!BGJ306.fitting) later(); });
    BGJ306.mo.observe(r, {childList: true, attributes: true, attributeFilter: ['style', 'class'], subtree: true});
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(later).catch(() => {});
  later();
})();

/* ---------- Aide « ? » : la pastille d'avancement ---------- */
if (typeof themes51 === 'function') {
  const themesBefore306 = themes51;
  themes51 = function () {
    const T = themesBefore306.apply(this, arguments), th = T.find(t => t.k === 'start');
    if (th && !th.topics.some(p => p.k306)) th.topics.push({k306: true, v: ['3.06'], t: 'La pastille d’avancement (en haut)', s: 'Recherche de couvertures, fiches, IA en cours',
      kw: 'pastille avancement en cours haut entete couvertures fiches web ia tranches compteur tronque coupe iphone',
      steps: [
        {x: 'Quand SCANIBOOK travaille en arrière-plan (couvertures, fiches, recherche web, lecture des tranches par l’IA), une pastille dorée en haut indique l’avancement, par exemple « Couvertures 9/120 · 3 trouvée(s) ».',
          prep: () => { if (!BGJ306.full) { bgPill(`<span class="spin"></span> ${T28('Couvertures')} 9/120 · 3 ${T28('trouvée(s)')}`); BGJ306.demo = true; setTimeout(() => { if (BGJ306.demo) { BGJ306.demo = false; bgPill(''); } }, 9000); } }, sel: '#bgJob'},
        {x: 'Sur un petit écran, elle se raccourcit pour que l’en-tête tienne toujours (« Couvertures 9/120 », puis seulement « 9/120 »). Touchez-la pour lire le message complet.', sel: '#bgJob'}]});
    return T;
  };
}
