/* =====================================================================
   SCANIBOOK V3.43 – SCAN EN SÉRIE (proposition 2 de la critique de la V3.40)
   Avant : « Ajouter un livre › Webcam » se fermait après chaque code-barres, et « Scanner plusieurs livres »
   montrait seulement une liste sous la vidéo (le nombre de livres n'était pas visible sur iPhone).
   Maintenant une seule fenêtre « Scanner en série » (openRafale27, js/09_v227.js, modifiée sur place) :
   - la caméra reste ouverte et enchaîne les livres : bip + vibration (beep27), éclair vert dans le cadre ;
   - vignettes empilées en bas à gauche de la vidéo (3 dernières couvertures, ou l'initiale du titre
     en attendant la recherche) avec un compteur ;
   - « Terminer » toujours visible en bas de la fenêtre (collant) avec le nombre de livres.
     Depuis « Ajouter un livre › Webcam » (opt.solo) : un seul livre → « Terminer » ouvre sa fiche comme avant ;
     dès deux livres, le choix du rangement (meuble, étagère, statut) apparaît.
   - le même code relu ne s'ajoute pas deux fois (« Déjà dans la pile. », éclair orange).
   Aucune couche ajoutée : pile343 / hit343 sont appelées par openRafale27.
   ===================================================================== */
'use strict';

/* Vignettes empilées sur la vidéo + compteur */
function pile343(items) {
  const el = document.getElementById('pile343'), n = items.length, nb = document.getElementById('n343');
  if (nb) { nb.textContent = n; nb.hidden = !n; }
  if (!el) return;
  if (!n) { el.innerHTML = ''; el.hidden = true; return; }
  el.hidden = false;
  const last = items.slice(-3);
  el.innerHTML = last.map((it, i) => {
    const r = it.r || {}, t = r.title || it.isbn, cov = r.cover && /^(https?:|data:image\/)/.test(r.cover) ? r.cover : '';
    return `<span class="c343${it.state === 'ko' ? ' ko' : ''}" style="--i:${last.length - 1 - i}">${cov ? `<img src="${esc(cov)}" alt="" loading="lazy">` : `<b data-no-i18n>${esc(String(t).trim().charAt(0).toUpperCase() || '?')}</b>`}</span>`;
  }).join('') + `<span class="b343" aria-label="${n} livre${n > 1 ? 's' : ''}">${n}</span>`;
}
/* Couverture introuvable : l'initiale à la place (pas d'attribut onerror, CSP) */
document.addEventListener('error', e => { const im = e.target; if (!im || im.tagName !== 'IMG' || !im.closest || !im.closest('#pile343')) return;
  const s = im.parentElement; im.remove(); if (s && !s.querySelector('b')) { const b = document.createElement('b'); b.textContent = '?'; s.append(b); } }, true);

/* Éclair dans le cadre : vert = livre ajouté, orange = déjà dans la pile */
function hit343(ok) {
  const c = document.getElementById('cam343'); if (!c) return;
  const f = document.getElementById('ok343'); if (f) f.textContent = ok ? '✓' : '↺';
  c.classList.remove('hit343', 'dup343'); void c.offsetWidth; c.classList.add(ok ? 'hit343' : 'dup343');
  clearTimeout(hit343.t); hit343.t = setTimeout(() => c.classList.remove('hit343', 'dup343'), 700);
}

/* ---------- Styles (tailles en rem, une seule animation courte) ---------- */
(function css343() { if (document.getElementById('css343')) return; const st = document.createElement('style'); st.id = 'css343';
  st.textContent = `
.pile343{position:absolute;left:10px;bottom:10px;width:4.6rem;height:5.4rem;pointer-events:none}
.pile343[hidden]{display:none}
.c343{position:absolute;left:0;bottom:0;width:3.4rem;height:4.8rem;border-radius:4px;overflow:hidden;background:#3b4a6b;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;transform:translate(calc(var(--i) * .45rem),calc(var(--i) * -.3rem)) rotate(calc(var(--i) * -5deg))}
.c343 img{width:100%;height:100%;object-fit:cover;display:block}
.c343 b{color:#fff;font-size:1.25rem;font-weight:700}
.c343.ko{background:#7a3b2e}
.b343{position:absolute;right:0;top:0;min-width:1.6rem;height:1.6rem;padding:0 .35rem;border-radius:.8rem;background:#2e7d4f;color:#fff;font-weight:700;font-size:.9375rem;line-height:1.6rem;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.4)}
.ok343{position:absolute;top:50%;left:50%;width:4rem;height:4rem;margin:-2rem 0 0 -2rem;border-radius:50%;background:rgba(46,125,79,.9);color:#fff;font-size:2.25rem;line-height:4rem;text-align:center;opacity:0;pointer-events:none}
#cam343.hit343 .camframe i,#cam343.dup343 .camframe i{border-color:#4cd18a!important}
#cam343.dup343 .camframe i{border-color:#f0a040!important}
#cam343.dup343 .ok343{background:rgba(200,120,30,.9)}
#cam343.hit343 .ok343,#cam343.dup343 .ok343{animation:ok343 .65s ease-out}
@keyframes ok343{0%{opacity:0;transform:scale(.6)}25%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.1)}}
.rf343 .end343{position:sticky;bottom:0;z-index:2;margin:12px -4px 0;padding:10px 4px calc(10px + env(safe-area-inset-bottom,0px));background:var(--card,#fff);border-top:1px solid var(--line);display:flex;gap:10px;align-items:center}
html[data-mode29=dark] .rf343 .end343{background:var(--card,#1f2533)}
.rf343 .end343 #rfSave{flex:1 1 auto;min-height:44px;font-size:1rem}
.n343{min-width:2.2rem;height:2.2rem;border-radius:1.1rem;background:#2e7d4f;color:#fff;font-weight:700;font-size:1.0625rem;line-height:2.2rem;text-align:center}
.n343[hidden]{display:none}
.rf343.few343 .rf27-end{display:none}
.rf343 .rf27-list{max-height:200px}
@media (prefers-reduced-motion:reduce){#cam343.hit343 .ok343,#cam343.dup343 .ok343{animation:none;opacity:1}}
`;
  document.head.appendChild(st); })();

/* Aide « ? » : le sujet « Scanner des codes-barres » est réécrit sur place dans js/19_v251.js (v 3.43) ;
   la visite guidée cite déjà « scanner des codes-barres » (Ajouter des livres). */
