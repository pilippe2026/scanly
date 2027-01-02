// SCANIBOOK V4.0 – fabrique l'ÉDITION VENDUE dans dist/, à partir du même code que la bêta (qui ne change pas).
// Usage : node outils/edition_vendue.js [dossier de sortie]      (première fois : npm install --prefix outils)
//   1. vente/edition.json remplace la ligne EDITION400 de js/01_base.js : Claude par le serveur, ni Gemini ni Google Books ;
//   2. les textes qui parlent de « clé Gemini » deviennent « code d’accès IA » dans les 5 langues (TEXTES ci-dessous) :
//      la même règle change la phrase française ET sa clé de traduction, qui restent donc reliées ;
//   3. seuls les fichiers utiles à l'application sont copiés (ni tests, ni outils, ni sources), avec la page de gestion.
// Mise en ligne : vente/LISEZMOI_VENTE.md. Test : SCANLY_TESTS/test_v400.js.
'use strict';
const fs = require('fs'), path = require('path'), RG = require('./regrouper.js');
const ROOT = path.resolve(__dirname, '..');
const TEXTES = [
  // français
  [/ Vous pouvez aussi y ajouter une clé Google Books pour que les couvertures soient trouvées automatiquement\./g, ''],
  [/ ?\(gratuite, Paramètres\)/g, ' (Paramètres)'],
  [/clé Gemini manquante/g, 'code d’accès IA manquant'], [/une clé (?:Google )?Gemini/g, 'un code d’accès IA'], [/([Ll])a clé (?:API |IA )?(?:Google )?Gemini/g, '$1e code d’accès IA'],
  [/Clé (?:API |IA )?(?:Google )?Gemini/g, 'Code d’accès IA'], [/clé (?:API |IA )?(?:Google )?Gemini/g, 'code d’accès IA'],
  [/Il faut un code d’accès IA ; sans elle/g, 'Il faut un code d’accès IA ; sans lui'],
  [/la clé IA est demandée à ce moment-là/g, 'le code d’accès IA est demandé à ce moment-là'], [/la clé n’est demandée qu’à/g, 'le code n’est demandé qu’à'], [/La clé IA \(Gemini ou Claude\) n’est demandée qu’en/g, 'Le code d’accès IA n’est demandé qu’en'], [/collez-la dans la fenêtre/g, 'collez-le dans la fenêtre'], [/clé IA/g, 'code d’accès IA'],
  [/l’IA Gemini \(avec votre clé\)/g, 'l’IA'], [/quota Gemini du jour (?:est )?atteint/g, 'forfait IA épuisé'], [/\(Gemini, plus lent\)/g, '(IA, plus lent)'],
  // anglais
  [/ ?\((?:Gemini (?:or|o|oder) Claude|Gemini 또는 Claude)\)/g, ''],
  [/an? Gemini (?:API |AI )?key/g, 'an AI access code'], [/A Gemini key/g, 'An AI access code'], [/(?:Google )?Gemini (?:API |AI )?key/g, 'AI access code'], [/AI key/g, 'AI access code'], [/today’s Gemini quota/g, 'the AI allowance'], [/\(Gemini, slower\)/g, '(AI, slower)'],
  // espagnol
  [/La clave de IA solo/g, 'El código de acceso IA solo'], [/: péguela en la ventana/g, ': péguelo en la ventana'],
  [/una clave (?:de )?(?:Google )?Gemini/g, 'un código de acceso IA'], [/la clave (?:API )?(?:de )?(?:Google )?Gemini/g, 'el código de acceso IA'], [/Clave (?:API |IA )?(?:de )?(?:Google )?Gemini/g, 'Código de acceso IA'], [/clave (?:API |IA )?(?:de )?(?:Google )?Gemini/g, 'código de acceso IA'], [/cuota diaria de Gemini/g, 'cuota de IA'], [/\(Gemini, más lento\)/g, '(IA, más lento)'],
  // coréen
  [/(?:Google )?Gemini (?:API |AI )?키/g, 'AI 이용 코드'], [/AI 키/g, 'AI 이용 코드'], [/오늘의 Gemini 할당량/g, 'AI 할당량'], [/\(Gemini, 더 느림\)/g, '(AI, 더 느림)'],
  // allemand
  [/(?:Google-)?Gemini-(?:API-|KI-)?Schlüssel/g, 'KI-Zugangscode'], [/KI-Schlüssel/g, 'KI-Zugangscode'], [/Gemini-Tageskontingent/g, 'KI-Kontingent'], [/\(Gemini, langsamer\)/g, '(KI, langsamer)'],
  // Google Books : absent de cette édition
  [/Google Books et Open Library restent les sources principales/g, 'Open Library reste la source principale'],
  [/Google Books and Open Library remain the main sources/g, 'Open Library remains the main source'], [/Google Books y Open Library siguen siendo las fuentes principales/g, 'Open Library sigue siendo la fuente principal'], [/Google Books und Open Library bleiben die Hauptquellen/g, 'Open Library bleibt die Hauptquelle'],
  [/Open Library, Google Books/g, 'Open Library'], [/Google Books(?:, |와 | \/ | \+ | et | and | y | und )(?=Open Library|ISBN|Wikidata|la BnF|the BnF|BnF)/g, ''],
  [/\(Google Books(?=\$|,|\))/g, '(Open Library'], [/· Google Books/g, '· Open Library'], [/Intelligence artificielle – Google Gemini/g, 'Intelligence artificielle'], [/Artificial intelligence – Google Gemini/g, 'Artificial intelligence'],
  [/Inteligencia artificial – Google Gemini/g, 'Inteligencia artificial'], [/인공지능 – Google Gemini/g, '인공지능'], [/Künstliche Intelligenz – Google Gemini/g, 'Künstliche Intelligenz']
];
/* V4.97 : dans l'application de l'App Store (« boutique » dans les réglages), pas de code d'accès : les mêmes phrases parlent de l'abonnement. Après TEXTES. */
const BOUTIQUE = [
  [/([Aa])joutez (?:d'abord )?(?:votre|le|un) code d’accès IA/g, (_, a) => (a === 'A' ? 'P' : 'p') + 'renez l’abonnement IA'], [/de le code d’accès IA/g, 'de l’abonnement IA'], [/une code d’accès IA/g, 'un abonnement IA'],
  [/([Ll])e code d’accès IA/g, '$1’abonnement IA'], [/Code d’accès (?:à l’)?IA/g, 'Abonnement IA'], [/code d’accès (?:à l’)?IA/g, 'abonnement IA'], [/Vos données, code d’accès, images/g, 'Vos données, abonnement, images'],
  [/votre code d’accès(?! IA| à l)/g, 'votre abonnement'], [/your access code/g, 'your subscription'],
  [/an AI access code/g, 'an AI subscription'], [/AI access code/g, 'AI subscription'], [/un código de acceso (?:a la )?IA/g, 'una suscripción a la IA'], [/([Ee])l código de acceso (?:a la )?IA/g, (_, e) => (e === 'E' ? 'L' : 'l') + 'a suscripción a la IA'],
  [/Código de acceso (?:a la )?IA/g, 'Suscripción a la IA'], [/código de acceso (?:a la )?IA/g, 'suscripción a la IA'], [/AI 이용 코드/g, 'AI 구독'],
  [/([Ee])inen KI-Zugangscode/g, '$1in KI-Abo'], [/([Ii])hren KI-Zugangscode/g, '$1hr KI-Abo'], [/(?:den|der) KI-Zugangscode/g, 'das KI-Abo'], [/Der KI-Zugangscode/g, 'Das KI-Abo'], [/KI-Zugangscode/g, 'KI-Abo']
];
/* V4.90 : sur iPhone, ▶ ✔ ☑… deviennent des émojis en couleur ; U+FE0E demande le dessin noir. Même règle pour le code, les traductions et index.html : les textes restent reliés */
const noir490 = s => s.replace(/[▶◀✔☑✖⬆⬇☎✉](?![\uFE0E\uFE0F])/g, '$&\uFE0E');
const IA_FIN = TEXTES.findIndex(([a]) => a.source.startsWith('Google Books et Open'));
const retoucher = s => TEXTES.reduce((t, [a, b]) => t.replace(a, b), s);
const retoucherEssai = s => [TEXTES[0], ...TEXTES.slice(IA_FIN)].reduce((t, [a, b]) => t.replace(a, b), s);   // V4.88 : le site d'essai garde les mots « clé Gemini »

/* ---------- V4.1 : pages de vente (vente/pages/*.html), remplies avec vente/edition.json ---------- */
const OBLIGATOIRES = {editeur: 'nom du vendeur (« Prénom Nom EI » pour une entreprise individuelle)', contact: 'e-mail des clients', telephone: 'téléphone', adresse: 'adresse', immatriculation: 'numéro RNE ou RCS',
  mediateur: 'médiateur de la consommation', mediateur_site: 'site du médiateur', prix: 'prix TTC par mois, en euros'};
const manques = E => Object.keys(OBLIGATOIRES).filter(k => k === 'prix' ? !(+E.prix > 0) : !String(E[k] || '').trim());
function pagesVente(E, sortie) {
  const h = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c])), pret = !manques(E).length, centimes = Math.round(+E.prix * 100) || 0;
  const prix = centimes ? (centimes / 100).toFixed(2).replace('.', ',') + ' €' : '(prix à compléter)', nom = 'Abonnement IA LibraID', site = /^https:\/\//.test(E.site || '') ? E.site.replace(/\/*$/, '/') : '';
  const V = {...E, nom, prix, centimes, version: new Date(E.conditions).toLocaleDateString('fr-FR', {dateStyle: 'long', timeZone: 'UTC'})}, lien = (u, t) => `<a href="${h(u)}">${h(t)}</a>`;
  const val = k => k === 'contact_lien' ? (E.contact ? lien('mailto:' + E.contact, E.contact) : h('(contact à compléter)')) : k === 'mediateur_lien' ? (/^https:\/\//.test(E.mediateur_site || '') ? lien(E.mediateur_site, E.mediateur_site) : h(E.mediateur_site || '(site du médiateur à compléter)'))
    : k === 'mediateur_adresse' || String(V[k] || '').trim() ? h(V[k] || '') : h(`(${(OBLIGATOIRES[k] || k).replace(/ \(.*/, '')} à compléter)`);
  const pages = {index: '', merci: 'merci/', conditions: 'conditions/', mentions: 'mentions/', retractation: 'retractation/', resiliation: 'resiliation/'}, src = path.join(ROOT, 'vente', 'pages'), dest = path.join(sortie, 'vente');
  for (const [p, d] of Object.entries(pages)) {
    let t = fs.readFileSync(path.join(src, p + '.html'), 'utf8'); const titre = /^<!--titre:(.*)-->\n/.exec(t)[1], desc = (/^<!--description:(.*)-->$/m.exec(t) || [])[1] || ''; t = t.replace(/^(?:<!--.*-->\n)+/, '').replace(/\{\{(\w+)\}\}/g, (_, k) => val(k));
    if (!pret && p === 'index') t = t.replace('<form id="commande"', '<form id="commande" data-ferme="1"').replace('<button>Commander', '<button disabled>Commander');
    fs.mkdirSync(path.join(dest, d), {recursive: true});
    fs.writeFileSync(path.join(dest, d, 'index.html'), `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${pret && p !== 'merci' ? '' : '<meta name="robots" content="noindex">'}
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self' blob:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'"><meta name="referrer" content="no-referrer">
<title>${h(titre)}</title>${desc ? `<meta name="description" content="${h(desc)}">` : ''}${desc && site ? `
<meta property="og:type" content="website"><meta property="og:locale" content="fr_FR"><meta property="og:site_name" content="LibraID"><meta property="og:url" content="${h(site)}vente/"><meta property="og:title" content="${h(titre)}"><meta property="og:description" content="${h(desc)}"><meta property="og:image" content="${h(site)}assets/apercu.jpg"><meta name="twitter:card" content="summary_large_image">` : ''}<link rel="icon" href="/assets/icon-64.png"><link rel="stylesheet" href="/vente/vente.css"></head>
<body><header><a href="/vente/"><img src="/assets/symbole_inverse.png" alt="">LibraID</a></header>${pret ? '' : '<p class="avant">Page en préparation : la vente n’est pas ouverte.</p>'}
<main>
${t}</main>
<footer><nav aria-label="Informations légales"><a href="/vente/resiliation/">Résilier votre contrat</a><a href="/vente/retractation/">Renoncer au contrat ici</a><a href="/vente/conditions/">Conditions de vente</a><a href="/vente/mentions/">Mentions légales</a><a href="/">Ouvrir l’application</a></nav></footer>
<script src="/vente/vente.js"></script></body></html>
`);
  }
  for (const f of ['vente.css', 'vente.js']) fs.copyFileSync(path.join(src, f), path.join(dest, f));
  fs.cpSync(path.join(src, 'img'), path.join(dest, 'img'), {recursive: true});   // V4.32 : images et vidéo de l'offre
  // lu par le serveur ; « facture » = l'essentiel du contrat, imprimé au bas de la facture envoyée par e-mail
  const facture = `Abonnement mensuel payé d’avance, sans engagement, à durée indéterminée. Conditions de vente du ${E.conditions} : {site}/vente/conditions/
Vendeur : ${E.editeur}, ${E.adresse}, ${E.contact}, ${E.telephone}, ${E.immatriculation}. ${E.tva}.
Résiliation à tout moment, sans frais, à la fin du mois payé. Résilier votre contrat : {site}/vente/resiliation/
Rétractation : 14 jours après la commande, remboursement total, même si l’IA a servi. Renoncer au contrat ici : {site}/vente/retractation/
Garantie légale de conformité pendant toute la durée de l’abonnement (art. L. 224-25-1 et suivants du code de la consommation) et garantie des vices cachés (art. 1641 et suivants du code civil).
Médiateur de la consommation : ${E.mediateur}${E.mediateur_adresse ? ', ' + E.mediateur_adresse : ''}, ${E.mediateur_site}.
Activer : ouvrez {site}, puis Paramètres › Intelligence artificielle, et saisissez votre code d’accès.`;
  fs.writeFileSync(path.join(dest, 'offre.json'), JSON.stringify({pret, nom, resume: 'Fonctions d’IA de LibraID, chaque mois, sans engagement', centimes, cgv: E.conditions, facture}));
  return pret;
}

async function fabriquer(sortie = path.join(ROOT, 'dist'), reglages, {essai = false} = {}) {
  const E = {...(reglages || JSON.parse(fs.readFileSync(path.join(ROOT, 'vente', 'edition.json'), 'utf8')))};
  // V4.88 : clé Gemini de la personne, sur le site d'essai seulement. S'éteint tout seul quand les renseignements de vente sont remplis ; jamais dans l'application iPhone (mobile/preparer.js ne demande pas « essai »)
  E.gemini = essai && manques(E).length > 0; const mots = s => { const t = (E.gemini ? retoucherEssai : retoucher)(s); return noir490(E.boutique ? BOUTIQUE.reduce((u, [a, b]) => u.replace(a, b), t) : t); };
  if (E.vente !== true || !/^\/[a-z]+$/.test(E.relais || '')) throw new Error('vente/edition.json : « vente » doit valoir true et « relais » ressembler à "/ia"');
  if (E.serveur && !/^https:\/\/[a-z0-9.-]+$/i.test(E.serveur)) throw new Error('vente/edition.json : « serveur » doit ressembler à "https://app.votre-domaine.fr", sans barre à la fin');   // V4.63 : application iPhone / Android
  sortie = path.resolve(sortie);
  // on n'efface qu'un dossier vide ou fabriqué par cet outil
  const MARQUE = '.edition_vendue';
  if (fs.existsSync(sortie) && fs.readdirSync(sortie).length && !fs.existsSync(path.join(sortie, MARQUE))) throw new Error(`le dossier ${sortie} contient autre chose : choisissez-en un autre`);
  fs.rmSync(sortie, {recursive: true, force: true}); fs.mkdirSync(path.join(sortie, 'js'), {recursive: true}); fs.writeFileSync(path.join(sortie, MARQUE), '');
  const copier = (de, vers = de) => fs.cpSync(path.join(ROOT, de), path.join(sortie, vers), {recursive: true});
  ['index.html', 'livre.html', 'js/livre.js', 'scanly.css', 'manifest.webmanifest', 'sw.js', 'LICENSE', 'assets', 'js/vendor'].forEach(f => copier(f));
  // aperçu du lien partagé : l'adresse du site vendu (« site » dans vente/edition.json), sinon pas d'adresse de la bêta
  { const f = path.join(sortie, 'index.html'), site = /^https:\/\//.test(E.site || '') ? E.site.replace(/\/*$/, '/') : '/';
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8').split('https://pilippe2026.github.io/scanly/').join(site).replace(/[^]*/, noir490)); }
  fs.readdirSync(path.join(ROOT, 'js')).filter(f => /^00_.*\.js$/.test(f)).forEach(f => copier('js/' + f));
  E.pret = pagesVente(E, sortie);
  copier('vente/gestion', 'gestion'); copier('vente/_headers', '_headers');
  fs.writeFileSync(path.join(sortie, '.assetsignore'), MARQUE + '\n.assetsignore\n');
  fs.writeFileSync(path.join(sortie, 'i18n_extra.js'), mots(fs.readFileSync(path.join(ROOT, 'i18n_extra.js'), 'utf8')));
  let n = 0;
  await RG.construire({sortie: path.join(sortie, 'js', 'scanibook.js'), retouche: mots,
    source: (f, c) => f !== 'js/01_base.js' ? c : c.replace(/^const EDITION400 = \{vente: false\};$/m, () => { n++; return `const EDITION400 = ${JSON.stringify(E)};`; })});
  if (n !== 1) throw new Error('ligne EDITION400 introuvable dans js/01_base.js');
  // le cache de l'application change aussi quand les réglages de vente changent
  const sw = path.join(sortie, 'sw.js'), id = require('crypto').createHash('sha1').update(JSON.stringify(E) + fs.readFileSync(sw) + fs.readFileSync(path.join(sortie, 'js', 'scanibook.js'))).digest('hex').slice(0, 8);
  fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE='([^']+)'/, `const CACHE='$1-${id}'`));
  return {sortie, E};
}
module.exports = {fabriquer, retoucher, manques};
if (require.main === module) fabriquer(process.argv[2], null, {essai: true}).then(({sortie, E}) => {
  console.log('✔ édition vendue fabriquée : ' + sortie + (E.gemini ? ' (essai : IA avec la clé Gemini de chacun)' : ''));
  const m = manques(E).map(k => `${k} (${OBLIGATOIRES[k]})`); if (m.length) console.log('  → à compléter dans vente/edition.json avant la première vente :\n    ' + m.join('\n    ') + '\n    Tant que c’est vide, la vente reste fermée.');
}).catch(e => { console.error('✘ ' + e.message); process.exit(1); });
