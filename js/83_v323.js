/* =====================================================================
   SCANIBOOK V3.23
   1. Genre = liste de choix modifiable comme Type (GENRES, js/01_base.js ; gestion openGenres323 dans
      js/08_tactile_et_v2.js ; #eGenre devient un <select>, « ✎ Gérer les genres »). Synchronisée et sauvegardée.
   2. La pastille « Photographier : le dos · la tranche » sous le livre 3D de la fiche est supprimée
      (js/81_v321.js) : « Photographier la tranche » est dans le menu Tranche du livre, le dos dans Couverture.
   3. Format du livre (b.format323 : '' papier, 'numerique', 'audio') : champ Format de la fiche (Identification),
      badge dans la fiche, icône 📱/🎧 au catalogue et en liste, filtre Filtres › Format, action « Format… » de la
      barre de sélection. Un meuble nommé « digital / numérique / Kindle / ebook / liseuse / audio » : proposition
      unique de marquer ses livres, puis les livres ajoutés dans ce meuble prennent ce format.
   4. Taille 3D : numérique = taille standard du type ; même hauteur pour les tomes d'une série (bookDims,
      js/02_piece.js) ; tranches dessinées redessinées à la bonne forme (RG323).
   5. Résumé manquant après un ajout par ISBN : recherche web aussi quand seul le résumé manque (js/82_v322.js),
      et rattrapage en arrière-plan des livres ajoutés récemment (DESC323).
   Ce fichier ne garde que ce qui est nouveau (changement de format en lot, meubles numériques) et l'aide.
   ===================================================================== */
'use strict';
const FMT323 = {
  ASKED: 'scanly_fmt323ask', AUTO: 'scanly_fmt323auto',
  re: /digit|num[ée]ri|kindle|kobo|e-?book|liseuse|audio/i,
  kindOf(c) { return c && this.re.test(c.name || '') ? (/audio/i.test(c.name) ? 'audio' : 'numerique') : ''; },
  get(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } },
  set(k, o) { localStorage.setItem(k, JSON.stringify(o)); try { SY.dirty = true; } catch (e) {} },
  autoFor(caseId) { const a = this.get(this.AUTO); return caseId && a[caseId] || ''; }
};
function fmtName323(v) { const f = FORMATS323.find(x => (x[0] || 'papier') === (v || 'papier')); return f ? f[1] : v; }

/* Changer le format de plusieurs livres (barre de sélection, proposition du meuble) */
async function setFormat323(ids, v) {
  const val = v === 'papier' ? '' : v, set = new Set(ids), L = books.filter(b => set.has(b.id) && (b.format323 || '') !== val);
  if (!L.length) { toast(T28('Format déjà à jour')); return 0; }
  try { pushUndo(`Format ${fmtName323(v)} (${L.length})`); } catch (e) {}
  L.forEach(b => { b.format323 = val; b.updatedAt = Date.now(); }); await DB.putMany('books', L);
  toast(`${L.length} ${T28('livre(s) :')} ${T28(fmtName323(v))}`); renderAll(); return L.length;
}

/* Meuble « Livres digitaux » : proposé une fois par meuble */
async function proposeDigital323(force) {
  const asked = FMT323.get(FMT323.ASKED);
  for (const c of cases) {
    const kind = FMT323.kindOf(c); if (!kind || (asked[c.id] && !force)) continue;
    const L = books.filter(b => !b.wish && b.caseId === c.id && !b.format323); asked[c.id] = 1; FMT323.set(FMT323.ASKED, asked);
    if (!L.length) continue;
    const ok = await ask312(`${T28('Le meuble')} « ${c.name} » ${T28('contient')} ${L.length} ${T28('livre(s) sans format.')}\n${T28('Les marquer comme')} « ${T28(fmtName323(kind))} » ? ${T28('Vous pourrez ensuite les filtrer (Filtres › Format) et les livres ajoutés dans ce meuble prendront ce format.')}`, {ok: T28('Marquer'), cancel: T28('Plus tard')});
    if (ok) { const a = FMT323.get(FMT323.AUTO); a[c.id] = kind; FMT323.set(FMT323.AUTO, a); await setFormat323(L.map(b => b.id), kind); }
  }
}
{ const boot = () => { if (typeof books !== 'undefined' && books.length && typeof cases !== 'undefined' && DB.db) setTimeout(() => proposeDigital323().catch(e => console.warn('ScaniBook V3.23', e)), navigator.webdriver && !window.FMT323_FORCE ? 3600000 : 4000); else setTimeout(boot, 2500); };
  setTimeout(boot, 2500); }

/* Livre ajouté (ou déplacé) dans un meuble marqué numérique / audio : il prend ce format s'il n'en a jamais eu */
if (typeof DB !== 'undefined' && DB.putMany) {
  const put0 = DB.putMany;
  DB.putMany = function (store, list) {
    try { if (store === 'books' && Array.isArray(list)) for (const b of list) if (b && b.format323 == null && !b.wish) { const k = FMT323.autoFor(b.caseId); if (k) b.format323 = k; } } catch (e) {}
    return put0.apply(this, arguments);
  };
}

/* ---------- Livres numériques et séries : tranche dessinée à la bonne forme ----------
   bookDims (js/02_piece.js) donne aux livres numériques la taille standard de leur type et à tous les tomes d'une série
   la même hauteur. Une tranche DESSINÉE (V3.21, jamais une photo) dont la forme ne correspond plus (b.dim323) est
   redessinée, sans étirement, avec le même style de texte. */
const RG323 = {busy: false, timer: 0,
  list() { SH323 = null; return books.filter(b => !b.wish && isGen321(b) && (digital323(b) || b.series) && b.dim323 !== dimKey323(b)); },
  async run() {
    if (this.busy || typeof gen321 !== 'function' || !SP321.on()) return 0; this.busy = true; let n = 0;
    try { for (const b0 of this.list()) { const b = books.find(x => x.id === b0.id); if (!b || !isGen321(b)) continue;
        try { const r = await gen321(b); if (!r || !r.data || !(await sure321(b))) continue;
          b.spineImg = r.data; b.spineGen321 = fp321(r.data); b.dim323 = dimKey323(b);
          const J = typeof J70 !== 'undefined' ? J70.J : null; if (J) J.tait(b.id);
          try { b.updatedAt = Date.now(); await DB.put('books', b); } finally { if (J) J.rend(b.id); } n++;
        } catch (e) { console.warn('ScaniBook V3.23 tranche', e); }
        await new Promise(r => setTimeout(r, 120)); }
    } finally { this.busy = false; }
    if (n) try { renderRoom(); } catch (e) {}
    return n;
  },
  schedule(ms = 1500) { if (navigator.webdriver && !window.RG323_FORCE) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.run(), ms); }};
{ const go = () => { if (typeof books !== 'undefined' && books.length && DB.db) RG323.schedule(6000); else setTimeout(go, 3000); };
  setTimeout(go, 3000); }

/* ---------- Résumé manquant (cas réel : « Le réveil », ISBN 2490630563, livres Kindle ajoutés par ISBN) ----------
   La notice ISBN avait titre, auteur, année, pages mais pas de résumé : V3.22 ne lançait la recherche web que si
   2 champs importants manquaient. Corrigé dans complete322 (js/82_v322.js). Ici : les livres déjà ajoutés (ISBN,
   sans résumé, ajoutés depuis moins de 30 jours) sont complétés en arrière-plan par la recherche web (webFill80),
   un par un, 12 au plus par ouverture, jamais deux fois en 20 jours. Réglage = celui de l'ajout par ISBN (V3.22). */
const DESC323 = {MAX: 12, DAY: 86400000, running: false,
  todo() { const now = Date.now(); return books.filter(b => !b.wish && b.title && b.isbn && !b.description && now - (+b.addedAt || 0) < 30 * this.DAY && !(b.web80 && now - b.web80 < 20 * this.DAY) && !(b.desc323 && now - b.desc323 < 20 * this.DAY)).sort((a, b) => (+b.addedAt || 0) - (+a.addedAt || 0)); },
  async run() {
    if (this.running || !cfg.key || typeof webFill80 !== 'function' || (typeof ISBN322 !== 'undefined' && !ISBN322.on())) return 0;
    this.running = true; let n = 0;
    try { for (const b0 of this.todo().slice(0, this.MAX)) {
        const b = books.find(x => x.id === b0.id); if (!b || b.description) continue;
        b.desc323 = Date.now();
        try { const got = await webFill80(b); if (Array.isArray(got) && got.includes('résumé')) n++; else await saveBook(b); } catch (e) { if (/quota|429/i.test(e.message || '')) break; }
        if (NAV.cur === b.id && $('#drawer.on') && !bookDirty && n) { try { openBook(b.id, false, true); } catch (e) {} }
        await new Promise(r => setTimeout(r, 4000)); }
    } finally { this.running = false; }
    if (n) { toast(`${n} ${T28('résumé(s) ajouté(s)')}`); try { renderAll(); } catch (e) {} }
    return n;
  }};
{ const go = () => { if (typeof books !== 'undefined' && books.length && DB.db) setTimeout(() => IA.inBg(() => DESC323.run()).catch(e => console.warn('ScaniBook V3.23 résumé', e)), navigator.webdriver && !window.DESC323_FORCE ? 3600000 : 25000); else setTimeout(go, 3000); };
  setTimeout(go, 3000); }

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    const fiche323 = async full => { const b = books.find(x => !x.wish) || books[0]; if (!b || typeof openBook !== 'function') return;
      if (full && F312.simple) { H51.fiche312 = localStorage.getItem('scanly_fiche312') || 'simple'; localStorage.setItem('scanly_fiche312', 'full'); apply312(); } // V3.74 : le temps de l'étape (closeOpened51 remet le choix du lecteur)
      if (full && typeof RD327 !== 'undefined') RD327.edit = b.id; // V3.74 : la fiche s'ouvre sur ses champs (sinon mode lecture, sans la liste)
      openBook(b.id); await new Promise(r => setTimeout(r, 600));
      const s = document.querySelector('#dBody details.fsec20[data-sec=edit78]'); if (full && s) { s.open = true; s.querySelector('#eGenre')?.scrollIntoView({block: 'center'}); await new Promise(r => setTimeout(r, 200)); } };
    const th = T.find(t => t.k === 'order') || T[0];
    if (!all.some(p => p.k323)) {
      th.topics.unshift({k323: true, v: ['3.23'], t: 'Livres numériques et audio', s: 'Format papier, numérique (Kindle…) ou audio',
        kw: 'numerique digital kindle kobo ebook liseuse audio livre audio format papier filtre filtrer',
        steps: [
          {x: 'Dans la fiche, le champ « Format » (Identification) indique si le livre est papier, numérique (Kindle, Kobo, liseuse…) ou audio. Une icône (téléphone ou casque) apparaît dans la fiche, au catalogue et dans la liste.', prep: () => fiche323(false), sel: ['#dBody #eFormat323', '#dBody']},
          {x: 'Pour en changer plusieurs d’un coup : Outils › Sélection, touchez les livres (ou « Tout le meuble »), puis « Format… ». Un meuble nommé « Livres digitaux », « Kindle »… est proposé une fois : ses livres et ceux que vous y ajoutez prennent ce format.', prep: () => { try { closeDrawer(); } catch (e) {} }, sel: '#camBar'},
          {x: 'Dans la pièce, un livre numérique ou audio a la taille standard de son type (roman, BD, manga) et sa tranche est dessinée dans le même style que les autres. Les tomes d’une même série ont tous la même hauteur.', prep: () => { try { closeDrawer(); } catch (e) {} }, sel: ['#unit .book', '#viewport']},
          {x: 'Filtres › « Format » montre seulement les livres papier, numériques ou audio, dans la pièce, le catalogue et la liste.', prep: () => { try { closeDrawer(); } catch (e) {} }, sel: ['#filtersOpen19', '.toolbar']}]});
      th.topics.unshift({k323g: true, v: ['3.23'], t: 'Genres du livre', s: 'Liste de choix modifiable, comme les types',
        kw: 'genre genres liste choix policier fantasy science fiction renommer ajouter fusionner gerer',
        steps: [
          {x: 'Dans la fiche, « Afficher toute la fiche » › « Édition et classement » : le Genre se choisit dans une liste (Policier, Fantasy, Science-fiction…). « ＋ Nouveau genre… » en ajoute un.', prep: () => fiche323(true), sel: ['#dBody #eGenre', '#dBody']},
          {x: '« ✎ Gérer les genres » permet de renommer, fusionner (même nom qu’un genre existant), supprimer ou ajouter des genres. Les genres trouvés par l’IA ou les bases sont gardés et peuvent être ajoutés à la liste.', sel: ['#dBody #bGenres323', '#dBody']}]});
    }
    const ad = T.find(t => t.k === 'add');
    if (ad && !all.some(p => p.k323r)) ad.topics.push({k323r: true, v: ['3.23'], t: 'Résumé du livre', s: 'Cherché aussi quand seul le résumé manque',
      kw: 'resume synopsis description isbn kindle vide manque web',
      steps: [{x: 'Livre ajouté par son ISBN sans résumé dans les bases : ScaniBook le cherche sur le web (IA, clé Gemini). Les livres ajoutés ces 30 derniers jours sans résumé sont complétés en arrière-plan, quelques-uns à chaque ouverture. Pour un livre précis : touchez le livre › Notice › « Compléter avec l’IA ».', sel: '#hAI'}]});
    const ph = all.find(p => p.k321 || (p.steps || []).some(s => /Photographier : le dos/.test(s.x || '')));
    if (ph) ph.v = [...new Set([...(ph.v || []), '3.23'])];
    return T;
  });
}
