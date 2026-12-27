/* =====================================================================
   SCANIBOOK V2.99 – LE RÉSUMÉ SUIT LA LANGUE DE L'APPLICATION
   - Le résumé d'un livre (fiche, b.description) reste tel que la source
     l'a donné (souvent en français). Quand la langue de l'application est
     différente, il est traduit par Gemini (clé de l'utilisateur), une seule
     fois par livre et par langue : la traduction est gardée dans le livre
     (b.descTr99 = {h: empreinte du texte d'origine, de: '…', en: '…'}) et
     refaite seulement si le résumé change.
   - Pas d'appel si le texte est déjà dans la bonne langue (détection locale
     par mots courants, b.descLang99) : économie du quota Gemini.
   - Changement de langue fiche ouverte : le résumé est remplacé aussitôt.
   - « Texte original » / « Traduction » sous le résumé pour comparer.
   - Sans clé Gemini : texte d'origine + une ligne qui explique comment
     obtenir la traduction. En cas d'échec (quota, réseau), nouvel essai à la
     prochaine ouverture, pas avant 10 minutes.
   - Les genres courants (Policier, Science-fiction…) sont affichés dans la
     langue choisie sur la fiche (le champ Genre garde la valeur saisie).
   ===================================================================== */
'use strict';
const TR99 = {busy: new Map(), fail: new Map(), orig: false, calls: 0};
const LANGN99 = {fr: 'French', en: 'English', es: 'Spanish', ko: 'Korean', de: 'German'};
const lang99 = () => (window.SCANLY_I18N?.get && window.SCANLY_I18N.get()) || 'fr';
const t99 = s => (window.SCANLY_I18N?.t ? window.SCANLY_I18N.t(s) : s);

function hash99(s) { let h = 5381; s = String(s || ''); for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + '.' + s.length; }

/* Langue d'un texte, sans réseau. '' si incertain (Gemini tranchera). */
const SW99 = {
  fr: 'le les des une est dans et du pour qui que sur avec au aux ce cette son sa ses il elle mais leur où sont nous être pas plus très',
  en: 'the and of to in is that with his her for on was as by from this which who their be are an it at not have has',
  es: 'el los las y en un una por con para su es del lo pero sus como más este esta cuando sobre también fue son',
  de: 'der die das und ist nicht mit den dem ein eine zu von sich auf für im des er sie es nach wird auch aus bei einem einer'
};
const SWS99 = Object.fromEntries(Object.entries(SW99).map(([k, v]) => [k, new Set(v.split(' '))]));
function scores99(s, words) {
  const sc = {}; for (const k in SWS99) sc[k] = 0;
  for (const w of words) for (const k in SWS99) if (SWS99[k].has(w)) sc[k]++;
  if (/[àâçèéêëîïôûùœ]/i.test(s)) sc.fr += 1.5; if (/[äöüß]/i.test(s)) sc.de += 2; if (/[ñ¿¡]/i.test(s)) sc.es += 2;
  return sc;
}
/* V4.34 : résumé court dont la langue reste incertaine, application en français, et rien n'indique une autre langue : pas de traduction par l'IA */
function probable99(text, lang) {
  if (lang !== 'fr' || detectLang99(text)) return false;
  const s = String(text), words = s.toLowerCase().match(/\p{L}+/gu) || []; if (words.length > 40 || (s.match(/[^\p{Script=Latin}\P{L}]/gu) || []).length > 3) return false;
  const sc = scores99(s, words); return Object.keys(sc).every(k => sc[k] <= sc.fr);
}
function detectLang99(text) {
  const s = String(text || ''); if (!s.trim()) return '';
  const hangul = (s.match(/[가-힣]/g) || []).length, letters = (s.match(/\p{L}/gu) || []).length || 1;
  if (hangul / letters > .3) return 'ko';
  const words = s.toLowerCase().match(/\p{L}+/gu) || []; if (words.length < 4) return '';
  const sc = scores99(s, words), r = Object.entries(sc).sort((a, b) => b[1] - a[1]);
  return r[0][1] >= 3 && r[0][1] >= 1.6 * (r[1][1] || .5) ? r[0][0] : '';
}

/* Traduction en cache, ou null. Le texte d'origine s'il est déjà dans la langue. */
function cachedDesc99(b, lang) {
  if (!b || !b.description) return null;
  const h = hash99(b.description);
  if (b.descLang99 && b.descLang99.h === h && b.descLang99.l === lang) return b.description;
  if (!b.descLang99 || b.descLang99.h !== h) { const l = detectLang99(b.description); if (l) b.descLang99 = {h, l}; }
  if (b.descLang99 && b.descLang99.h === h && b.descLang99.l === lang) return b.description;
  if (!(b.descLang99 && b.descLang99.h === h) && probable99(b.description, lang)) return b.description;
  const c = b.descTr99; return c && c.h === h && typeof c[lang] === 'string' ? c[lang] : null;
}

async function store99(b) {
  const J = typeof J70 !== 'undefined' ? J70.J : null; if (J) J.tait(b.id); // pas une action de l'utilisateur : rien dans ↶
  try { const cur = books.find(x => x.id === b.id); if (cur && cur !== b) { cur.descTr99 = b.descTr99; cur.descLang99 = b.descLang99; } await DB.put('books', cur || b); }
  catch (e) { console.warn('LibraID V2.99', e); } finally { if (J) J.rend(b.id); }
}

/* Demande la traduction à Gemini (une seule à la fois par livre/langue). */
function translateDesc99(b, lang) {
  const h = hash99(b.description), k = b.id + '|' + lang + '|' + h;
  if (TR99.busy.has(k)) return TR99.busy.get(k);
  if ((TR99.fail.get(k) || 0) > Date.now()) return Promise.resolve(null);
  const p = (async () => {
    TR99.calls++;
    const src = String(b.description).slice(0, 4000);
    const r = await gemini([{text: `Translate the book summary below into ${LANGN99[lang]}. Keep it faithful and complete: same meaning, same length, no additions, no comments. Keep book titles, character names, place names and author names as they are. If the text is already in ${LANGN99[lang]}, return it unchanged. Also give the ISO 639-1 code of the original text's language. JSON {"lang":"xx","text":"..."}.\n\nSummary:\n${src}`}], {task: 'traduction', json: true, think: 'off', timeout: 45000});
    const text = String(r?.text || '').trim(), from = String(r?.lang || '').toLowerCase().slice(0, 2);
    if (!text) throw new Error('vide');
    const cur = books.find(x => x.id === b.id) || b;
    if (hash99(cur.description) !== h) return null; // résumé changé entre-temps
    if (from && LANGN99[from]) cur.descLang99 = {h, l: from};
    if (from === lang) { await store99(cur); return cur.description; }
    cur.descTr99 = cur.descTr99 && cur.descTr99.h === h ? cur.descTr99 : {h};
    cur.descTr99[lang] = text; await store99(cur); return text;
  })().catch(e => { console.warn('LibraID V2.99 traduction', e); TR99.fail.set(k, Date.now() + 600000); return null; })
    .finally(() => TR99.busy.delete(k));
  TR99.busy.set(k, p); return p;
}

const cut99 = s => s.length > 900 ? s.slice(0, 900) + '…' : s;

/* Met à jour le résumé de la fiche ouverte selon la langue courante. */
function renderDesc99() {
  const box = document.querySelector('#drawer.on .det-top .desc'); if (!box) return;
  const b = books.find(x => x.id === NAV.cur); if (!b || !b.description) return;
  const lang = lang99(), wrap = box.parentElement;
  let bar = wrap.querySelector('.tr99');
  if (!bar) { bar = document.createElement('div'); bar.className = 'tr99'; bar.setAttribute('data-no-i18n', ''); box.after(bar); }
  box.dataset.lang99 = lang;
  const show = (text, translated) => {
    box.textContent = cut99(TR99.orig ? b.description : text); box.classList.remove('wait99');
    box.lang = TR99.orig ? (b.descLang99?.l || '') : lang;
    bar.innerHTML = translated ? `${TR99.orig ? '' : `<span class="hint">${esc(t99('Traduit par IA'))}</span> `}<button type="button" class="linkbtn20" id="bTr99">${esc(t99(TR99.orig ? 'Voir la traduction' : 'Texte original'))}</button>` : '';
  };
  const got = cachedDesc99(b, lang);
  if (got != null) { show(got, got !== b.description); return; }
  show(b.description, false);
  if (!cfg.key && !(b.descLang99 && b.descLang99.l && b.descLang99.l !== lang)) return; // V3.72 : langue non reconnue (résumé court) : rien à proposer
  if (!cfg.key) { bar.innerHTML = `<span class="hint">${esc(t99('Résumé dans sa langue d’origine : ajoutez une clé Gemini (Paramètres › Intelligence artificielle) pour le traduire.'))}</span>`; return; }
  box.classList.add('wait99'); bar.innerHTML = `<span class="hint">${esc(t99('Traduction du résumé…'))}</span>`;
  const id = b.id;
  translateDesc99(b, lang).then(text => {
    const still = document.querySelector('#drawer.on .det-top .desc');
    if (!still || NAV.cur !== id || lang99() !== lang) return;
    if (text == null) { still.classList.remove('wait99'); const br = still.parentElement.querySelector('.tr99'); if (br) br.innerHTML = `<span class="hint">${esc(t99('Traduction indisponible pour le moment : résumé d’origine.'))}</span>`; return; }
    renderDesc99();
  });
}

/* Genres courants affichés dans la langue choisie (badge de la fiche seulement) */
const GENRE99 = {
  'policier': ['Crime fiction', 'Policíaca', '추리', 'Krimi'], 'roman policier': ['Crime novel', 'Novela policíaca', '추리 소설', 'Kriminalroman'],
  'thriller': ['Thriller', 'Thriller', '스릴러', 'Thriller'], 'science-fiction': ['Science fiction', 'Ciencia ficción', 'SF', 'Science-Fiction'],
  'fantasy': ['Fantasy', 'Fantasía', '판타지', 'Fantasy'], 'fantastique': ['Fantasy', 'Fantástico', '판타지', 'Fantastik'],
  'jeunesse': ['Children', 'Infantil', '아동', 'Kinder- und Jugendbuch'], 'biographie': ['Biography', 'Biografía', '전기', 'Biografie'],
  'histoire': ['History', 'Historia', '역사', 'Geschichte'], 'roman historique': ['Historical novel', 'Novela histórica', '역사 소설', 'Historischer Roman'],
  'essai': ['Essay', 'Ensayo', '에세이', 'Essay'], 'poésie': ['Poetry', 'Poesía', '시', 'Lyrik'], 'théâtre': ['Drama', 'Teatro', '희곡', 'Theater'],
  'bande dessinée': ['Comics', 'Cómic', '만화', 'Comic'], 'aventure': ['Adventure', 'Aventura', '모험', 'Abenteuer'], 'romance': ['Romance', 'Romántica', '로맨스', 'Liebesroman'],
  'horreur': ['Horror', 'Terror', '공포', 'Horror'], 'philosophie': ['Philosophy', 'Filosofía', '철학', 'Philosophie'], 'cuisine': ['Cooking', 'Cocina', '요리', 'Kochen'],
  'voyage': ['Travel', 'Viajes', '여행', 'Reisen'], 'humour': ['Humour', 'Humor', '유머', 'Humor'], 'documentaire': ['Non-fiction', 'Divulgación', '논픽션', 'Sachbuch'],
  'littérature': ['Literature', 'Literatura', '문학', 'Literatur'], 'classique': ['Classic', 'Clásico', '고전', 'Klassiker'],
  'développement personnel': ['Self-help', 'Autoayuda', '자기계발', 'Ratgeber'], 'religion': ['Religion', 'Religión', '종교', 'Religion'],
  'sciences': ['Science', 'Ciencias', '과학', 'Wissenschaft'], 'art': ['Art', 'Arte', '예술', 'Kunst'], 'psychologie': ['Psychology', 'Psicología', '심리학', 'Psychologie'],
  'roman': ['Novel', 'Novela', '소설', 'Roman'], 'nouvelles': ['Short stories', 'Cuentos', '단편집', 'Erzählungen'], 'conte': ['Tale', 'Cuento', '동화', 'Märchen']
};
function genreBadge99() {
  const b = books.find(x => x.id === NAV.cur); if (!b || !b.genre) return;
  const i = ['en', 'es', 'ko', 'de'].indexOf(lang99());
  const badge = [...document.querySelectorAll('#drawer.on .det-top .badge')].find(e => e.dataset.g99 || e.textContent.trim() === String(b.genre).trim());
  if (!badge) return;
  badge.dataset.g99 = b.genre; badge.setAttribute('data-no-i18n', '');
  const row = GENRE99[String(b.genre).trim().toLowerCase()];
  badge.textContent = i >= 0 && row ? row[i] : b.genre;
}

function refresh99() { try { renderDesc99(); genreBadge99(); } catch (e) { console.warn('LibraID V2.99', e); } }

{
  ficheAvant(function () {
  TR99.orig = false;
});
ficheApres(function () {
  refresh99();
}); }

/* Changement de langue : la fiche ouverte suit tout de suite */
function wrapSet99() { // i18n.js est chargé après ce fichier
  const I = window.SCANLY_I18N; if (!I || !I.set || I.set.w99) return;
  const setBefore99 = I.set;
  I.set = function () { const r = setBefore99.apply(this, arguments); TR99.orig = false; refresh99(); return r; }; I.set.w99 = true;
}
wrapSet99(); document.addEventListener('DOMContentLoaded', wrapSet99);
document.addEventListener('change', e => { if (e.target && e.target.id === 'pLanguage') setTimeout(refresh99, 0); });
document.addEventListener('click', e => {
  if (!e.target.closest || !e.target.closest('#bTr99')) return;
  e.preventDefault(); TR99.orig = !TR99.orig; renderDesc99();
});

{ const st = document.createElement('style'); st.id = 'css99';
  st.textContent = [
    '.det-top .desc.wait99{opacity:.72}',
    '.tr99{margin-top:4px;min-height:0;font-size:.75rem}',
    '.tr99 .hint{font-size:.75rem}',
    '.tr99 .linkbtn20{min-height:32px;padding:4px 0}'
  ].join('\n');
  document.head.appendChild(st); }

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    const lg = all.find(p => /^langue language/.test(p.kw || ''));
    if (lg && lg.steps && !lg.steps.some(s => s.s99)) {
      lg.steps.push({s99: true, x: 'Le résumé des livres suit aussi la langue choisie : il est traduit par l’IA Gemini (avec votre clé) à la première ouverture de la fiche, puis gardé dans le livre pour cette langue, sans nouvel appel. « Texte original » sous le résumé affiche la version d’origine. Un résumé déjà dans la bonne langue n’est jamais envoyé à l’IA. Les genres courants (Policier, Science-fiction…) sont aussi affichés traduits.'});
      lg.v = [...new Set([...(lg.v || []), '2.99'])];
      lg.kw += ' resume résumé traduire traduction description';
    }
    return T;
  });
}
