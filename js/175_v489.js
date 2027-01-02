/* =====================================================================
   LibraID V4.89 – ONGLET SÉRIES : SEULEMENT DE VRAIES SÉRIES, ET LE BON NOMBRE DE TOMES
   Constat (utilisateur) : dictionnaires, collections scolaires et manuels rangés parmi les séries ; Harry Potter réclame un tome 8.
   Causes :
   1. toute valeur du champ « Série » valait série dès deux livres ; seules les collections aux très grands numéros étaient écartées ;
   2. le nombre de tomes donné par l'IA comptait les hors-série, n'était pas corrigeable, remplaçait la saisie de l'utilisateur
      et ne baissait jamais (vérification hebdomadaire) ;
   3. des livres sans numéro donnaient « 0 tome, manquant : 1 ».
   Maintenant : indices gratuits d'abord, puis l'IA dit la nature de chaque groupe dans la question déjà posée pour le nombre de tomes ;
   le choix de l'utilisateur passe toujours avant. Tout est gardé dans SMETA (synchronisé) ; les fiches ne changent pas.
   SMETA[clé] : total, status, m378 (saisi à la main), ia (dernier nombre vu par l'IA), dernier (titre du dernier tome), nat (serie | collection |
   ouvrage), natU (oui | non : choix de l'utilisateur), non (tomes qui n'existent pas), hs (titres hors série).
   ===================================================================== */
'use strict';
const t489 = (s, ...a) => a.reduce((r, v, i) => r.split('{' + i + '}').join(v), T28(s));

/* ---------- 1. Vraie série, collection ou ouvrage de référence ? ---------- */
/* noms d'un seul mot courant : seulement si le nom est exactement celui-là ; les autres peuvent être suivis d'une précision */
const COLL489 = new Set(('folio|pocket|points|babel|librio|champs|tel|gf|j ai lu|le livre de poche|livre de poche|10 18|la pleiade|pleiade|serie noire|le masque|rivages noir|l imaginaire|poesie gallimard|castor poche|harlequin|bibliotheque rose|bibliotheque verte|que sais je').split('|'));
const DEBUT489 = ['classico college', 'classico lycee', 'classicocollege', 'classicolycee', 'folio junior', 'folio cadet', 'folio benjamin', 'folio classique', 'folio plus classiques', 'folioplus classiques', 'folio essais', 'folio policier', 'folio sf', 'folio histoire',
  'bibliocollege', 'bibliolycee', 'biblio college', 'biblio lycee', 'petits classiques', 'classiques larousse', 'classiques hachette', 'classiques hatier', 'classiques et cie', 'classiques et contemporains', 'etonnants classiques', 'carres classiques', 'oeuvres et themes', 'univers des lettres',
  'garnier flammarion', 'le livre de poche', 'livre de poche', 'pocket jeunesse', 'milan poche', 'bibliotheque de la pleiade', 'profil d une oeuvre', 'annabac', 'prepabac', 'abc du bac', 'guide du routard', 'le guide du routard', 'lonely planet', 'guides voir', 'bescherelle', 'le bescherelle'];
const REF489 = /^(?:(?:le|la|les|l|un|une|grand|grande|petit|petite|nouveau|nouvelle)\s)*(?:dictionnaires?|encyclopedies?|encyclopaedia|lexiques?|larousse|robert)\b/;
const DESSINE489 = /^(BD|Manga|Comics)$/;
const possedes489 = g => g.items.filter(b => !b.wish);
/* '' = vraie série ou doute ; sinon la raison affichée */
function nature489(g) {
  const m = SMETA[g.key] || {}; if (m.natU === 'oui') return ''; if (m.natU === 'non') return 'écartée par vous';
  if (m.nat === 'serie') return '';   // l'IA a tranché : un titre comme « Le Dictionnaire du mage » peut être une vraie série
  if (m.nat === 'collection') return 'collection d’éditeur'; if (m.nat === 'ouvrage') return 'ouvrage de référence';
  const L = possedes489(g); if (L.some(b => DESSINE489.test(b.type))) return '';
  const n = norm(String(g.name || '').replace(/&/g, ' et ')), ed = L.map(b => norm(b.publisher)).filter(Boolean);
  if (COLL489.has(n) || DEBUT489.some(x => n === x || n.startsWith(x + ' ')) || / pour les nuls$|^pour les nuls$/.test(n) || ed.length > 1 && ed.every(e => e === n)) return 'collection d’éditeur';
  return REF489.test(n) ? 'ouvrage de référence' : '';
}
/* doute : numéros épars et un auteur différent par livre. Le groupe reste affiché, sans réclamer de tomes */
function doute489(g) {
  const m = SMETA[g.key] || {}, L = possedes489(g); if (m.nat || m.natU || L.length < 3 || L.some(b => DESSINE489.test(b.type))) return false;
  const A = L.map(b => norm(String(b.author || '').split(',')[0])), V = L.map(b => Number(b.volume) || 0).filter(Boolean);
  return A.every(Boolean) && new Set(A).size === L.length && (!V.length || new Set(V).size / Math.max(...V) < .5);
}

/* ---------- 2. Nombre de tomes ---------- */
const nu489 = s => norm(s).replace(/\b(?:tomes?|t|vol|volumes?)\s?0*\d+\b/g, ' ').replace(/\s+/g, ' ').trim();
/* le même titre, avec ou sans le nom de la série devant */
function meme489(a, b, serie) { const s = norm(serie), f = x => { const t = nu489(x); return t.startsWith(s + ' ') ? t.slice(s.length + 1).replace(/^(?:et|and) /, '') : t === s ? '' : t.replace(/^(?:et|and) /, ''); }, A = f(a), B = f(b); const [c, l] = A.length < B.length ? [A, B] : [B, A]; return !!c && (c === l || c.includes(' ') && l.startsWith(c + ' ')); }
/* livre numéroté au-delà du dernier tome, et connu comme hors-série */
const hors489 = (b, m, serie) => !!(m.total && Number(b.volume) > m.total && (m.hs || []).some(t => meme489(t, b.title, serie)));
/* le total de l'IA ne compte que si elle sait nommer le dernier tome, et si ce n'est ni un hors-série ni un tome déjà possédé sous un autre numéro */
function total489(s, o) {
  const t = parseInt(o.total) || 0, d = String(o.dernier || '').trim(); if (!t || !d) return 0;
  if ((o.hs || []).some(x => meme489(x, d, s.name))) return 0;
  return s.items.some(b => !b.wish && Number(b.volume) && Number(b.volume) !== t && meme489(b.title, d, s.name)) ? 0 : t;
}
/* range une réponse de l'IA ; renvoie {de, a} si de nouveaux tomes sont parus. Une saisie à la main n'est jamais modifiée */
function apprendre489(s, o) {
  const m = {...(SMETA[s.key] || {})}, t = total489(s, o), avant = m.ia || (m.m378 ? 0 : m.total || (s.own.size ? s.max : 0));
  m.nat = ['collection', 'ouvrage'].includes(o.nature) ? o.nature : 'serie';
  if (o.hs && o.hs.length) m.hs = o.hs; else delete m.hs;
  const e = parseInt(o.total) || 0; delete m.est;
  if (t) { m.ia = t; m.dernier = o.dernier; if (!m.m378 && !m.bnf) m.total = t; } else if (!m.m378 && !m.bnf) { if (!m.dernier) delete m.total; if (!m.total && e > 0 && e <= 200 && e >= Math.max(0, ...s.own)) m.est = e; }   // V5.10 : la BnF passe avant ; un nombre non vérifié est dit, jamais compté
  if (o.statut) m.status = o.statut;
  SMETA[s.key] = m; if (nature489(s)) { seenRelease27(s.key); return null; }
  return !m.bnf && t && avant && t > avant && t - avant <= 5 ? {de: avant, a: t} : null;
}
function garder489(key, patch) {
  const m = {...(SMETA[key] || {}), ...patch}; for (const k of Object.keys(m)) if (m[k] == null || Array.isArray(m[k]) && !m[k].length) delete m[k];
  if (Object.keys(m).length) SMETA[key] = m; else delete SMETA[key];
  localStorage.setItem('scanly_series', JSON.stringify(SMETA)); try { SY.dirty = true; } catch (e) {} seenRelease27(key); renderSeries();
}

/* ---------- 3. Corriger une série ---------- */
function bas489(s) {
  const lien = b => `<button type="button" class="lnk" data-open="${esc(b.id)}" data-no-i18n>${esc(dispTitle(b))}</button>`;
  const loin = s.meta.total ? s.items.filter(b => !b.wish && Number(b.volume) > s.meta.total && !s.sans.includes(b)) : [];
  return (s.sans.length ? `<div class="hint sa489">${esc(t489('Hors série ou sans numéro :'))} ${s.sans.slice(0, 12).map(lien).join(', ')}${s.sans.length > 12 ? '…' : ''}</div>` : '')
    + (loin.length ? `<div class="hint lo489">${esc(t489('Numéro au-delà des {0} tomes connus :', s.meta.total))} ${loin.slice(0, 6).map(lien).join(', ')}</div>` : '');
}
function corriger489(key) {
  const s = seriesGroups().find(x => x.key === key); if (!s) return; const L = [...new Set([...s.miss, ...s.non])].sort((a, b) => a - b), N = new Set(s.non);
  openModal(`<div class="dhead"><h3 data-no-i18n>${esc(s.name)}</h3><button class="x" data-close>×</button></div><div class="mbody" id="m489">
    ${L.length ? `<b>${esc(t489('Un tome demandé n’existe pas ?'))}</b><p class="hint">${esc(t489('Touchez son numéro : il ne sera plus compté comme manquant.'))}</p>
    <div class="n489">${L.map(v => `<button type="button" data-n489="${v}" aria-pressed="${N.has(v)}" aria-label="${esc(t489('Tome {0} : n’existe pas', v))}">${v}</button>`).join('')}</div>
    <button type="button" class="btn p" data-ok489>${esc(T28('Enregistrer'))}</button><hr>` : ''}
    <b>${esc(t489('Ce n’est pas une série ?'))}</b><p class="hint">${esc(t489('Vos livres ne changent pas. Elle restera dans « Masquées ».'))}</p>
    <button type="button" class="btn s" data-non489>${esc(t489('Ce n’est pas une série'))}</button></div>`, 'sm');
  $('#m489').onclick = async e => {
    const c = e.target.closest('[data-n489]'); if (c) { const v = +c.dataset.n489; N.has(v) ? N.delete(v) : N.add(v); return c.setAttribute('aria-pressed', String(N.has(v))); }
    if (e.target.closest('[data-ok489]')) {
      const W = s.items.filter(b => b.wish && N.has(Number(b.volume))).map(b => b.id); closeModal(); garder489(key, {non: [...N].sort((a, b) => a - b)});
      if (W.length) await retirer471(W); return; }
    if (e.target.closest('[data-non489]')) { closeModal(); garder489(key, {natU: 'non'}); toast(t489('Rangée dans « Masquées », en bas de l’onglet'), 4000); } };
}
document.addEventListener('click', e => { const q = e.target.closest && e.target.closest('[data-cor489],[data-remet489]'); if (!q) return;
  if (q.dataset.cor489 != null) return corriger489(q.dataset.cor489); garder489(q.dataset.remet489, {natU: 'oui'}); toast(t489('Remise parmi les séries'), 3000); });

{ const s = document.createElement('style'); s.id = 'css489'; s.textContent = `
#m489{display:grid;gap:10px;align-content:start}#m489 p{margin:0}#m489 .btn{min-height:44px;justify-content:center}#m489 hr{width:100%;border:0;border-top:1px solid var(--line);margin:6px 0}
.n489{display:flex;flex-wrap:wrap;gap:8px;max-height:40vh;overflow:auto}.n489 button{min-width:44px;min-height:44px;border:1px solid var(--line);border-radius:8px;background:none;color:inherit;font:600 .9375rem var(--fT);cursor:pointer}
.n489 button[aria-pressed=true]{background:var(--gold);color:#0B1F44;border-color:var(--gold);text-decoration:line-through}
.sa489,.lo489{margin-top:6px;overflow-wrap:anywhere}.sa489 .lnk,.lo489 .lnk{font-size:inherit;text-align:left}
.pied489{display:flex;flex-wrap:wrap;gap:0 18px}.cor489,.re489{min-height:44px;display:inline-flex;align-items:center}
html.kid337 :is(.cor489,.re489,.tot378){display:none!important}`; document.head.appendChild(s); }

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') sujet51('read', {k489: true, v: ['4.89'], t: 'Seulement de vraies séries', s: 'Collections et dictionnaires écartés, tomes corrigeables',
  kw: 'serie collection dictionnaire manuel scolaire bescherelle hors serie tome inexistant manquant faux nombre corriger masquees', steps: [
    {x: 'Les dictionnaires, les manuels et les collections d’éditeur ne sont plus comptés comme des séries. LibraID les reconnaît à leur nom ; l’IA, si elle est active, tranche les cas douteux.', prep: () => view51('series'), sel: ['#v-series .hid302 summary', '#v-series']},
    {x: '« Corriger » sous une série : indiquez un tome qui n’existe pas, ou que ce n’est pas une série. Votre choix passe avant celui de l’IA.', prep: () => view51('series'), sel: ['#v-series .cor489', '#v-series']},
    {x: 'Une série écartée par erreur ? Tout en bas, « Masquées », puis « Remettre ». Vos fiches ne changent jamais.', prep: () => view51('series'), sel: ['#v-series .hid302 summary', '#v-series']}]});
