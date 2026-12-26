/* =====================================================================
   SCANIBOOK V3.61 – JOURNAL DES ERREURS
   Les erreurs sont notées par LOG361 (js/01_base.js), sur cet appareil seulement. Ici : l'affichage dans
   Paramètres › Aide et à propos (copier, enregistrer, effacer) et l'aide « ? ».
   La recherche plus fluide et l'affichage par lots sont dans js/02_piece.js (quickRoom361, fill361).
   ===================================================================== */
'use strict';
const t361 = s => (typeof T28 === 'function' ? T28(s) : s);
function text361() {
  const h = document.documentElement.classList, L = LOG361.load().slice().reverse(), d = t => new Date(t).toLocaleString('fr-FR');
  return [`ScaniBook V${VERSION} – ${d(Date.now())}`, navigator.userAgent, `${innerWidth}×${innerHeight} · ${books.length} livres · ${cases.length} meubles${h.contains('eco52') ? ' · mode économie' : ''}`, '',
    ...L.map(x => `${d(x.t)} · V${x.v} · ${x.k}${x.n > 1 ? ' ×' + x.n : ''}${x.p ? ' · écran ' + x.p : ''}\n  ${x.m}${x.w ? '\n  ' + x.w : ''}`)].join('\n');
}
function journal361() {
  const box = document.createElement('div'); box.id = 'jrn361';
  const draw = () => { const L = LOG361.load().slice().reverse();
    box.innerHTML = `<p class="hint">${esc(t361('Si quelque chose ne marche pas, copiez ce journal et envoyez-le : il aide à trouver la cause. Il reste sur cet appareil et n’est jamais envoyé tout seul ; vos clés et jetons y sont masqués.'))}</p>`
      + (L.length ? `<div class="list361" data-no-i18n>${L.map(x => `<div class="${x.k === 'erreur' ? 'er361' : ''}"><small>${esc(new Date(x.t).toLocaleString((window.SCANLY_I18N?.get && window.SCANLY_I18N.get()) || 'fr'))} · V${esc(x.v)}${x.n > 1 ? ' · ×' + x.n : ''}</small>${esc(x.m)}</div>`).join('')}</div>
        <div class="btns"><button type="button" class="btn p" data-j361="copy">${esc(t361('Copier le journal'))}</button><button type="button" class="btn s" data-j361="file">${esc(t361('Enregistrer…'))}</button><button type="button" class="btn s" data-j361="clear">${esc(t361('Effacer le journal'))}</button></div>`
        : `<p class="hint">✓ ${esc(t361('Aucune erreur notée.'))}</p>`); };
  draw();
  box.addEventListener('click', async e => { const b = e.target.closest('[data-j361]'); if (!b) return; const k = b.dataset.j361;
    if (k === 'clear') { LOG361.clear(); draw(); return; }
    if (k === 'copy') { try { await navigator.clipboard.writeText(text361()); toast(t361('Journal copié')); return; } catch (er) {} }
    await saveFile(`scanibook_journal_${today()}.txt`, text361(), 'text/plain', '.txt', 'Journal ScaniBook'); });
  return box;
}
{ const st = document.createElement('style'); st.id = 'css361';
  st.textContent = '.list361{max-height:240px;overflow:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:10px;margin:6px 0 10px}.list361>div{padding:8px 10px;font-size:.8125rem;line-height:1.35;overflow-wrap:anywhere;border-bottom:1px solid var(--line)}.list361>div:last-child{border-bottom:0}.list361 small{display:block;color:var(--slate);font-size:.75rem}.list361 .er361{box-shadow:inset 3px 0 0 #b3261e}html[data-mode29=dark] .list361 small{color:#b9c3dc}';
  document.head.appendChild(st); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('save', {k361: true, v: ['3.61'], t: 'Journal des erreurs', s: 'Signaler un problème avec les bonnes informations',
  kw: 'journal erreur bug probleme panne plantage signaler copier diagnostic',
  steps: [{x: 'Si quelque chose ne marche pas, ScaniBook le note ici : Paramètres › Aide et à propos › Journal des erreurs. « Copier le journal » prépare un texte à envoyer pour trouver la cause.', prep: () => settings51('#jrn361'), sel: '#jrn361'},
    {x: 'Le journal reste sur cet appareil : il n’est jamais envoyé tout seul et vos clés y sont masquées. « Effacer le journal » le vide.', prep: () => settings51('#jrn361'), sel: '#jrn361'}]});
if (typeof aide51 === 'function') aide51(function (T) {
  const p = T.flatMap(t => t.topics || []).find(x => /^economie lent chauffe/.test(x.kw || ''));
  if (p && !p.s361) { p.s361 = true; p.v = [...new Set([...(p.v || []), '3.61'])];
    p.steps = [...(p.steps || []), {x: 'Depuis la V3.61, la recherche suit la frappe : la pièce n’est plus redessinée à chaque lettre, les livres trouvés sont simplement mis en valeur. Les grandes bibliothèques s’affichent aussi plus vite dans le Catalogue et la Liste : les premiers livres apparaissent aussitôt, la suite se complète toute seule.', prep: () => settings51('#pPerf52'), sel: '#pPerf52'}]; }
  return T; });
