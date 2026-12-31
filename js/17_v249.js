/* =====================================================================
   SCANIBOOK V2.49 – « IDENTIFIER AVEC L'IA » FIABLE SUR UNE TRANCHE FINE
   Avant : l'IA recevait la petite vignette de la tranche (quelques dizaines de pixels de large),
   sans aucun contexte ; sur une BD fine elle ne lisait rien et pouvait inventer un livre
   (ex. « Terre de Fureur » à 85 % au milieu d'une série Trolls de Troy).
   Maintenant :
   - la tranche est reprise sur la photo d'origine en haute définition, agrandie, et envoyée
     aussi tournée (texte à l'horizontale) ;
   - une vue de la tranche dans son contexte (encadrée en rouge, avec ses voisins) est jointe ;
   - les voisins déjà identifiés sont donnés en indice (tome manquant d'une série) ;
   - l'IA doit recopier le texte qu'elle lit ; une proposition sans texte lu, ou qui contredit
     les voisins d'une même série, n'est plus appliquée d'office : l'utilisateur choisit.
   ===================================================================== */
function neighbors49(b) {
  const L = books.filter(x => x.id !== b.id && !x.wish && x.caseId === b.caseId && (x.row || 1) === (b.row || 1)).sort((p, q) => (p.position || 0) - (q.position || 0));
  const pos = b.position || 0, ok = x => !x.unknown && x.title;
  return {left: L.filter(x => (x.position || 0) < pos).reverse().filter(ok).slice(0, 2), right: L.filter(x => (x.position || 0) > pos).filter(ok).slice(0, 2)};
}
// tome manquant entre deux voisins de la même série
function seriesGuess49(b, nb) {
  const l = nb.left[0], r = nb.right[0], P = b.position || 0;
  const one = (o, d) => o && o.series ? {series: o.series, author: o.author || '', publisher: o.publisher || '', type: o.type || '', volume: o.volume ? o.volume + d * Math.abs(P - (o.position || P)) : null} : null;
  if (l && r && l.series && r.series && norm(l.series) === norm(r.series)) {
    const g = one(l, 1), vr = r.volume ? r.volume - Math.abs((r.position || P) - P) : null;
    if (g.volume == null || (vr != null && vr !== g.volume)) g.volume = vr != null && g.volume == null ? vr : (vr === g.volume ? g.volume : null);
    g.both = true; return g; }
  const s = one(l, 1) || one(r, -1); if (!s) return null;
  const same = (nb.left.length >= 2 && nb.left[0].series && nb.left[1].series && norm(nb.left[0].series) === norm(nb.left[1].series)) || (nb.right.length >= 2 && nb.right[0].series && nb.right[1].series && norm(nb.right[0].series) === norm(nb.right[1].series));
  return same ? {...s, both: false} : null;
}
const nbTxt49 = o => `« ${o.title} »${o.series ? ` (série ${o.series}${o.volume ? `, tome ${o.volume}` : ''})` : ''}${o.author ? ` – ${o.author}` : ''}`;
function canvasOf49(img, w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; }
async function spineImages49(b) { const p = PREP365.get(b.id); if (p) { PREP365.delete(b.id); const r = p.sig449 === sig449(b) ? await p : null; if (r && r.imgs.length) return r; } return spineDraw49(b); }   // V4.49 : pas d'images d'avant un nouveau détourage
//   V3.70 : souvent déjà prêtes
async function spineDraw49(b) {
  const out = []; let sp = null, ctx = null;
  const net = await nette450(b), seule = (net && !net.Q) || (b.spineQ450 && b.spineQ450 === sig449(b));   // V4.50 : photo d'origine, ou tranche rephotographiée (seule)
  if (net) sp = net.Q ? await srcToImg(extractQuad(net.im, net.Q, 2000).crop) : net.im;
  const imp = seule ? null : typeof origImport === 'function' ? origImport(b) : null, full = imp && (imp.hd?.[b.srcRef?.pi ?? 0] || imp.photos?.[b.srcRef?.pi ?? 0]);
  if (full && Array.isArray(b.quad) && b.quad.length === 4) { try {
    const im = await photo365(full, imp.id + '|' + (b.srcRef?.pi ?? 0)), IW = imgW(im), IH = imgH(im), Q = quadPx(b.quad, im);
    if (!sp) sp = await srcToImg(extractQuad(im, Q, 1600).crop);
    // contexte : la tranche encadrée en rouge, avec un livre ou deux de chaque côté
    const xs = Q.map(p => p[0]), ys = Q.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    const x0 = clamp(Math.min(...xs) - Math.max(4 * w, .25 * h), 0, IW), x1 = clamp(Math.max(...xs) + Math.max(4 * w, .25 * h), 0, IW), y0 = clamp(Math.min(...ys) - .06 * h, 0, IH), y1 = clamp(Math.max(...ys) + .06 * h, 0, IH);
    const k = Math.min(2.5, 1400 / Math.max(x1 - x0, y1 - y0)), [c, x] = canvasOf49(im, (x1 - x0) * k, (y1 - y0) * k);
    x.drawImage(im, x0, y0, x1 - x0, y1 - y0, 0, 0, c.width, c.height); x.strokeStyle = '#ff2030'; x.lineWidth = Math.max(3, c.width / 250); x.beginPath();
    Q.forEach((p, i) => { const X = (p[0] - x0) * k, Y = (p[1] - y0) * k; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); x.stroke();
    ctx = c.toDataURL('image/jpeg', .9);
  } catch (e) { console.warn('LibraID V2.49 photo d\'origine', e); } }
  if (!sp && b.spineImg) sp = await srcToImg(b.spineImg);
  if (!sp) return {imgs: out, ctx: false};
  // tranche agrandie (jusqu’à 160 px de large ou 2000 px de haut)
  const W = imgW(sp), H = imgH(sp), k = Math.max(1, Math.min(2000 / H, 160 / Math.max(1, W), 6));
  const [c1, x1] = canvasOf49(sp, W * k, H * k); x1.drawImage(sp, 0, 0, c1.width, c1.height); out.push(c1.toDataURL('image/jpeg', .92));
  // même tranche tournée d'un quart de tour : le texte vertical se lit à l'horizontale
  const [c2, x2] = canvasOf49(sp, c1.height, c1.width); x2.translate(c2.width, 0); x2.rotate(Math.PI / 2); x2.drawImage(c1, 0, 0); out.push(c2.toDataURL('image/jpeg', .92));
  if (ctx) out.push(ctx);
  return {imgs: out, ctx: !!ctx};
}
/* V3.28 : la consigne et le jugement sont partagés entre « Identifier avec l'IA » (un livre) et la reconnaissance
   en fond (AUTO84), qui envoie maintenant plusieurs tranches dans UNE seule demande (identifyMany49). */
const SPINE_JSON49 = `{"lu":"texte lu sur la tranche","titre":"… ou null","auteur":"…","serie":"… ou null","tome":nombre ou null,"editeur":"…","type":"un parmi ${TYPES.join(', ')}","confiance":0.0}`;
const SPINE_RULE49 = `Lis le texte RÉELLEMENT visible sur la tranche (titre, numéro de tome, auteur, éditeur, logo) et recopie-le dans "lu". N'invente rien : si tu ne lis pas le titre, "titre": null (tu peux quand même donner "serie" et "tome" si tu les lis ou les reconnais sans doute possible).`;
function vois49(nb) { return [nb.left[0] && 'à gauche ' + nbTxt49(nb.left[0]), nb.right[0] && 'à droite ' + nbTxt49(nb.right[0])].filter(Boolean).join(' ; '); }
function judge49(o, guess, nb) {
  o = o || {};
  const lu = String(o.lu || '').replace(/\s+/g, ' ').trim();
  const sameSeries = guess && o.serie && (norm(o.serie) === norm(guess.series) || (typeof sim === 'function' && sim(o.serie, guess.series) >= .6));
  const noRead = lu.length < 3;
  const contra = !!(guess && guess.both && o.titre && !sameSeries);   // titre proposé hors de la série qui l'entoure
  const conf = +o.confiance || 0, trust = o.titre && !noRead && !contra;
  return {o, lu, guess, trust, contra, noRead, conf: trust ? conf : Math.min(conf, .4), nb};
}
async function identifySpine49(b, task = 'tranche', dit = null) {
  const nb = neighbors49(b), guess = seriesGuess49(b, nb), {imgs, ctx} = await spineImages49(b);
  if (!imgs.length) throw new Error('Pas d\'image de la tranche');
  const vois = vois49(nb);
  const text = `Identifie UN livre à partir de sa tranche (édition française en priorité).
Image 1 : la tranche redressée et agrandie (le texte est souvent vertical). Image 2 : la même tranche tournée d'un quart de tour pour lire le texte à l'horizontale (il peut être à l'envers).${ctx ? `
Image 3 : la tranche dans son contexte sur l'étagère, ENCADRÉE EN ROUGE, avec ses voisins (ne décris que le livre encadré).` : ''}
${vois ? `Livres voisins déjà identifiés sur la même étagère : ${vois}. Les tomes d'une même série se suivent souvent : un livre au même graphisme que ses voisins est probablement un tome de leur série (vérifie le numéro sur la tranche).` : ''}
${SPINE_RULE49}${plat466(b) ? '\n' + NOTE466 : ''}
JSON : ${SPINE_JSON49}`;
  const parts = [{text}, ...imgs.map(u => ({inlineData: {mimeType: 'image/jpeg', data: u.split(',')[1]}}))];
  /* V4.49 : durée bornée et second modèle en secours (IA.vite) ; une réponse du second ne suffit que si le titre se retrouve dans le texte lu */
  const note = o => { const r = judge49(o, guess, nb); return weak365(r) ? 0 : r.conf; };
  const o = await gemini(parts, {task, json: true, think: 'low', vite: {...(task === 'tranche' ? VITE449.fiche : VITE449.fond), bon: .6, note, dit}}) || {};
  await envers466(b, o);
  return judge49(o, guess, nb);
}
/* plusieurs tranches en une demande : renvoie une Map id -> résultat (même forme qu'identifySpine49) */
async function identifyMany49(list, task = 'tranche.auto', borne = VITE449.lot) {
  const items = [];
  for (const b of list) { try { const nb = neighbors49(b), guess = seriesGuess49(b, nb), {imgs, ctx} = await spineImages49(b); if (imgs.length) items.push({b, nb, guess, imgs, ctx}); } catch (e) {} }
  const out = new Map(); if (!items.length) return out;
  if (items.length === 1) { const it = items[0]; out.set(it.b.id, await identifySpine49(it.b, task)); return out; }
  const parts = [{text: `Identifie ${items.length} livres, chacun à partir de sa tranche (édition française en priorité). Pour chaque livre k : une image de la tranche redressée et agrandie (texte souvent vertical), la même tranche tournée d'un quart de tour (le texte peut être à l'envers) et, si elle est fournie, la tranche dans son contexte sur l'étagère, ENCADRÉE EN ROUGE (ne décris que le livre encadré). Les livres sont indépendants : ne mélange pas leurs images.
Les tomes d'une même série se suivent souvent : un livre au même graphisme que ses voisins est probablement un tome de leur série (vérifie le numéro sur la tranche).
${SPINE_RULE49}
JSON : {"livres":[{"k":1,"lu":"…","titre":"… ou null","auteur":"…","serie":"… ou null","tome":nombre ou null,"editeur":"…","type":"…","confiance":0.0}]} (un objet par livre k, dans l'ordre)`}];
  items.forEach((it, k) => { const v = vois49(it.nb);
    parts.push({text: `Livre k=${k + 1} : ${it.imgs.length} image(s).${v ? ' Voisins déjà identifiés : ' + v + '.' : ''}${plat466(it.b) ? ' ' + NOTE466 : ''}`});
    it.imgs.forEach(u => parts.push({inlineData: {mimeType: 'image/jpeg', data: u.split(',')[1]}})); });
  const r = await gemini(parts, {task, json: true, think: 'low', vite: {...borne, bon: 1, note: r => { const L = Array.isArray(r) ? r : r && r.livres || []; const z = L.some(x => x && x.k != null && +x.k === 0) ? 0 : 1; return L.length >= items.length && items.every((it, k) => !weak365(judge49(L.find(x => +x.k === k + z), it.guess, it.nb))) ? 1 : 0; }}}) || {};
  const L = Array.isArray(r) ? r : (r.livres || []); if (L.some(x => x && x.k != null && +x.k === 0)) L.forEach(x => { if (x) x.k = +x.k + 1; });   // V4.78 : numérotés à partir de 0, deux voisins recevaient le même livre
  for (const [k, it] of items.entries()) await envers466(it.b, L.find(x => +x.k === k + 1));
  items.forEach((it, k) => { const o = L.find(x => +x.k === k + 1) || (L.length === items.length ? L[k] : null); if (o) out.set(it.b.id, judge49(o, it.guess, it.nb)); });
  return out;
}
function fillFields49(f) {
  const set = (id, v) => { const e = $(id); if (e && v != null && v !== '') { e.value = v; e.dispatchEvent(new Event('input', {bubbles: true})); } };
  set('#eTitle', f.titre); set('#eAuthor', f.auteur); set('#eSeries', f.serie); set('#eVol', f.tome); set('#ePub', f.editeur); if (TYPES.includes(f.type)) set('#eType', f.type);
}
function guessFields49(g) { return {titre: g.volume ? `${g.series} – Tome ${g.volume}` : g.series, auteur: g.author, serie: g.series, tome: g.volume, editeur: g.publisher, type: g.type}; }
function bindIdent49(b) {
  const btn = $('#bIdent'); if (!btn) return;
  btn.onclick = async e => { e.preventDefault(); e.stopPropagation(); if (LIT449.id === b.id) return;
    const run = LIT449 = {id: b.id}, label = T28('Identifier avec l\'IA');
    /* la fiche a pu être rouverte pendant la lecture : on retrouve son bouton ; null = un autre livre est affiché */
    const bt = () => NAV.cur === b.id && $('#drawer').classList.contains('on') ? $('#dBody #bIdent') : null, libre = () => { const x = bt(); if (x) { x.disabled = false; x.textContent = label; } if (LIT449 === run) LIT449 = {id: null}; };
    const txt = m => { run.txt = m; const x = $('#ident49 .lit449'); if (x) x.textContent = m; };
    run.txt = t449('Lecture de la tranche… 20 secondes au plus');
    run.montre = () => { const x = bt(); if (!x) return; x.disabled = true; x.innerHTML = '<span class="spin"></span> ' + T28('Lecture…');
      const box = box449(`<p class="hint lu449"><span class="spin"></span> <span class="lit449">${esc(run.txt)}</span></p><div class="fiche-tools20"><button type="button" class="btn s sm" data-i49="stop">${esc(t449('Arrêter'))}</button></div>`);
      box.onclick = ev => { if (ev.target.closest('[data-i49="stop"]')) { run.stop = true; libre(); box.remove(); } }; };
    run.montre();
    let r;
    try { r = await identifySpine49(b, 'tranche', () => { if (LIT449 === run) txt(t449('L’IA principale tarde : une seconde IA lit aussi la tranche…')); }); }
    catch (er) { if (run.stop) return; libre(); if (!bt()) return;
      suite449(b, `<p class="hint">${esc(T28(er.message))}. ${esc(t449('Le livre n’a pas été modifié.'))}</p>`, `<button type="button" class="btn g sm" data-i49="again">${esc(t449('Réessayer'))}</button>`); return; }
    if (run.stop) return; libre();
    if (!bt()) return ailleurs449(b, r);
    const o = r.o, pct = v => Math.round(v * 100) + ' %', gTxt = r.guess ? `${r.guess.series}${r.guess.volume ? ' – ' + T28('tome') + ' ' + r.guess.volume : ''}` : '';
    if (r.trust) { fillFields49(o); bt().textContent = `${T28('Proposé')} (${T28('confiance')} ${pct(r.conf)}) – ${T28('vérifiez puis enregistrez')}`; toast(T28('Champs pré-remplis : vérifiez puis cliquez sur Enregistrer'));
      const x = box449(r.lu ? `<span class="hint">${T28('Texte lu sur la tranche')} : « ${esc(r.lu)} »</span>` : ''); complete365(b, o, x, r); return; }
    // proposition douteuse ou illisible : l'utilisateur choisit
    const why = r.contra ? T28('ne correspond pas aux livres voisins') + ` (${esc(gTxt)})` : r.noRead ? T28('aucun texte n\'a été lu sur la tranche') : '';
    const x = suite449(b, `<p class="hint" style="margin:6px 0">${o.titre ? `${T28('L\'IA propose')} « ${esc(o.titre)} »${o.auteur ? ' – ' + esc(o.auteur) : ''}, ${T28('mais')} ${why} : ${T28('proposition non appliquée')}.` : T28('L\'IA ne parvient pas à lire le titre sur cette tranche.')}${r.lu ? ` ${T28('Texte lu')} : « ${esc(r.lu)} ».` : ''}</p>`,
      `${r.guess ? `<button type="button" class="btn g sm" data-i49="g">${T28('Utiliser')} : ${esc(gTxt)} (${T28('d\'après les voisins')})</button>` : ''}${o.titre ? `<button type="button" class="btn s sm" data-i49="ai">${T28('Utiliser quand même la proposition de l\'IA')}</button>` : ''}`);
    const autres = x.onclick;
    x.onclick = ev => { const k = ev.target.closest('[data-i49]'); if (!k) return;
      if (k.dataset.i49 === 'g') { const g = guessFields49(r.guess); fillFields49(g); x.remove(); complete365(b, g, null, null); toast(T28('Série et tome pré-remplis d’après les voisins : la suite de la fiche est cherchée, vérifiez puis Enregistrer'), 7000); }
      else if (k.dataset.i49 === 'ai') { fillFields49(o); x.remove(); complete365(b, o, null, r); toast(T28('Champs pré-remplis : vérifiez puis cliquez sur Enregistrer')); }
      else autres(ev); }; };
}
{  ficheApres(function (idOrBook, isNew) {
  try { const b = isNew ? idOrBook : books.find(x => x.id === (idOrBook && idOrBook.id || idOrBook)); if (b) bindIdent49(b); } catch (e) { console.warn('LibraID V2.49', e); }
}); }
