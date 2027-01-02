/* =====================================================================
   LibraID V4.59 – PHOTO D'ÉTAGÈRE : L'ANALYSE VA TOUJOURS AU BOUT
   Constat (utilisateur, iPhone, mode rapide) : après 40 à 50 s, des livres commencent à s'afficher, puis « temps dépassé » et plus rien.
   Causes :
   - LibraID demandait le niveau de réflexion « minimal » ; Gemini 3.7 Flash et suivants le refusent. Le réglage était alors retiré et le modèle
     reprenait son niveau d'origine, une réflexion longue, pour CHAQUE lecture (corrigé dans js/01_base.js : thinkCfg, refus459) ;
   - à 40 s la lecture d'ensemble était coupée, et tout était jeté si les tranches n'étaient pas lues en 20 s.
   Maintenant : réflexion courte, réponse reçue au fil de l'eau (les titres s'affichent un à un, ce qui est arrivé n'est jamais perdu), second
   modèle dès 4 s, et tant qu'aucun livre n'est lu on attend au lieu de couper (VITE451, IA.vite).
   Page « Scanner des tranches » : plus aucune zone dont la largeur dépend de sa hauteur (Safari gardait la taille du paysage en portrait).
   ===================================================================== */
'use strict';
const t459 = s => T28(s);
/* livres déjà complets dans une réponse JSON encore incomplète */
function partiel459(txt) {
  const L = [], i0 = txt.indexOf('['); if (i0 < 0) return L; let n = 0, deb = -1, ch = false, ec = false;
  for (let i = i0 + 1; i < txt.length; i++) { const c = txt[i];
    if (ch) { if (ec) ec = false; else if (c === '\\') ec = true; else if (c === '"') ch = false; continue; }
    if (c === '"') ch = true; else if (c === '{' || c === '[') { if (!n++) deb = i; } else if (c === '}' || c === ']') { if (!n) break; if (!--n && c === '}') try { L.push(JSON.parse(txt.slice(deb, i + 1))); } catch (e) {} } }
  return L;
}
/* réponse coupée ou abîmée : les livres lisibles sont gardés */
function lit459(txt) { try { return parseJSON(txt); } catch (e) { const L = partiel459(txt); if (!L.length) throw e; L.part459 = true; return L; } }
/* suivi d'une réponse : dit(livres) à chaque nouveau livre ; reste() = ce qui est arrivé, si la suite ne vient pas */
function flux459(dit) {
  let L = [], t = 0;
  const f = txt => { if (performance.now() - t < 150) return; t = performance.now(); const P = partiel459(txt); if (P.length > L.length) { L = P; try { dit(P); } catch (e) { console.warn('LibraID suivi', e); } } };
  f.reste = () => { const P = [...L]; P.part459 = true; return P; }; return f;
}
/* lecture d'une réponse Gemini en continu (SSE), rendue sous la forme d'une réponse ordinaire */
async function fil459(r, req, fin) {
  const rd = r.body.getReader(), dec = new TextDecoder(), d = {candidates: [{content: {parts: []}}]}, P = d.candidates[0].content.parts; let buf = '', tout = '', p = null;
  const ligne = l => { if (!l.startsWith('data:')) return; let o; try { o = JSON.parse(l.slice(5)); } catch (e) { return; }
    if (o.error) d.error = o.error; if (o.usageMetadata) d.usageMetadata = o.usageMetadata;
    ((((o.candidates || [])[0] || {}).content || {}).parts || []).forEach(x => { if (x.text && !x.thought) { P.push({text: x.text}); tout += x.text; } }); };
  const coupe = err => { rd.cancel().catch(() => {}); return {coupe: true, err}; };
  try {
    for (;;) {
      if (req.mort && req.mort()) return coupe('');
      if (performance.now() >= fin) return coupe('L\'IA met trop de temps à répondre');
      p = p || rd.read(); let T; const x = await Promise.race([p, new Promise(k => { T = setTimeout(() => k(null), 500); })]); clearTimeout(T);
      if (!x) continue; p = null;
      buf += x.done ? dec.decode() + '\n' : dec.decode(x.value, {stream: true});
      const L = buf.split(/\r?\n/); buf = L.pop(); L.forEach(ligne); req.flux(tout);
      if (x.done) break;
    }
  } catch (e) { return coupe('Connexion à l\'IA impossible'); }
  return d.error ? {coupe: true, err: 'Service IA momentanément indisponible.'} : d;
}
/* titres de la lecture d'ensemble, au fur et à mesure */
const vus459 = L => { range505(true); LU451.ici = L.map(o => ({t: o.titre ? titre451(o.titre, o.tome) : '', sur: false})); peint451(); };
/* titres d'un lot de tranches, au fur et à mesure (rangés pour de bon quand le lot est complet) */
const lecteur459 = (ch, S) => L => { L.forEach(o => { const s = ch[(+o.k || 0) - 1]; if (s && o.titre && o.livre !== false) s.vu459 = titre451(o.titre, o.tome); }); lus451(S); };
/* lot dont la lecture d'ensemble connaît déjà les titres : inutile d'attendre au-delà de « limite » */
function lecture459(ch) { const V = vite451('lecture', ch.length); if (!ch.some(s => s.serie470) && ch.filter(s => s.g && s.g.t).length >= ch.length * .8) V.fin = 0; return V; }
/* l'IA tarde : on le dit, et on continue */
function lent459(on = true) {
  let z = $('#sLent'); if (!on) { if (z) z.remove(); return; } const m = $('#sMsg'); if (z || !m) return;
  z = document.createElement('p'); z.id = 'sLent'; z.className = 'hint'; z.setAttribute('role', 'status'); z.textContent = t459('L’IA de Google est plus lente que d’habitude. L’analyse continue, gardez cette page ouverte.'); (m.closest('.btns') || m).after(z);
}
/* aucune réponse du tout : la photo n'y est pour rien */
function rate459() { return `<div class="rate459" role="alert"><b>${esc(t459('L’IA n’a pas pu lire cette photo'))}</b><p>${esc(t459(window.SOUCI459))}</p><p>${esc(t459('Votre photo est gardée, vous pouvez relancer l’analyse.'))}</p><div class="btns"><button type="button" class="btn p" data-relance459>${esc(t459('Relancer l’analyse'))}</button></div>${detail460()}</div>`; }
/* V4.60 : ce que chaque modèle a répondu, pour comprendre une panne sans refaire d'essai */
function detail460() { const L = IA.trace.slice(-12); if (!L.length) return ''; return `<details class="hint"><summary>${esc(t459('Détail des demandes'))}</summary><span data-no-i18n>${L.map(x => esc(`${x.m.replace('gemini-', '')} : ${x.s === 'ok' ? 'ok' : x.s || '…'} (${Math.round((x.ms || Date.now() - x.t) / 1000)} s)`)).join('<br>')}</span></details>`; }
document.addEventListener('click', e => { if (e.target.closest('[data-relance459]') && shots.length) { $('#review').innerHTML = ''; analyze(); } });
if (typeof sujet51 === 'function') sujet51('add', {k459: true, v: ['4.59', '4.60'], t: 'Photo d’étagère : l’analyse va jusqu’au bout', s: 'Lente ou non, elle rend toujours ce qu’elle a lu',
  kw: 'scan etagere photo temps depasse arret long lent relancer analyse ia resultat',
  steps: [
    {x: 'Les livres s’affichent un à un pendant l’analyse. Si l’IA de Google est lente, LibraID le dit et continue au lieu de s’arrêter. Gardez la page ouverte.', sel: ['#tabs29 [data-tab="add"]', '#hScan', '#hMenu']},
    {x: 'Si la connexion se coupe en route, les livres déjà lus sont gardés. Si l’IA n’a rien pu lire, votre photo reste en place : touchez « Relancer l’analyse ».'},
    {x: 'En mode rapide, le modèle léger lit d’abord ; s’il refuse ou tarde, d’autres prennent le relais. Si aucun ne répond, « Détail des demandes » montre la réponse de chacun.'}]});
if (typeof visite41 === 'function') visite41(function (S) {
  const s = S.find(x => x && x.s451); if (s && !s.s459) { s.s459 = true; s.x = 'Pendant l’analyse d’une étagère, les titres s’affichent un à un, et l’analyse va jusqu’au bout même si l’IA est lente. La fiche, la couverture et le dos se cherchent ensuite en arrière-plan : vous pouvez enregistrer sans attendre.'; }
  return S;
});
