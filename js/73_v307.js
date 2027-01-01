/* =====================================================================
   SCANIBOOK V3.07 – COUVERTURE INTROUVABLE : RECHERCHE D'ISBN PLUS TOLÉRANTE + DIAGNOSTIC
   Retour réel (iPhone, 7 déc. 2026) : « La Quête du Temps, Tome 3 » (Lise Barrow) depuis
   À vérifier › « Chercher la couverture » : toujours « Aucune couverture trouvée », et la fiche
   n'avait pas été corrigée (année 2020 restée) → la recherche d'identité V3.05 (id305) n'avait
   rien gardé, sans dire pourquoi.
   Causes possibles corrigées :
   1. match305 trop strict : un tome écrit « Temps 3 » / « T3 » (cette série dit « Temps » au lieu
      de « Tome ») donnait NaN ≠ 3 → réponse refusée ; un auteur absent de la réponse → refusée.
   2. Une seule question à l'IA : si elle ne trouvait pas l'ISBN (pages des libraires non lues),
      rien d'autre n'était tenté. Maintenant 2e question courte, ciblée Amazon/Babelio/Fnac :
      l'ISBN-10 d'Amazon donne directement l'image (images/P/ISBN-10).
   3. Échec silencieux : le message disait seulement « Vérifiez le titre et l'auteur ». Maintenant
      la raison exacte s'affiche (pas de clé Gemini, erreur ou quota de l'IA, ISBN non trouvé,
      réponse pour un autre livre/tome, image absente pour l'ISBN trouvé) et reste lisible dans
      Paramètres via ID305.log (console).
   4. Un ISBN trouvé sur le web était remis à vide par le bouton (35_v269) quand aucune image
      n'était trouvée : il est maintenant gardé.
   ===================================================================== */
'use strict';
const t307 = s => (typeof T28 === 'function' ? T28(s) : s);
const num307 = v => { if (v == null || v === '') return null; if (typeof v === 'number') return v; const m = /(\d+)/.exec(String(v)); return m ? +m[1] : null; };
ID305.log = [];
const why307 = (k, x) => { if (!(['tome', 'auteur', 'titre'].includes(ID305.why) && ['vide', 'isbn-absent'].includes(k))) ID305.why = k; ID305.log.push({t: Date.now(), k, x}); if (ID305.log.length > 20) ID305.log.shift(); };

match305 = function (b, o) {
  if (!o || !(o.titre || o.serie)) { why307('vide'); return false; }
  const na = norm(b.author || ''), oa = norm(o.auteur || '');
  if (na && oa) { const last = na.split(' ').filter(w => w.length > 2).pop() || na, olast = oa.split(' ').filter(w => w.length > 2).pop() || oa;
    if (!oa.includes(last) && !na.includes(olast)) { why307('auteur', o.auteur); return false; } }
  const ot = norm([o.titre, o.sous_titre, o.serie].filter(Boolean).join(' ')), bt = norm(b.title || '').replace(/\b(tome|temps|t|vol|volume|livre)\s*\d+\b/g, '').replace(/\s+/g, ' ').trim();
  const tOk = sim(b.title || '', o.titre || '') >= .5 || (b.series && ot.includes(norm(b.series))) || (bt && ot.includes(bt)) || (bt && sim(bt, ot) >= .6);
  if (!tOk) { why307('titre', o.titre); return false; }
  const bv = num307(b.volume), ov = num307(o.tome);
  if (b.series && differe470(propre470(b.title, b.series), propre470([o.titre, o.sous_titre].filter(Boolean).join(' '), b.series))) { why307('titre', o.titre); return false; }   // V4.70 : même numéro dans un autre cycle
  if (!(bv != null && bv === ov) && other371(b.title, o.titre || '', [o.sous_titre, o.serie].filter(Boolean).join(' '))) { why307('titre', o.titre); return false; }   // V3.71 : un autre livre de la même série
  if (bv != null && ov != null && bv !== ov) { why307('tome', o.tome); return false; }
  return true;
};

{ const id0 = id305;
  id305 = async function (b) {
    ID305.why = null; let r = null, err = null;
    try { r = await id0.apply(this, arguments); } catch (e) { err = e; }
    if (r && r.isbns.length) return r;
    if (r && !r.isbns.length && !ID305.why) why307('isbn-absent', ID305.last);
    // 2e question, courte : l'ISBN tel qu'Amazon / Babelio / Fnac l'affichent
    let o = null;
    try {
      const q = [!collection499(b) && b.series || b.title, tome499(b) ? 'tome ' + b.volume : '', b.author].filter(Boolean).join(' ');
      ({o} = await geminiWeb80(`Cherche avec Google « ${q} ISBN » (amazon.fr, babelio.com, fnac.com, decitre.fr, booknode.com, site de l'auteur). Titre et auteur sûrs : ${JSON.stringify({titre: b.title, auteur: b.author, serie: b.series || null, tome: b.volume || null})} ; l'éditeur et l'année de la fiche sont peut-être faux.
Donne l'ISBN de l'édition papier de CE tome tel qu'il est écrit dans les résultats (sur Amazon : « ISBN-10 » et « ISBN-13 »). N'invente rien.
JSON seulement : {"titre":"…","sous_titre":"… ou null","auteur":"…","serie":"… ou null","tome":nombre ou null,"editeur":"… ou null","annee":nombre ou null,"isbn13_papier":"… ou null","isbn10_papier":"… ou null","page_isbn":"adresse ou null"}`));
    } catch (e) { err = err || e; }
    ID305.last2 = o;
    if (o && match305(b, o)) {
      const L = [];
      for (const k of ['isbn13_papier', 'isbn10_papier']) { const i = isbnOf305(o[k]); if (i && !L.includes(i) && !takenBy305(b, i)) L.push(i); }
      if (L.length) { ID305.why = null;   // garde éditeur, sous-titre, année de la 1re réponse si elle décrivait bien ce livre
        const o1 = r && r.o || {}, m = {...o1}; for (const [k, v] of Object.entries(o)) if (v != null && v !== '') m[k] = v;
        return {o: m, isbns: L, paper: L[0]}; }
      why307(o.isbn13_papier || o.isbn10_papier ? 'isbn-invalide' : 'isbn-absent', o);
    }
    if (err && !ID305.why) why307('erreur', String(err.message || err));
    if (r) return r;   // identité sans ISBN : sous-titre / éditeur quand même
    return null;
  }; }

/* raison de l'échec, lisible par l'utilisateur */
function msg307(b) {
  if (src379()) return '';
  if (!cfg.key) return t307('Recherche web impossible : ajoutez votre clé Gemini (Paramètres).');
  if (!navigator.onLine) return t307('Pas de connexion Internet.');
  const w = ID305.why, l = ID305.log[ID305.log.length - 1] || {};
  if (b && b.isbn && b.isbn305) return t307('ISBN trouvé sur le web') + ` (${b.isbn}), ` + t307('mais aucune image de couverture pour cet ISBN.');
  if (w === 'erreur') return t307('Recherche web : l’IA n’a pas répondu') + ' (' + String(l.x || '').slice(0, 80) + ').';
  if (w === 'tome') return t307('Recherche web : l’IA a trouvé un autre tome') + ` (${l.x}).`;
  if (w === 'auteur') return t307('Recherche web : l’IA a trouvé un autre auteur') + ` (${String(l.x).slice(0, 40)}).`;
  if (w === 'titre') return t307('Recherche web : l’IA a trouvé un autre livre') + ` (« ${String(l.x).slice(0, 50)} »).`;
  if (w === 'isbn-absent' || w === 'isbn-invalide' || w === 'vide') return t307('Recherche web : ISBN introuvable pour ce livre.');
  return '';
}
const COV307 = {at: null};
{ const cw1 = coverWeb86;
  coverWeb86 = async function (b, opt = {}) {
    ID305.why = null; COV307.at = b && b.id;
    const r = await cw1.apply(this, arguments);
    if (b) { b.why307 = r ? null : (msg307(b) || null); }
    return r;
  }; }
/* l'ISBN trouvé sur le web est gardé même sans image ; on dit pourquoi rien n'a été trouvé */
{ const a0 = apply305; apply305 = function (b, r) { const had = SCANLY_SOURCES.validISBN(String(b.isbn || '').replace(/[^0-9X]/gi, '')); const got = a0.apply(this, arguments); if (!had && got.includes('ISBN')) b.isbn305 = b.isbn; return got; }; }
window.addEventListener('click', e => { const btn = e.target.closest && e.target.closest('#bCoverFind69'); if (btn && !btn.disabled) { const b = books.find(x => x.id === NAV.cur); if (b) b.why307 = null; } }, true);

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, p86 = T.flatMap(t => t.topics || []).find(p => p.k86);
    if (p86 && !p86.k307) {
      p86.k307 = true; p86.v = [...new Set([...(p86.v || []), '3.07'])];
      p86.kw += ' pourquoi raison echec diagnostic';
      p86.steps.push({x: 'Si rien n’est trouvé, le message dit pourquoi : clé Gemini manquante, IA sans réponse (quota), ISBN introuvable, autre tome ou autre livre trouvé, ou ISBN trouvé mais sans image. Un ISBN trouvé est gardé dans la fiche. Dans À vérifier, « Chercher la couverture » fait la même recherche.'});
    }
    return T;
  });
}
