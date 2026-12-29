/* =====================================================================
   SCANIBOOK V3.78 – FINITIONS PAR ÂGE
   1. Tutoiement des moins de 18 ans (tu345, js/104_v345.js) : tuTexte378 met au tutoiement les textes de
      l'application, écrits au vouvoiement. Elle ne connaît que les verbes et les noms listés ici : si une phrase
      contient un mot inconnu (« aimez-vous… »), elle est laissée telle quelle, jamais à moitié convertie.
      La conversion se fait à l'affichage, par l'observateur de i18n.js, en français seulement (T28 rend toujours le vouvoiement).
      Restent au vouvoiement : les écrans destinés aux parents (VOUS378) et tout texte qui cite un livre dont le titre,
      la série ou les notes contiennent eux-mêmes « vous » (sien378).
      Un texte nouveau n'a donc rien à prévoir ; un verbe nouveau en -ez s'ajoute à IRR378 s'il est irrégulier, sinon à ER378.
   2. Suggestions selon l'âge du lecteur (âge378, appelé par js/100_v341.js) :
      - sources378 : avant 15 ans (et pour tout profil enfant), on part de SES livres (à lui, lus par lui, ou jeunesse,
        BD, manga, conte), pas de ceux de toute la famille ; genres d'adulte écartés ;
      - requetes378 : les recherches par genre visent la jeunesse (enfants) ou « young adult » (ados) ;
      - garde378 : un livre n'est montré que si son rayon convient à l'âge. Rayon inconnu : seulement si l'auteur est
        déjà dans ses livres. Avant 18 ans, contenus érotiques toujours écartés.
   ===================================================================== */
'use strict';

/* ---------- 1. Tutoiement ---------- */
/* vouvoiement → [impératif, présent avec « tu »] ; le futur (-rez) et les verbes réguliers se calculent */
const IRR378 = {choisissez: ['choisis'], saisissez: ['saisis'], 'élargissez': ['élargis'], remplissez: ['remplis'], finissez: ['finis'], prenez: ['prends'], reprenez: ['reprends'],
  mettez: ['mets'], remettez: ['remets'], lisez: ['lis'], relisez: ['relis'], revenez: ['reviens'], venez: ['viens'], tenez: ['tiens'], maintenez: ['maintiens'], attendez: ['attends'], rendez: ['rends'],
  'répondez': ['réponds'], 'écrivez': ['écris'], ouvrez: ['ouvre', 'ouvres'], rouvrez: ['rouvre', 'rouvres'], recevez: ['reçois'], allez: ['va', 'vas'], appuyez: ['appuie', 'appuies'],
  essayez: ['essaie', 'essaies'], 'réessayez': ['réessaie', 'réessaies'], envoyez: ['envoie', 'envoies'], renouvelez: ['renouvelle', 'renouvelles'], achetez: ['achète', 'achètes'],
  rappelez: ['rappelle', 'rappelles'], enlevez: ['enlève', 'enlèves'], 'complétez': ['complète', 'complètes'], 'possédez': ['possède', 'possèdes'], 'préférez': ['préfère', 'préfères'],
  avez: ['aie', 'as'], aviez: ['', 'avais'], ayez: ['aie', 'aies'], 'êtes': ['sois', 'es'], pouvez: ['', 'peux'], voulez: ['', 'veux'], savez: ['', 'sais'], voyez: ['vois'], devez: ['', 'dois'], faites: ['fais'], dites: ['dis'], saisissiez: ['', 'saisissais']};
const ER378 = new Set(('touchez vérifiez glissez ajoutez photographiez cliquez tapez enregistrez utilisez pincez collez cochez décochez indiquez créez recréez changez activez placez gardez passez repassez copiez recopiez ' +
  'notez zoomez dézoomez présentez visez pensez reliez exportez importez limitez renseignez ajustez posez souhaitez filtrez remplacez commencez recommencez scannez rescannez montrez entrez laissez rephotographiez rangez renommez ' +
  'retrouvez trouvez cadrez recadrez continuez rapprochez approchez retirez confirmez installez fermez refermez réorganisez demandez rognez tracez déposez modifiez sélectionnez oubliez tournez retournez connectez déconnectez cherchez recherchez ' +
  'autorisez effacez déplacez affichez fusionnez longez évitez lâchez relâchez écartez relancez lancez corrigez videz publiez supprimez adressez partagez validez prêtez restez synchronisez séparez comparez écoutez ' +
  'jouez gagnez donnez terminez quittez rechargez téléchargez désactivez vérifiez sauvegardez restaurez signalez masquez réglez abandonnez coupez élevez éloignez conservez regardez patientez marquez refusez acceptez').split(' '));
/* noms féminins après « votre » ; devant une voyelle « ton » de toute façon. Nom inconnu : la phrase n'est pas convertie. */
const F378 = new Set(('bibliothèque clé liste note messagerie photo collection couverture question réponse pile confirmation version responsabilité carte famille série tranche tablette voix prochaine première dernière lecture ' +
  'langue région page main caméra position sauvegarde clef recherche sélection modification').split(' '));
const M378 = new Set(('humeur dépôt objectif appareil nom dernier prénom premier petit choix usage pc catalogue profil livre prix navigateur serveur mac téléphone iphone ipad ordinateur code parent compte jeton meuble ' +
  'âge classement zoom mot pays écran avis goût rang attention accord étagère image adresse autre envie histoire étoile enfant bibliothécaire').split(' '));
const VOY378 = /^[aeiouyhâàéèêîïôûœ]/i, L378 = "[\\p{L}]", maj378 = (m, r) => (m[0] !== m[0].toLowerCase() ? r[0].toUpperCase() + r.slice(1) : r);
/* forme avec « tu » d'un verbe à la 2e personne du pluriel ; '' si inconnu. imp = impératif */
function verbe378(w, imp) {
  const k = w.toLowerCase(), i = IRR378[k];
  if (i) return maj378(w, (imp ? i[0] : i[1] || i[0]) || '\u0000').replace('\u0000', '');
  if (ER378.has(k)) return w.slice(0, -1) + (imp ? '' : 's');
  if (!imp && (FUT378.test(k) || (/.erez$/.test(k) && ER378.has(k.slice(0, -3) + 'z')))) return w.slice(0, -2) + 'as';   // vous vérifierez, vous pourrez
  return '';
}
const FUT378 = /^(pourrez|recevrez|verrez|aurez|serez|devrez|ferez|irez|viendrez|reviendrez|voudrez|saurez|prendrez|mettrez|choisirez|lirez|ouvrirez|finirez|tiendrez)$/;
const NONVERBE378 = /^(chez|assez|nez|rez)$/i;
const memoTu378 = new Map();
function tuTexte378(s) {
  if (!s || !/vous|votre|vos|ez(?!\p{L})|êtes|faites|dites/iu.test(s)) return s;
  if (memoTu378.has(s)) return memoTu378.get(s);
  let bad = false; const rate = m => { bad = true; return m; }, A = "['’]";
  const pro = "(?:(?:ne|n['’]|y|en|les|le|la|l['’]|me|m['’]|nous|lui|leur)\\s?)*", V = `(?:${L378}+ez|êtes|faites|dites)`, fin = `(?!${L378})`, deb = `(?<!${L378})`;
  let r = s
    /* « êtes-vous », « voulez-vous » (question) ; « placez-vous » (impératif pronominal) */
    .replace(new RegExp(`${deb}(${V})-vous${fin}`, 'giu'), (m, v) => {
      if (/^rendez$/i.test(v)) return rate(m);   // un rendez-vous
      if (/^(êtes|avez|voulez|pouvez|savez|souhaitez|confirmez|devez|préférez)$/i.test(v)) { const x = verbe378(v, false); return x ? x + '-tu' : rate(m); }
      const x = verbe378(v, true); return x ? x + '-toi' : rate(m); })
    /* « vous les ouvrez », « vous n'avez » ; « vous vous » → « tu te » */
    .replace(new RegExp(`${deb}(vous)( (?:ne )?)vous (${V})${fin}`, 'giu'), (m, a, n, v) => { const x = verbe378(v, false); return x ? maj378(a, 'tu') + n + (VOY378.test(x) ? 't’' : 'te ') + x : rate(m); })
    .replace(new RegExp(`${deb}(vous) (${pro})(${V})${fin}`, 'giu'), (m, a, p, v) => { const x = verbe378(v, false); return x ? maj378(a, 'tu') + ' ' + p + x : rate(m); })
    /* « vous-même » ; « pour vous déplacer » ; « pour vous » ; « vous propose » */
    .replace(new RegExp(`${deb}vous-même${fin}`, 'gi'), 'toi-même')
    .replace(new RegExp(`${deb}(pour|de|à|sans) vous (${L378}+(?:er|ir|re|oir))${fin}`, 'giu'), (m, p, v) => p + (VOY378.test(v) ? ' t’' : ' te ') + v)
    .replace(new RegExp(`${deb}(pour|chez|par|à|de|avec|sans|selon|entre|devant|vers) vous${fin}`, 'giu'), (m, p) => p + ' toi')
    .replace(new RegExp(`${deb}(vous) (${L378}+)${fin}`, 'giu'), (m, a, v) => (/ez$/i.test(v) ? rate(m) : maj378(a, VOY378.test(v) && !/^h/i.test(v) ? 't’' : 'te ') + v))
    /* « votre propre clé », « votre série » */
    .replace(new RegExp(`${deb}(votre)( propre)? ((?:« )?)(${L378}+)`, 'giu'), (m, a, p, g, n) => { const k = n.toLowerCase();
      if (!F378.has(k) && !M378.has(k)) return rate(m);
      return maj378(a, F378.has(k) ? 'ta' : 'ton') + (p || '') + ' ' + g + n; })
    .replace(new RegExp(`${deb}vos${fin}`, 'gi'), m => maj378(m, 'tes'))
    /* impératifs restants ; « créez-en » → « crées-en » */
    .replace(new RegExp(`${deb}(${V})(-(?:en|y)${fin})?`, 'giu'), (m, v, en) => {
      if (NONVERBE378.test(v)) return m; if (/^(êtes|avez|pouvez|voulez|savez|devez)$/i.test(v)) return rate(m);
      if (en) { const y = verbe378(v, false); return y ? y + en : rate(m); }
      const x = verbe378(v, true); return x ? x + fin2(m, v) : rate(m); });
  function fin2(m, v) { return m.slice(v.length); }
  r = r.replace(new RegExp(`${deb}ne te vous${fin}`, 'gi'), rate);
  if (bad || new RegExp(`${deb}(vous|votre)${fin}`, 'iu').test(r)) r = s;
  if (memoTu378.size > 4000) memoTu378.clear(); memoTu378.set(s, r); return r;
}
/* textes de l'utilisateur qui contiennent eux-mêmes « vous » : une phrase qui en cite un reste telle quelle */
const SIEN378 = {t: 0, n: -1, L: []};
function sien378(s) {
  if (typeof books === 'undefined') return false;
  if (SIEN378.n !== books.length || Date.now() - SIEN378.t > 5000) { const re = /(?<!\p{L})(vous|votre|vos|\p{L}+ez|êtes)(?!\p{L})/iu, S = new Set();
    const add = x => { x = typeof x === 'string' ? x.trim() : ''; if (x && re.test(x)) S.add(x.slice(0, 40)); };
    for (const b of books) { add(b.title); add(b.subtitle); add(b.series); add(b.author); add(b.publisher); add(b.notes); quotes419(b).forEach(q => add(q && (q.t || q.text))); }
    cases.forEach(c => add(c.name)); SIEN378.L = [...S]; SIEN378.n = books.length; SIEN378.t = Date.now(); }
  return SIEN378.L.some(x => s.includes(x));
}
/* appelée par i18n.js (translate) quand la langue est le français et que le lecteur a moins de 18 ans */
const tuAffiche378 = s => { const r = tuTexte378(s); return r !== s && sien378(s) ? s : r; };
/* écrans pour les parents : toujours au vouvoiement */
const VOUS378 = '#who342,#rec342,#pinNew342,#pin337,#pin340,#age340,#con340,#priv377,#shMsg85,#pa337Quit,#pa337Set,#pAge340,#pMode337,#pCode342,#pFam339,#pWizGo342,html.kid337 #mbox .set97';
/* à chaque changement d'âge, de mode ou de lecteur (AGE340.apply, MODE337.apply) */
function age378() {
  let on = false; try { on = tu345(); } catch (e) {}
  if (window.SCANLY_I18N && SCANLY_I18N.tutoie) SCANLY_I18N.tutoie(on);
}

/* ---------- 2. Suggestions selon l'âge ---------- */
/* tranche du lecteur : adult | teen (15–17) | preteen (11–14) | child */
function tr378() {
  try { if (set345() === 'kid') return 'child'; const a = typeof age4342 === 'function' && age4342(); if (a === 'preteen') return 'preteen'; return age345(); } catch (e) { return 'adult'; }
}
const cle378 = () => { const a = tr378(); return (src379() ? 'libre|' : '') + (a === 'adult' ? '' : a + '|'); };   // réponses gardées à part pour chaque âge
const HORS378 = {child: /^(policier|thriller|horreur|romance|roman historique|litterature|essai|philosophie|psychologie|religion|developpement personnel|beau livre|cuisine|revue|biographie|nouvelles|classique|theatre|pratique)$/,
  preteen: /^(thriller|horreur|romance|essai|philosophie|psychologie|religion|developpement personnel|beau livre|revue)$/, teen: /^(developpement personnel|revue)$/};
const DEF378 = {child: ['Jeunesse', 'Conte', 'Aventure'], preteen: ['Jeunesse', 'Aventure', 'Fantasy'], teen: ['Fantasy', 'Science-fiction', 'Aventure']};
const genre378 = g => { const h = HORS378[tr378()]; return !h || !h.test(norm(g)); };
/* les livres dont on part : ceux du lecteur, pas ceux de toute la famille */
function sources378(L) {
  const a = tr378(); if (a === 'adult' || typeof FAM339 === 'undefined' || !FAM339.on) return L;
  const P = who339(), jeune = b => /^(jeunesse|conte)$/.test(norm(b.genre || '')) || b.type === 'Jeunesse';
  return L.filter(b => mine339(b, P) || (jeune(b) && !b.own339));
}
/* recherche par genre : rayon jeunesse (enfants) ou « young adult » (15–17 ans) */
function sujet378(s) {
  const a = tr378(), q = 'subject:"' + s + '"'; if (a === 'adult' || /juvenile/.test(s)) return q;
  return 'subject:"' + (a === 'teen' ? 'young adult fiction' : 'juvenile fiction') + '" ' + q;
}
/* moins de trois genres trouvés dans ses livres : on complète par des genres de son âge */
function defaut378(rows) {
  const D = DEF378[tr378()]; if (!D) return rows;
  for (const g of D) if (rows.filter(r => r.k !== 'ser').length < 3 && !rows.some(r => r.g === g)) rows.push({k: 'g:' + g, label: g, sub: 'Pour votre âge', g, au: [], qs: [sujet378(SUBJ341[g])], def378: true});
  return rows;
}
/* Open Library : des dizaines de sujets par œuvre, on n'en garde que le rayon */
function rayonOL378(S) {
  if (!Array.isArray(S) || !S.length) return ''; const t = norm(S.join(' / '));
  if (NON378.test(t)) return 'Erotica'; if (/juvenile|children|picture book|jeunesse/.test(t)) return 'Juvenile Fiction'; if (/young adult|teenage/.test(t)) return 'Young Adult Fiction';
  return /comic|manga|graphic novel|bande dessinee/.test(t) ? 'Comics & Graphic Novels' : 'Fiction';
}
const NON378 = /erotic|erotique|erotisme|hentai|pornogra|true crime|reserve aux adultes|pour adultes|public averti|adults only/;
const DUR378 = /tueur en serie|serial killer|\bgore\b|\bviol\b|\bviols\b|torture|sanglant/;
const AUT378 = {k: '', t: 0, L: []};   // auteurs de ses livres
function garde378(it, inSeries) {
  const a = tr378(); if (a === 'adult') return true;
  const c = norm([it.cat].concat(it.cats || []).join(' / ')), d = norm([it.t, it.st, it.d, it.od].join(' '));
  if (it.m === 'MATURE' || NON378.test(c + ' ' + d)) return false;
  if (a === 'teen' || inSeries) return true;   // la suite d'une série que l'enfant a déjà
  if (/horror|horreur|thriller/.test(c) || DUR378.test(d)) return false;
  if (/juvenile|jeunesse|children|enfant/.test(c)) return true;
  if (/young adult|teenage/.test(c)) return a === 'preteen';
  if (c && !/comics|graphic novel|bandes? dessinee|manga/.test(c)) return false;   // rayon adulte (« Fiction »), même d'un auteur connu
  const au = norm(String(it.a || '').split(',')[0]); if (au.length < 3) return false;
  const k = who339() + '|' + a + '|' + books.length;
  if (AUT378.k !== k || Date.now() - AUT378.t > 5000) { AUT378.k = k; AUT378.t = Date.now(); AUT378.L = [...new Set(sources378(books).filter(b => !b.wish && b.author).map(b => norm(b.author)))]; }
  return AUT378.L.some(x => x.includes(au));
}
addEventListener('resize', () => { if (document.querySelector('#v-sug.on')) document.querySelectorAll('#v-sug .row341.done341').forEach(arrows341); });

/* ---------- 3. Nombre de tomes parus saisi à la main (onglet Séries, sans IA) ---------- */
function total378(bt) {
  const k = bt.dataset.tot378, s = seriesGroups().find(x => x.key === k), h = bt.parentNode; if (!s || !h || h.querySelector('input')) return;
  const f = document.createElement('form'); f.className = 'f378';
  f.innerHTML = `<label>${esc(T28('Tomes parus'))} <input class="fld" type="number" inputmode="numeric" min="1" max="200" value="${esc(s.meta.total || '')}"></label><button class="btn s">OK</button>`;
  f.onsubmit = e => { e.preventDefault(); const n = parseInt(f.querySelector('input').value) || 0, m = Math.max(0, ...s.own);
    if (n && n < m) return void toast(T28('Vous avez déjà le tome {0} : indiquez au moins {0}.').replace(/\{0\}/g, m), 4000);
    if (n) SMETA[k] = {total: Math.min(200, n), status: s.meta.status || '', m378: 1}; else delete SMETA[k];
    localStorage.setItem('scanly_series', JSON.stringify(SMETA)); try { SY.dirty = true; } catch (er) {} renderSeries(); };
  h.after(f); bt.hidden = true; f.querySelector('input').focus();
}
{ const s = document.createElement('style'); s.id = 'css378';
  s.textContent = `.tot378{min-height:44px;min-width:44px;margin:-12px 0;font-size:.8125rem}.f378{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:.875rem}.f378 .fld{width:5.5rem;min-height:44px;display:inline-block}.f378 .btn{min-height:44px}
html.min340 :is(#srAI,#srRel27),html.kid337 :is(#srAI,#srRel27){display:none!important}`;
  document.head.appendChild(s); }

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') {
  const aller = async v => { if (typeof view51 === 'function') await view51(v); };
  sujet51('read', {k378: true, v: ['3.78'], t: 'L’application à votre âge', s: 'Tutoiement, idées de lecture et séries complètes',
    kw: 'age enfant ado adolescent tutoiement tu vous suggestion suggestions jeunesse serie complete nombre tomes parus indiquer',
    steps: [
      {x: 'Avant 18 ans, l’application tutoie partout ; les écrans des parents gardent le « vous ». L’âge vient du profil du lecteur (Paramètres › Famille et âge).'},
      {x: '« Suggestions » tient compte de l’âge du lecteur. Avant 15 ans : rayon jeunesse, auteurs et séries que l’enfant lit déjà. De 15 à 17 ans : rayon « jeunes adultes » d’abord. Quand la famille partage l’appareil, les idées partent des livres du lecteur, pas de ceux des autres.', prep: () => aller('sug'), sel: ['#v-sug .fl376', '#v-sug']},
      {x: 'Le tri par âge s’appuie sur le rayon indiqué par Google Books et Open Library : il écarte beaucoup, mais ne remplace pas le regard d’un parent.', sel: ['#v-sug']},
      {x: '« Séries » : une série n’est dite « complète » que si le nombre de tomes parus est connu. « ✎ Indiquer » permet de le saisir, sans IA.', prep: () => aller('series'), sel: ['#v-series .tot378', '#v-series .scard', '#v-series']}]});
}
