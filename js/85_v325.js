/* =====================================================================
   SCANIBOOK V3.25 – Sécurité et conformité
   1. Politique de sécurité (CSP, balise meta de index.html) : seuls les scripts du site (js/…) s'exécutent ;
      plus de script ni d'attribut onerror="…" écrit dans la page (voir js/00_*.js et data-oe dans js/01_base.js).
   2. Paramètres › « Confidentialité et sécurité » (thème ajouté à SEC97, js/63_v297.js) : priv325()
      - état des clés (Gemini, GitHub) + conseils pour les limiter + « Oublier les clés sur cet appareil » ;
      - images des sites marchands (Amazon, E.Leclerc) : désactivées par défaut (scanly_shop325, shopOn325 dans 01_base) ;
      - « Confidentialité, sources et à propos » : page complète (openPrivacy325), en français, en anglais pour les autres langues.
   3. Aide intégrée : sujet « Confidentialité et sécurité » (thème Réglages).
   ===================================================================== */
'use strict';
const t325 = s => (typeof T28 === 'function' ? T28(s) : s);
const lang325 = () => { try { return (window.SCANLY_I18N && window.SCANLY_I18N.get && window.SCANLY_I18N.get()) || localStorage.getItem('scanly_language') || 'fr'; } catch (e) { return 'fr'; } };
/* Les pages publiées sous <compte>.github.io partagent le même stockage du navigateur */
const sharedHost325 = () => /\.github\.io$/i.test(location.hostname) ? location.hostname : '';

/* ---------- Section des Paramètres ---------- */
function priv325() {
  const k = !!cfg.gkey, g = typeof SY !== 'undefined' && !!SY.token, host = sharedHost325();
  const w = document.createElement('div'); w.id = 'pPriv325'; w.className = 'p325';
  w.innerHTML = `
    <p class="hint">${t325('Vos livres, photos et réglages restent sur cet appareil. SCANIBOOK n’a ni compte, ni serveur, ni publicité, ni mesure d’audience.')}</p>
    <div class="btns"><button type="button" class="btn g" id="pPrivOpen325">${t325('Confidentialité, sources et à propos')}</button></div>
    <div class="sub97">${t325('Clés enregistrées sur cet appareil')}</div>
    <p class="hint" id="pKeys325">${t325('Clé Gemini')} : <b>${k ? t325('enregistrée') : t325('aucune')}</b> · ${t325('Jeton GitHub')} : <b>${g ? t325('enregistré') : t325('aucun')}</b></p>
    <ul class="l325">
      <li>${t325('Clé Gemini : dans Google Cloud, limitez-la à « Generative Language API » et activez la facturation (offre payante) : avec l’offre gratuite, Google peut lire vos photos pour améliorer ses produits.')}</li>
      <li>${t325('Jeton GitHub : prenez un jeton « fine-grained » limité au seul dépôt de synchronisation, droit « Contents » en lecture et écriture, avec une date d’expiration.')}</li>
      ${host ? `<li>${t325('Toutes les pages publiées sous cette adresse partagent le même stockage du navigateur :')} <b data-no-i18n>${esc(host)}</b>. ${t325('N’y publiez pas d’autre site, ou utilisez un nom de domaine dédié.')}</li>` : ''}
    </ul>
    <div class="btns"><button type="button" class="btn s" id="pForget325" ${k || g ? '' : 'disabled'}>${t325('Oublier les clés sur cet appareil')}</button></div>
    <div class="sub97">${t325('Sites marchands')}</div>
    <label class="chk"><input type="checkbox" id="pShop325" ${shopOn325() ? 'checked' : ''}> ${t325('Utiliser les images d’Amazon et d’E.Leclerc (couvertures et dos des livres)')}</label>
    <p class="hint">${t325('Désactivé par défaut : ces sites n’autorisent pas la récupération automatique de leurs images. Si vous l’activez, c’est sous votre responsabilité et pour votre usage personnel.')}</p>
    <p class="hint" id="pPrivMsg325" aria-live="polite"></p>`;
  const msg = s => { const m = w.querySelector('#pPrivMsg325'); if (m) m.textContent = s; };
  w.querySelector('#pPrivOpen325').addEventListener('click', () => openPrivacy325());
  w.querySelector('#pShop325').addEventListener('change', e => {
    localStorage.setItem('scanly_shop325', e.target.checked ? '1' : '0');
    msg(e.target.checked ? t325('Images des sites marchands activées.') : t325('Images des sites marchands désactivées.'));
    if (e.target.checked && typeof DOS300 !== 'undefined' && DOS300.schedule) DOS300.schedule(20000);
  });
  w.querySelector('#pForget325').addEventListener('click', async e => {
    if (!await ask312(t325('Effacer la clé Gemini et le jeton GitHub de cet appareil ? Vos livres ne sont pas touchés. L’IA et la synchronisation seront arrêtées ici jusqu’à ce que vous les saisissiez à nouveau.'))) return;
    forgetKeys325();
    e.target.disabled = true; const s = w.querySelector('#pKeys325');
    if (s) s.innerHTML = `${t325('Clé Gemini')} : <b>${t325('aucune')}</b> · ${t325('Jeton GitHub')} : <b>${t325('aucun')}</b>`;
    const pk = document.getElementById('pKey'), st = document.getElementById('syToken'); if (pk) pk.value = ''; if (st) st.value = '';
    msg(t325('Clés effacées de cet appareil.'));
  });
  return [w];
}
function forgetKeys325() {
  ['scanly_key', 'scanly_claude_key', 'scanly_ia_relay_token', 'scanly_gh_token', 'scanly_sync_last'].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
  try { if (typeof syncPill === 'function') syncPill(); } catch (e) {}
}

/* ---------- Page « Confidentialité, sources et à propos » ---------- */
const SRC325 = [
  ['Open Library · Internet Archive', 'https://openlibrary.org', {fr: 'notices et couvertures', en: 'records and covers'}],
  ['Google Books', 'https://books.google.com', {fr: 'notices, résumés et couvertures (données fournies par Google Books)', en: 'records, summaries and covers (data provided by Google Books)'}],
  ['Bibliothèque nationale de France', 'https://catalogue.bnf.fr', {fr: 'catalogue général et data.bnf.fr, données sous Licence Ouverte (Etalab)', en: 'catalogue and data.bnf.fr, data under the French Open Licence (Etalab)'}],
  ['Abes · Sudoc et IdRef', 'https://www.sudoc.fr', {fr: 'catalogue des bibliothèques universitaires, auteurs', en: 'French academic library catalogue, authors'}],
  ['VIAF (OCLC)', 'https://viaf.org', {fr: 'fichiers d’autorité des auteurs (ODC-By)', en: 'author authority files (ODC-By)'}],
  ['Deutsche Nationalbibliothek', 'https://www.dnb.de', {fr: 'notices (CC0)', en: 'records (CC0)'}],
  ['Library of Congress', 'https://www.loc.gov', {fr: 'notices', en: 'records'}],
  ['Wikidata', 'https://www.wikidata.org', {fr: 'séries, auteurs (CC0)', en: 'series, authors (CC0)'}],
  ['Europeana', 'https://www.europeana.eu', {fr: 'métadonnées (CC0)', en: 'metadata (CC0)'}],
  ['Crossref', 'https://www.crossref.org', {fr: 'métadonnées des publications', en: 'publication metadata'}],
  ['Google Gemini', 'https://ai.google.dev', {fr: 'reconnaissance des photos et recherches sur le web, avec VOTRE clé', en: 'photo recognition and web searches, with YOUR key'}]
];
const OSS325 = [
  ['ZXing-js 0.23.0', 'https://github.com/zxing-js/library', 'Apache License 2.0', {fr: 'lecture des codes-barres', en: 'barcode reading'}],
  ['Outfit', 'https://github.com/Outfitio/Outfit-Fonts', 'SIL Open Font License 1.1', {fr: 'police du logo et des titres', en: 'logo and heading font'}]
];
function privacyHTML325(en) {
  const L = (fr, eng) => en ? eng : fr, src = SRC325.map(([n, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a> : ${L(d.fr, d.en)}</li>`).join('');
  const oss = OSS325.map(([n, u, lic, d]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a> (${lic}) : ${L(d.fr, d.en)}</li>`).join('');
  const shop = shopOn325();
  return `<div class="pv325" data-no-i18n>
  <p class="v325">SCANIBOOK V${VERSION} · ${L('version bêta', 'beta version')}</p>
  <h4>${L('1. Vos données restent chez vous', '1. Your data stays with you')}</h4>
  <p>${L('Livres, photos, meubles, prêts, contacts et réglages sont enregistrés uniquement dans le navigateur de cet appareil (IndexedDB et stockage local). SCANIBOOK n’a pas de compte, pas de serveur, pas de publicité et ne mesure pas l’audience : l’éditeur de l’application ne reçoit aucune de vos données.',
    'Books, photos, bookcases, loans, contacts and settings are stored only in this device’s browser (IndexedDB and local storage). SCANIBOOK has no account, no server, no ads and no analytics: the app’s publisher receives none of your data.')}</p>
  <h4>${L('2. Synchronisation (si vous l’activez)', '2. Sync (if you turn it on)')}</h4>
  <p>${L('Votre bibliothèque est copiée dans VOTRE dépôt GitHub privé, avec votre jeton. Elle est alors soumise aux conditions de GitHub. Les clés (Gemini, GitHub) ne sont jamais copiées dans la synchronisation ni dans les sauvegardes.',
    'Your library is copied to YOUR private GitHub repository, using your token, under GitHub’s terms. Keys (Gemini, GitHub) are never included in sync data or backups.')}</p>
  <h4>${L('3. Ce qui est envoyé à d’autres services', '3. What is sent to other services')}</h4>
  <ul>
    <li>${L('Recherches de livres : ISBN, titre, auteur ou série sont envoyés aux bases bibliographiques ci-dessous pour compléter les fiches. Aucune donnée personnelle n’y est jointe.', 'Book look-ups: ISBN, title, author or series are sent to the bibliographic databases below to fill in records. No personal data is attached.')}</li>
    <li>${L('Intelligence artificielle : quand vous l’utilisez, les photos (étagères, couvertures, codes-barres) et les textes nécessaires sont envoyés à Google Gemini avec VOTRE clé. Ne photographiez pas de documents personnels.', 'Artificial intelligence: when you use it, the photos (shelves, covers, barcodes) and texts it needs are sent to Google Gemini with YOUR key. Do not photograph personal documents.')}</li>
    <li>${L('Conditions de Google (API Gemini) : il faut avoir 18 ans ou plus. Avec l’offre gratuite, Google peut utiliser et faire relire par des personnes ce qui est envoyé pour améliorer ses produits ; pour les utilisateurs de l’Espace économique européen, de Suisse et du Royaume-Uni, seule l’offre payante est autorisée. Activez donc la facturation sur votre clé.', 'Google terms (Gemini API): you must be 18 or older. On the free tier, Google may use what you send, including human review, to improve its products; for users in the European Economic Area, Switzerland and the UK only paid services are allowed. So turn on billing for your key.')}
      <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer">${L('Lire les conditions', 'Read the terms')}</a></li>
    <li>${L('Sites marchands (Amazon, E.Leclerc) : ', 'Shops (Amazon, E.Leclerc): ')}<b>${shop ? L('activés par vous', 'turned on by you') : L('désactivés', 'off')}</b>. ${L('Ils ne sont utilisés pour les images de couverture et de dos que si vous les activez dans Paramètres › Confidentialité et sécurité.', 'They are used for cover and back images only if you turn them on in Settings › Privacy and security.')}</li>
    <li>${L('« Conseiller un livre » : le SMS ou l’e-mail est envoyé par les applications de votre appareil, jamais par SCANIBOOK.', '“Recommend a book”: the text or e-mail is sent by your device’s own apps, never by SCANIBOOK.')}</li>
  </ul>
  <h4>${L('4. Vos droits', '4. Your rights')}</h4>
  <p>${L('Exporter : Paramètres › Sauvegarde. Tout effacer : Paramètres › Avancé. Effacer seulement les clés : Paramètres › Confidentialité et sécurité. Pour les données envoyées à Google ou à GitHub, adressez-vous à ces services.', 'Export: Settings › Backup. Erase everything: Settings › Advanced. Erase only the keys: Settings › Privacy and security. For data sent to Google or GitHub, contact those services.')}</p>
  <h4>${L('5. Sécurité', '5. Security')}</h4>
  <p>${L('Une politique de sécurité du navigateur (CSP) empêche tout script venu d’ailleurs de s’exécuter dans SCANIBOOK. Les clés sont gardées en clair dans le stockage du navigateur de cet appareil : limitez-les comme indiqué dans les Paramètres.', 'A browser security policy (CSP) prevents any outside script from running in SCANIBOOK. Keys are kept as plain text in this device’s browser storage: restrict them as explained in Settings.')}</p>
  <h4>${L('6. Sources des notices', '6. Record sources')}</h4>
  <ul>${src}</ul>
  <p>${L('Les couvertures et les dos restent la propriété de leurs éditeurs, illustrateurs et photographes. Ils sont affichés pour le catalogage personnel de vos propres livres.', 'Covers and back covers remain the property of their publishers, illustrators and photographers. They are shown for the personal cataloguing of your own books.')}</p>
  <h4>${L('7. Logiciels libres utilisés', '7. Open-source software used')}</h4>
  <ul>${oss}</ul>
  <h4>${L('8. Licence', '8. Licence')}</h4>
  <p>${L('© 2026 SCANIBOOK. Tous droits réservés (fichier LICENSE du dépôt). Application en version bêta, fournie sans garantie.', '© 2026 SCANIBOOK. All rights reserved (LICENSE file in the repository). Beta software, provided without warranty.')}</p>
</div>`;
}
function openPrivacy325() {
  const en = !/^fr/i.test(lang325());
  openModal(`<div class="dhead"><h3 data-no-i18n>${en ? 'Privacy, sources and about' : 'Confidentialité, sources et à propos'}</h3><button class="x" data-close>×</button></div><div class="mbody">${privacyHTML325(en)}</div>`, 'sm');
}

/* ---------- Styles ---------- */
{ const st = document.createElement('style'); st.id = 'css325'; st.textContent =
    '.p325 .l325{margin:4px 0 8px 18px;padding:0;color:var(--slate);font-size:.8125rem;line-height:1.45}.p325 .l325 li{margin:3px 0}'
  + '.p325 .chk{display:flex;gap:8px;align-items:flex-start;line-height:1.35}.p325 .chk input{flex:none;margin-top:2px}'
  + '.pv325{font-size:.875rem;line-height:1.5;overflow-wrap:anywhere}.pv325 h4{font:700 .9375rem var(--fT);color:var(--gold2);margin:16px 0 4px}'
  + '.pv325 ul{margin:4px 0 8px 18px;padding:0}.pv325 li{margin:4px 0}.pv325 a{color:var(--gold2)}.pv325 .v325{color:var(--slate);font-size:.7813rem;margin:0}';
  document.head.appendChild(st); }

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    const th = T.find(t => t.k === 'set') || T[T.length - 1];
    const prep = async () => { if (typeof openSettings !== 'function') return; openSettings(); await new Promise(r => setTimeout(r, 400));
      const d = document.querySelector('#pPrivOpen325')?.closest('details'); if (d) d.open = true; (d || document.querySelector('#mbox'))?.scrollIntoView?.({block: 'nearest'}); await new Promise(r => setTimeout(r, 200)); };
    if (th && !all.some(p => p.k325)) th.topics.unshift({k325: true, v: ['3.25'], t: 'Confidentialité et sécurité', s: 'Vos données, vos clés, les sources',
      kw: 'confidentialite vie privee securite rgpd donnees cle gemini jeton github amazon leclerc sources licence a propos csp',
      steps: [
        {x: 'Paramètres › Confidentialité et sécurité : vos livres restent sur l’appareil. « Confidentialité, sources et à propos » explique ce qui est envoyé à Google Gemini, aux bases de livres et à GitHub, et cite les sources.', prep, sel: ['#pPrivOpen325', '#mbox']},
        {x: 'Clés : limitez la clé Gemini à « Generative Language API » avec la facturation activée, et prenez un jeton GitHub limité au dépôt de synchronisation. « Oublier les clés sur cet appareil » les efface (avant de prêter ou de vendre l’appareil).', prep, sel: ['#pForget325', '#mbox']},
        {x: 'Les images d’Amazon et d’E.Leclerc (couvertures, dos) sont désactivées par défaut. Cochez la case pour les utiliser quand même, pour votre usage personnel.', prep, sel: ['#pShop325', '#mbox']}]});
    return T;
  });
}
