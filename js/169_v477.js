/* =====================================================================
   LibraID V4.77 – LA MÊME QUALITÉ PARTOUT POUR LES COUVERTURES
   Constat (utilisateur) : « Identifier avec l'IA » trouve le bon livre et la bonne couverture ; « Corriger les couvertures » et les
   autres outils, non. Causes :
   - « Identifier » repart du titre lu ; les autres partaient de l'ISBN de la fiche, même faux, et une image demandée par cet ISBN
     n'était comparée à aucun titre ;
   - le moteur bibliographique (toutes les bases) ne servait qu'à « Identifier » ;
   - la bonne couverture montrée par « Identifier » n'était pas gardée si la fiche en avait déjà une ;
   - « Corriger les couvertures » ne regardait que les couvertures absentes ou en double.
   Maintenant : coverFor et coverWeb86 (donc TOUS les boutons) passent par sansFaux477 et moteur477. Les bases d'abord, sans IA ;
   l'IA ne relit que les tranches incertaines (4 par demande) et ne cherche sur le web que ce qui manque encore, après accord.
   Jamais touchée : une couverture choisie ou photographiée par l'utilisateur.
   ===================================================================== */
'use strict';
const t477 = (s, ...a) => a.reduce((r, v, i) => r.split('{' + i + '}').join(v), T28(s));

/* ---------- Une fiche de travail sans l'ISBN d'un autre titre (l'original n'est pas modifié) ---------- */
async function sansFaux477(b) {
  const i = i476(b); if (!i || !b.title || b.unknown || autorite476(b) !== 'titre' || b.vu476 === cle476(b)) return b;
  if (navigator.onLine === false || (await notices476(b, i)).etat !== 'faux') return b;
  return {...b, id: 't477_' + uid(), isbn: '', non476: [...(b.non476 || []), i]};
}
/* la recherche de « Identifier avec l'IA » : toutes les bases, par le titre, puis la couverture des notices qui concordent */
async function moteur477(b, avoid) {
  if (!b.title || b.unknown || !on84() || navigator.onLine === false) return null;
  const R = await bib84(b, {titre476: autorite476(b) === 'titre'}), non = badSet87(b), bon = u => u && !(avoid && avoid.has && avoid.has(ckey(u))) && !non.has(ckey(u));
  if (R.isbn && !(b.isbn && sameIsbn313(R.isbn, b.isbn))) { const u = await coverByIsbn80(R.isbn); if (bon(u)) return u; }
  for (const u of [...new Set(R.pool.map(r => r.cover).filter(bon))].slice(0, 4)) if (await imgOk80(u)) return u;
  /* V4.96 : la couverture du catalogue de la BnF, jusqu'ici réservée à « Couverture incorrecte ? » (notices qui concordent seulement) */
  for (const a of [...new Set(R.pool.filter(r => tome470(b, r.title, r.subtitle) !== 'non').sort((x, y) => memeTitre503(b.title, y.title) - memeTitre503(b.title, x.title)).map(r => (/ark:\/12148\/cb\w+/.exec(r.url || '') || [])[0]).filter(Boolean))].slice(0, 3)) {   // V5.06 : le titre exact avant une édition illustrée ou une intégrale
    const u = `https://catalogue.bnf.fr/couverture?&appName=NE&idArk=${a}&couverture=1`; if (bon(u) && await imgOk86(u)) return u; }
  return null;
}

/* ---------- La couverture en place est-elle à remplacer par celle qui vient d'être trouvée pour ce titre ? ---------- */
async function prend477(b, u) {
  if (!u || !auto476(b) || !hasImg360(b, 'cover') || sibling365(b, u) || badSet87(b).has(ckey(u))) return false;
  const a = urlCov476(b); if (!a && !sameCoverOthers308(b).length || a && ckey(a) === ckey(u)) return false;   // image sans adresse : peut-être une photo de l'utilisateur
  return sameCoverOthers308(b).length > 0 || await couv476(b, '', '') !== 'bon';
}
/* 'bon', 'neuve', 'retiree', 'rien'. force : le titre vient de changer, une couverture de livre inconnu n'est plus crue */
async function couverture477(b, {force = false, redo = []} = {}) {
  masque494(b);
  if (bloquee487(b) && b.title && !b.unknown) {   // V4.87 : invisible ici : une couverture d'une source autorisée la remplace ; sinon l'adresse reste
    const c = b.cover, u = await coverFor(b, null); if (b.cover !== c) return 'bon';
    if (!u || !srcOk379(u) || sibling365(b, u)) return 'rien';
    b.cover = u; delete b.coverUrl75; delete b.coverSrc86; return 'neuve';
  }
  if (!auto476(b) || !b.title || b.unknown) return 'bon';
  const a = hasImg360(b, 'cover'), commune = sameCoverOthers308(b).length > 0, r = a ? await couv476(b, '', '') : '';
  if (a && !commune && (r === 'bon' || r !== 'faux' && !(force && urlCov476(b)))) return 'bon';
  const c0 = cleCov476(b), u = await coverFor(b, null); if (cleCov476(b) !== c0) return 'bon';   // changée pendant la recherche
  if (u && a && ckey(u) === ckey(urlCov476(b) || imgKey360(b, 'cover'))) return 'bon';
  if (u && sibling365(b, u)) {   // un autre tome porte MA couverture : il la rend si elle n'est pas la sienne
    for (const x of books.filter(x => x !== b && x.id !== b.id && hasImg360(x, 'cover') && ckey(imgKey360(x, 'cover')) === ckey(u)))
      if (auto476(x) && await couv476(x, '', '') === 'faux') { x.cover = null; delete x.coverUrl75; await garde477(x); redo.push(x); }
  }
  if (u && !sibling365(b, u) && (!a || await imgOk80(u))) { b.cover = u; delete b.coverUrl75; delete b.coverSrc86; return 'neuve'; }
  if (r === 'faux' && navigator.onLine !== false) { b.cover = null; delete b.coverUrl75; return 'retiree'; }
  return a ? 'bon' : 'rien';
}
/* le titre d'un livre vient de changer : ISBN, fiche et couverture de l'ancien titre sont revus */
async function suite477(b) {
  const i = i476(b); if (i && autorite476(b) === 'titre' && (await notices476(b, i)).etat === 'faux') nettoie476(b, true);
  await enrich(b); await couverture477(b, {force: true}); return b;
}
/* V4.96 : val = fiche validée AVANT la couverture trouvée (après, l'empreinte a changé) : trouver une couverture ne la renvoie pas dans « À vérifier » */
async function garde477(b, val) { if (!books.includes(b)) return; if (val || validated360(b)) { reviewCache18.delete(b.id); b.reviewValidated = fp52(b, true); } await save84(b); }
async function suites477(L) {
  await pool(L.slice(), 2, async b => { try { await IA.inBg(() => suite477(b)); if (books.includes(b)) await save84(b); } catch (e) { console.warn('LibraID V4.77', e); } });
  if (L.length) renderAll();
}

/* ---------- Paramètres › « Corriger les couvertures » ---------- */
const C477 = {on: false};
const cle477 = b => norm(b.title || '') + '|' + (+b.volume || 0) + '|' + norm(b.author || '');
const web477 = b => !hasImg360(b, 'cover') && auto476(b) && b.title && !b.unknown && !(b.web477 && b.web477.k === cle477(b) && Date.now() - b.web477.at < 30 * 864e5);
/* à relire : tranche photographiée, titre inconnu ou incertain, pas encore relue pour ce titre */
const relire477 = b => !!(!b.sur478 && (b.spineImg || b.quad) && !validated360(b) && (b.unknown || !b.title || (conf84(b) ?? 1) < .75) && !(b.ai84 && b.ai84.trust && (b.ai84.applied || b.ai84.confirmed)) && b.lu477 !== cle477(b));
async function applique477(b, r) {
  if (!r || weak365(r) || !relire477(b)) return false; const o = r.o,   // V4.78 : enregistré ou relu entre-temps : on n'y touche plus
    t = {id: 't477_' + uid(), title: String(o.titre).trim(), author: o.auteur || '', series: o.serie || '', ...avecCycle503(o, r.lu), volume: parseInt(o.tome) || null, publisher: o.editeur || '', type: TYPES.includes(o.type) ? o.type : 'Autre', isbn: '', par476: 'titre', non476: b.non476};
  const meme = b.title && !b.unknown && (sim(b.title, t.title) >= .8 || norm(b.title) === norm(t.title)) && !(+b.volume && t.volume && +b.volume !== t.volume);
  if (!meme && pris478(b, o)) { read84(b, r); return false; }
  if (!meme) { await enrich(t); if (!relire477(b)) return false; if (!(t.bib84 && t.bib84.n > 0) && r.conf < .8) { read84(b, {...r, trust: false}); return false; }   // aucune base ne le connaît : simple proposition
    if (b.title && !b.unknown) b.prevScan84 = {title: b.title, author: b.author, series: b.series, volume: b.volume};
    if (i476(b) && autorite476(b) === 'titre') nettoie476(b, true);
    Object.assign(b, {title: t.title, author: t.author || b.author, series: t.series, volume: t.volume, ...(t.cycle ? {cycle: t.cycle} : {}), unknown: false}); merge365(b, t); if (await prend477(b, t.cover)) { b.cover = t.cover; delete b.coverUrl75; }
  } else { ['author', 'series', 'cycle', 'volume'].forEach(k => { if (!b[k] && t[k]) b[k] = t[k]; }); }
  b.scanConfidence = Math.max(conf84(b) || 0, r.conf, t.bib84 && t.bib84.n > 0 ? .8 : 0);
  b.ai84 = {at: Date.now(), lu: r.lu || '', conf: r.conf, trust: true, titre: o.titre, auteur: o.auteur || null, serie: o.serie || null, tome: t.volume, applied: true}; return true;
}
/* les couvertures que les bases n'ont pas, cherchées sur le web par l'IA (après accord). Renvoie la raison de l'arrêt, ou '' */
async function surLeWeb477(M, etat, note) {
  let k = 0;
  for (const b of M) { const plein = IA.over('web.auto'); if (plein) return plein; etat(k++, M.length);
    try { const r = await IA.inBg(() => coverWeb86(b, {engine: false, deep: false, quick: true, throwWeb: true})); if (!books.includes(b) || hasImg360(b, 'cover')) continue;
      const val = validated360(b); if (r && !sibling365(b, r.url)) { b.cover = r.url; b.coverSrc86 = r.src; note(b, 'neuve'); } else b.web477 = {k: cle477(b), at: Date.now()}; await garde477(b, val);
    } catch (e) { return e.message; } }
  return '';
}
async function corrigeTout477(btn) {
  if (C477.on) return toast(t477('Correction des couvertures déjà en cours…'));
  if (navigator.onLine === false) return toast(t477('Pas de connexion : les couvertures ne peuvent pas être cherchées.'));
  if (exemple444()) return; C477.on = true;
  if (!await safetyPoint18('Avant correction groupée des couvertures')) { C477.on = false; return; }
  const lbl = btn ? btn.innerHTML : '', etat = s => { const h = `<span class="spin"></span> ${esc(s)}`; if (btn) { btn.disabled = true; btn.innerHTML = h; } try { bgPill(h); } catch (e) {} };
  const change = new Set(), suivi = () => pasAutre461(books).filter(candidat476), note = (b, r) => { if (r === 'neuve' || r === 'retiree') { change.add(b.id); b.av476 = {at: Date.now(), i: '', c: 1}; } }; let arret = '';
  try {
    /* 1. sans IA : ISBN et couvertures d'un autre livre, fiches déjà validées comprises */
    etat(t477('Couvertures : vérification…')); while (V476.busy) await sleep(500);
    const av = new Map(books.map(b => [b.id, b.av476 && b.av476.at])); V476.pris.clear(); await run476(); books.forEach(b => { if (b.av476 && b.av476.c && b.av476.at !== av.get(b.id)) change.add(b.id); });
    /* 2. sans IA : absentes ou en double, cherchées comme « Identifier avec l'IA » */
    const passe = async L => { let k = 0; const redo = []; await pool(L, 2, async b => { try { const val = validated360(b), r = await couverture477(b, {redo}); note(b, r); if (r !== 'bon' && r !== 'rien') await garde477(b, val && r === 'neuve'); } catch (e) { console.warn('LibraID V4.77', e); } etat(t477('Couvertures : {0} / {1}', ++k, L.length)); }); return redo; };
    const redo = await passe(suivi().filter(b => bloquee487(b) || auto476(b) && (!hasImg360(b, 'cover') || sameCoverOthers308(b).length))); if (redo.length) await passe([...new Set(redo)]);
    renderAll();
    /* 3. avec l'IA, seulement pour ce qui reste, et après accord */
    const ia = cfg.key && !IA.over('tranche.auto'), L = ia ? suivi().concat(books.filter(b => !b.wish && !b.lib338 && (b.unknown || !b.title))).filter(relire477) : [], W = ia && !src379() ? suivi().filter(web477).length : 0;
    if (L.length + W && await ask312(t477('Les bases de livres ne suffisent pas pour {0} livre(s). L’IA peut relire les tranches incertaines et chercher les couvertures manquantes, comme « Identifier avec l’IA » : environ {1} demande(s) à l’IA.', new Set([...L, ...suivi().filter(web477)].map(b => b.id)).size, Math.ceil(L.length / 4) + W))) {
      for (let i = 0; i < L.length && !arret; i += 4) { const lot = L.slice(i, i + 4).filter(b => books.includes(b) && relire477(b)); if (!lot.length) continue; etat(t477('Tranches relues : {0} / {1}', i, L.length));
        try { const R = await identifyMany49(lot, 'tranche.auto');
          for (const b of lot) { const r = R.get(b.id); if (!books.includes(b) || !relire477(b)) continue; if (await applique477(b, r)) note(b, await couverture477(b)); b.lu477 = cle477(b); await garde477(b); }
        } catch (e) { arret = e.message; } }
      if (!arret && ia && !src379()) arret = await surLeWeb477(suivi().filter(web477), (k, n) => etat(t477('Couvertures sur le web : {0} / {1}', k, n)), note);
    }
  } finally { C477.on = false; if (btn) { btn.disabled = false; btn.innerHTML = lbl; } try { bgPill(''); } catch (e) {} }
  renderAll(); const reste = suivi().filter(b => bloquee487(b) || !hasImg360(b, 'cover') && auto476(b)).length;
  toast((change.size ? t477('{0} couverture(s) corrigée(s).', change.size) : t477('Aucune couverture à corriger.')) + (reste ? ' ' + t477('{0} livre(s) sans couverture : voir « À vérifier ».', reste) : '') + (arret ? ' ' + T28(arret) : ''), 9000);
  return {n: change.size, reste};
}

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k477: true, v: ['4.77'], t: 'Corriger toutes les couvertures', s: 'La même recherche que « Identifier avec l’IA »',
  kw: 'corriger couverture fausse mauvaise manquante parametres identifier ia tranche valider', steps: [
    {x: 'Tous les outils cherchent maintenant la couverture par le titre du livre, dans toutes les bases, comme « Identifier avec l’IA ». L’ISBN d’un autre livre n’est plus utilisé.'},
    {x: '« Corriger les couvertures » passe en revue toute la bibliothèque : couvertures absentes, fausses ou en double, y compris sur les fiches validées avec « C’est bon ». L’IA n’est utilisée que pour ce qui reste, après votre accord.', prep: () => settings51('#pCov'), sel: '#pCov'},
    {x: 'Après « Identifier avec l’IA », la couverture affichée remplace celle d’un autre livre à l’enregistrement. Une couverture choisie ou photographiée par vous n’est jamais remplacée.'},
    ...(VENTE379 ? [{x: 'Une couverture qui venait d’un site que cette version n’a pas le droit d’afficher laisse place à une couverture dessinée : « Corriger les couvertures » en cherche une sur les sites autorisés. Si rien n’est trouvé, photographiez-la.', prep: () => settings51('#pCov75'), sel: '#pCov75'}] : [])]});
