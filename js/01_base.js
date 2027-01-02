/* SCANIBOOK – 01_base.js : Configuration, utilitaires, stockage IndexedDB, IA Gemini, images, reconnaissance, enrichissement.
   Les fichiers js/ sont chargés dans l'ordre par index.html et partagent les mêmes variables globales. */
'use strict';
/* =====================================================================
   SCANIBOOK – Bibliothèque virtuelle 3D (PC, Mac, iPhone, iPad) – version : voir VERSION ci-dessous
   Stockage local IndexedDB • IA Google Gemini (clé perso)
   Métadonnées Google Books + Open Library
   ===================================================================== */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const VERSION = '5.09';
/* V3.61 : journal des erreurs, gardé sur cet appareil seulement (jamais envoyé ni synchronisé), lu dans Paramètres › Aide et à propos
   (js/112_v361.js). Placé ici pour noter aussi les erreurs du démarrage. Les clés et jetons sont masqués avant d'être écrits. */
const LOG361 = {KEY: 'scanly_journal361', MAX: 60, list: null, busy: false,
  load() { if (!this.list) { try { this.list = JSON.parse(localStorage.getItem(this.KEY) || '[]'); } catch (e) {} if (!Array.isArray(this.list)) this.list = []; } return this.list; },
  clean: s => String(s == null ? '' : s).replace(/data:[a-z]+\/[^\s"')]{40,}/gi, 'data:…').replace(/(github_pat_|gh[a-z]_|sk-ant-|AIza)[\w-]+/g, '$1…').replace(/\bAQ\.[\w.-]{15,}/g, 'AQ.…').replace(/([?&](?:key|token|access_token|code)=)[^&\s"')]+/gi, '$1…').replace(/(Bearer|token)\s+[\w.-]{12,}/gi, '$1 …').replace(/#[^\s"')]{40,}/g, '#…'),
  add(kind, err, where) {
    if (this.busy) return; this.busy = true;
    try { const msg = this.clean(err && err.message ? (err.name && err.name !== 'Error' ? err.name + ' : ' : '') + err.message : err).slice(0, 300); if (!msg.trim() || /ResizeObserver loop/.test(msg)) return;
      const st = this.clean(where || (err && err.stack ? String(err.stack).split('\n').filter(l => /:\d+:\d+/.test(l)).slice(0, 4).map(l => l.trim().replace(/https?:\/\/[^\s()]*\//g, '')).join(' < ') : '')).slice(0, 400);
      const L = this.load(), old = L.find(x => x.m === msg && x.k === kind && x.v === VERSION);
      if (old) { old.n = (old.n || 1) + 1; old.t = Date.now(); if (st) old.w = st; L.splice(L.indexOf(old), 1); L.push(old); }
      else L.push({t: Date.now(), v: VERSION, k: kind, m: msg, w: st, p: (document.querySelector('.view.on') || {id: ''}).id.slice(2), n: 1});
      if (L.length > this.MAX) L.splice(0, L.length - this.MAX);
      localStorage.setItem(this.KEY, JSON.stringify(L)); } catch (e) {} finally { this.busy = false; } },
  clear() { this.list = []; try { localStorage.removeItem(this.KEY); } catch (e) {} }};
addEventListener('error', e => { if (e.message) LOG361.add('erreur', e.error || e.message, e.error ? '' : String(e.filename || '').split('/').pop() + ':' + e.lineno); });
addEventListener('unhandledrejection', e => { const r = e.reason; if (r && r.name === 'AbortError') return; LOG361.add('erreur', r || 'Promesse refusée'); });
// erreurs déjà rattrapées par l'application (« SCANIBOOK … » dans la console) : notées comme avertissements
{ const w = console.warn; console.warn = function (...a) { try { if (/^LibraID/.test(String(a[0]))) { const er = a.find(x => x instanceof Error); LOG361.add('avertissement', a.map(x => x instanceof Error ? x.message : typeof x === 'object' ? '' : String(x)).filter(Boolean).join(' '), er && er.stack ? String(er.stack).split('\n').filter(l => /:\d+:\d+/.test(l)).slice(0, 3).map(l => l.trim().replace(/https?:\/\/[^\s()]*\//g, '')).join(' < ') : ''); } } catch (e) {} return w.apply(console, a); }; }
/* V3.25 : politique de sécurité (CSP, index.html) : plus d'attribut onerror="…" dans le HTML produit.
   <img data-oe="rm"> disparaît si l'image ne charge pas ; <img data-oe="ph" data-ph="…"> est remplacée par son HTML de secours. */
document.addEventListener('error', e => { const t = e.target; if (!t || t.tagName !== 'IMG' || !t.dataset) return;
  // V3.60 : adresse « blob: » perdue (Safari après une longue mise en veille) : l'image est relue une fois sur l'appareil
  if (isBlobImg(t.src) && !t.dataset.relu360) { t.dataset.relu360 = '1'; e.stopImmediatePropagation(); const h = HASHOF.get(t.src), old = t.src;
    IMG74.blob.delete(h); if (IMGCACHE.get(h) === old) IMGCACHE.delete(h); DB.loadImgs([h]).then(() => { t.src = imgURL360(h) || old + '#'; }, () => { t.src = old + '#'; }); return; }
  echec494(t.getAttribute('src')); reprise502(t.getAttribute('src'));
  if (!t.dataset.oe) return;
  if (t.dataset.oe === 'ph' && t.dataset.ph != null) t.outerHTML = t.dataset.ph; else t.remove(); }, true);
/* V5.02 : une image d'Internet qui s'affiche est vivante : ses échecs passés sont oubliés */
document.addEventListener('load', e => { const t = e.target; if (t && t.tagName === 'IMG' && t.naturalWidth >= 20) vivante494(t.getAttribute('src')); }, true);
/* V3.25 : images des sites marchands (Amazon, E.Leclerc) pour couvertures / dos : désactivées par défaut (conditions d'utilisation
   de ces sites). L'utilisateur peut les activer dans Paramètres › Confidentialité (localStorage scanly_shop325 = '1'). */
const shopOn325 = () => { try { return !src379() && localStorage.getItem('scanly_shop325') === '1'; } catch (e) { return false; } };
/* V3.79 : « Sources autorisées seulement » (Paramètres › Confidentialité et sécurité, js/124_v379.js) : ni Google Books ni sites
   marchands. VENTE379 = true impose ce mode (édition vendue). Une image d'Internet n'est alors prise que sur les sites de HOTES379. */
/* V4.0 : édition vendue. La ligne suivante est remplacée par vente/edition.json quand « node outils/edition_vendue.js » fabrique
   le dossier dist/ ; ici, c'est la bêta. Dans l'édition vendue : Claude seul, par le serveur de SCANIBOOK (/ia), avec un code d'accès
   par client (js/125_v400.js) ; ni Gemini, ni clé personnelle, ni Google Books, ni sites marchands. */
const EDITION400 = {vente: false};
const VENTE379 = EDITION400.vente === true;
/* V4.88 : IA par le serveur de LibraID, avec un code d'accès (édition vendue). Le site d'essai (gemini: true, posé par outils/edition_vendue.js tant que la
   vente n'est pas prête) garde l'IA de la bêta : la clé de la personne, sur son appareil. */
const VENTEIA488 = VENTE379 && EDITION400.gemini !== true;
function src379() { try { return VENTE379 || localStorage.getItem('scanly_sources379') === '1'; } catch (e) { return VENTE379; } }
const HOTES379 = ['covers.openlibrary.org', 'openlibrary.org', 'archive.org', 'bnf.fr', 'wikimedia.org', 'loc.gov', 'dnb.de', 'europeana.eu'];
const srcOk379 = u => !src379() || libre379(u);
/* V4.87 : couverture à une adresse que ce mode n'affiche pas (Google Books, site marchand ; bibliothèque venue de la bêta) : on voit la couverture dessinée */
const bloquee487 = b => b.cov494 ? !hasImg360(b, 'cover') : !refOf360(b, 'cover') && !srcOk379(b.cover);
/* ---------- V4.96 : une couverture qu'on ne peut pas afficher n'est pas une couverture ----------
   Cause des couvertures « disparues » : b.cover contenait une adresse que l'application n'affiche pas (site interdit dans l'édition vendue, ou
   image supprimée du site). Tous les écrans et toutes les recherches voyaient « une couverture » et passaient leur chemin : livre absent de
   « Sans couverture », « Identifier avec l'IA » qui ne la remplaçait pas…
   Maintenant l'adresse quitte b.cover pour b.cov494 = {u, …} dans la fiche EN MÉMOIRE : tout le code voit un livre sans couverture.
   La base de l'appareil, la synchronisation et la sauvegarde gardent l'adresse dans cover (rendre494, appelé par DB.prep) : rien n'est perdu,
   et un appareil qui a le droit de l'afficher la montre toujours.
   RÈGLE : ne jamais enregistrer cov494 ; une fiche qui entre en mémoire passe par masque494 (load et renderAll). */
const AVEC494 = ['coverManual', 'coverPick87', 'coverUrl75', 'coverSrc86', 'coverAlt347'];
const MORT494 = {K: 'scanly_mortes502', m: null, N: 3, ECART: 24 * 36e5, DUREE: 30 * 864e5};
function mortes494() { if (!MORT494.m) { try { MORT494.m = JSON.parse(localStorage.getItem(MORT494.K) || '{}') || {}; } catch (e) { MORT494.m = {}; } } return MORT494.m; }
const morte494 = u => { const x = mortes494()[u]; return !!(x && x.b && Date.now() - x.b < MORT494.DUREE); };
/* V5.02 : adresse morte = trois échecs à un jour d'écart au moins, SANS aucun affichage réussi entre eux (vivante494). Avant : deux échecs à 6 h
   d'écart, même si l'image s'était affichée entre-temps ; la BnF refuse parfois de répondre, et une couverture retrouvée était perdue un mois */
function echec494(u) {
  if (!/^https?:/i.test(u || '') || navigator.onLine === false || !srcOk379(u)) return; const m = mortes494(), x = m[u], now = Date.now();
  if (!x) m[u] = {a: now, n: 1}; else if (now - x.a >= MORT494.ECART) { x.a = now; x.n = (x.n || 1) + 1; if (x.n >= MORT494.N) x.b = now; } else return;
  const k = Object.keys(m); if (k.length > 1000) k.slice(0, k.length - 1000).forEach(i => delete m[i]); try { localStorage.setItem(MORT494.K, JSON.stringify(m)); } catch (e) {}
}
function vivante494(u) { const m = mortes494(); if (!m[u]) return; delete m[u]; try { localStorage.setItem(MORT494.K, JSON.stringify(m)); } catch (e) {} }
const invisible494 = u => typeof u === 'string' && /^https?:/i.test(u) && (!srcOk379(u) || morte494(u));
function masque494(b) {
  const c = b.cov494; if (refOf360(b, 'cover')) { if (c) delete b.cov494; return; }
  if (c) { if (b.cover) delete b.cov494; else if (!invisible494(c.u)) return rendre494(b); else return; }
  if (!invisible494(b.cover)) return;
  const n = {u: b.cover}; AVEC494.forEach(k => { if (b[k] !== undefined) { n[k] = b[k]; delete b[k]; } }); b.cover = null; b.cov494 = n;
}
/* remet l'adresse à sa place (fiche à enregistrer, à sauvegarder, ou redevenue visible) ; une nouvelle couverture l'emporte */
function rendre494(r) { const c = r && r.cov494; if (!c) return r; if (!hasImg360(r, 'cover')) { r.cover = c.u; AVEC494.forEach(k => { if (c[k] !== undefined) r[k] = c[k]; }); } delete r.cov494; return r; }
function libre379(u) { if (!/^https?:/i.test(String(u || ''))) return true;
  try { const h = new URL(u).hostname; return h === location.hostname || HOTES379.some(x => h === x || h.endsWith('.' + x)); } catch (e) { return false; } }
/* V3.79 : couvertures dessinées dans tout ce qui est partagé, sauf si l'utilisateur demande les vraies */
const partage379 = () => { try { return localStorage.getItem('scanly_partage379') === '1'; } catch (e) { return false; } };
/* V4.75 : UN livre envoyé à un proche (« Conseiller », carte d'identité carrée) montre sa vraie couverture, sauf si la case est décochée.
   Édition vendue : dessinée au départ, la case reste au choix du client. Les listes, l'étagère et les stories suivent partage379. */
const envoi472 = () => { try { const v = localStorage.getItem('scanly_envoi472'); return v === null ? !VENTE379 || partage379() : v === '1'; } catch (e) { return false; } };
var ZMAX81 = 8;   /* V2.81 : zoom de la bibliothèque jusqu'à 800 % */
const TYPES = ['Roman','BD','Manga','Comics','Essai','Jeunesse','Beau livre','Pratique','Revue','Autre'];
function loadTypes20() { try { const saved = JSON.parse(localStorage.getItem('scanly_types') || 'null'); if (Array.isArray(saved) && saved.length) TYPES.splice(0, TYPES.length, ...[...new Set(saved.filter(s => typeof s === 'string' && s.trim()).map(s => s.trim()))]); } catch (e) {} if (!TYPES.includes('Autre')) TYPES.push('Autre'); }
loadTypes20(); // V2.20 : types renommés / ajoutés par l'utilisateur
/* V3.23 : genres = liste de choix modifiable (comme les types), localStorage scanly_genres323, synchronisée */
const GENRES = ['Roman','Policier','Thriller','Science-fiction','Fantasy','Fantastique','Horreur','Aventure','Romance','Roman historique','Humour','Littérature','Classique','Nouvelles','Poésie','Théâtre','Conte','Jeunesse','Bande dessinée','Biographie','Histoire','Essai','Philosophie','Psychologie','Religion','Sciences','Art','Cuisine','Voyage','Développement personnel','Documentaire'];
function loadGenres323() { try { const saved = JSON.parse(localStorage.getItem('scanly_genres323') || 'null'); if (Array.isArray(saved) && saved.length) GENRES.splice(0, GENRES.length, ...[...new Set(saved.filter(s => typeof s === 'string' && s.trim()).map(s => s.trim()))]); } catch (e) {} }
loadGenres323();
/* V3.23 : format du livre (b.format323) : '' = papier (par défaut), 'numerique', 'audio' */
const FORMATS323 = [['', 'Papier', 'book'], ['numerique', 'Numérique', 'phone'], ['audio', 'Livre audio', 'audio']];
const fmtIcon323 = b => { const f = b && FORMATS323.find(x => x[0] && x[0] === b.format323); return (b && b.lib338 ? `<span class="lib338i" title="${b.lib338.ret ? 'Emprunté (rendu)' : 'Emprunté à la médiathèque'}">${I424('library')}</span> ` : '') + (f ? `<span class="fmt323i" title="${f[1]}">${I424(f[2])}</span> ` : ''); }; // V3.38 : 🏛️ = emprunt en médiathèque
const fmtOf323 = b => (b && (b.format323 === 'numerique' || b.format323 === 'audio')) ? b.format323 : 'papier';
const STATUS = ['À lire','En cours','Lu','Prêté'];
const NONE = '__none__', ALL = '__all__';
/* V2.28: translate a label at render time where the page translator cannot reach (3D spines). */
/* V4.24 : genre à afficher à côté du type : rien s'il répète le type (« Roman · Roman », « Roman · Romans ») */
const genre424 = b => { const k = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/s$/, ''); return b.type && k(b.genre) === k(b.type) ? '' : b.genre || ''; };
/* V4.63 : LibraID tourne dans l'application iPhone / Android (Capacitor), pas dans un navigateur. Suite : js/158_v463.js */
const natif463 = () => { try { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); } catch (e) { return false; } };
const T28 = s => (window.SCANLY_I18N ? SCANLY_I18N.t(s) : s);
const MODELS = ['gemini-3.8-flash','gemini-3.6-flash','gemini-3.5-flash-lite','gemini-2.5-flash','gemini-2.5-flash-lite'];

/* ---------- Icônes au trait (charte : bleu nuit / or / crème) ---------- */
const PATHS = {
  idcard: '<rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><circle cx="8.5" cy="10.5" r="2"/><path d="M5.5 16c.4-1.8 1.5-2.6 3-2.6s2.6.8 3 2.6M14.5 10h4M14.5 14h4"/>',
  salon: '<path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3"/><path d="M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z"/><path d="M6 17v2M18 17v2"/>',
  futur: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><circle cx="12" cy="12" r="3"/>',
  palais: '<path d="M3 18h18M4 18L3 8l5 4 4-7 4 7 5-4-1 10"/>',
  hauss: '<path d="M12 2v4M8 22l4-16 4 16M6 22h12M9 15h6M10.4 10h3.2"/>',
  club: '<path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3"/><path d="M3 11h4v4h10v-4h4v6H3zM6 17v3M18 17v3"/>',
  zen: '<path d="M3 5c6 1.3 12 1.3 18 0M5 9h14M7 6v16M17 6v16M12 6v3"/>',
  serre: '<path d="M12 21V11M12 11C12 7 9 5 5 5c0 4 3 6 7 6zM12 14c0-4 3-6 7-6 0 4-3 6-7 6z"/>',
  chalet: '<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M7.4 10.8L9 12l1.6-1.2"/>',
  medit: '<path d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 14c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 19c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
  nordique: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/>',
  elfes: '<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l9-9"/>',
  steam: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  obs: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  automne: '<path d="M12 22v-6M12 16l-6 1 1-3-4-3 2-1-1-4 4 1 1-3 3 4 3-4 1 3 4-1-1 4 2 1-4 3 1 3z"/>',
  noel: '<path d="M12 2l5 7h-3l4 6h-4l4 5H6l4-5H6l4-6H7zM12 20v2"/>',
  printemps: '<circle cx="12" cy="12" r="2.5"/><path d="M12 9.5C10 6 10 3 12 3s2 3 0 6.5M14.5 12c3.5-2 6.5-2 6.5 0s-3 2-6.5 0M12 14.5c2 3.5 2 6.5 0 6.5s-2-3 0-6.5M9.5 12C6 14 3 14 3 12s3-2 6.5 0"/>',
  ete: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  magie: '<path d="M6 21V10a6 6 0 0 1 12 0v11z"/><path d="M12 4.2V21M6 13h12"/>',
  bnf: '<path d="M3 3h6v2H5v4H3zM15 3h6v6h-2V5h-4zM3 15h2v4h4v2H3zM19 15h2v6h-6v-2h4z"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/>',
  pin: '<path d="M9 4h6l-1 5 3 3H7l3-3z"/><path d="M12 12v8"/>',
  cam: '<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>',
  img: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.8"/><path d="m21 15-5-5L5 21"/>',
  plus: '<rect x="4" y="3" width="13" height="18" rx="2"/><path d="M8 7h5M8 11h5M19 14v6M16 17h6"/>',
  isbn: '<path d="M4 5v14M7 5v14M10 5v14M14 5v14M16 5v14M20 5v14"/>',
  scan: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M8 9v6M11 9v6M14 9v6M17 9v6"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  shelfI: '<path d="M3 4h18M3 12h18M3 20h18"/><path d="M5 4v16M19 4v16"/><path d="M8 7v5M11 6v6M14 8v4"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  tools: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  menu: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 9.3 4.4 4.4 0 0 0 7 18z"/><path d="M9.5 13.5l2 2 3.5-4"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  /* V4.24 : dessins qui remplacent les emojis */
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
  books: '<path d="M4 20V5h4v15M8 20V8h4v12M13.3 6.3l3.6-1 3.6 13.6-3.6 1z"/><path d="M3 20h10"/>',
  tome: '<path d="M6 19.5V4.5A1.5 1.5 0 0 1 7.5 3H18v15H7.5A1.5 1.5 0 0 0 6 19.5 1.5 1.5 0 0 0 7.5 21H18v-3"/><path d="M10 7.5h4.5"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  audio: '<path d="M4.5 14.5V13a7.5 7.5 0 0 1 15 0v1.5"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  pen: '<path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.8z"/><path d="M14.5 6l3.1 3.1"/>',
  hand: '<path d="M9 13.5V5a1.8 1.8 0 0 1 3.6 0v6M12.6 11V9.8a1.7 1.7 0 0 1 3.4 0v1.7M16 11.3a1.6 1.6 0 0 1 3.2.2V15c0 3.6-2.4 6-5.8 6-2.6 0-4-1-5.4-3.2L5 13.6a1.7 1.7 0 0 1 2.8-1.9L9 13.5"/>',
  lock: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2"/>',
  unlock: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.7-1.5M12 15v2"/>',
  key: '<circle cx="8" cy="15.5" r="4.5"/><path d="M11.2 12.3L20 3.5M16 7.5l3 3M13.5 10l2 2"/>',
  family: '<circle cx="8" cy="7.5" r="3"/><circle cx="16.8" cy="9" r="2.4"/><path d="M2.5 20c.4-4.5 2.5-7 5.5-7s5.1 2.5 5.5 7M14.6 14.2c.7-.5 1.4-.7 2.2-.7 2.6 0 4.2 2.4 4.7 6.5"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/>',
  library: '<path d="M3 9l9-5.5L21 9zM3.5 21h17M5 18h14M6.5 9.5V18M10.2 9.5V18M13.8 9.5V18M17.5 9.5V18"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20.5 20.5l-4.8-4.8"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
  place: '<path d="M12 21.5c4.5-5 6.8-8.7 6.8-12a6.8 6.8 0 0 0-13.6 0c0 3.3 2.3 7 6.8 12z"/><circle cx="12" cy="9.5" r="2.4"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7.5 5v14M16.5 5v14M3 9.7h4.5M3 14.3h4.5M16.5 9.7H21M16.5 14.3H21"/>',
  join: '<rect x="3" y="7" width="11" height="13" rx="1.5"/><path d="M10 7V5.5A1.5 1.5 0 0 1 11.5 4h8A1.5 1.5 0 0 1 21 5.5v9a1.5 1.5 0 0 1-1.5 1.5H14"/>',
  share: '<path d="M12 14.5V3.5M8 7.2l4-3.9 4 3.9"/><path d="M8 10.5H5.5V20.5h13V10.5H16"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  folder: '<path d="M3 19V6a1 1 0 0 1 1-1h5l2 2.5h9a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.6 0 2-1 1.7-2.2-.4-1.5.5-2.8 2-2.8h2a3.3 3.3 0 0 0 3.3-3.3C21 7.3 17 3 12 3z"/><circle cx="7.8" cy="11" r="1"/><circle cx="11" cy="7.2" r="1"/><circle cx="15.7" cy="8" r="1"/>',
  stars: '<path d="M9.5 8l1.8 3.8 4.2.6-3 2.9.7 4.2-3.7-2-3.7 2 .7-4.2-3-2.9 4.2-.6zM18 3v5M15.5 5.5h5M20 10.5v3M18.5 12h3"/>',
  trophy: '<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0zM7.5 5.5H4c0 3 1.3 4.8 3.8 5M16.5 5.5H20c0 3-1.3 4.8-3.8 5M12 13.5V17M8.5 20.5h7M9.5 20.5c0-2 1-3.5 2.5-3.5s2.5 1.5 2.5 3.5"/>',
  bubble: '<path d="M4 5h16v11h-9l-4.5 4V16H4z"/><path d="M8 9h8M8 12.3h5"/>',
  next: '<rect x="3" y="5" width="6.5" height="14" rx="1"/><path d="M13 12h8M17.5 8.5L21 12l-3.5 3.5"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8.2 14c1.9 2.7 5.7 2.7 7.6 0M9 9.3v.6M15 9.3v.6"/>',
  calendar: '<rect x="4" y="5" width="16" height="15.5" rx="2"/><path d="M4 10h16M8.5 3v4M15.5 3v4M8 14h2M14 14h2M8 17h2"/>',
  flag: '<path d="M6 21V4M6 5c4-2.5 7 2.2 12 0v9c-5 2.2-8-2.5-12 0"/>',
  page: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 15.5h6"/>',
  thick: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9.5 3v18M12.5 8h3.5"/>',
  shared: '<circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/>',
  medal: '<circle cx="12" cy="15" r="5.5"/><path d="M9 10.3L6.5 3h4L12 7l1.5-4h4L15 10.3"/>',
  warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.2v.3"/>'
};
const I = (n, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n] || ''}</svg>`;
/* V4.24 : dessin au trait à la place d'un emoji, à la taille du texte voisin. Nouvelle icône = une ligne dans PATHS. Jamais d'emoji en couleurs dans l'interface */
const I424 = n => I(n, 'ico i424');
$$('[data-i]').forEach(e => e.innerHTML = I(e.dataset.i));
const THEMES = {
  salon: {name: 'Salon contemporain', short: 'Salon', img: 'assets/piece_salon.webp', unit: {x: 355, y: 70, w: 830, h: 690}},
  futur: {name: 'Nexus futuriste', short: 'Nexus', img: 'assets/piece_futur.webp', unit: {x: 330, y: 95, w: 880, h: 590}},
  // V3.15 : le Cabinet des Mystères devient une bibliothèque enchantée (livres volants, bougies, grimoire lumineux, lumière bleue et violette)
  magie: {name: 'Cabinet des Mystères', short: 'Magique', cat: 'imag', tip: 'Bibliothèque enchantée : livres volants, bougies et grimoire lumineux', img: 'assets/univers/u315_magie.webp', unit: {x: 330, y: 85, w: 880, h: 675}},
  bnf: {name: 'Bibliothèque Prestige', short: 'Grande Biblio.', tip: 'Univers inspiré de la Bibliothèque nationale François-Mitterrand', img: 'assets/piece_bnf.webp', unit: {x: 320, y: 85, w: 905, h: 660}},
 canopee:{name:'Canopée',img:'assets/piece_canopee.webp',unit:{x:355,y:85,w:830,h:660}},
 loft:{name:'Atelier Loft',short:'Loft',img:'assets/piece_loft.webp',unit:{x:340,y:90,w:850,h:655}}
};
/* V3.15 : 15 nouveaux univers, rangés par catégorie (sélecteur de la pièce et Paramètres). Chaque fond n'est
   téléchargé que lorsqu'il est affiché (variable CSS --roomImg) ; les vignettes (assets/univers/t315_*.webp,
   ~10 Ko) sont chargées à la demande (loading="lazy"). Le service worker garde en cache les fonds utilisés. */
const THEME_CATS = [
  {k: 'eleg', short: 'Élégants', name: 'Univers élégants et raffinés'},
  {k: 'nat', short: 'Naturels', name: 'Univers naturels et chaleureux'},
  {k: 'imag', short: 'Imaginaires', name: 'Univers imaginaires et immersifs'},
  {k: 'sais', short: 'Saisonniers', name: 'Univers saisonniers'},
  {k: 'orig', short: 'D’origine', name: 'Univers d’origine'}
];
[['palais', 'Palais Émeraude', 'Émeraude', 'eleg'], ['hauss', 'Élégance Haussmannienne', 'Haussmann', 'eleg'], ['club', 'Club Anglais', 'Club', 'eleg'], ['zen', 'Zen Japonais', 'Zen', 'eleg'],
 ['serre', 'Serre Botanique', 'Serre', 'nat'], ['chalet', 'Chalet Alpin', 'Chalet', 'nat'], ['medit', 'Maison Méditerranéenne', 'Méditerranée', 'nat'], ['nordique', 'Nordique Cocooning', 'Nordique', 'nat'],
 ['elfes', 'Royaume des Elfes', 'Elfes', 'imag'], ['steam', 'Atelier Steampunk', 'Steampunk', 'imag'], ['obs', 'Observatoire Céleste', 'Observatoire', 'imag'],
 ['automne', 'Bibliothèque Automnale', 'Automne', 'sais'], ['noel', 'Bibliothèque de Noël', 'Noël', 'sais'], ['printemps', 'Bibliothèque Printanière', 'Printemps', 'sais'], ['ete', 'Bibliothèque Estivale', 'Été', 'sais']
].forEach(([k, name, short, cat]) => { THEMES[k] = {name, short, cat, img: `assets/univers/u315_${k}.webp`, unit: {x: 330, y: 85, w: 880, h: 675}}; });
Object.keys(THEMES).forEach(k => { const t = THEMES[k]; t.cat = t.cat || 'orig'; t.thumb = `assets/univers/t315_${k}.webp`; });
const themeGroups = () => THEME_CATS.map(c => ({...c, keys: Object.keys(THEMES).filter(k => THEMES[k].cat === c.k)})).filter(g => g.keys.length);

/* ---------- Utilitaires ---------- */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LIG498 = {œ: 'oe', æ: 'ae', ø: 'o', ß: 'ss', ł: 'l', đ: 'd'}, lig498 = s => { s = String(s ?? '').toLowerCase(); return /[œæøßłđ]/.test(s) ? s.replace(/[œæøßłđ]/g, c => LIG498[c]) : s; };   // V4.98 : « cœur » = « coeur », pour comparer seulement (norm sert aussi de clé enregistrée : inchangé)
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const isHex = c => /^#[0-9a-f]{6}$/i.test(c || '');
const eur = (p, src) => p == null || p === '' || isNaN(p) ? '' : (/^Estimation/.test(src || '') ? '≈ ' : '') + Number(p).toLocaleString('fr-FR', {style: 'currency', currency: 'EUR'});
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const addDays = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
const fmtD = d => d ? new Date(d + (d.length === 10 ? 'T12:00:00' : '')).toLocaleDateString('fr-FR') : '';
const isLoaned = b => !b.wish && (!!b.loanTo || b.status === 'Prêté');
const isLate = b => isLoaned(b) && b.loanDue && b.loanDue < today();
const dispTitle = b => b.title || 'Livre à identifier';
/* V3.12 : confirmation dans l'application (remplace la fenêtre « confirm » du navigateur, brutale sur iPhone et
   qui affiche l'adresse du site dans l'app installée). Renvoie une promesse : if (!await ask312('…')) return;
   Sous navigator.webdriver (tests automatiques), la fenêtre du navigateur reste utilisée sauf si window.ASK312_FORCE. */
function ask312(msg, o = {}) {
  if (navigator.webdriver && !window.ASK312_FORCE) return Promise.resolve(window.confirm(msg));
  return new Promise(res => {
    const old = document.getElementById('ask312'); if (old) old.remove();
    const danger = o.danger != null ? o.danger : /supprim|effac|remplac|vider|définitiv|abandonn|déconnect|écras/i.test(msg);
    const el = document.createElement('div'); el.id = 'ask312'; el.className = 'a312';
    el.innerHTML = `<div class="a312-box" role="alertdialog" aria-modal="true"><p class="a312-t"></p><div class="a312-b"><button type="button" class="btn s" data-a="0"></button><button type="button" class="btn ${danger ? 'k' : 'p'}" data-a="1"></button></div></div>`;
    el.querySelector('.a312-t').textContent = T28(String(msg));
    const [no, yes] = el.querySelectorAll('button'); no.textContent = T28(o.cancel || 'Annuler'); yes.textContent = T28(o.ok || (danger ? 'Confirmer' : 'Continuer'));
    const done = v => { document.removeEventListener('keydown', key, true); el.remove(); res(v); };
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(false); } else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); done(true); } };
    el.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) done(b.dataset.a === '1'); else if (e.target === el) done(false); });
    document.addEventListener('keydown', key, true); document.body.appendChild(el); setTimeout(() => yes.focus(), 30);
  });
}
function toast(m, ms = 2800) { const t = $('#toast'); t.style.bottom = ''; t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), ms); }
/* V3.32 : ce qui se passe se voit. Chaque recherche (bases de livres, BnF, couvertures, IA) s'inscrit ici le temps
   qu'elle dure : act332(libellé, {job, bg}) → {step(texte), end()}. Au-delà de 0,7 s, une pastille « ⟳ Recherche… »
   apparaît : dans la fiche ouverte, dans la fenêtre ouverte, sinon en bas de l'écran. Le bouton qui a lancé la
   recherche tourne (.busy332) jusqu'à la fin. Les travaux de fond (bg) restent discrets (pastille d'en-tête habituelle). */
const ACT332 = {seq: 0, L: new Map(), clickAt: 0, chainAt: 0, askAt: 0, bg: 0, btn: null, soon: 0, tick: 0};
/* V4.34 : pendant un travail de fond (IA.inBg ou ACT332.bg), ouvrir une fiche ou toucher un bouton quelconque ne suffit plus :
   seule une recherche demandée par un outil (Notice, tranche, couverture, fenêtre ouverte) s'affiche. */
const fond434 = () => (typeof IA !== 'undefined' && IA.bg > 0) || ACT332.bg > 0;
const outil434 = b => !!b && !b.matches('.x,[data-close]') && (!!b.closest('#mbox,.fsub20,.fiche-tools20,.isbnbox') || (typeof TOOLS58 !== 'undefined' && !!b.id && Object.values(TOOLS58).some(L => Array.isArray(L) && L.includes('#' + b.id))));
/* ouvrir un livre n'est pas demander une recherche (la fiche rouverte sur le même livre après un outil ne compte pas) */
function ouvre434(id, isNew) { if (isNew || (id === NAV.cur && $('#drawer').classList.contains('on'))) return; ACT332.clickAt = ACT332.chainAt = ACT332.askAt = 0; ACT332.btn = null; }
const HOST332 = [[/books\.googleapis|googleapis\.com\/books/, 'Google Books'], [/openlibrary\.org/, 'Open Library'], [/bnf\.fr/, 'BnF'], [/wikidata/, 'Wikidata'],
  [/sudoc|idref/, 'Sudoc'], [/loc\.gov/, 'Library of Congress'], [/dnb\.de/, 'DNB'], [/archive\.org/, 'Internet Archive'], [/crossref/, 'Crossref'], [/europeana/, 'Europeana'],
  [/viaf/, 'VIAF'], [/amazon|leclerc|centprod/, 'Couverture']];
const host332 = url => { const u = String(url || ''), m = HOST332.find(([r]) => r.test(u)); return m ? m[1] : ''; };
function act332(label, o = {}) {
  const now = Date.now(), id = ++ACT332.seq, live = [...ACT332.L.values()];
  const user = !!o.job || (!o.bg && ((fond434() ? now - ACT332.askAt < 3000 : now - ACT332.clickAt < 3000) || (!fond434() || now - ACT332.askAt < 30000) && (now - ACT332.chainAt < 1500 || live.some(a => a.user))));
  const a = {id, label: String(label || ''), step: '', t: now, job: !!o.job, hint: o.hint || '', user, btn: null};
  const bt = ACT332.btn; if (user && bt && now - ACT332.clickAt < 600 && bt.isConnected && !bt.matches('#bSave,.x,[data-close]')) { a.btn = bt; bt.classList.add('busy332'); bt.setAttribute('aria-busy', 'true'); }
  ACT332.L.set(id, a); paint332soon(); let done = false;
  return {
    step(s) { a.step = String(s || ''); paint332soon(); },
    end() { if (done) return; done = true; ACT332.L.delete(id); if (a.user) ACT332.chainAt = Date.now();
      if (a.btn && ![...ACT332.L.values()].some(x => x.btn === a.btn)) { a.btn.classList.remove('busy332'); a.btn.removeAttribute('aria-busy'); }
      paint332soon(); }
  };
}
const busy332 = () => [...ACT332.L.values()].some(a => a.user);
document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('button,.btn'); ACT332.clickAt = Date.now(); ACT332.btn = b || null; if (outil434(b)) ACT332.askAt = ACT332.clickAt; }, true);
function paint332soon() { if (!ACT332.soon) ACT332.soon = setTimeout(() => { ACT332.soon = 0; paint332(); }, 120); }
function paint332() {
  const L = [...ACT332.L.values()].filter(a => a.user), now = Date.now(); let el = document.getElementById('act332');
  if (!L.length) { if (el) el.remove(); clearInterval(ACT332.tick); ACT332.tick = 0; return; }
  const t0 = Math.min(...L.map(a => a.t));
  if (now - t0 < 700) { setTimeout(paint332soon, 720 - (now - t0)); return; }   // recherche rapide : rien ne clignote
  if (!ACT332.tick) ACT332.tick = setInterval(paint332, 1000);
  const job = L.filter(a => a.job).pop(), top = job || L[L.length - 1], tr = s => (typeof T28 === 'function' ? T28(s) : s);
  const dr = document.getElementById('drawer'), md = document.getElementById('modal');
  const host = (dr && dr.classList.contains('on') && document.getElementById('dBody')) || (md && md.classList.contains('on') && document.querySelector('#mbox .mbody')) || document.body;
  if (!el || el.parentNode !== host) { if (el) el.remove(); el = document.createElement('div'); el.id = 'act332'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.setAttribute('data-no-i18n', '');
    el.innerHTML = '<span class="spin"></span><span class="t332"></span><span class="n332"></span><small class="h332"></small>'; if (host === document.body) host.appendChild(el); else host.prepend(el); }
  el.className = host === document.body ? 'fl332' : 'in332';
  const step = String(top.step || '').replace(/…+$/, '').trim(), others = L.length - 1 - (job ? L.filter(a => !a.job && a.t >= job.t).length : 0);
  el.querySelector('.t332').textContent = tr(top.label) + (step ? ' · ' + tr(step) : '') + '…';
  el.querySelector('.n332').textContent = Math.round((now - t0) / 1000) + ' s' + (others > 0 ? ' · +' + others : '');
  const h = el.querySelector('.h332'), hint = job && job.hint && host.id === 'dBody' ? tr(job.hint) : ''; h.textContent = hint; h.hidden = !hint;
  /* la fenêtre affiche déjà sa propre progression (ex. lecture des tranches) : pas de deuxième sablier */
  el.hidden = host !== document.body && [...host.querySelectorAll('.spin')].some(s => !el.contains(s) && s.offsetParent);
}
/* V3.26 : gestionnaire de messages unique (MSG326). toast() = retour immédiat d'une action (inchangé).
   tip326(texte, durée, clé) = astuce ou rappel NON urgent ; nudge326(élément) = carte de proposition (ex. couvertures manquantes).
   Les deux attendent un écran libre : pas de fiche, fenêtre, aide, visite guidée, zoom 3D, accueil, glisser-déposer ni saisie au clavier,
   et jamais par-dessus un autre message (toast, bandeau ↶, autre carte). Un seul à la fois ; une carte se cache dès que l'écran redevient occupé
   (ex. une fiche s'ouvre) et revient ensuite. Vérification toutes les 0,7 s seulement tant qu'un message attend. */
const MSG326 = {tips: [], nudges: [], gap: 0, iv: 0};
function busy326() {
  const a = document.activeElement, typing = !!a && a !== document.body && (a.isContentEditable || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || (a.tagName === 'INPUT' && !/^(checkbox|radio|range|button|submit|file|color|reset)$/i.test(a.type || '')));
  return typing || document.hidden || !!document.querySelector('#drawer.on,#modal.on,#help51.on,#tuto41.on,#zoom55.on,#raf77,#ask312,#ac463,#pin337,#age340,#pinAsk340,#who342,#ouv491,#rec342,#pinNew342,#welcome.on,#w314.on,.ddw.open') || /\bz63on\b/.test(document.documentElement.className) || document.body.classList.contains('dnd');
}
function msgOn326() { return !!document.querySelector('#toast.on,#undo.on'); }
/* V4.48 : si() = l'astuce a-t-elle encore un sens ? (sinon elle n'est pas montrée, ni comptée comme vue) ; act = [libellé, action] : un bouton dans le message ; vu() = appelé quand elle s'affiche */
function tip326(m, ms = 6000, key = '', {si = null, act = null, vu = null} = {}) {
  if (key) { try { if (localStorage.getItem(key)) return; } catch (e) {} }
  if (!MSG326.tips.some(x => x.m === m)) MSG326.tips.push({m, ms, key, si, act, vu}); pump326();
}
function actTip443([label, go], tip) {
  const t = $('#toast'), b = document.createElement('button'); b.type = 'button'; b.className = 'act443'; b.tip = tip; b.textContent = T28(label);
  b.onclick = () => { t.classList.remove('on'); go(); }; t.appendChild(b);
  const iv = setInterval(() => { if (!b.isConnected || !t.classList.contains('on')) return clearInterval(iv); if (busy326()) { clearInterval(iv); cede454(t, b); } }, 200);   // V4.54 : une fiche ou une fenêtre s'ouvre
}
/* V4.54 : le rappel laisse la place (avant : seulement devant un menu ; il couvrait les boutons d'« Ajuster le détourage » sur iPhone) et revient quand l'écran est libre */
function cede454(t, b) { t.classList.remove('on'); clearTimeout(t._t); if (b.tip) { MSG326.tips.unshift(b.tip); MSG326.gap = 0; setTimeout(pump326, 300); } }
/* un menu s'ouvre (Outils, Vue…) : le message lui laisse la place, et revient quand l'écran est libre */
document.addEventListener('click', e => {
  const t = $('#toast'), b = t && t.classList.contains('on') && t.querySelector('.act443'); if (!b || !e.target.closest || !e.target.closest('.ddt')) return;
  cede454(t, b);
}, true);
/* V4.48 : rappel de sauvegarde, une fois par jour au plus et jamais en mode enfant (avant : à chaque ouverture, quatre lignes sur le meuble) */
function rappel443() {
  const K = 'scanly_rappel443'; try { if (kid337() || localStorage.getItem(K) === today()) return; } catch (e) {}
  tip326('Gardez une copie de vos livres.', 8000, '', {si: () => !kid337(), act: ['Enregistrer', backupNow], vu: () => { try { localStorage.setItem(K, today()); } catch (e) {} }});
}
/* V4.20 : une astuce ne couvre plus la barre du bas de la pièce 3D (#camBar) : elle s'affiche juste au-dessus */
function above418() {
  const t = $('#toast'), c = $('#camBar'); if (!t || !c || !$('#v-lib')?.classList.contains('on')) return;
  const r = c.getBoundingClientRect(); if (r.height && r.top > innerHeight / 2) t.style.bottom = Math.round(innerHeight - r.top + 10) + 'px';
}
/* V4.20 : prêts en retard : une fois par jour, ou dès qu'un nouveau prêt passe en retard (avant : à chaque ouverture). La pastille rouge de l'onglet reste. */
function lateTip418(late) {
  const ids = late.map(b => b.id), old = lsGet418('scanly_late418', {}); if (old.d === today() && ids.every(id => (old.ids || []).includes(id))) return;
  try { localStorage.setItem('scanly_late418', JSON.stringify({d: today(), ids})); } catch (e) {}
  tip326(`${late.length} prêt(s) en retard : ${late.slice(0, 2).map(b => `« ${b.title} » (${b.loanTo || '?'})`).join(', ')}${late.length > 2 ? '…' : ''} – voir l’onglet « Prêts et emprunts »`, 5000);
}
function lsGet418(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
function nudge326(el) { el.classList.add('nudge326'); el.hidden = true; document.body.appendChild(el); MSG326.nudges.push(el); pump326(); return el; }
function pump326() {
  const Q = MSG326; Q.nudges = Q.nudges.filter(n => n.isConnected);
  const shown = Q.nudges.find(n => !n.hidden), busy = busy326();
  if (shown) { if (busy || msgOn326()) shown.hidden = true; }
  else if (!busy && !msgOn326() && Date.now() > Q.gap) {
    Q.tips = Q.tips.filter(x => !x.si || x.si());
    const t = Q.tips.shift();
    if (t) { if (t.key) { try { localStorage.setItem(t.key, '1'); } catch (e) {} } toast(T28(t.m), t.ms); if (t.act) actTip443(t.act, t); if (t.vu) t.vu(); above418(); Q.gap = Date.now() + t.ms + 1500; }
    else if (Q.nudges[0]) Q.nudges[0].hidden = false;
  }
  const need = Q.tips.length || Q.nudges.length;
  if (need && !Q.iv) Q.iv = setInterval(pump326, 700); else if (!need && Q.iv) { clearInterval(Q.iv); Q.iv = 0; }
}
/* V4.81 : 4,5 pour 1 sur toutes les couleurs de tranche */
function txtCol(hex) { if (!isHex(hex)) return '#F8F6F0'; const L = lum481(parseInt(hex.slice(1), 16)); return L <= .165 ? '#F8F6F0' : L <= .183 ? '#fff' : L < .207 ? '#000' : '#1a1410'; }
function lum481(n) { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(n >> 16) + .7152 * f((n >> 8) & 255) + .0722 * f(n & 255); }
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => clamp(Math.round(v * f), 0, 255).toString(16).padStart(2, '0')).join(''); }
function fbColor(b) { const p = ['#7d2a33','#1d3a73','#2c5d4a','#8a6a35','#4f3769','#1f5f6b','#9a4e2a','#3b3e46','#a5823f','#5e2430','#2d4f86','#6b7b3a','#c9c2b0','#e8e2d4']; return p[hash((b.title || b.id) + (b.author || '')) % p.length]; }
const colOf = b => isHex(b.color) ? b.color : fbColor(b);
function hueOf(hex) { const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d < .1) return 400 + (1 - mx) * 100; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; }
function sim(a, b) { const A = new Set(norm(a).split(' ').filter(w => w.length > 1)), B = new Set(norm(b).split(' ').filter(w => w.length > 1)); if (!A.size || !B.size) return 0; let i = 0; A.forEach(w => B.has(w) && i++); return i / Math.min(A.size, B.size); }
const keyOf = b => (norm(b.title) || tN83(b.title)) + '|' + norm((b.author || '').split(/[,&]/)[0]) + '|' + (b.volume || '');
const lastName = b => (b.author || '').split(',')[0].trim().split(' ').pop();
/* image de tranche : data URL -> URL objet (plus léger à afficher) */
const SPURL = new Map();
function spineURL(b) {
  if (!b || !b.spineImg) return ''; if (isBlobImg(b.spineImg)) return b.spineImg; // V3.60 : image rangée, son adresse sert directement
  const k = b.id + ':' + b.spineImg.length; if (SPURL.has(k)) return SPURL.get(k);
  try { const [h, d] = b.spineImg.split(','), bin = atob(d), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([u], {type: (h.match(/data:([^;]+)/) || [])[1] || 'image/jpeg'})); SPURL.set(k, url); return url; } catch (e) { return ''; }
}

/* ---------- IndexedDB ----------
   V2.26 : les images (tranches, couvertures, dos, photos d'origine) ne sont plus rangées DANS les fiches.
   Chaque image est stockée une seule fois dans le magasin « imgs » (en Blob, plus compact que le texte base64),
   repérée par son empreinte SHA-1 ; la fiche enregistrée ne garde qu'une référence « §img:<empreinte> ».
   DB.all() remet les images à leur place ; depuis la V3.60 elles sont lues à la demande (voir plus bas).
   Les anciennes fiches (images incluses) restent lisibles et sont converties une fois au démarrage.
   Les points de restauration partagent les mêmes images au lieu de les recopier. */
const IMG_TAG = '§img:', IMG_STORES = ['books', 'cases', 'imports', 'trash'];
const isDataImg = v => typeof v === 'string' && v.startsWith('data:image') && v.length > 600;
const IMGCACHE = new Map(); // empreinte -> adresse « blob: » déjà créée (ou data URL si l'image n'est pas en base64)
const HASHOF = new Map(); // data URL -> empreinte (évite de recalculer à chaque enregistrement)
async function imgHash(s) { let h = HASHOF.get(s); if (!h) { h = await sha1Hex(s); HASHOF.set(s, h); } return h; }
async function sha1Hex(s) { const d = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s)); return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join(''); }
function dataURLToBlob(u) { const i = u.indexOf(','), head = u.slice(0, i); if (!/;base64$/.test(head)) return null;
  const bin = atob(u.slice(i + 1)), a = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) a[k] = bin.charCodeAt(k);
  return {head, blob: new Blob([a], {type: (head.match(/^data:([^;]+)/) || [])[1] || 'image/jpeg'})}; }
function blobToDataURL(rec) { if (typeof rec.data === 'string') return Promise.resolve(rec.data);
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => { const u = r.result; res(rec.head + u.slice(u.indexOf(','))); }; r.onerror = () => rej(r.error); r.readAsDataURL(rec.blob); }); }
/* =====================================================================
   V3.60 – IMAGES À LA DEMANDE
   Avant : à l'ouverture, toutes les images étaient relues et gardées en mémoire en texte base64 (3,4 s et 77 Mo pour
   2 000 images). Maintenant l'ouverture ne prend que les Blob (de simples poignées vers le stockage) ; dans une fiche relue,
   « b.cover », « b.spineImg », « imp.hd[0] »… sont des accesseurs qui créent une adresse « blob: » à la première lecture.
   - Lire le champ donne une adresse utilisable partout (img, srcToImg, fetch) ; une image toute neuve reste une data URL.
   - Pour savoir s'il y a une image, la comparer ou connaître sa taille SANS la charger, sur beaucoup de livres :
     hasImg360 / imgKey360 / imgLen360. Pour obtenir la data URL (sauvegarde, envoi à l'IA) : await imgData360(v).
   - Une adresse « blob: » ne vaut que pour cette ouverture : elle ne doit jamais être enregistrée telle quelle.
     DB.put la remplace par la référence ; pour écrire dans une transaction à soi, passer par DB.prep.
   ===================================================================== */
const IMG74 = {stored: new Set(), blob: new Map(), head: new Map(), skipped: 0, written: 0}; // empreinte -> Blob rangé, en-tête « data:… »
const isBlobImg = v => typeof v === 'string' && v.startsWith('blob:') && HASHOF.has(v);
function imgURL360(h) { let u = IMGCACHE.get(h); if (u) return u; const bl = IMG74.blob.get(h); if (!bl) return null;
  try { u = URL.createObjectURL(bl); } catch (e) { return null; } IMGCACHE.set(h, u); HASHOF.set(u, h); return u; }
function lazyImg360(o, k, h) {
  const get = () => imgURL360(h); get.h360 = h;
  Object.defineProperty(o, k, {enumerable: true, configurable: true, get, set(v) { Object.defineProperty(this, k, {value: v, writable: true, enumerable: true, configurable: true}); }});
}
/* empreinte d'une image pas encore modifiée, sans la charger ('' sinon) */
function refOf360(o, k) { const d = o && Object.getOwnPropertyDescriptor(o, k); return d ? d.get ? d.get.h360 || '' : isBlobImg(d.value) ? HASHOF.get(d.value) : '' : ''; }
const hasImg360 = (o, k) => !!(refOf360(o, k) || (o && o[k]));
/* identité stable d'une image (la même d'une ouverture à l'autre) */
function imgKey360(o, k) { const h = refOf360(o, k); if (h) return IMG_TAG + h; const v = o && o[k], hh = isDataImg(v) && HASHOF.get(v); return hh ? IMG_TAG + hh : v; }
/* longueur de la data URL, comme avant la V3.60 (elle sert dans les validations enregistrées) */
function imgLen360(o, k) { const h = refOf360(o, k); if (!h) return o && o[k] ? o[k].length : undefined; const bl = IMG74.blob.get(h); return bl ? IMG74.head.get(h).length + 1 + 4 * Math.ceil(bl.size / 3) : undefined; }
async function imgData360(v) { // adresse « blob: » ou référence -> data URL ; le reste est rendu tel quel
  const h = isBlobImg(v) ? HASHOF.get(v) : typeof v === 'string' && v.startsWith(IMG_TAG) ? v.slice(IMG_TAG.length) : ''; if (!h) return v;
  if (!IMG74.blob.has(h)) await DB.loadImgs([h]);
  if (IMG74.blob.has(h)) return blobToDataURL({head: IMG74.head.get(h), blob: IMG74.blob.get(h)});
  return IMGCACHE.get(h) || null;
}
/* copie complète d'une fiche ou d'une liste, images en data URL (sauvegarde) */
async function full360(o) {
  if (typeof o === 'string') return imgData360(o);
  if (!o || typeof o !== 'object' || o instanceof Blob) return o;
  if (Array.isArray(o) && o.length > 24) { const r = []; for (let i = 0; i < o.length; i += 24) r.push(...await Promise.all(o.slice(i, i + 24).map(full360))); return r; }
  const r = Array.isArray(o) ? [] : {};
  for (const k of Object.keys(o)) { const h = refOf360(o, k); r[k] = h ? await imgData360(IMG_TAG + h) : await full360(o[k]); }
  return r;
}
/* remplace les images d'un objet par leur référence ; out reçoit {h, rec} à écrire.
   V2.74 : une image déjà rangée n'est pas reconvertie ; writeImgs vérifie qu'elle est bien là */
async function externImgs(o, out) {
  if (isDataImg(o)) { const h = await imgHash(o);
    if (!out.has(h)) { if (IMG74.stored.has(h)) out.set(h, {h, lazy74: o}); else { const b = dataURLToBlob(o); out.set(h, b ? {h, head: b.head, blob: b.blob} : {h, data: o}); } }
    return IMG_TAG + h; }
  if (isBlobImg(o)) { const h = HASHOF.get(o); if (!out.has(h)) out.set(h, {h, lazy74: ''}); return IMG_TAG + h; }
  if (!o || typeof o !== 'object' || o instanceof Blob) return o;
  const r = Array.isArray(o) ? [] : {};
  for (const k of Object.keys(o)) { const h = refOf360(o, k); if (h) { if (!out.has(h)) out.set(h, {h, lazy74: ''}); r[k] = IMG_TAG + h; } else r[k] = await externImgs(o[k], out); }
  return r;
}
function collectRefs(o, set) {
  if (typeof o === 'string') { if (o.startsWith(IMG_TAG)) set.add(o.slice(IMG_TAG.length)); }
  else if (Array.isArray(o)) o.forEach(v => collectRefs(v, set));
  else if (o && typeof o === 'object') for (const k in o) collectRefs(o[k], set);
  return set;
}
function internImgs(o) { // après DB.loadImgs
  if (typeof o === 'string' && o.startsWith(IMG_TAG)) return IMGCACHE.get(o.slice(IMG_TAG.length)) ?? null;
  if (!o || typeof o !== 'object') return o;
  const r = Array.isArray(o) ? [] : {};
  for (const k of Object.keys(o)) { const v = o[k], h = typeof v === 'string' && v.startsWith(IMG_TAG) ? v.slice(IMG_TAG.length) : ''; if (h && IMG74.blob.has(h)) lazyImg360(r, k, h); else r[k] = internImgs(v); }
  return r;
}
const DB = {
  db: null,
  open() { return new Promise((res, rej) => { const r = indexedDB.open('scanly', 4);
    r.onupgradeneeded = () => { const d = r.result; IMG_STORES.forEach(s => { if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, {keyPath: 'id'}); });
      if (!d.objectStoreNames.contains('imgs')) d.createObjectStore('imgs', {keyPath: 'h'}); };
    r.onsuccess = () => { this.db = r.result; r.result.onversionchange = () => r.result.close();   /* V3.77 : « Tout effacer » lancé dans un autre onglet */ res(); }; r.onerror = () => rej(r.error); }); },
  tx(stores, mode, fn) { return new Promise((res, rej) => { const t = this.db.transaction(stores, mode); let out; try { out = fn(t); } catch (e) { try { t.abort(); } catch (x) {} return rej(e); }
    t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('Enregistrement annulé')); }); },
  run(st, mode, fn) { return this.tx(st, mode, t => fn(t.objectStore(st))); },
  /* prend les Blob des images pas encore connues, en une transaction, sans les lire */
  async loadImgs(hs) { const need = [...hs].filter(h => !IMG74.blob.has(h) && !IMGCACHE.has(h)); if (!need.length) return;
    const recs = []; await this.tx('imgs', 'readonly', t => { const s = t.objectStore('imgs'); need.forEach(h => { const q = s.get(h); q.onsuccess = () => q.result && recs.push(q.result); }); });
    recs.forEach(r => { if (r.blob instanceof Blob) { IMG74.blob.set(r.h, r.blob); IMG74.head.set(r.h, r.head); } else if (typeof r.data === 'string') { IMGCACHE.set(r.h, r.data); HASHOF.set(r.data, r.h); } else return; IMG74.stored.add(r.h); });
    need.filter(h => !IMG74.stored.has(h)).forEach(h => console.warn('LibraID : image introuvable', h)); },
  async resolve(list) { const hs = collectRefs(list, new Set()); if (!hs.size) return list; await this.loadImgs(hs); return internImgs(list); },
  allRaw(st) { return this.run(st, 'readonly', s => s.getAll()); },
  async all(st) { const L = await this.allRaw(st); return IMG_STORES.includes(st) ? this.resolve(L) : L; },
  /* prépare les fiches (empreintes calculées AVANT d'ouvrir la transaction, sinon IndexedDB la ferme) */
  async prep(st, a) { const imgs = new Map(); if (!IMG_STORES.includes(st)) return {rows: a, imgs}; const rows = []; for (const o of a) rows.push(rendre494(await externImgs(o, imgs))); return {rows, imgs}; },
  writeImgs(t, imgs) { if (!imgs.size) return; const s = t.objectStore('imgs');
    const add = r => { s.put(r); IMG74.written++; IMG74.stored.add(r.h); if (r.blob) { IMG74.blob.set(r.h, r.blob); IMG74.head.set(r.h, r.head); } };
    imgs.forEach(r => { if (r.lazy74 === undefined) return add(r);
      s.count(r.h).onsuccess = e => { if (e.target.result) { IMG74.skipped++; return; } // même transaction : rien ne peut l'effacer entre-temps
        const bl = IMG74.blob.get(r.h), b = !bl && r.lazy74 ? dataURLToBlob(r.lazy74) : null; // effacée par le ménage mais encore en mémoire : réécrite
        if (bl) add({h: r.h, head: IMG74.head.get(r.h), blob: bl}); else if (b) add({h: r.h, head: b.head, blob: b.blob}); else if (r.lazy74 || IMGCACHE.has(r.h)) add({h: r.h, data: r.lazy74 || IMGCACHE.get(r.h)}); }; }); },
  /* V4.17 : une écriture refusée (plus de place…) n'est plus muette : lost417 prévient et garde de quoi réessayer (js/131_v417.js) */
  async putMany(st, a) { if (!a.length) return; if (st === 'books') { miens461(a); a.forEach(fidele478); }   // V4.78 : toute écriture, d'où qu'elle vienne
    try { const {rows, imgs} = await this.prep(st, a), r = await this.tx(imgs.size ? [st, 'imgs'] : st, 'readwrite', t => { this.writeImgs(t, imgs); const s = t.objectStore(st); rows.forEach(o => s.put(o)); }); kept417(st, a.map(o => o.id)); return r; }
    catch (e) { lost417(e, st, a); throw e; } },
  put(st, o) { return this.putMany(st, [o]); },
  del(st, id) { return this.delMany(st, [id]); },
  async delMany(st, ids) { try { await this.run(st, 'readwrite', s => { ids.forEach(id => s.delete(id)); }); kept417(st, ids); } catch (e) { lost417(e, st, null, ids); throw e; } },
  clear(st) { return this.run(st, 'readwrite', s => s.clear()); },
  /* remplace TOUTE la bibliothèque en une seule transaction : en cas de coupure, rien n'est à moitié écrit */
  /* V3.59 : guard() est appelé juste avant d'écrire, sans aucune attente entre les deux ; false = on n'écrit rien et on renvoie false */
  async replaceAll(data, guard) { const prepared = {}, imgs = new Map();
    for (const st of IMG_STORES) { const p = await this.prep(st, data[st] || []); prepared[st] = p.rows; p.imgs.forEach((v, k) => imgs.set(k, v)); }
    if (guard && !guard()) return false;
    return this.tx([...IMG_STORES, 'imgs'], 'readwrite', t => { this.writeImgs(t, imgs); for (const st of IMG_STORES) { const s = t.objectStore(st); s.clear(); prepared[st].forEach(o => s.put(o)); } }); },
  /* conversion unique des fiches enregistrées avant la V2.26 (images incluses dans la fiche) */
  async migrateImgs() { let n = 0;
    for (const st of IMG_STORES) { const raw = await this.allRaw(st), old = raw.filter(o => JSON.stringify(o).includes('"data:image'));
      for (let i = 0; i < old.length; i += 40) { const part = old.slice(i, i + 40), {rows, imgs} = await this.prep(st, part);
        await this.tx([st, 'imgs'], 'readwrite', t => { this.writeImgs(t, imgs); const s = t.objectStore(st); rows.forEach(o => s.put(o)); }); n += part.length; } }
    return n; },
  /* efface les images que plus aucune fiche, ni aucun point de restauration, n'utilise */
  async gcImgs(extraRefs) { // une seule transaction : aucune écriture ne peut se glisser entre la lecture et l'effacement
    let dead = []; await this.tx([...IMG_STORES, 'imgs'], 'readwrite', t => { const used = new Set(extraRefs || []); let left = IMG_STORES.length, keys = null;
      const done = () => { if (left || !keys) return; dead = keys.filter(h => !used.has(h)); const s = t.objectStore('imgs'); dead.forEach(h => s.delete(h)); };
      t.objectStore('imgs').getAllKeys().onsuccess = e => { keys = e.target.result; done(); };
      IMG_STORES.forEach(st => { t.objectStore(st).getAll().onsuccess = e => { collectRefs(e.target.result, used); left--; done(); }; }); });
    dead.forEach(h => IMG74.stored.delete(h)); return dead.length; } // le Blob reste en mémoire : une fiche affichée ou ↶ peut encore s'en servir
};

/* ---------- État ---------- */
let books = [], cases = [], imports = [], curCase = localStorage.getItem('scanly_case') || '';
/* V3.17 : la vue d'ensemble a fait redémarrer l'appli (marque scanly_all317 restée en place, voir js/64_v298.js guard317) :
   on rouvre sur un meuble au lieu de la vue d'ensemble, et celle-ci sera dessinée encore plus légère sur cet appareil. */
const CRASH317 = (() => { try { const t = +localStorage.getItem('scanly_all317') || 0; localStorage.removeItem('scanly_all317');
  if (!t || Date.now() - t > 864e5) return 0; localStorage.setItem('scanly_allcap317', '1'); return t; } catch (e) { return 0; } })();
if (CRASH317 && curCase === ALL) curCase = '';
/* V4.35 : même sécurité devant un meuble (marque scanly_run435 = heure du dernier geste dans la pièce, voir js/141_v435.js) :
   si l'appli redémarre moins de 2 min après un geste sans avoir été fermée ni quittée, la pièce est dessinée plus légère sur cet appareil. */
const CRASH435 = (() => { try { const t = +localStorage.getItem('scanly_run435') || 0; localStorage.removeItem('scanly_run435');
  if (!t || Date.now() - t > 12e4) return 0; localStorage.setItem('scanly_cap435', '1'); return t; } catch (e) { return 0; } })();
let theme = THEMES[localStorage.getItem('scanly_theme')] ? localStorage.getItem('scanly_theme') : 'salon';
let rt = theme, aiHits = null, drag = null, justDragged = false;
const SEL = new Set();
let SMETA = {}; try { SMETA = JSON.parse(localStorage.getItem('scanly_series') || '{}'); } catch (e) {}
const F = {q: '', type: '', status: '', author: '', genre: '', format: '', sort: 'shelf'};
const CAM = {view: localStorage.getItem('scanly_cam') || 'front', dusk: localStorage.getItem('scanly_dusk') === '1',
  ghost: localStorage.getItem('scanly_ghost') !== '0', photo: localStorage.getItem('scanly_photo') !== '0', sel: false};
/* V3.28 : cfg.key = « l'IA est utilisable » (clé Gemini, clé Claude ou relais) ; cfg.gkey = la clé Google seule ;
   cfg.model = modèle principal, figé (jamais de montée en silence, voir js/01_ia.js). */
const cfg = { get key() { return typeof IA !== 'undefined' && IA.ready() ? (IA.provider() === 'claude' ? IA.ckey() || 'relais' : localStorage.getItem('scanly_key') || 'relais') : ''; },
  get gkey() { return VENTEIA488 ? '' : (localStorage.getItem('scanly_key') || '').trim(); },
  get model() { return typeof IA !== 'undefined' ? IA.mainModel() : localStorage.getItem('scanly_model') || MODELS[0]; } };
/* ---------- V4.91 : meubles et étagères masqués aux enfants ----------
   Réglage du meuble, synchronisé avec lui : c.cache491 = true (tout le meuble), c.etag491 = [2, 3] (ces étagères). Quand un enfant utilise
   l'appareil, ces meubles, leurs livres et leurs photos quittent books / cases / imports pour HID491 : aucun écran (pièce, recherche,
   catalogue, séries, suggestions, lectures, tableau de bord…) ne peut donc les montrer, même un écran ajouté plus tard.
   La base de l'appareil n'est pas touchée : synchronisation, points de restauration et sauvegarde gardent tout (tous491).
   RÈGLE : un code qui efface ou annule quelque chose parce qu'un livre ou un meuble est ABSENT de books / cases doit regarder tous491(). */
const HID491 = {books: [], cases: [], imports: [], pret: false, avant: null};
const tous491 = k => { const L = {books, cases, imports}[k]; return HID491[k].length ? L.concat(HID491[k]) : L; };
const min491 = n => { const p = prof342(n); return !!(p.kid || (p.age && p.age !== 'adult')); };   // profil d'un enfant ou d'un mineur
const brut491 = () => kid337() || minor340() || kidProf342();
/* Sans code parent, quitter un profil enfant par n'importe quel chemin (âge, assistant, lecteur retiré…) ne rend pas les meubles : ils
   restent masqués jusqu'au code (marque scanly_cache491). Sans code parent sur l'appareil, le profil actif décide seul. */
function masque491() {
  if (brut491()) { localStorage.setItem('scanly_cache491', '1'); return true; }
  if (!localStorage.getItem('scanly_cache491')) return false;
  if (pin342() && Date.now() >= MODE337.until) { HID491.demande = true; return true; }
  localStorage.removeItem('scanly_cache491'); return false;
}
const rangs491 = c => new Set(c && Array.isArray(c.etag491) ? c.etag491 : []);
/* range les listes selon la personne ; appelée après chaque lecture de la base, à chaque changement de profil ou de mode, et avant chaque affichage */
function trie491() {
  if (!HID491.pret || (typeof FAM339 !== 'undefined' && FAM339.real)) return;
  const H = HID491, avait = H.books.length + H.cases.length + H.imports.length;
  if (!avait && !cases.some(c => c.cache491 || (c.etag491 || []).length)) { H.avant = false; H.demande = false; if (localStorage.getItem('scanly_cache491')) localStorage.removeItem('scanly_cache491'); return; }
  if (avait) for (const k of ['books', 'cases', 'imports']) { const L = {books, cases, imports}[k], vus = new Set(L.map(x => x.id)), R = H[k].filter(x => !vus.has(x.id)); H[k] = [];
    if (!R.length) continue; if (k === 'books') books = L.concat(R); else if (k === 'imports') imports = L.concat(R); else cases = L.concat(R).sort((a, b) => a.createdAt - b.createdAt); }
  const dem = H.demande; H.demande = false; const deja = !!localStorage.getItem('scanly_cache491'), on = masque491();
  if (on) {
    const tout = new Set(), rangs = new Map();
    for (const c of cases) { const r = rangs491(c), n = Math.max(c.rows || 3, ...books.filter(b => b.caseId === c.id).map(b => b.row || 1));
      if (c.cache491 || (r.size && Array.from({length: n}, (_, i) => i + 1).every(i => r.has(i)))) tout.add(c.id); else if (r.size) rangs.set(c.id, r); }
    const cache = b => !!b.caseId && (tout.has(b.caseId) || !!rangs.get(b.caseId)?.has(b.row || 1));
    H.books = books.filter(cache); const ids = new Set(H.books.map(b => b.id)), photos = new Set(H.books.flatMap(b => [b.importId, b.srcRef && b.srcRef.imp]));
    H.cases = cases.filter(c => tout.has(c.id)); H.imports = imports.filter(i => tout.has(i.caseId) || photos.has(i.id));
    books = books.filter(b => !ids.has(b.id)); cases = cases.filter(c => !tout.has(c.id)); imports = imports.filter(i => !H.imports.includes(i));
    if (tout.has(curCase)) curCase = '';
    ids.forEach(id => SEL.delete(id)); if (aiHits && [...aiHits].some(id => ids.has(id))) aiHits = null;
    if (NAV.cur && ids.has(NAV.cur) && $('#drawer').classList.contains('on')) { closeDrawer(); closeModal(); }
    if (!deja) { UNDO.stack = []; UNDO.redo = []; persistUndo(); J70.reset(); }   // ↶ rendrait à l'enfant ce que le parent vient de faire
  }
  H.avant = on; if (H.demande && !dem) setTimeout(demande491, 300);
}
/* un enfant ne réorganise pas un meuble dont une étagère est masquée : il déplacerait sans le voir ce qu'elle contient */
function fige491(c, rang) {
  if (!HID491.avant) return false; const r = rangs491(c); if (!r.size || (rang && !r.has(rang))) return false;
  toast(T28(rang ? 'Cette étagère n’est pas disponible : choisissez-en une autre.' : 'Les étagères de ce meuble sont réglées par un parent.'), 4000); return true;
}
/* les étagères masquées suivent leur étagère quand un parent les déplace ou en supprime une : f(ancien n°) = nouveau n°, 0 = supprimée */
async function suit491(c, f) { const r = [...rangs491(c)]; if (!r.length) return; const n = [...new Set(r.map(f).filter(Boolean))].sort((a, b) => a - b); if (n.length) c.etag491 = n; else delete c.etag491; await DB.put('cases', c); }
async function load() {
  Object.assign(HID491, {books: [], cases: [], imports: [], pret: true});
  books = await DB.all('books'); cases = (await DB.all('cases')).sort((a, b) => a.createdAt - b.createdAt); imports = await DB.all('imports');
  books.forEach(b => { if (b.loan && !b.loanTo) { b.loanTo = b.loan; delete b.loan; } });
  books.forEach(masque494); await migrateImports(); trie491();
}
/* Imports réalisés avant la V1.5 : regroupés par meuble et heure d'ajout */
async function migrateImports() {
  const legacy = books.filter(b => !b.importId && !b.wish && b.addedAt).sort((a, b) => (a.caseId || '').localeCompare(b.caseId || '') || a.addedAt - b.addedAt);
  const groups = []; let g = null;
  legacy.forEach(b => { if (!g || g.caseId !== b.caseId || b.addedAt - g.last > 120000) { g = {caseId: b.caseId, last: b.addedAt, items: []}; groups.push(g); } g.items.push(b); g.last = b.addedAt; });
  const ch = [];
  for (const gr of groups.filter(x => x.items.length >= 3)) {
    const imp = {id: 'imp_' + uid(), date: new Date(gr.items[0].addedAt).toISOString(), caseId: gr.caseId, count: gr.items.length, photos: [], legacy: true};
    imports.push(imp); await DB.put('imports', imp);
    gr.items.sort((a, b) => (a.row || 1) - (b.row || 1) || (a.position || 0) - (b.position || 0)).forEach((b, i) => {
      b.importId = imp.id; b.importOrder = i; if (!b.orig) b.orig = {caseId: b.caseId || null, row: b.row || 1, position: b.position || i + 1}; ch.push(b); });
  }
  if (ch.length) await DB.putMany('books', ch);
}
async function saveBook(b) { if (b.sur478) sur478(b); b.updatedAt = Date.now(); await DB.put('books', b); const i = books.findIndex(x => x.id === b.id); i >= 0 ? books[i] = b : books.push(b); }
function nextPos(caseId, row, excl) { return Math.max(0, ...books.filter(b => b.caseId === caseId && (b.row || 1) === (row || 1) && !(excl && excl.has(b.id))).map(b => b.position || 0)) + 1; }
function renumber(caseId, row) { const L = books.filter(b => b.caseId === caseId && (b.row || 1) === row).sort((a, b) => (a.position ?? 999) - (b.position ?? 999)); L.forEach((b, i) => b.position = i + 1); return L; }
function newBook(o) { return Object.assign({id: uid(), title: '', author: '', type: 'Roman', status: 'À lire', row: 1, addedAt: Date.now()}, o); }
const locOf = b => { const c = cases.find(x => x.id === b.caseId); return c ? `${c.name} · ét.${b.row || 1} pos.${b.position || '?'}` : 'non rangé'; };
async function newCase(name, rows = 3) { const c = {id: uid(), name: name.trim() || 'Meuble ' + (cases.length + 1), photos: [], rows: Math.max(3, rows), createdAt: Date.now()}; await DB.put('cases', c); cases.push(c); return c; }

/* ---------- Historique des déplacements (Annuler / Rétablir) ---------- */
const UNDO = {stack: [], redo: []};
try { UNDO.stack = JSON.parse(localStorage.getItem('scanly_undo') || '[]'); } catch (e) {}
const snapPos = () => books.map(b => [b.id, b.caseId ?? null, b.row || 1, b.position ?? null]);
function persistUndo() { try { localStorage.setItem('scanly_undo', JSON.stringify(UNDO.stack.slice(-25))); } catch (e) { UNDO.stack = UNDO.stack.slice(-8); } updUndoBtns(); }
function pushUndo(label) { UNDO.stack.push({label, at: Date.now(), s: snapPos()}); if (UNDO.stack.length > 25) UNDO.stack.shift(); UNDO.redo = []; persistUndo(); }
async function applySnap(s) {
  const m = new Map(s.map(x => [x[0], x])), ch = [];
  books.forEach(b => { const x = m.get(b.id); if (x && (b.caseId !== x[1] || (b.row || 1) !== x[2] || b.position !== x[3])) { b.caseId = x[1]; b.row = x[2]; b.position = x[3]; ch.push(b); } });
  await DB.putMany('books', ch); return ch.length;
}
async function undo() { const u = UNDO.stack.pop(); if (!u) return toast('Rien à annuler'); UNDO.redo.push({label: u.label, s: snapPos()}); await applySnap(u.s); persistUndo(); animateRender(renderAll); toast('↶ Annulé : ' + u.label); }
async function redo() { const r = UNDO.redo.pop(); if (!r) return toast('Rien à rétablir'); UNDO.stack.push({label: r.label, at: Date.now(), s: snapPos()}); await applySnap(r.s); persistUndo(); animateRender(renderAll); toast('↷ Rétabli : ' + r.label); }
function updUndoBtns() { const u = $('#bUndo'), r = $('#bRedo'); if (!u) return; const l = UNDO.stack[UNDO.stack.length - 1];
  u.disabled = !l; u.title = l ? `Annuler : ${l.label} (Ctrl+Z)` : 'Rien à annuler'; r.disabled = !UNDO.redo.length; r.title = UNDO.redo.length ? 'Rétablir : ' + UNDO.redo[UNDO.redo.length - 1].label + ' (Ctrl+Y)' : 'Rien à rétablir'; }

/* ---------- Performance ---------- */
const PERF = {aiCalls: 0, aiMs: 0, waitMs: 0, reset() { this.aiCalls = 0; this.aiMs = 0; this.waitMs = 0; }};
const fmtDur = ms => ms < 60000 ? Math.max(1, Math.round(ms / 1000)) + ' s' : Math.floor(ms / 60000) + ' min ' + String(Math.round(ms % 60000 / 1000)).padStart(2, '0');
async function fetchT(url, opts = {}, ms = 8000) { const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms), h = host332(url) ? act332(host332(url)) : null; try { return await fetch(url, {...opts, signal: ac.signal}); } finally { clearTimeout(t); if (h) h.end(); } }
async function pool(items, n, fn) { let i = 0; await Promise.all(Array.from({length: Math.min(n, items.length)}, async () => { while (i < items.length) { const k = i++; try { await fn(items[k], k); } catch (e) { console.warn(e); } } })); }

/* ---------- Gemini ---------- */
const noThink = new Set();
/* V4.59 : tous les modèles n'ont pas le niveau « minimal » (refusé à partir de Gemini 3.7 Flash). Avant, le refus faisait retirer tout réglage :
   le modèle reprenait son niveau d'origine (« medium », réflexion longue), 40 à 60 s par lecture. Maintenant : « low », le plus court qu'il accepte. */
const sansMin459 = new Set((() => { try { return JSON.parse(localStorage.getItem('scanly_sansmin459') || '[]'); } catch (e) { return []; } })());
const min459 = m => !sansMin459.has(m) && /flash/.test(m) && parseFloat((/^gemini-(\d+(?:\.\d+)?)/.exec(m) || [])[1] || 9) < (/lite/.test(m) ? 4 : 3.7);
/* réglage refusé : un cran au-dessus et on le retient ; à défaut seulement, plus de réglage */
function refus459(model, tc) {
  if (tc && tc.thinkingLevel === 'minimal') { sansMin459.add(model); try { localStorage.setItem('scanly_sansmin459', JSON.stringify([...sansMin459].slice(-20))); } catch (e) {} }
  else noThink.add(model);
}
function thinkCfg(model, think) {
  if (noThink.has(model)) return null;
  if (/^gemini-2/.test(model)) return /pro/.test(model) ? {thinkingBudget: 128} : (think === 'off' ? {thinkingBudget: 0} : {thinkingBudget: 1024});
  return {thinkingLevel: think === 'off' && min459(model) ? 'minimal' : 'low'};
}
/* V3.28 : toute l'IA passe par IA.ask (js/01_ia.js) : un seul point d'entrée, Gemini ou Claude, consommation comptée.
   gemini() reste le nom historique ; opts.task dit à quoi sert l'appel (niveau de modèle, part « fond » du plafond). */
async function gemini(parts, opts = {}) { return IA.ask(opts.task || 'autre', {...opts, parts}); }
function parseJSON(t) {
  t = t.replace(/```json|```/g, '').trim();
  try { return JSON.parse(t); } catch (e) { const i = Math.min(...['[', '{'].map(c => t.indexOf(c)).filter(x => x >= 0)), j = Math.max(t.lastIndexOf(']'), t.lastIndexOf('}')); return JSON.parse(t.slice(i, j + 1)); }
}

/* ---------- Images ---------- */
async function srcToImg(src) { const img = new Image(); img.src = src; await img.decode(); return img; }
function resize(img, max, q) {
  const w = img.naturalWidth || img.videoWidth || img.width, h = img.naturalHeight || img.videoHeight || img.height, s = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q);
}
/* V2.50 : hauteur maximale d'une tranche enregistrée (avant : 280 à 340 px, flou dès qu'on zoome dans la pièce 3D).
   720 px suffisent pour lire une tranche de BD en gros plan ; au-delà, le gain est invisible et le poids augmente. */
const SPINE_H = 720;
/* Découpe la tranche dans la photo + couleur dominante réelle (et non estimée) */
function spineData(img, box) {
  const W = img.naturalWidth, H = img.naturalHeight;
  const x0 = box[1] / 1000 * W, x1 = box[3] / 1000 * W, y0 = box[0] / 1000 * H, y1 = box[2] / 1000 * H;
  const w = Math.max(2, x1 - x0), h = Math.max(2, y1 - y0), k = Math.min(1.5, SPINE_H / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.max(4, Math.round(w * k)); c.height = Math.max(4, Math.round(h * k));
  const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(img, x0, y0, w, h, 0, 0, c.width, c.height);
  const sx = Math.floor(c.width * .12), sy = Math.floor(c.height * .06), sw = Math.max(1, Math.floor(c.width * .76)), sh = Math.max(1, Math.floor(c.height * .88));
  const d = x.getImageData(sx, sy, sw, sh).data, bins = new Map();
  for (let i = 0; i < d.length; i += 8) { const key = (d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | (d[i + 2] >> 4); const e = bins.get(key) || [0, 0, 0, 0]; e[0]++; e[1] += d[i]; e[2] += d[i + 1]; e[3] += d[i + 2]; bins.set(key, e); }
  let best = [1, 128, 128, 128]; bins.forEach(e => { if (e[0] > best[0]) best = e; });
  const color = '#' + [1, 2, 3].map(j => Math.round(best[j] / best[0]).toString(16).padStart(2, '0')).join('');
  return {crop: c.toDataURL('image/jpeg', .86), color, wpx: w, hpx: h};
}

/* ---------- Reconnaissance des tranches ---------- */
const SCAN_PROMPT = `Tu es un expert bibliothécaire (livres, bandes dessinées, mangas, comics – édition française en priorité).
Analyse la ou les photos : tranches de livres sur une étagère, couverture(s) ou code-barres.
Repère CHAQUE ouvrage visible, sans en oublier aucun. Lis attentivement les textes des tranches (souvent verticaux, parfois à l'envers), les logos d'éditeurs (Gallimard, Folio, Le Livre de Poche, Pocket, J'ai lu, Dargaud, Dupuis, Casterman, Glénat, Delcourt, Soleil, Lombard, Kana, Pika, Ki-oon, Urban Comics, Panini…) et les numéros de tome.
Corrige l'orthographe et complète l'auteur grâce à tes connaissances lorsque le titre est sans ambiguïté.
Réponds UNIQUEMENT en JSON :
{"livres":[{"titre":"… ou null","illisible":false,"auteur":"Prénom Nom ou null","serie":"… ou null","cycle":numéro du cycle s'il est imprimé sinon null,"tome":nombre ou null,"editeur":"… ou null","type":"un parmi ${TYPES.join(', ')}","rangee":1,"position":1,"epaisseur":"fine|moyenne|epaisse","hauteur":"petite|normale|grande","haut_cm":nombre ou null,"isbn":"si lisible sinon null","confiance":0.0,"image":0,"boite":[ymin,xmin,ymax,xmax],"coins":[[x,y],[x,y],[x,y],[x,y]],"alternatives":[{"titre":"…","auteur":"…"}]}]}
Règles :
- rangee = numéro d'étagère depuis le HAUT de la photo (1). position = ordre de GAUCHE à DROITE dans la rangée.
- image = index de la photo (0 = première) ; boite = cadre PRÉCIS de la tranche entière (du haut au bas du livre) sur cette photo, coordonnées normalisées de 0 à 1000.
- coins = les 4 coins RÉELS de la tranche, au format [x,y] normalisé de 0 à 1000, dans l'ordre haut-gauche, haut-droit, bas-droit, bas-gauche. Suis les bords exacts du livre, même s'il penche ou si la photo est en perspective ; n'englobe ni le fond ni les livres voisins.
- haut_cm = hauteur réelle habituelle, en cm, de cette édition ou collection (ex. poche 17.8, manga 18, roman grand format 22.5, BD 30), d'après tes connaissances et non d'après la photo ; null si tu ne sais pas.
- confiance de 0 à 1. Si confiance < 0.75, donne dans "alternatives" jusqu'à 2 autres identifications plausibles, sinon [].
- Une tranche que tu ne peux pas lire DOIT quand même figurer dans la liste avec "titre": null et "illisible": true (avec sa boite, rangee et position). N'invente jamais de titre.
- Ignore les objets qui ne sont pas des livres.`;
const MERGE_TXT = n => `\nIMPORTANT : les ${n} photos sont des vues successives, de GAUCHE à DROITE, d'un MÊME meuble, avec des chevauchements. Un livre visible sur deux photos ne doit apparaître qu'UNE seule fois. Les positions sont numérotées sur l'ensemble du meuble. "image" = photo où le livre est le plus lisible.`;
async function recognize(urls) {
  const parts = [{text: SCAN_PROMPT + (urls.length > 1 ? MERGE_TXT(urls.length) : '')}, ...urls.map(u => ({inlineData: {mimeType: 'image/jpeg', data: u.split(',')[1]}}))];
  const out = await gemini(parts, {task: 'etagere', json: true, think: 'low', timeout: 240000});
  const list = Array.isArray(out) ? out : (out.livres || []);
  return {list: list.filter(x => x && (x.titre || x.illisible || Array.isArray(x.boite)))};
}

/* ---------- Enrichissement ---------- */
/* V2.69 : Google Books refuse désormais les recherches SANS clé (quota anonyme ramené à 0 : erreur HTTP 429).
   C'est pour cela que les couvertures n'arrivaient plus après un scan. On utilise maintenant, dans l'ordre :
   la clé Google Books des Paramètres (scanly_gbkey), sinon la clé Gemini (même compte Google, si l'API Books y est
   autorisée ; refusée une fois => on ne la réessaie plus), sinon rien. Sans clé valable, Google Books est mis de côté
   pour la session (plus d'attente inutile) et les couvertures viennent d'Open Library (éditions) et de la BnF (ISBN). */
const GB69 = {coupe: false, warned: false, why: '', get down() { return this.coupe || src379(); }, set down(v) { this.coupe = !!v; }};   // V3.79 : « sources autorisées seulement » = Google Books mis de côté
const gbAide379 = () => GB69.down && !src379() && !localStorage.getItem('scanly_gbkey');   // proposer d'ajouter une clé Google Books
const hash69 = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return h.toString(36); };
function gbKey69() { const k = (localStorage.getItem('scanly_gbkey') || '').trim(); if (k) return {k, src: 'books'};
  const g = cfg.gkey; if (g && localStorage.getItem('scanly_gb69_gem') !== hash69(g)) return {k: g, src: 'gemini'}; return null; }
function gbWarn69() { if (GB69.warned) return; GB69.warned = true; try { window.dispatchEvent(new CustomEvent('scanly-gb69', {detail: GB69.why})); } catch (e) {} }
async function gBooks(q, max = 5, options = {}) { const C=window.CV21;if(C&&C.force)options={...options,force:true};
  if (src379()) return [];
  if (GB69.down) { if (C) { C.err++; C.msgs.add('Google Books : ' + GB69.why); } options.onError?.('Google Books : ' + GB69.why); return []; }
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=${max}&printType=books`, key = gbKey69();
  try { const d=await SCANLY_SOURCES.request(url,'json',{...options,extra:key?'&key='+encodeURIComponent(key.k):''});if(C)C.ok++;GB69.ok=true;const items=d.items||[];if(/^isbn:/i.test(q)){const id=q.slice(5).replace(/[^0-9X]/gi,'');return items.filter(it=>(it.volumeInfo?.industryIdentifiers||[]).some(x=>SCANLY_SOURCES.validISBN(x.identifier)&&SCANLY_SOURCES.isbn13(x.identifier)===SCANLY_SOURCES.isbn13(id)));}return items;}
  catch(e){ const m = String(e.message || '');
    if (key && key.src === 'gemini' && /HTTP 40[03]/.test(m)) { try { localStorage.setItem('scanly_gb69_gem', hash69(key.k)); } catch (er) {} return gBooks(q, max, {...options, force: true}); }   // clé Gemini non autorisée pour Books : sans clé
    if (/HTTP (429|40[03])/.test(m)) { GB69.down = true; GB69.why = /429/.test(m) ? (key ? 'quota de la clé dépassé (HTTP 429)' : 'recherches sans clé refusées par Google (HTTP 429)') : 'clé refusée (' + m + ')'; GB69.src = key ? key.src : ''; gbWarn69(); }
    if(C){C.err++;C.msgs.add('Google Books : '+m);}options.onError?.('Google Books : '+m);return [];} }

function applyGB(b, it, force) {
  const v = it.volumeInfo || {}, s = it.saleInfo || {};
  const set = (k, val) => { if (val != null && val !== '' && (force || b[k] == null || b[k] === '')) b[k] = val; };
  if (it.id) b.gb379 = it.id;   // V3.79 : d'où vient la notice (lien « Voir sur Google Books »)
  set('author', (v.authors || []).join(', ')); set('publisher', v.publisher); set('year', v.publishedDate ? parseInt(v.publishedDate) : null);
  const ids = v.industryIdentifiers || []; { const i = (ids.find(x => x.type === 'ISBN_13') || ids[0])?.identifier; if (!refuse476(b, i)) set('isbn', i); }   // V4.76
  set('pages', v.pageCount); set('description', v.description); set('genre', (v.categories || [])[0]);
  const img = v.imageLinks?.thumbnail || v.imageLinks?.smallThumbnail; if (img && !b.coverManual) set('cover', img.replace('http://', 'https://').replace('&edge=curl', ''));
  const p = s.listPrice || s.retailPrice;
  if (p && p.currencyCode === 'EUR' && (force || b.price == null || b.priceSource === 'Estimation IA')) { b.price = p.amount; b.priceSource = 'Google Books'; }
}
/* V2.69 : Open Library cherche aussi dans les ÉDITIONS : l'œuvre « Flashback » contient l'édition française
   « Gardiens des Cités perdues - tome 7 Réminiscences », avec SA couverture et SON ISBN. Avant, seule l'œuvre
   (titre anglais) était comparée au titre du livre, donc refusée. Recherche plein texte (q=) en préférant le français. */
const OLF69 = 'key,title,subtitle,author_name,first_publish_year,publisher,isbn,number_of_pages_median,cover_i,editions,editions.key,editions.title,editions.subtitle,editions.isbn,editions.cover_i,editions.publisher,editions.language';
function olQ69(b) { const au = b.author ? b.author.split(',')[0].trim() : '', parts = [];
  if (b.series && b.volume && !norm(b.title).includes(norm(b.series))) parts.push(b.series, b.volume);
  parts.push(cherche500(b)); if (au) parts.push(au); return parts.join(' '); }
async function olSearch69(b, opt = {}) { const p = new URLSearchParams({q: olQ69(b), lang: 'fr', limit: '10', fields: OLF69});
  return (await SCANLY_SOURCES.request('https://openlibrary.org/search.json?' + p, 'json', opt)).docs || []; }
const AUDIO506 = /\b(?:audio\w*|audible|lizzie|mp3|cd)\b/i;   // V5.06 : éditeur ou support d'un livre audio
function olPick69(b, docs, used) { let first = null; const v = b.volume;
  for (const d of docs || []) { const au = (d.author_name || []).join(' '), ed = d.editions?.docs?.[0];
    const cands = []; if (ed) cands.push({t: ed.title, st: ed.subtitle, cov: ed.cover_i, isbn: ed.isbn, pub: ed.publisher, ed: true});
    cands.push({t: d.title, st: d.subtitle, cov: d.cover_i, isbn: null, pub: null});
    for (const c of cands) { if (!c.t || b.format323 !== 'audio' && AUDIO506.test([].concat(c.pub || []).join(' ')) || !titleMatch21(b, c.t, c.st, au) || v && !volOk500(b, c.t, c.st, au)) continue;
      let u = c.cov ? `https://covers.openlibrary.org/b/id/${c.cov}-M.jpg` : null; if (u && used && used(u)) u = null;
      const m = {doc: d, ed: !!c.ed, u, isbn: (c.isbn || []).find(i => String(i).length === 13) || (c.isbn || [])[0] || null, publisher: (c.pub || [])[0] || ''};
      if (u) return first && first.isbn && !m.isbn ? {...m, isbn: first.isbn} : m; if (!first) first = m; } }
  return first; }
async function openLib(b) {
  try { const docs = await olSearch69(b), m = olPick69(b, docs);
    const doc = m && m.doc; if (!doc) return;   // V4.70 : plus d'ISBN ni d'éditeur pris sur un livre qui lui ressemble seulement
    if (!b.author && doc.author_name) b.author = doc.author_name.join(', ');
    if (!b.year && doc.first_publish_year) b.year = doc.first_publish_year;
    if (!b.publisher && m && m.publisher) b.publisher = m.publisher;
    if (!b.publisher && doc.publisher) b.publisher = doc.publisher[0];
    if (!b.isbn && m && m.isbn && !refuse476(b, m.isbn)) b.isbn = m.isbn;
    if (!b.pages && doc.number_of_pages_median) b.pages = doc.number_of_pages_median;
    if (!b.cover && !b.coverManual && m && m.u) b.cover = m.u;
  } catch (e) {}
}
/* V1.9.8 : couverture propre à chaque tome */
const volRe = v => new RegExp('(^|[^0-9])(t(ome)?\\.?\\s*|vol(ume)?\\.?\\s*|n[°o]\\s*|#\\s*)?0*' + v + '(?![0-9])', 'i');
/* V4.70 : « Cycle 2, tome 3 » est le tome 3, pas le 2 : le numéro de cycle est ignoré, et un tome écrit en toutes lettres décide seul */
const volMatch = (txt, v) => { if (!v) return true; const T = tomes470(txt); return T.length ? T.includes(+v) : volRe(v).test(sansCycle470(txt)); };
const gbCover = it => { const l = it?.volumeInfo?.imageLinks; const u = l && (l.thumbnail || l.smallThumbnail); return u ? u.replace('http://', 'https://').replace('&edge=curl', '') : null; };
/* V2.0 : une couverture est « en double » seulement si elle sert à plusieurs tomes DIFFÉRENTS d'une même série */
function sharedCovers() {
  const m = new Map(); books.forEach(b => { if (!hasImg360(b, 'cover') || !b.series || !b.volume) return; const k = String(imgKey360(b, 'cover')).replace(/&zoom=\d/, ''); if (!m.has(k)) m.set(k, []); const L = m.get(k); if (!L.some(o => norm(o.series) === norm(b.series) && !frere470(o, b))) L.push(b); });
  const bad = new Set(); m.forEach((L, k) => { if (L.length > 1) bad.add(k); }); return bad;
}
let ckey = u => String(u || '').replace(/&zoom=\d/, ''); // V2.75 : « let » pour que js/41_v275.js compare les couvertures enregistrées par leur adresse d'origine
async function olIsbnCover(isbn) { // Open Library : couverture directe par ISBN (vérifiée)
  const c = String(isbn).replace(/[^0-9X]/gi, ''); if (c.length < 10) return null;
  try { const rr = await SCANLY_SOURCES.request(`https://openlibrary.org/api/books?bibkeys=ISBN:${c}&format=json&jscmd=data`);
    const d = rr['ISBN:' + c]; return d && d.cover ? (d.cover.medium || d.cover.large || d.cover.small) : null; } catch (e) { return null; }
}
/* V3.71 : deux titres qui ne partagent que des petits mots et un mot courant ne sont pas le même livre (« La révolte des Bizarres »
   et « Mortelle Adèle et la galaxie des Bizarres » : la, des, bizarres = 3 mots sur 4). On compare les mots qui comptent :
   si CHAQUE titre garde un mot absent de l'autre, il en faut au moins 80 % en commun. */
const STOP371 = new Set('le la les un une des du de et ou en au aux dans sur par pour avec sans son sa ses ce ces qui que the of and an in to tome tomes vol volume livre partie integrale edition der die das und el los las y'.split(' '));
const sig371 = s => [...new Set(norm(lig498(s)).split(' ').filter(w => w.length > 1 && !/^\d+$/.test(w) && !STOP371.has(w)))];
const near371 = (a, b) => { if (a === b) return true; if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false;   // pluriel, une lettre mal lue
  let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i); };
function other371(mine, title, more) {
  const A = sig371(mine), B = sig371(title), F = [...B, ...sig371(more)]; if (!A.length || !B.length) return false;
  const inA = A.filter(w => F.some(x => near371(w, x))).length, left = B.some(w => !A.some(x => near371(w, x)));
  return inA < A.length && left && inA / Math.min(A.length, F.length) < .8;
}
/* V2.21 : une couverture n'est retenue que si la notice correspond VRAIMENT au livre (titre, sinon série + tome ; auteur si connu). */
function titleMatch21(b, title, subtitle, authors) {
  const full = (title || '') + ' ' + (subtitle || ''), ts = Math.max(sim(b.title, full), sim(b.title, title)), nb = norm(b.title), nt = norm(title);
  const s470 = tome470(b, title, subtitle); if (s470 === 'non') return false;   // V4.70 : un autre tome, même s'il porte le même numéro dans un autre cycle
  if (s470 !== 'oui' && other371(b.title, title, subtitle)) return false;
  const short = nb.split(' ').filter(w => w.length > 1).length <= 2;
  let ok = s470 === 'oui' || (short ? (nt === nb || nt.startsWith(nb + ' ') || nb.startsWith(nt + ' ') && nt.length > 3 || ts >= 1 && segment503(full, nb)) : ts >= .7);   // V5.03 : « Nés à minuit » n'est pas « Minuit »
  if (ok && homonyme503(b, authors)) ok = false;
  if (ok && b.author && authors && String(authors).trim()) { const last = norm(b.author.split(',')[0]).split(' ').pop(); if (last && last.length > 2 && !norm(authors).includes(last) && sim(b.author, authors) < .5) ok = false; }
  return ok;
}
const gbMatch21 = (b, it) => { const v = it?.volumeInfo || {}; return titleMatch21(b, v.title, v.subtitle, (v.authors || []).join(' ')); };
async function olIsbnRecord21(isbn) { const c = String(isbn).replace(/[^0-9X]/gi, ''); if (c.length < 10) return null;
  const C = window.CV21; try { const rr = await SCANLY_SOURCES.request(`https://openlibrary.org/api/books?bibkeys=ISBN:${c}&format=json&jscmd=data`, 'json', C && C.force ? {force: true} : {}); if (C) C.ok++; return rr['ISBN:' + c] || null; } catch (e) { if (C) { C.err++; C.msgs.add('Open Library : ' + e.message); } return null; } }
async function coverFor(b, avoid) { b._coverSrc21 = null; const u = await coverFor21(b, avoid); return u; }
async function coverFor21(b, avoid) {
  const v = b.volume, ser = b.series || '', au = b.author ? b.author.split(',')[0].trim().split(' ').pop() : '';
  const used = u => !u || (avoid && avoid.has(ckey(u)));
  /* V3.47 : quand l'ISBN de la fiche est connu, une couverture trouvée par une AUTRE notice (autre ISBN) est
     celle d'une autre édition du même livre : on la garde, marquée b.coverAlt347 = {k: adresse, isbn}. */
  const isbn0 = b.isbn ? String(b.isbn).replace(/[^0-9X]/gi, '') : '';
  const same347 = i => { const c = String(i || '').replace(/[^0-9X]/gi, ''); if (!c || !isbn0) return !c;
    const t = x => (window.SCANLY_SOURCES && SCANLY_SOURCES.isbn13 ? SCANLY_SOURCES.isbn13(x) : x) || x; return t(c) === t(isbn0); };
  const alt347 = (u, isbn) => { if (u && isbn0 && (isbn === 'oeuvre' || !same347(isbn))) b.coverAlt347 = {k: ckey(u), isbn: isbn === 'oeuvre' ? '' : String(isbn || '').replace(/[^0-9X]/gi, '')}; else if (u) delete b.coverAlt347; return u; };
  const tryIsbn = async (isbn, verify = true) => { const c = String(isbn || '').replace(/[^0-9X]/gi, ''); if (c.length < 10) return null;
    const bon470 = (t, st, ok) => ok || same347(c) && tome470(b, t, st) === 'muet';   // V4.70 : l'ISBN de la fiche, et une notice qui ne donne que le nom de la série
    const it = (await gBooks('isbn:' + c, 3))[0], u = gbCover(it); if (it && verify && !bon470(it.volumeInfo?.title, it.volumeInfo?.subtitle, gbMatch21(b, it)) && window.CV21 && c === String(b.isbn || '').replace(/[^0-9X]/gi, '')) window.CV21.wrongIsbn = it.volumeInfo?.title || '?'; if (u && !used(u) && (!verify || bon470(it.volumeInfo?.title, it.volumeInfo?.subtitle, gbMatch21(b, it)))) return u;
    const rec = await olIsbnRecord21(c), o = rec?.cover && (rec.cover.medium || rec.cover.large || rec.cover.small); if (rec?.title && verify && window.CV21 && c === String(b.isbn || '').replace(/[^0-9X]/gi, '') && !titleMatch21(b, rec.title, rec.subtitle, (rec.authors || []).map(a => a.name).join(' '))) window.CV21.wrongIsbn = rec.title;
    return o && !used(o) && (!verify || titleMatch21(b, rec.title, rec.subtitle, (rec.authors || []).map(a => a.name).join(' '))) ? o : null; };
  // 1. ISBN connu
  if (b.isbn) { const u = await tryIsbn(b.isbn); if (u) return alt347(u, isbn0); }
  // 2. série + tome / titre dans Google Books
  const vtxt = vi => (vi.title || '') + ' ' + (vi.subtitle || '') + ' ' + (vi.seriesInfo?.bookDisplayNumber || '') + ' ' + (vi.seriesInfo?.volumeSeries?.[0]?.orderNumber || '');
  const qs = [], propre503 = ser && propre470(b.title, ser).length > 0, max503 = nbMax503(b);
  if (propre503) qs.push(`${ser} ${cherche500(b)}` + (au ? ' inauthor:' + au : ''));   // V5.03 : série + titre du tome : sans ambiguïté, quel que soit le cycle
  if (ser && v) { qs.push(`${ser} tome ${v}` + (au ? ' inauthor:' + au : '')); qs.push(`intitle:"${ser}" ${v}`); }
  qs.push('intitle:' + cherche500(b) + (au ? ' inauthor:' + au : '')); const sans = [];   // V5.00 : notices au bon titre, sans numéro de tome
  const garde = it => { const ids = it.volumeInfo.industryIdentifiers || []; return alt347(gbCover(it), ids.length ? (ids.find(x => x.type === 'ISBN_13') || ids[0]).identifier : ''); };
  for (const q of qs) for (const it of await gBooks(q, max503)) { const vi = it.volumeInfo || {}, t = vtxt(vi), u = gbCover(it);
    if (used(u) || !gbMatch21(b, it)) continue;
    if (!v || volMatch(t, v)) return garde(it);
    if (volMatch(b.title, v) && !tomes470(t).length && sim(b.title, t) >= .8 || volOk500(b, vi.title, vi.subtitle, (vi.authors || []).join(' '))) sans.push(it); }
  if (sans.length) return garde(sans.sort((x, y) => ((x.volumeInfo.authors || []).length - (y.volumeInfo.authors || []).length) * (estBd500(b) ? -1 : 1))[0]);   // un roman et sa bande dessinée ont le même titre : la BD a plus d'auteurs
  // 3. Open Library (recherche dans les œuvres ET leurs éditions, V2.69)
  const C69 = window.CV21, f69 = C69 && C69.force ? {force: true} : {};
  try { const m = olPick69(b, await olSearch69(b, f69), used); if (C69) C69.ok++;
    if (m && m.u) { if (!b.isbn && m.isbn) b.isbn = m.isbn; return alt347(m.u, m.ed ? m.isbn : 'oeuvre'); }
    if (m && m.isbn && !b.isbn) { const u = await tryIsbn(m.isbn); if (u) { b.isbn = m.isbn; return u; } }
  } catch (e) { if (C69) { C69.err++; C69.msgs.add('Open Library : ' + e.message); } }
  // 3b. V2.69 : la BnF retrouve l'ISBN de l'édition française (titre + auteur), puis couverture par cet ISBN
  if (!b.isbn && b.title) try { const rows = await SCANLY_SOURCES.lookup({title: b.title, series: b.series || '', author: b.author || '', format323: b.format323}, f69); if (C69) C69.ok++;
    const ok = genre500(b, rows.filter(r => r.isbn && titleMatch21(b, r.title, r.subtitle, r.author) && (volOk500(b, r.title, r.subtitle, r.author, r.tome) || norm(r.title) === norm(b.title))));
    for (const r of ok.slice(0, 3)) { const u = await tryIsbn(r.isbn); if (u) { b.isbn = r.isbn; return u; } }
  } catch (e) { if (C69) { C69.err++; C69.msgs.add('BnF : ' + e.message); } }
  // 3c. V3.47 : autres éditions du même livre (comme les sites de lecteurs qui regroupent les éditions d'une œuvre)
  if (isbn0) { const u = await otherEdition347(b, isbn0, used, f69, tryIsbn); if (u) return alt347(u.u, u.isbn); }
  // 4. (retiré en V3.28) l'IA « de mémoire » inventait des ISBN : l'ISBN vient des bases ou de la recherche web vérifiée
  return null;
}
/* V3.47 : couverture d'une autre édition, sans IA.
   a) Open Library : l'ISBN mène à son œuvre (/isbn/…json → works), puis aux éditions de cette œuvre qui ont
      une couverture (français d'abord, même tome). b) BnF : notices de même titre + auteur avec un autre ISBN,
      couverture cherchée par cet ISBN (Google Books / Open Library, titre vérifié). */
async function otherEdition347(b, isbn0, used, opt, tryIsbn) {
  const C = window.CV21, v = b.volume;
  try { const ed = await SCANLY_SOURCES.request(`https://openlibrary.org/isbn/${isbn0}.json`, 'json', opt || {}); if (C) C.ok++;
    const wk = ed && ed.works && ed.works[0] && ed.works[0].key;
    if (wk && /^\/works\/OL\d+W$/.test(wk)) { const r = await SCANLY_SOURCES.request(`https://openlibrary.org${wk}/editions.json?limit=50`, 'json', opt || {});
      const L = (r && r.entries || []).filter(e => (e.covers || []).some(c => c > 0) && (b.format323 === 'audio' || !AUDIO506.test([e.physical_format, ...(e.publishers || [])].join(' '))) && (!v || volMatch((e.title || '') + ' ' + (e.subtitle || ''), v) || !/\d/.test((e.title || '') + (e.subtitle || ''))));
      const fr = e => (e.languages || []).some(l => /fre|fra/.test(l.key || '')) ? 0 : 1; L.sort((x, y) => fr(x) - fr(y));
      for (const e of L) { const u = `https://covers.openlibrary.org/b/id/${e.covers.find(c => c > 0)}-M.jpg`; if (used(u)) continue;
        const i = (e.isbn_13 || [])[0] || (e.isbn_10 || [])[0] || ''; if (i && String(i).replace(/[^0-9X]/gi, '') === isbn0) continue; return {u, isbn: i || 'oeuvre'}; } }
  } catch (e) { if (C) { C.err++; C.msgs.add('Open Library : ' + e.message); } }
  if (b.title) try { const rows = await SCANLY_SOURCES.lookup({title: b.title, series: b.series || '', author: b.author || '', format323: b.format323}, opt || {}); if (C) C.ok++;
    const t13 = x => SCANLY_SOURCES.isbn13 ? SCANLY_SOURCES.isbn13(String(x).replace(/[^0-9X]/gi, '')) : String(x);
    const ok = genre500(b, rows.filter(r => r.isbn && t13(r.isbn) !== t13(isbn0) && titleMatch21(b, r.title, r.subtitle, r.author) && (volOk500(b, r.title, r.subtitle, r.author, r.tome) || norm(r.title) === norm(b.title))));
    for (const r of ok.slice(0, 3)) { const u = await tryIsbn(r.isbn); if (u) return {u, isbn: r.isbn}; }
  } catch (e) { if (C) { C.err++; C.msgs.add('BnF : ' + e.message); } }
  return null;
}
/* V2.21 : revérification stricte des couvertures automatiques */
/* V2.22 : « réseau » seulement si AUCUNE base n'a répondu (Google Books est souvent limité en quota
   sans clé : une erreur Google seule ne bloque plus la vérification). Un ISBN qui désigne un autre
   livre suffit à prouver que la couverture issue de cet ISBN est fausse. */
async function recheckCover21(b, avoid, force = false) {
  const C = window.CV21 = {ok: 0, err: 0, msgs: new Set(), force, wrongIsbn: null}; let u = null;
  try { u = await coverFor(b, avoid); } finally { window.CV21 = null; }
  b._cv21 = {wrongIsbn: C.wrongIsbn, msgs: [...C.msgs]};
  /* V5.06 : vérification groupée : une couverture prouvée juste reste, et une nouvelle doit s'afficher avant de prendre la place */
  if (u && !force && ckey(u) !== ckey(b.cover) && hasImg360(b, 'cover') && (!sameCoverOthers308(b).length && await couv476(b, '', '') === 'bon' || !await imgOk80(u))) return 'kept';
  if (u) { if (ckey(u) === ckey(b.cover)) return 'kept'; b.cover = u; delete b.coverUrl75; return 'changed'; }
  if (!C.ok && C.err && !C.wrongIsbn) return 'unchecked';
  if (!force && !C.wrongIsbn && !await prouvee502(b)) return 'unchecked';   // V5.02 : rien trouvé n'est pas une preuve : la couverture reste
  b.cover = null; delete b.coverUrl75; return 'removed';
}
async function auditCovers21(btn) {
  const todo = books.filter(b => hasImg360(b, 'cover') && !b.coverManual && !b.coverPick87 && b.title && !b.unknown);
  if (!todo.length) return toast('Aucune couverture automatique à revérifier');
  if (!await ask312(`Revérifier ${todo.length} couverture(s) trouvée(s) automatiquement ?\nUne couverture dont la notice ne correspond pas au titre (ou à la série + tome) est remplacée par la bonne, sinon retirée (la tranche/la carte s'affiche à la place).\nLes couvertures personnelles ne sont pas modifiées. Durée : plusieurs minutes pour une grande bibliothèque.`)) return;
  if (!await safetyPoint18('Avant revérification des couvertures')) return;
  const lbl = btn ? btn.innerHTML : '', R = {kept: 0, changed: 0, removed: 0, unchecked: 0}; let k = 0;
  await pool(todo, 3, async b => { const avoid = new Set(books.filter(x => x !== b && hasImg360(x, 'cover') && x.series && frere470(x, b)).map(x => ckey(x.cover)));
    const r = await recheckCover21(b, avoid); delete b._cv21; R[r]++; if (r === 'changed' || r === 'removed') await DB.put('books', b);
    k++; if (btn) btn.innerHTML = `<span class="spin"></span> ${k}/${todo.length}`; });
  if (btn) btn.innerHTML = lbl; renderAll();
  toast(`Couvertures : ${R.kept} confirmée(s), ${R.changed} remplacée(s), ${R.removed} retirée(s)${R.unchecked ? `, ${R.unchecked} non vérifiée(s)` : ''}.`, 9000);
}
const fixCovers = btn => corrigeTout477(btn);   // V4.77 : js/169_v477.js
async function enrich(b, force = false) {
  if (!b.title) return b;
  let items = [];
  if (b.isbn) items = await gBooks('isbn:' + String(b.isbn).replace(/[^0-9X]/gi, ''));
  if (!items.length) items = await gBooks('intitle:' + cherche500(b) + (b.author ? ' inauthor:' + b.author.split(',')[0].trim().split(' ').pop() : ''), nbMax503(b, 5));
  if (b.series && !items.some(it => gbMatch21(b, it))) items = await gBooks(b.series + ' ' + (propre470(b.title, b.series).length ? cherche500(b) : b.volume || '') + ' ' + (b.author || ''));
  let best = null, bs = 0;
  for (const it of items) { if (!gbMatch21(b, it)) continue;   // V2.21 : notice d'un autre livre -> ni infos ni couverture ; V4.70 : écartée AVANT de choisir la meilleure
    const v = it.volumeInfo || {}, full = (v.title || '') + ' ' + (v.subtitle || '');
    let sc = Math.max(sim(b.title, full), sim(v.title, b.title));
    if (b.author && v.authors) sc += .4 * sim(b.author, v.authors.join(' '));
    if (b.volume && new RegExp('\\b' + b.volume + '\\b').test(full)) sc += .2;
    if (v.language === 'fr') sc += .1; if (v.imageLinks) sc += .05;
    if (sc > bs) { bs = sc; best = it; } }
  const prevCover = b.cover;
  if (best && bs >= .6) applyGB(b, best, force);
  if (b.volume && b.series && hasImg360(b, 'cover') && b.cover !== prevCover && books.some(x => x !== b && x.series && frere470(x, b) && ckey(x.cover) === ckey(b.cover))) b.cover = prevCover || null;   // V2.0 : pas la couverture d'un autre tome de la série
  /* V3.70 : couverture par ISBN d'abord (déjà demandée pendant la lecture des notices) : évite la file lente d'Open Library */
  if (!b.cover && !b.coverManual) { const u = await coverAhead365(b); if (u && !sharedCovers().has(ckey(u))) b.cover = u; }
  if (!best || bs < .6 || !b.cover) await openLib(b);
  await SCANLY_SOURCES.supplement(b);
  if (!b.cover) { const u = await coverFor(b, sharedCovers()); if (u) b.cover = u; }
  return b;
}
async function aiComplete(list, onP) {
  const need = b => b.title && (!b.author || !b.type || b.type === 'Autre' || !b.genre || !b.year || !b.publisher || b.price == null || b.price === '' || !b.description);
  const todo = list.filter(need); let done = list.length - todo.length; onP && onP(done);
  const chunks = []; for (let i = 0; i < todo.length; i += 25) chunks.push(todo.slice(i, i + 25));
  await pool(chunks, 3, async ch => {
    const input = ch.map((b, k) => { const o = {i: k, titre: b.title}; ['author', 'series', 'volume', 'publisher', 'year'].forEach((f, j) => { if (b[f]) o[['auteur', 'serie', 'tome', 'editeur', 'annee'][j]] = b[f]; });
      o.manque = [!b.author && 'auteur', (!b.type || b.type === 'Autre') && 'type', !b.genre && 'genre', !b.year && 'annee', !b.publisher && 'editeur', (b.price == null || b.price === '') && 'prix_eur', !b.description && 'resume'].filter(Boolean); return o; });
    const prompt = `Marché français. Pour chaque ouvrage, donne UNIQUEMENT les champs listés dans "manque" (null si tu n'es pas sûr).
Formats : type = un parmi ${TYPES.join(', ')} ; genre = genre court (Policier, Science-fiction, Fantasy, Aventure, Humour, Historique, Biographie, Classique, Thriller, Romance, Jeunesse, Poésie, Théâtre…) ; annee = année de 1re publication ; prix_eur = prix indicatif neuf (nombre) ; resume = UNE phrase de 25 mots maximum, sans spoiler.
JSON : [{"i":0, ...champs demandés}]
Ouvrages : ${JSON.stringify(input)}`;
    try { const out = await gemini([{text: prompt}], {task: 'enrichir', json: true, think: 'off', timeout: 90000, limit: list.length === 1 ? 45000 : 0});
      for (const o of (Array.isArray(out) ? out : out.livres || [])) { const b = ch[o.i]; if (!b) continue;
        if (!b.author && o.auteur) b.author = o.auteur;
        if ((!b.type || b.type === 'Autre') && TYPES.includes(o.type)) b.type = o.type;
        if (!b.genre && o.genre) b.genre = o.genre;
        if (!b.year && o.annee) b.year = parseInt(o.annee) || null;
        if (!b.publisher && o.editeur) b.publisher = o.editeur;
        if ((b.price == null || b.price === '') && o.prix_eur) { b.price = Number(o.prix_eur); b.priceSource = 'Estimation IA'; }
        if (!b.description && o.resume) b.description = o.resume; }
    } catch (e) { toast('Complément IA : ' + e.message, 4000); }
    done += ch.length; if (onP) await onP(done, ch);
  });
}

/* ---------- Filtres ---------- */
/* V3.61 : le texte simplifié de chaque livre est gardé tant que sa fiche ne change pas (avant : refait à chaque lettre, plusieurs fois) */
/* V3.72 : chaque mot est cherché séparément, dans n'importe quel ordre (« camus etranger »), avec le tome (« asterix 3 », « tome 3 », « t3 »),
   les étiquettes et les citations. Un nombre court doit être un mot entier : « 3 » ne doit pas trouver tous les ISBN qui contiennent un 3. */
/* V4.19 : citations de toute la famille (recherche) */
const quotes419 = b => b.perso419 ? [b, ...Object.values(b.perso419)].flatMap(p => (p && p.quotes338) || []) : b.quotes338 || [];
const HAY361 = new WeakMap(), QN361 = {q: null, n: '', w: [], isbn: '', near: null, nb: -1, fz: new Map()};
function matchQ(b, q) { if (!q) return true;
  if (QN361.q !== q) { const n = norm(q); Object.assign(QN361, {q, n, w: n.split(' ').filter(Boolean), near: null, fz: new Map(), isbn: /^[\d\s.–-]{8,}x?$/i.test(q.trim()) ? q.replace(/[^\dx]/gi, '').toLowerCase() : ''}); }
  const raw = [b.title, b.author, b.series, b.volume ? 'tome ' + b.volume + ' t' + b.volume : '', b.publisher, b.genre, b.isbn, b.notes, b.loanTo, Array.isArray(b.tags) ? b.tags.join(' ') : '', quotes419(b).map(x => x.t).join(' ')].join(' '); let h = HAY361.get(b);
  if (!h || h.raw !== raw) HAY361.set(b, h = {raw, n: ' ' + norm(raw) + ini418(raw) + ' ', f: null, isbn: String(b.isbn || '').replace(/[^\dx]/gi, '').toLowerCase()});
  if (!QN361.n) return raw.toLowerCase().includes(q.trim().toLowerCase()); // coréen, etc. : pas de lettre latine à simplifier
  if (exact418(h)) return true;
  return near418() && fuzzy418(b, h); }
function exact418(h) { return h.n.includes(QN361.n) || !!(QN361.isbn && h.isbn.includes(QN361.isbn)) || (QN361.w.length > 1 && QN361.w.every(w => h.n.includes(/^\d{1,4}$/.test(w) ? ' ' + w + ' ' : w))); }
/* V4.20 : recherche tolérante.
   - initiales : « JK Rowling » trouve « J. K. Rowling » (les lettres seules qui se suivent sont aussi rangées collées) ;
   - faute de frappe : SEULEMENT si aucun livre ne correspond exactement, un mot de 4 lettres ou plus peut avoir 1 lettre fausse, en trop, oubliée
     ou inversée (2 à partir de 8 lettres), dans le titre, l'auteur, la série ou l'éditeur. Les nombres restent exacts. */
const ini418 = raw => { let out = '', run = ''; for (const w of (norm(raw) + ' -').split(' ')) { if (/^[a-z]$/.test(w)) run += w; else { if (run.length > 1) out += ' ' + run; run = ''; } } return out; };
function near418() { const Q = QN361;
  if (Q.near === null || Q.nb !== books.length) { Q.nb = books.length; Q.near = false; // (matchQ d'un livre exact ne revient jamais ici : pas de boucle)
    Q.near = !Q.isbn && Q.w.some(w => w.length > 3 && !/^\d+$/.test(w)) && !books.some(b => { matchQ(b, Q.q); return exact418(HAY361.get(b)); }); }
  return Q.near; }
function fuzzy418(b, h) {
  const F = h.f || (h.f = [...new Set(norm([b.title, b.author, b.series, b.publisher].join(' ')).split(' '))]);
  return QN361.w.every(w => w.length < 4 || /^\d+$/.test(w) ? h.n.includes(/^\d{1,4}$/.test(w) ? ' ' + w + ' ' : w) : h.n.includes(w) || F.some(x => { if (x.length < 3) return false; const k = w + ' ' + x; let v = QN361.fz.get(k); if (v === undefined) QN361.fz.set(k, v = close418(w, x)); return v; })); }
/* w (mot tapé) ressemble-t-il à x, ou au début de x (mot en cours de frappe) ? Distance de Damerau-Levenshtein, bornée */
function close418(w, x) {
  const max = w.length > 7 ? 2 : 1; if (w.length - x.length > max) return false; if (max === 1 && w[0] !== x[0] && w[1] !== x[1] && w[0] !== x[1]) return false;
  let p2 = null, p = Array.from({length: x.length + 1}, (_, j) => j);
  for (let i = 1; i <= w.length; i++) { const c = [i]; let lo = i;
    for (let j = 1; j <= x.length; j++) { let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (w[i - 1] === x[j - 1] ? 0 : 1)); if (p2 && j > 1 && w[i - 1] === x[j - 2] && w[i - 2] === x[j - 1]) v = Math.min(v, p2[j - 2] + 1); c[j] = v; if (v < lo) lo = v; }
    if (lo > max) return false; p2 = p; p = c; }
  return w.length < 5 ? p[x.length] <= max : Math.min(...p) <= max; }
/* V3.72 : statut de lecture pour les filtres, la liste et les compteurs. Un livre prêté garde son statut de lecture (« Lu » reste « Lu ») ;
   avec plusieurs lecteurs, c'est celui du lecteur choisi dans le filtre, sinon du lecteur actif. */
const readSt372 = b => readOf27(b, F.who339 || undefined).status;
function passF(b) { return (!F.type || b.type === F.type) && (!F.status || (F.status === '__wish' ? b.wish : F.status === '__unk' ? b.unknown : !b.wish && (F.status === 'Prêté' ? isLoaned(b) : readSt372(b) === F.status))) && (!F.author || (b.author || '').split(',').map(a => a.trim()).includes(F.author)) && (!F.genre || b.genre === F.genre) && (!F.format || fmtOf323(b) === F.format); }
const caseOf = b => b && b.caseId && cases.some(c => c.id === b.caseId) ? b.caseId : NONE;


/* V2.30 : mise à jour fiable sur iPhone. Le service worker est revérifié à chaque retour dans l'app,
   sans passer par le cache HTTP, et la page se recharge d'elle-même quand une nouvelle version prend la main. */
function registerSW30() {
  const sw = navigator.serviceWorker; const hadCtrl = !!sw.controller; let reloaded = false;
  sw.register('sw.js', {updateViaCache: 'none'}).then(reg => {
    const check = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    setInterval(check, 30 * 60 * 1000);
  }).catch(() => {});
  sw.addEventListener('controllerchange', () => { if (!hadCtrl || reloaded) return; reloaded = true;
    const busy = document.querySelector('#modal.on, #drawer.on') || document.activeElement?.matches?.('input,textarea,select');
    if (busy) { toast('Nouvelle version de LibraID prête : fermez et rouvrez l\'app pour l\'utiliser', 8000); return; }
    location.reload(); });
}
