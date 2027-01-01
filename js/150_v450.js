/* =====================================================================
   LibraID V4.50 – TRANCHES LUES SUR LA PHOTO D'ORIGINE
   Constat (V4.49) :
   - une photo d'iPhone (4032 px) était réduite à 2560 px à l'ajout, puis chaque tranche envoyée à l'IA à 460 px de haut au plus
     (mode rapide) : sur une BD fine, le titre n'avait plus que quelques pixels ;
   - « Identifier avec l'IA » relisait la copie gardée avec l'import (2200 px), donc la même image pauvre ;
   - une tranche rephotographiée n'était pas lue : l'IA recevait encore l'ancienne photo.
   Maintenant :
   1. ORIG450 garde une référence au fichier choisi (pas de copie en mémoire) tant que l'application est ouverte ;
   2. recognize() et readSlices() (js/06_demarrage.js) découpent les tranches envoyées à l'IA dans ce fichier (hd450) ;
      le découpage, lui, travaille toujours sur la photo de 2560 px ;
   3. livre non reconnu ou incertain : sa zone de la photo d'origine est gardée sur l'appareil (base LIBRAID_Tranches450, jamais
      synchronisée), pour une relecture nette ; elle est supprimée quand le livre est identifié ;
   4. « Photographier la tranche » pour tout livre à identifier ; la nouvelle photo est lue aussitôt.
   ===================================================================== */
'use strict';
const t450 = s => T28(s);
const MAX450 = 4032, LU450 = 1800;   // grand côté utilisé (une photo de 48 Mpx est ramenée à 12), hauteur des tranches envoyées
const ORIG450 = new Map();           // photo de travail (adresse data:) → fichier d'origine
function orig450(shot, f) { if (typeof shot !== 'string' || !f) return; ORIG450.set(shot, f); while (ORIG450.size > 24) ORIG450.delete(ORIG450.keys().next().value); }
/* photo d'origine décodée, seulement si elle est nettement plus fine que la photo de travail et de mêmes proportions */
async function natif450(shot, W, H) {
  const f = ORIG450.get(shot); if (!f) return null; let u = '';
  try { u = URL.createObjectURL(f); const im = await srcToImg(u), w = imgW(im), h = imgH(im);
    if (w < W * 1.15 || Math.abs(w / h - W / H) > .01 * W / H) return null;
    const k = MAX450 / Math.max(w, h); if (k > .95) return im;
    const [c, x] = canvasOf49(im, w * k, h * k); x.drawImage(im, 0, 0, c.width, c.height); return c;
  } catch (e) { return null; } finally { if (u) setTimeout(() => URL.revokeObjectURL(u), 60000); }
}
/* scan : image nette de chaque tranche, pour la lecture seulement */
async function nettes450(shot, S, W0, H0, versPhoto) {
  const im = await natif450(shot, W0, H0); if (!im) return 0;
  const kx = imgW(im) / W0, ky = imgH(im) / H0; let n = 0;
  for (const s of S) { try { s.hd450 = extractQuad(im, s.Qr.map(p => { const q = versPhoto ? versPhoto(p) : p; return [clamp(q[0], 0, W0) * kx, clamp(q[1], 0, H0) * ky]; }), LU450).crop; n++; } catch (e) {} if (n % 8 === 0) await sleep(0); }
  if (im.src) im.src = ''; else im.width = 0;   // mémoire de l'iPhone
  return n;
}

/* ---------- Zone d'origine gardée pour les livres à identifier ---------- */
const TR450 = {db: null, wait: Promise.resolve()};
function base450() {
  if (TR450.db) return Promise.resolve(TR450.db);
  return new Promise(res => { let r; try { r = indexedDB.open('LIBRAID_Tranches450', 1); } catch (e) { return res(null); }
    r.onupgradeneeded = () => r.result.createObjectStore('t'); r.onerror = () => res(null);
    r.onsuccess = () => { TR450.db = r.result; r.result.onversionchange = () => { r.result.close(); TR450.db = null; }; res(r.result); }; });
}
async function tr450(mode, f) { const db = await base450(); if (!db) return null;
  return new Promise(res => { try { const tx = db.transaction('t', mode), q = f(tx.objectStore('t')); tx.oncomplete = () => res(q ? q.result : null); tx.onerror = tx.onabort = () => res(null); } catch (e) { res(null); } }); }
const blob450 = (c, q) => new Promise(r => c.toBlob(r, 'image/jpeg', q));
const douteux450 = b => !!b && (b.unknown || !b.title || (conf84(b) != null && conf84(b) < .75));
/* L = [{b : livre, shot : photo de travail}] : à appeler une fois l'import et les livres enregistrés */
function garde450(L) {
  const P = new Map(); L.forEach(o => { if (o.b && o.b.srcRef && Array.isArray(o.b.quad) && douteux450(o.b) && ORIG450.has(o.shot)) { if (!P.has(o.shot)) P.set(o.shot, []); P.get(o.shot).push(o.b); } });
  if (!P.size) return TR450.wait;
  return TR450.wait = TR450.wait.then(async () => {
    for (const [shot, B] of P) { const d = await srcToImg(shot), im = await natif450(shot, imgW(d), imgH(d)); if (!im) continue; const W = imgW(im), H = imgH(im);
      for (const b of B) { const q = quadBox(b.quad), mx = Math.max(.01, (q.x1 - q.x0) * .6), my = (q.y1 - q.y0) * .05, r = [clamp(q.x0 - mx, 0, 1), clamp(q.y0 - my, 0, 1), clamp(q.x1 + mx, 0, 1), clamp(q.y1 + my, 0, 1)];
        const [c, x] = canvasOf49(im, (r[2] - r[0]) * W, (r[3] - r[1]) * H); x.drawImage(im, r[0] * W, r[1] * H, (r[2] - r[0]) * W, (r[3] - r[1]) * H, 0, 0, c.width, c.height);
        const v = await blob450(c, .92); c.width = 0; if (v) await tr450('readwrite', st => st.put({v, r, imp: b.srcRef.imp, pi: b.srcRef.pi || 0}, b.id)); await sleep(0); }
      if (im.src) im.src = ''; else im.width = 0; }
  }).catch(e => console.warn('LibraID V4.50 tranches', e));
}
/* image la plus nette connue de la tranche : {im, Q} (Q = null : photo de la tranche seule) ; null = photo de l'import */
async function nette450(b) {
  await Promise.race([TR450.wait, sleep(6000)]);
  const e = await tr450('readonly', st => st.get(b.id)); if (!e || !e.v) return null; let u = '';
  try { u = URL.createObjectURL(e.v);
    if (e.photo) return e.photo === sig449(b) && !b.coupe479 ? {im: await srcToImg(u), Q: null} : null;   // cadre refait depuis sur la photo d'étagère : c'est lui qui compte
    if (!b.srcRef || e.imp !== b.srcRef.imp || e.pi !== (b.srcRef.pi || 0) || !Array.isArray(b.quad)) return null;
    const [x0, y0, x1, y1] = e.r, m = .003; if (b.quad.some(p => p[0] < x0 - m || p[0] > x1 + m || p[1] < y0 - m || p[1] > y1 + m)) return null;   // cadre déplacé hors de la zone gardée
    const im = await srcToImg(u); return {im, Q: b.quad.map(p => [(p[0] - x0) / (x1 - x0) * imgW(im), (p[1] - y0) / (y1 - y0) * imgH(im)])};
  } catch (er) { return null; } finally { if (u) setTimeout(() => URL.revokeObjectURL(u), 60000); }
}
/* tranche rephotographiée (js/81_v321.js) */
async function photo450(b, im) {
  const k = Math.min(1, 3000 / Math.max(imgW(im), imgH(im))), [c, x] = canvasOf49(im, imgW(im) * k, imgH(im) * k); x.drawImage(im, 0, 0, c.width, c.height);
  const v = await blob450(c, .92); if (v) await tr450('readwrite', st => st.put({v, photo: sig449(b)}, b.id)); PREP365.delete(b.id);
  delete b.coupe479; b.spineQ450 = sig449(b);   // sur un autre appareil : la tranche enregistrée passe aussi avant l'ancienne photo d'étagère
}
/* ménage : livre supprimé ou identifié */
async function menage450() { const K = await tr450('readonly', st => st.getAllKeys()); if (!K || !K.length || !books.length) return 0;
  const D = K.filter(id => !douteux450(tous491('books').find(b => b.id === id))); if (D.length) await tr450('readwrite', st => { D.forEach(id => st.delete(id)); return null; }); return D.length; }
if (!navigator.webdriver) setTimeout(() => menage450().catch(() => {}), 45000);

/* ---------- « Photographier la tranche » pour tout livre à identifier ---------- */
ficheApres(function () {
  const b = books.find(x => x.id === NAV.cur), box = $('#dBody .spinebox'); if (!b || !box || !(b.unknown || !b.title) || $('#dBody #bSpine321')) return;
  const k = document.createElement('button'); k.type = 'button'; k.className = 'btn s sm'; k.id = 'bSpine321'; k.textContent = t450('Photographier la tranche');
  k.addEventListener('click', async () => { if (await prepareToolBook()) openSpine321(b); });
  const i = box.querySelector('#bIdent'); if (i) i.after(k); else box.append(k);
});

/* ---------- Aide « ? » ---------- */
if (typeof aide51 === 'function') aide51(function (T) {
  for (const h of T) for (const p of h.topics || []) if (p.k449 && !p.k450) { p.k450 = true; p.v = [...(p.v || []), '4.50']; p.kw += ' photo nette flou definition gros plan rephotographier';
    p.steps.push({x: 'Tranche trop petite ou floue sur la photo d’étagère : « Photographier la tranche » (liste Tranche). Prenez-la de près, bien éclairée, placez les 4 coins : LibraID lit aussitôt cette nouvelle photo.'},
      {x: 'Pour une étagère de livres fins, choisissez des photos déjà prises ou « une photo à la fois » : LibraID lit alors les titres sur la photo d’origine, en pleine définition. Deux photos de près valent mieux qu’une de loin.'}); }
});
