/* =====================================================================
   SCANIBOOK V2.70 – La flèche ↶ annule TOUT, depuis n'importe quelle page.
   Avant : ↶ (barre du bas de la pièce 3D) n'annulait que les DÉPLACEMENTS de livres.
   Maintenant : chaque geste qui modifie la bibliothèque devient une étape annulable :
   fiche modifiée, couverture / tranche / dos, détourage, redressement, séparation, livres
   ajoutés (scan, photo, ISBN, import), supprimés, déplacés, étagères, meubles, ambiances,
   séries, types, corbeille…
   Principe : un « journal » intercepte TOUTES les écritures de la base (IndexedDB « scanly »,
   magasins books / cases / imports / trash) au plus bas niveau (IDBObjectStore.put / add /
   delete / clear) et garde l'état AVANT de chaque fiche touchée. Les réglages qui font partie
   de la bibliothèque (univers et nuit généraux, séries, types) sont journalisés aussi.
   Un toucher / clic / touche du clavier = une étape (tout ce qu'il déclenche, même plus tard,
   comme la lecture IA, en fait partie, jusqu'au geste suivant).
   - ↶ annule l'étape, ↷ la rétablit ; Ctrl/Cmd+Z, Ctrl+Y, Cmd+Maj+Z au clavier.
   - Hors de la pièce 3D (fiche, outils, listes, paramètres, zoom 3D, iPhone couché…), la même
     flèche ↶ flotte en bas à gauche. V3.33 : seulement pendant 8 s après une modification ou une
     annulation (plus jamais au démarrage, sur l'aide ou pour une mise à jour automatique).
   - Mémoire bornée (V2.52) : 40 étapes et 6 Mo (20 étapes / 2,5 Mo en mode économie). Le
     journal survit au rechargement (base séparée « SCANLY_Undo70 », les clés existantes ne
     changent pas) et n'est jamais synchronisé. Une synchronisation reçue, une restauration ou
     « Vider la bibliothèque » le remettent à zéro (comme avant).
   - Les images encore utilisées par le journal ne sont pas effacées par le ménage des images.
   ===================================================================== */
const J70 = (() => {
  const STORES = ['books', 'cases', 'imports', 'trash'];
  const LSKEYS = ['scanly_theme', 'scanly_dusk', 'scanly_series', 'scanly_types', 'scanly_readers27', 'scanly_goal27', 'scanly_prof339'];
  const eco = () => document.documentElement.classList.contains('eco52');
  const MAXG = () => eco() ? 20 : 40, MAXB = () => eco() ? 2.5e6 : 6e6;
  const J = {undo: [], redo: [], cur: null, gest: null, armed: false, suspend: 0, busy: false, tus: new Map(), vol: 0, seq: Date.now(), idb: null, dirty: new Set(), gone: new Set()};
  const sizeOf = v => { if (v == null) return 4; try { return JSON.stringify(v).length; } catch (e) { return 1e5; } };
  const bytes = g => { let n = 200; g.ops.forEach(o => n += o.n || 0); return n; };

  /* V3.77 : une écriture automatique (tranche, dos, couverture… complétés en fond) ne fait taire le journal que pour SES livres.
     Avant, elle coupait tout le journal (J.suspend) : un geste fait au même moment ne pouvait plus être annulé. */
  J.tait = ids => [].concat(ids).forEach(id => J.tus.set(id, (J.tus.get(id) || 0) + 1));
  J.rend = ids => [].concat(ids).forEach(id => { const n = (J.tus.get(id) || 0) - 1; n > 0 ? J.tus.set(id, n) : J.tus.delete(id); });

  /* ---------- étapes ---------- */
  function newGroup(gs) {
    const actuel = gs === J.gest;
    const late = Date.now() - gs.at > 5000 && gs.lp < 2;
    const g = gs.g = {id: 'g' + (++J.seq), seq: J.seq, at: Date.now(), label: late ? 'Mise à jour automatique' : (gs.label || 'Modification'), lp: late ? 0 : gs.lp, ops: new Map()};
    if (J.redo.length) { J.redo.forEach(g => J.gone.add(g.id)); J.redo = []; }
    if (actuel) J.cur = g;
    const k = actuel || !J.cur ? -1 : J.undo.indexOf(J.cur); k < 0 ? J.undo.push(g) : J.undo.splice(k, 0, g); // écriture arrivée après le geste suivant : l'étape garde sa place
    trim(); return g;
  }
  /* gs : le geste en cours au moment de l'écriture (la lecture de l'état d'avant finit un peu plus tard) */
  function record(st, id, before, gs, cur) {
    gs = gs || J.gest || (J.gest = {at: Date.now(), label: '', lp: 0});
    const g = cur && J.undo.includes(cur) && cur || gs === J.gest && J.cur || gs.g && J.undo.includes(gs.g) && gs.g || newGroup(gs), k = st + '\u0001' + id;
    if (g.ops.has(k)) return;
    g.ops.set(k, {k, st, id, b: before === undefined ? null : before, n: sizeOf(before)});
    if (g.label !== 'Mise à jour automatique') flash(); // V3.33 : la flèche flottante ne se montre qu'après une vraie modification
    mark(g);
  }
  function mark(g) { J.dirty.add(g.id); save(); paint(); }
  function trim() {
    let total = 0; const keep = [];
    for (let i = J.undo.length - 1; i >= 0; i--) { const g = J.undo[i]; total += bytes(g); if (keep.length < MAXG() && (total <= MAXB() || !keep.length)) keep.unshift(g); else J.gone.add(g.id); }
    J.undo = keep;
  }
  function gesture(label, lp) {
    if (J.cur && !J.cur.ops.size) { J.undo = J.undo.filter(g => g !== J.cur); }
    J.cur = null; J.gest = {at: Date.now(), label: label || '', lp: lp || 0}; J.armed = true;
  }
  /* libellé fourni par l'application (pushUndo = 2, showUndo = 1) */
  function hint(label, lp) {
    if (!label) return;
    const g = J.cur && Date.now() - (J.gest ? J.gest.at : 0) < 120000 ? J.cur : null;
    if (g) { if (g.lp < lp) { g.label = label; g.lp = lp; mark(g); } }
    else if (J.gest && J.gest.lp < lp) { J.gest.label = label; J.gest.lp = lp; }
  }
  function labelOf(t) {
    if (!t || !t.closest) return '';
    if (t.closest('#drawer') && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return 'Modification de la fiche';
    const el = t.closest('button,[data-act],[data-theme],[data-cam],a,label,[role="button"],.book');
    if (!el) return '';
    let s = el.getAttribute('aria-label') || '';
    if (!s) s = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!s || s.length < 2 || /^[^\wÀ-ÿ]+$/.test(s)) s = el.title || s;
    s = s.replace(/[▾▴]/g, '').trim();
    return s.length > 42 ? s.slice(0, 40) + '…' : s;
  }

  /* ---------- interception des écritures (toutes, y compris les transactions directes) ---------- */
  const P = IDBObjectStore.prototype, oPut = P.put, oAdd = P.add, oDel = P.delete, oClear = P.clear, oGet = P.get, oGetAll = P.getAll;
  const watched = s => { try { return !s.transaction._j70 && s.transaction.db.name === 'scanly' && STORES.includes(s.name); } catch (e) { return false; } };
  const live = () => J.armed && !J.suspend && !J.busy && !(typeof SAFETY18 !== 'undefined' && SAFETY18.restoring);
  function before(store, key) { if (J.tus.has(key)) return;
    try { const st = store.name, gs = J.gest, cur = J.cur, r = oGet.call(store, key); J.vol++; r.onsuccess = () => { J.vol--; record(st, key, r.result, gs, cur); }; r.onerror = () => { J.vol--; }; } catch (e) {} }
  P.put = function (v, key) { if (live() && watched(this)) { const id = key !== undefined ? key : v && v[this.keyPath]; if (id != null) before(this, id); } return oPut.apply(this, arguments); };
  P.add = function (v, key) { if (live() && watched(this)) { const id = key !== undefined ? key : v && v[this.keyPath]; if (id != null) before(this, id); } return oAdd.apply(this, arguments); };
  P.delete = function (key) { if (live() && watched(this) && (typeof key === 'string' || typeof key === 'number')) before(this, key); return oDel.apply(this, arguments); };
  P.clear = function () { if (live() && watched(this)) { try { const st = this.name, kp = this.keyPath, r = oGetAll.call(this); r.onsuccess = () => (r.result || []).forEach(o => record(st, o[kp], o)); } catch (e) {} } return oClear.apply(this, arguments); };
  const SP = Storage.prototype, oSet = SP.setItem, oRem = SP.removeItem;
  SP.setItem = function (k, v) { if (this === localStorage && LSKEYS.includes(k) && live()) { const b = this.getItem(k); if (b !== String(v)) record('ls', k, b); } return oSet.apply(this, arguments); };
  SP.removeItem = function (k) { if (this === localStorage && LSKEYS.includes(k) && live()) { const b = this.getItem(k); if (b != null) record('ls', k, b); } return oRem.apply(this, arguments); };

  /* ---------- annuler / rétablir ---------- */
  function markSync() { try { SY.dirty = true; if (syncOn() && SY.auto) { clearTimeout(SY.timer); SY.timer = setTimeout(() => syncPush(), 20000); } } catch (e) {} }
  /* écrit l'état « b » de chaque fiche et renvoie l'étape inverse (l'état qu'elle avait) */
  async function apply(g) {
    const ops = [...g.ops.values()], dbo = ops.filter(o => o.st !== 'ls'), lso = ops.filter(o => o.st === 'ls'), inv = new Map();
    const stores = [...new Set(dbo.map(o => o.st))];
    if (stores.length) await new Promise((res, rej) => { try { SY.rev++; } catch (e) {} // V3.59 : comptée dès le début
      const t = DB.db.transaction(stores, 'readwrite'); t._j70 = true;
      dbo.forEach(o => { const s = t.objectStore(o.st), r = oGet.call(s, o.id);
        r.onsuccess = () => inv.set(o.k, {k: o.k, st: o.st, id: o.id, b: r.result === undefined ? null : r.result, n: sizeOf(r.result)});
        if (o.b == null) oDel.call(s, o.id); else oPut.call(s, o.b); });
      t.oncomplete = res; t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('Annulation impossible'));
    });
    J.busy = true;
    try { lso.forEach(o => { const cur = localStorage.getItem(o.id); inv.set(o.k, {k: o.k, st: 'ls', id: o.id, b: cur, n: sizeOf(cur)}); if (o.b == null) localStorage.removeItem(o.id); else localStorage.setItem(o.id, o.b); }); }
    finally { J.busy = false; }
    if (stores.length) markSync();
    await refresh(dbo, lso);
    const order = new Map(ops.map(o => [o.k, inv.get(o.k)]));
    return {id: 'g' + (++J.seq), seq: J.seq, at: Date.now(), label: g.label, lp: g.lp, ops: order};
  }
  /* met la mémoire et l'écran à jour, sans recharger toute la bibliothèque */
  async function refresh(dbo, lso) {
    const mem = {books: () => books, cases: () => cases, imports: () => imports};
    for (const st of Object.keys(mem)) {
      const list = dbo.filter(o => o.st === st); if (!list.length) continue;
      const keep = list.filter(o => o.b != null), res = keep.length ? await DB.resolve(keep.map(o => JSON.parse(JSON.stringify(o.b)))) : []; // copie : la mémoire ne doit jamais modifier le journal
      const arr = mem[st](), byId = new Map(keep.map((o, i) => [o.id, res[i]]));
      list.forEach(o => { const i = arr.findIndex(x => x.id === o.id), r = byId.get(o.id);
        if (!r) { if (i >= 0) arr.splice(i, 1); return; }
        if (i >= 0) { const x = arr[i]; Object.keys(x).forEach(k => delete x[k]); Object.assign(x, r); } else arr.push(r); });
      if (st === 'cases') arr.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    }
    try { [...SEL].forEach(id => { if (!books.some(b => b.id === id)) SEL.delete(id); }); } catch (e) {}
    if (lso.length) {
      try { SMETA = JSON.parse(localStorage.getItem('scanly_series') || '{}'); } catch (e) {}
      const th = localStorage.getItem('scanly_theme'); theme = THEMES[th] ? th : 'salon';
      try { CAM.dusk = localStorage.getItem('scanly_dusk') === '1'; } catch (e) {}
      try { if (typeof loadTypes20 === 'function') loadTypes20(); } catch (e) {}
    }
    try { if (curCase && curCase !== ALL && !cases.some(c => c.id === curCase)) { curCase = cases[0] ? cases[0].id : ALL; } } catch (e) {}
    try { rt = activeTheme(); applyTheme(); } catch (e) {}
    try { animateRender(renderAll); } catch (e) { renderAll(); } // V2.74 : renderAll redessine déjà la pièce (plus de 2e rendu)
    try { if ($('#drawer').classList.contains('on') && NAV.cur) { if (books.some(b => b.id === NAV.cur)) openBook(NAV.cur, false, true); else closeDrawer(); } } catch (e) {}
    try { if (typeof loadTrash === 'function' && $('#modal').classList.contains('on') && $('#mbox [id^="tr"]')) loadTrash(); } catch (e) {}
  }
  let running = null;
  async function step(de, vers, done) { // noms des deux piles : trim() remplace le tableau J.undo pendant l'attente
    await ready; if (running) await running.catch(() => {});
    for (let i = 0; J.vol > 0 && i < 100; i++) await new Promise(r => setTimeout(r, 20)); // V3.77 : appareil lent, l'étape est encore en train de s'écrire
    gesture('', 0); J.cur = null;
    const g = J[de].pop(); if (!g) { paint(); return null; }
    let p; running = p = (async () => { const inv = await apply(g); J.gone.add(g.id); J[vers].push(inv); J.dirty.add(inv.id); return inv; })();
    try { const inv = await p; flash(0, de === 'undo' ? 'r' : 'u'); save(); paint(); done(inv); return inv; }
    catch (e) { console.warn('LibraID V2.70', e); J[de].push(g); paint(); toast('Annulation impossible : ' + (e && e.message || e)); return null; }
    finally { running = null; }
  }
  const undo70 = () => step('undo', 'redo', g => toastDone('↶ Annulé : ' + g.label, '↷ Rétablir', redo70));
  const redo70 = () => step('redo', 'undo', g => toastDone('↷ Rétabli : ' + g.label, '↶ Annuler', undo70));
  function toastDone(txt, btn, fn) {
    const u = $('#undo'), b = $('#undoBtn'); if (!u || !b) return toast(txt);
    $('#undoTxt').textContent = txt; b.textContent = btn; u.classList.add('on');
    b.onclick = async () => { u.classList.remove('on'); await fn(); };
    clearTimeout(showUndo._t); showUndo._t = setTimeout(() => u.classList.remove('on'), 6000);
  }
  function reset() { J.undo.concat(J.redo).forEach(g => J.gone.add(g.id)); J.undo = []; J.redo = []; J.cur = null; save(); paint(); }

  /* ---------- conservation sur l'appareil (base séparée, jamais synchronisée) ---------- */
  let ready = new Promise(res => {
    let r; try { r = indexedDB.open('SCANLY_Undo70', 1); } catch (e) { return res(); }
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('g')) r.result.createObjectStore('g', {keyPath: 'id'}); };
    r.onerror = () => res();
    r.onsuccess = () => { J.idb = r.result; r.result.onversionchange = () => r.result.close(); try { const q = J.idb.transaction('g').objectStore('g').getAll();
        q.onsuccess = () => { (q.result || []).sort((a, b) => a.seq - b.seq).forEach(x => { const g = {id: x.id, seq: x.seq, at: x.at, label: x.label, lp: x.lp || 0, ops: new Map((x.ops || []).map(o => [o.k, o]))};
            (x.kind === 'r' ? J.redo : J.undo).unshift(g); J.seq = Math.max(J.seq, x.seq); });
          J.undo.sort((a, b) => a.seq - b.seq); J.redo.sort((a, b) => a.seq - b.seq); trim(); paint(); res(); };
        q.onerror = () => res(); } catch (e) { res(); } };
  });
  let saveT = 0;
  function save() { clearTimeout(saveT); saveT = setTimeout(flush, 700); }
  function flush() {
    if (!J.idb) return; const kept = new Map(); J.undo.forEach(g => kept.set(g.id, ['u', g])); J.redo.forEach(g => kept.set(g.id, ['r', g]));
    const put = [...J.dirty].filter(id => kept.has(id)), del = [...J.gone].filter(id => !kept.has(id)); J.dirty.clear(); J.gone.clear();
    if (!put.length && !del.length) return;
    try { const t = J.idb.transaction('g', 'readwrite'), s = t.objectStore('g');
      del.forEach(id => s.delete(id));
      put.forEach(id => { const [kind, g] = kept.get(id); s.put({id: g.id, seq: g.seq, at: g.at, label: g.label, lp: g.lp, kind, ops: [...g.ops.values()]}); });
      t.onerror = e => { e.preventDefault && e.preventDefault(); console.warn('LibraID V2.70 : journal non conservé', t.error); };
    } catch (e) { console.warn('LibraID V2.70', e); }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { clearTimeout(saveT); flush(); } });

  /* ---------- la flèche ↶ (barre de la pièce 3D) et sa copie flottante ailleurs ---------- */
  let fab = null, paintT = 0;
  function makeFab() {
    if (fab || !document.body) return fab;
    fab = document.createElement('div'); fab.id = 'undo70'; fab.className = 'undo70';
    fab.innerHTML = '<button type="button" id="fUndo70" aria-label="Annuler">↶<span class="l333"></span></button><button type="button" id="fRedo70" aria-label="Rétablir">↷<span class="l333"></span></button>';
    document.body.appendChild(fab);
    fab.querySelector('#fUndo70').onclick = e => { e.stopPropagation(); undo70(); };
    fab.querySelector('#fRedo70').onclick = e => { e.stopPropagation(); redo70(); };
    return fab;
  }
  function barVisible() {
    const b = $('#bUndo'); if (!b) return false;
    const r = b.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight) return false;
    const pe = fab ? fab.style.pointerEvents : ''; if (fab) fab.style.pointerEvents = 'none'; // V3.34 : la pastille elle-même ne doit pas cacher la barre
    const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (fab) fab.style.pointerEvents = pe;
    return !!el && (el === b || b.contains(el));
  }
  /* ne jamais cacher un bouton (ex. « Enregistrer » en bas de la fiche) : la flèche remonte d'un cran */
  const HIT = 'button,a,input,select,textarea,label,[role="button"],[data-act],.book,.bk,.vol,[data-open],[data-addwish],[data-id],.cover,#camBar,[role="toolbar"],[role="dialog"],.nudge326'; // V3.34 : couvertures, tomes, barres
  function dodge(f) {
    f.style.bottom = ''; const b0 = parseFloat(getComputedStyle(f).bottom) || 20; f.style.pointerEvents = 'none';
    try { for (let k = 0, b = b0; k < 9; k++, b += 52) { f.style.bottom = b + 'px'; const r = f.getBoundingClientRect(); if (r.top < 60) break;
        const pts = []; for (const fx of [.04, .27, .5, .73, .96]) for (const fy of [.1, .5, .9]) pts.push([r.left + r.width * fx, r.top + r.height * fy]); // V3.34 : 15 points
        const t = $('#toast'), m = t && t.classList.contains('on') ? t.getBoundingClientRect() : null;   // V4.71 : ne couvre pas non plus le message affiché
        if (m && r.left < m.right && r.right > m.left && r.top < m.bottom && r.bottom > m.top) continue;
        if (!pts.some(([x, y]) => { const el = document.elementFromPoint(x, y); return el && el.closest(HIT); })) return; }
      f.style.bottom = ''; } finally { f.style.pointerEvents = ''; }
  }
  /* fiche ouverte : la flèche se range dans l'en-tête, à gauche des flèches ‹ › de navigation */
  function inHead(f) {
    const fin = $('#modal.on #fin375'); // V3.75 : « Ranger ma pile », à gauche de « Terminé »
    if (fin) { f.classList.add('head70'); const r = fin.getBoundingClientRect(), q = f.getBoundingClientRect(); Object.assign(f.style, {bottom: 'auto', right: 'auto', left: Math.round(r.left - q.width - 8) + 'px', top: Math.round(r.top + (r.height - q.height) / 2) + 'px'}); return true; }
    const d = $('#drawer'), nav = $('#dNav'), h = d && d.querySelector('.dhead'); if (!d || !d.classList.contains('on') || !h) return false;
    const hr = h.getBoundingClientRect(); if (hr.height < 30 || hr.top < 0 || hr.bottom > innerHeight) return false;
    const ref = nav && nav.getBoundingClientRect().width > 0 ? nav.getBoundingClientRect() : ($('#dClose') || h).getBoundingClientRect();
    f.classList.add('head70'); const w = f.getBoundingClientRect().width;
    const left = ref.left - w - 8, title = $('#dTitle'); if (title) { const tr = title.getBoundingClientRect(); if (left < tr.left + 40) { f.classList.remove('head70'); return false; } }
    f.style.bottom = 'auto'; f.style.right = 'auto'; f.style.left = Math.round(left) + 'px'; f.style.top = Math.round(hr.top + (hr.height - f.getBoundingClientRect().height) / 2) + 'px';
    return true;
  }
  /* V3.33 : hors de la pièce 3D, la flèche n'apparaît que FLASH_MS après une modification (ou une annulation), jamais au démarrage */
  let flashT = 0;
  function flash(ms, kind) { J.kind = kind || 'u'; J.flash = Date.now() + (ms || J.FLASH_MS); clearTimeout(flashT); flashT = setTimeout(paint, J.flash - Date.now() + 60); }
  J.FLASH_MS = 8000; J.flash = 0;
  /* V3.34 : un libellé vague (« Modification ») est remplacé par ce qui a vraiment changé : « Germinal », « 3 livres »… */
  function lbl334(g) {
    const L = g && g.label || '';
    if (L && !/^Modification( de la fiche)?$/.test(L)) return L;
    const ids = [], cs = []; g.ops.forEach(o => { if (o.st === 'books') ids.push(o.id); else if (o.st === 'cases') cs.push(o.id); });
    const tt = id => { const b = (typeof books !== 'undefined' && books.find(x => x.id === id)) || (g.ops.get('books\u0001' + id) || {}).b; return b ? (typeof dispTitle === 'function' ? dispTitle(b) : b.title) || '' : ''; };
    if (ids.length === 1 && tt(ids[0])) return '« ' + tt(ids[0]) + ' »';
    if (ids.length > 1) return ids.length + ' livres';
    if (cs.length) { const c = typeof cases !== 'undefined' && cases.find(x => x.id === cs[0]); return c ? 'meuble « ' + c.name + ' »' : 'meuble'; }
    return L || 'Modification';
  }
  function paint() { cancelAnimationFrame(paintT); paintT = requestAnimationFrame(paintNow); }
  function paintNow() {
    const lu = J.undo[J.undo.length - 1], lr = J.redo[J.redo.length - 1];
    const u = $('#bUndo'), r = $('#bRedo');
    if (u) { u.disabled = !lu; u.title = lu ? 'Annuler : ' + lbl334(lu) + ' (Ctrl+Z)' : 'Rien à annuler'; u.setAttribute('aria-label', u.title); }
    if (r) { r.disabled = !lr; r.title = lr ? 'Rétablir : ' + lbl334(lr) + ' (Ctrl+Y)' : 'Rien à rétablir'; r.setAttribute('aria-label', r.title); }
    const f = makeFab(); if (!f) return;
    const show = !!(lu || lr) && Date.now() < J.flash && !barVisible() && !($('#help51') && $('#help51').classList.contains('on'));
    const fu = f.querySelector('#fUndo70'), fr = f.querySelector('#fRedo70');
    fu.disabled = !lu; fu.title = lu ? 'Annuler : ' + lbl334(lu) : 'Rien à annuler';
    fr.hidden = !lr; fr.title = lr ? 'Rétablir : ' + lbl334(lr) : '';
    /* V3.33 : la pastille dit ce qu'elle annule (ou rétablit, juste après une annulation) ; écrit AVANT dodge (largeur) */
    const cut = t => t.length > 28 ? t.slice(0, 27) + '…' : t;
    fu.querySelector('.l333').textContent = show && J.kind !== 'r' && lu ? 'Annuler : ' + cut(lbl334(lu)) : '';
    fr.querySelector('.l333').textContent = show && J.kind === 'r' && lr ? 'Rétablir : ' + cut(lbl334(lr)) : '';
    f.classList.toggle('on', show);
    f.classList.remove('head70'); f.style.top = f.style.left = f.style.right = '';
    if (show && !inHead(f)) dodge(f); else if (!show) f.style.bottom = '';
    clearTimeout(paintNow.t); if (show) paintNow.t = setTimeout(paint, 700); // V3.33 : un message peut apparaître sous la pastille pendant ses 8 s
  }

  /* ---------- gestes : un geste = une étape ---------- */
  let lastKeyEl = null;
  document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('#undo70,#bUndo,#bRedo,#undoBtn')) return; lastKeyEl = null; gesture(labelOf(e.target), 0); }, true);
  document.addEventListener('keydown', e => {
    if (['Shift', 'Control', 'Meta', 'Alt', 'CapsLock'].includes(e.key)) return;
    if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key)) return;
    const t = e.target; if (t === lastKeyEl && /INPUT|TEXTAREA/.test(t.tagName)) return; // taper un mot = une seule étape
    lastKeyEl = t; gesture(labelOf(t) || (t && t.closest && t.closest('#drawer') ? 'Modification de la fiche' : ''), 0);
  }, true);
  ['click', 'pointerup', 'resize', 'orientationchange'].forEach(ev => window.addEventListener(ev, () => setTimeout(paint, 380), true));
  let scrT = 0; window.addEventListener('scroll', () => { if (!fab || !fab.classList.contains('on')) return; clearTimeout(scrT); scrT = setTimeout(paint, 200); }, {capture: true, passive: true});
  function observe() {
    const mo = new MutationObserver(() => { paint(); clearTimeout(observe.t); observe.t = setTimeout(paint, 450); }); // après l'animation d'ouverture
    ['#modal', '#drawer', '#help51', '#zoom55', '#v-lib'].forEach(s => { const el = $(s); if (el) mo.observe(el, {attributes: true, attributeFilter: ['class', 'style']}); });
    mo.observe(document.documentElement, {attributes: true, attributeFilter: ['class']});
    mo.observe(document.body, {attributes: true, attributeFilter: ['class']});
    paint();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(observe, 0)); else setTimeout(observe, 0);

  return {J, undo: undo70, redo: redo70, hint, reset, ready, paint, gesture, flash,
    /* V4.91 : une étape d'avant ne doit pas défaire en silence « masquer aux enfants » */
    garde491(c) { J.undo.concat(J.redo).forEach(g => g.ops.forEach(o => { if (o.st !== 'cases' || o.id !== c.id || !o.b) return; for (const k of ['cache491', 'etag491']) if (c[k]) o.b[k] = c[k]; else delete o.b[k]; mark(g); })); },
    can: () => J.undo.length > 0,
    refs() { const s = new Set(); J.undo.concat(J.redo).forEach(g => g.ops.forEach(o => { if (o.st !== 'ls') collectRefs(o.b, s); })); return s; }};
})();

/* ---------- branchement sur l'existant : la même flèche, les mêmes raccourcis ---------- */
undo = function () { return J70.undo(); };
redo = function () { return J70.redo(); };
pushUndo = function (label) { J70.hint(label, 2); };
updUndoBtns = function () { J70.paint(); };
{ // anciens appels « UNDO.stack.push({label…}) » : donnent juste le nom de l'étape
  const fake = () => { const a = []; a.__j70 = true; a.push = function () { [...arguments].forEach(e => e && e.label && J70.hint(e.label, 2)); return 0; }; return a; };
  UNDO.stack = fake(); UNDO.redo = [];
  persistUndo = function () {
    // une restauration, une synchro reçue ou « Vider la bibliothèque » remettent l'historique à zéro (comme avant)
    if (!UNDO.stack.__j70) { if (!UNDO.stack.length && !(UNDO.redo || []).length) J70.reset(); else UNDO.stack.forEach(e => e && e.label && J70.hint(e.label, 2)); UNDO.stack = fake(); }
    UNDO.redo = []; J70.paint(); };
  try { localStorage.removeItem('scanly_undo'); } catch (e) {} // ancien historique (déplacements seulement)
}
if (typeof showUndo === 'function') {
  const showBefore70 = showUndo;
  showUndo = function (txt, fn) {
    J70.hint(txt, 1); const b = $('#undoBtn'); if (b) b.textContent = '↶ Annuler';
    return showBefore70.call(this, txt, J70.can() ? undefined : fn);
  };
}
/* une synchronisation reçue remplace toute la bibliothèque : pas d'annulation de ce remplacement */
{ const o = DB.replaceAll.bind(DB); DB.replaceAll = async function () { J70.J.suspend++; try { return await o(...arguments); } finally { J70.J.suspend--; J70.reset(); } }; }
{ const o = DB.migrateImgs.bind(DB); DB.migrateImgs = async function () { J70.J.suspend++; try { return await o(...arguments); } finally { J70.J.suspend--; } }; }
/* le ménage des images garde celles dont le journal a besoin */
{ const o = DB.gcImgs.bind(DB); DB.gcImgs = async function (extra) { await J70.ready; const s = J70.refs(); (extra ? [...extra] : []).forEach(h => s.add(h)); return o(s); }; }

{ const st = document.createElement('style'); st.id = 'v270css';
  st.textContent = `.undo70{position:fixed;z-index:1160;left:12px;left:max(12px,env(safe-area-inset-left));bottom:20px;bottom:calc(20px + env(safe-area-inset-bottom));display:none;gap:6px;
  padding:4px;border-radius:26px;background:rgba(11,31,68,.88);border:1px solid rgba(212,175,124,.55);box-shadow:0 6px 18px rgba(0,0,0,.3);-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.undo70.on{display:flex}
.undo70 button{width:44px;height:44px;border-radius:22px;border:0;background:transparent;color:var(--gold,#d4af7c);font-size:1.5rem;line-height:1;cursor:pointer;padding:0;touch-action:manipulation}
.undo70 button[hidden]{display:none}
.undo70 .l333:empty{display:none}.undo70 .l333{font:600 .8438rem var(--fB,system-ui);margin-left:6px;white-space:nowrap}
.undo70 button:has(.l333:not(:empty)){width:auto;padding:0 14px 0 10px}.undo70.head70 .l333{display:none}.undo70.head70 button{width:36px!important;padding:0!important}
.undo70.head70{padding:1px;box-shadow:none}.undo70.head70 button{width:36px;height:36px;font-size:1.25rem}
.undo70 button:disabled{opacity:.35;cursor:default}
.undo70 button:not(:disabled):active{background:rgba(212,175,124,.22)}
@media (max-width:760px){.undo70{bottom:calc(84px + env(safe-area-inset-bottom))}}
html.c53 .undo70,html.p53 .undo70{bottom:calc(14px + env(safe-area-inset-bottom))}
@media (max-height:500px) and (orientation:landscape){.undo70{bottom:calc(8px + env(safe-area-inset-bottom));left:auto;right:max(64px,calc(env(safe-area-inset-right) + 64px))}.undo70 button{width:40px;height:40px;font-size:1.3125rem}}`;
  document.head.appendChild(st); }

/* ---------- Aide (V2.61 : chaque version est expliquée) ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    const u = all.find(p => /^annuler retablir/.test(p.kw || ''));
    if (u && !u.s70) {
      u.s70 = true; u.t = 'Annuler n’importe quelle action'; u.s = '↶ ↷ depuis toutes les pages';
      u.kw = 'annuler retablir erreur origine photo retour fleche ctrl z tout action supprime modifie ajoute fiche outil';
      u.steps = [
        {x: '↶ annule la dernière action, quelle qu’elle soit : fiche modifiée, couverture ou tranche changée, détourage, séparation, livres ajoutés, supprimés ou déplacés, étagère, meuble, ambiance… Touchez-la plusieurs fois pour remonter plus loin. ↷ rétablit ce que vous venez d’annuler.', sel: ['#bUndo', '#camBar']},
        {x: 'Ailleurs que dans la pièce (fiche d’un livre, outils, listes, paramètres, zoom 3D), une pastille « ↶ Annuler : … » apparaît en bas à gauche pendant 8 secondes après chaque modification, puis disparaît. Au clavier : Ctrl+Z (Cmd+Z sur Mac), Ctrl+Y ou Cmd+Maj+Z pour rétablir.', prep: () => J70.paint(), sel: ['#undo70.on', '#bUndo']},
        {x: 'Les 40 dernières actions sont gardées sur cet appareil, même après avoir fermé l’application (20 en mode économie). « Remettre comme sur les photos » (Paramètres › Bibliothèque) remet en plus chaque livre à sa place d’origine.', sel: ['#bUndo', '#camBar']}];
      u.v = [...new Set([...(u.v || []), '2.70'])];
    }
    return T;
  });
}
/* ---------- Visite guidée ---------- */
if (typeof steps41 === 'function') {
  visite41(function (S41) {
    const S = S41, d = S.find(s => s.t === 'Annuler, zoomer, ranger');
    if (d) d.x = '↶ annule n’importe quelle action (fiche, outils, ajout, suppression, déplacement, ambiance…), ↷ la rétablit. Hors de la pièce, la même flèche apparaît en bas à gauche. « Comme sur les photos » remet chaque livre à sa place d’origine.';
    return S;
  });
}
