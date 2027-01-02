/* =====================================================================
   LibraID V5.01 – LE QR CODE DE LA CARTE D'IDENTITÉ
   1. Au recto de la carte (js/140_v433.js), un QR code ouvre la page du livre (livre.html, js/livre.js) sur n'importe quel téléphone,
      sans installer l'application. Tout le contenu de la page est DANS le QR code, après le « # » de l'adresse : rien n'est envoyé ni
      gardé sur un serveur, et le site ne reçoit pas cette partie de l'adresse. Ce qui est imprimé ne change donc plus.
   2. Toucher le QR code : étiquette de 85 × 54 mm à imprimer ou à enregistrer, avec un mot facultatif pour le prochain lecteur.
   La page propose aussi LibraID ; les adresses de l'application sont dans livre.html, pas dans le QR code : elles pourront changer (App Store).
   Dans le QR code : titre, auteur, éditeur, année, ISBN, genre et ce mot. Jamais : prêt, provenance, note, citations, nom de personne.
   Absent comme les autres partages : mode enfant, moins de 15 ans sans accord ; et pour un souhait (pas encore de livre où le coller).
   Stockage : carte433.m (le mot), propre à chaque lecteur.
   ===================================================================== */
'use strict';
const Q501 = {MOT: 100, MAX: 420, BETA: 'https://pilippe2026.github.io/scanly/', qr: new Map(), file: null, url: '', n: 0, t: 0};
/* adresse publique de la page : jamais celle d'un ordinateur à la maison (serveur.ps1) ni de l'application iPhone, qu'un autre téléphone n'atteint pas */
function base501() {
  if (VENTE379 && EDITION400.serveur) return EDITION400.serveur + '/';
  const maison = location.protocol !== 'https:' || /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[)/.test(location.hostname);
  return maison ? Q501.BETA : location.origin + location.pathname.replace(/[^/]*$/, '');
}
const code501 = L => b64u346(new TextEncoder().encode(JSON.stringify(L)));
const coupe501 = (s, n) => { const L = [...String(s || '').replace(/\s+/g, ' ').trim()]; return L.length > n ? L.slice(0, n - 1).join('').trim() + '…' : L.join(''); };
/* [1, titre, auteur, éditeur, année, ISBN, genre, mot] ; trop long pour un petit QR code : on retire le genre, l'éditeur, puis la fin de l'auteur et du titre, jamais le mot */
function lien501(livre) {
  const b = lire433(livre).b, mot = coupe501((b.carte433 || {}).m, Q501.MOT), L = [1, coupe501(dispTitle(b), 90), coupe501(b.author, 60), coupe501(b.publisher, 40), String(b.year || '').slice(0, 4), String(b.isbn || '').replace(/[^\dX]/gi, '').slice(0, 13), coupe501(b.genre, 30), mot];
  const faire = () => base501() + 'livre.html#' + code501(L); let u = faire();
  for (const f of [() => { L[6] = ''; }, () => { L[3] = ''; }, () => { L[2] = coupe501(L[2], 30); }, () => { L[1] = coupe501(L[1], 50); }, () => { L[1] = coupe501(L[1], 25); }]) { if (u.length <= Q501.MAX) break; f(); u = faire(); }
  return u;
}
/* cases du QR code ; relu par notre lecteur avant d'être montré (voir lisible346), sinon un autre niveau de correction */
async function qr501(text) {
  if (Q501.qr.has(text)) return Q501.qr.get(text);
  const Z = await loadZX79(), N = Z.QRCodeDecoderErrorCorrectionLevel; let r = null;
  for (const niv of [N.M, N.Q, N.L]) { const m = Z.QRCodeEncoder.encode(text, niv).getMatrix(), n = m.getWidth(), q = {n, on: (x, y) => m.get(x, y) === 1}; r = r || q;
    const c = document.createElement('canvas'), k = Math.ceil(500 / (n + 8)); c.width = c.height = (n + 8) * k; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); trace501(g, q, 4 * k, 4 * k, k); q.src = c.toDataURL('image/png');
    if (await lisible346(q.src, text)) { r = q; break; } }
  if (Q501.qr.size > 30) Q501.qr.clear(); Q501.qr.set(text, r); return r;
}
function trace501(g, q, X, Y, k) { g.fillStyle = '#000'; for (let y = 0; y < q.n; y++) for (let x = 0; x < q.n; x++) if (q.on(x, y)) g.fillRect(X + x * k, Y + y * k, k, k); }

/* ---------- 1. Au recto de la carte ---------- */
const avec501 = livre => partage433() && !livre.wish;
const place501 = livre => avec501(livre) ? `<button type="button" class="qr501" id="qr501"><span class="im501"></span><span>${e433('Imprimer l’étiquette')}</span></button>` : '';
async function pose501(livre) {
  const z = $('#qr501 .im501'); if (!z) return;
  try { const q = await qr501(lien501(livre)); if (z.isConnected) z.innerHTML = `<img src="${q.src}" alt="${e433('QR code de ce livre')}">`; }
  catch (e) { console.warn('LibraID V5.01 QR code', e); const b = z.closest('#qr501'); if (b) b.remove(); }
}

/* ---------- 2. L'étiquette : 85 × 54 mm à 600 points par pouce ---------- */
async function dessin501(livre) {
  const d = lire433(livre), b = d.b, q = await qr501(lien501(livre)), W = 2008, H = 1276, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), S = 'Georgia, serif', F = 'system-ui, sans-serif';
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.strokeStyle = '#c9a24b'; g.lineWidth = 8; rr340(g, 24, 24, W - 48, H - 48, 60); g.stroke();
  const k = Math.floor(860 / q.n), cote = k * q.n, qx = 110, qy = 250; trace501(g, q, qx, qy, k);   // marge blanche ≥ 4 cases de chaque côté
  g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = '#7a5720'; g.font = `700 58px ${F}`; g.fillText(t433('Carte d’identité').toUpperCase(), qx, 150);
  g.textAlign = 'right'; g.fillStyle = '#13213f'; g.font = `700 76px ${S}`; g.fillText('LibraID', W - 110, 154); g.fillStyle = '#c9a24b'; g.fillRect(qx, 182, W - 220, 5); g.textAlign = 'left';
  const X = qx + cote + 90, L = W - 110 - X;
  const texte = (t, y, n, font, lh, col) => { g.font = font; g.fillStyle = col; const court = l => { while (l.length > 2 && g.measureText(l + '…').width > L) l = l.slice(0, -1); return l.replace(/[ ,.;:…]+$/, '') + '…'; };
    let A = wrap92(g, t, L).map(l => g.measureText(l).width > L ? court(l) : l); if (A.length > n) { A = A.slice(0, n); A[n - 1] = court(A[n - 1]); } A.forEach((l, i) => g.fillText(l, X, y + i * lh)); return y + A.length * lh; };
  let y = texte(dispTitle(b), 320, 4, `700 92px ${S}`, 104, '#13213f') + 10;
  if (b.author) y = texte(b.author, y, 2, `500 62px ${F}`, 74, '#3d4a66') + 14; if (d.ne) texte(d.ne, y, 2, `italic 500 56px ${S}`, 68, '#13213f');
  texte(t433((b.carte433 || {}).m ? 'Scannez-moi : un mot vous attend.' : 'Scannez-moi pour lire ma carte.'), 1010, 2, `700 60px ${F}`, 72, '#7a5720');
  g.textAlign = 'center'; g.fillStyle = '#13213f'; g.font = `italic 500 50px ${S}`; g.fillText(t433('Chaque livre a une identité.'), W / 2, H - 70);
  const bl = await new Promise(r => c.toBlob(r, 'image/png')); c.width = c.height = 0; if (!bl) return null;
  const nom = dispTitle(b).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'livre';
  return new File([bl], `libraid_etiquette_${nom}.png`, {type: 'image/png'});
}
async function apercu501() {
  const livre = books.find(x => x.id === C433.id), m = $('#etq501'); if (!livre || !m) return; const n = ++Q501.n, B = ['#imprime501', '#garde501'].map(s => $(s)).filter(Boolean); Q501.file = null; B.forEach(b => { b.disabled = true; });
  let f = null; try { f = await dessin501(livre); } catch (e) { console.warn('LibraID V5.01 étiquette', e); }
  if (n !== Q501.n || !m.isConnected) return; const z = m.querySelector('.img304w'); if (!f) { z.textContent = t433('L’image n’a pas pu être créée.'); return; }
  if (Q501.url) URL.revokeObjectURL(Q501.url); Q501.url = URL.createObjectURL(f); Q501.file = f; z.innerHTML = `<img id="img501" alt="${e433('Étiquette à coller dans le livre')}" src="${Q501.url}">`;
  B.forEach(b => { b.disabled = false; }); const g = $('#garde501'); g.textContent = t433(peut433(f) ? 'Partager / Enregistrer' : 'Enregistrer');
}
function openEtiquette501() {
  const livre = books.find(x => x.id === C433.id); if (!livre || !avec501(livre)) return;
  openModal(`${tete433('Étiquette du livre')}<div class="mbody" id="etq501"><p>${e433('Collez-la dans le livre avant de le prêter ou de l’offrir. Un téléphone qui la scanne ouvre sa carte, sans rien installer.')}</p>
    <div class="img304w" aria-live="polite"><span class="spin"></span></div>
    <label class="l" for="mot501">${e433('Un mot pour le prochain lecteur (facultatif)')}</label><textarea class="fld" id="mot501" rows="2" maxlength="${Q501.MOT}" data-no-i18n>${esc((lire433(livre).b.carte433 || {}).m || '')}</textarea>
    <p class="hint">${e433('Toute personne qui scanne l’étiquette lit ce mot : ni adresse, ni téléphone. Une étiquette déjà imprimée garde l’ancien mot.')}</p>
    <div class="btns"><button type="button" class="btn s" id="ret433">${e433('Retour')}</button><button type="button" class="btn s" id="garde501" disabled>${e433('Enregistrer')}</button>${natif463() ? '' : `<button type="button" class="btn g" id="imprime501" disabled>${e433('Imprimer')}</button>`}</div></div>`, 'sm');
  apercu501();
}
async function mot501(id, v) { const livre = books.find(x => x.id === id); if (!livre) return; pushUndo(t433('Mot de l’étiquette')); await ecrire433(livre, {m: coupe501(v, Q501.MOT)}); }
/* l'étiquette seule sur la feuille, à sa vraie taille ; le reste de la page est masqué pendant l'impression */
function fin501() { clearTimeout(Q501.t); document.documentElement.classList.remove('imp501'); const p = $('#feuille501'); if (p) p.remove(); }
async function imprime501() {
  if (!Q501.file) return; fin501(); const d = document.createElement('div'), i = new Image(); d.id = 'feuille501'; i.alt = ''; i.src = Q501.url; d.appendChild(i);
  try { await i.decode(); } catch (e) { return toast(t433('L’image n’a pas pu être créée.')); }
  document.body.appendChild(d); document.documentElement.classList.add('imp501'); Q501.t = setTimeout(fin501, 120000); window.print();   // Safari iPhone ne prévient pas toujours de la fin
}
addEventListener('afterprint', fin501);
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t) return;
  if (t.closest('#qr501')) return openEtiquette501();
  if (t.closest('#imprime501')) return imprime501();
  if (t.closest('#garde501') && Q501.file) { const f = Q501.file;
    if (peut433(f)) { try { await navigator.share({files: [f]}); return; } catch (x) { if (x && x.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = Q501.url; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }
});
/* le mot est enregistré en quittant le champ ; pendant la frappe, les boutons attendent la nouvelle étiquette */
document.addEventListener('input', e => { if (e.target && e.target.id === 'mot501') { Q501.n++; Q501.file = null; ['#imprime501', '#garde501'].forEach(s => { const b = $(s); if (b) b.disabled = true; }); clearTimeout(Q501.f); const v = e.target.value, id = C433.id; Q501.f = setTimeout(async () => { await mot501(id, v); apercu501(); }, 600); } });

(function () { const s = document.createElement('style'); s.id = 'css501'; s.textContent = `
.bas501{display:flex;gap:12px;align-items:flex-end;justify-content:space-between}.bas501>div{min-width:0;flex:1;align-self:flex-start}
.qr501{flex:none;width:116px;padding:0;background:none;border:0;color:#7a5720;font-weight:700;font-size:.8125rem;line-height:1.25;text-decoration:underline;cursor:pointer}
.im501{display:block;width:116px;height:116px;background:#fff;border:1px solid #c9a24b;border-radius:8px;overflow:hidden;margin-bottom:4px}.im501 img{display:block;width:100%;height:100%;image-rendering:pixelated}
.qr501:focus-visible{outline:3px solid #13213f;outline-offset:2px}
#etq501 .img304w img{width:100%;max-width:420px;height:auto;max-height:none}#etq501 .fld{font-size:1rem;resize:vertical}
#feuille501{display:none}
@media print{html.imp501,html.imp501 body{background:#fff!important;height:auto!important;overflow:visible!important}html.imp501 body>*{display:none!important}html.imp501 body>#feuille501{display:block!important}#feuille501 img{display:block;width:85mm;height:54mm}}
`; document.head.appendChild(s); })();
if (typeof sujet51 === 'function') sujet51('read', {k501: true, v: ['5.01'], t: 'Le QR code d’un livre', s: 'Une étiquette à coller avant de prêter ou d’offrir',
  kw: 'qr code etiquette imprimer coller preter offrir scanner carte identite passeport mot', steps: [
    {x: 'La carte d’identité d’un livre porte un QR code. Un téléphone qui le scanne ouvre la carte du livre, sans rien installer, et propose de découvrir LibraID.', prep: () => fiche51('#id433'), sel: ['#id433', '#drawer']},
    {x: 'Touchez le QR code : LibraID prépare une étiquette de 85 × 54 mm à imprimer, avec un mot pour le prochain lecteur si vous le souhaitez.'},
    {x: 'Le QR code contient le titre, l’auteur, l’éditeur, l’année, l’ISBN, le genre et ce mot. Ni prêt, ni note, ni nom de personne, et rien n’est gardé sur un serveur.'}]});
