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
  const k = !!cfg.gkey, cl = !!(typeof IA !== 'undefined' && IA.ckey && IA.ckey()), g = typeof SY !== 'undefined' && !!SY.token, host = sharedHost325();
  const w = document.createElement('div'); w.id = 'pPriv325'; w.className = 'p325';
  w.innerHTML = `
    <p class="hint">${t325('Vos livres, photos et réglages restent sur cet appareil. Ils n’en sortent que pour les services que vous utilisez : recherche de livres, IA, synchronisation. Ni compte, ni publicité, ni mesure d’audience.')}</p>
    <div class="btns"><button type="button" class="btn g" id="pPrivOpen325">${t325('Confidentialité, sources et à propos')}</button></div>
    <div class="btns"><button type="button" class="btn k" data-effacer377>${t325('Tout effacer de cet appareil')}</button></div>
    <div class="sub97">${t325('Clés enregistrées sur cet appareil')}</div>
    <p class="hint" id="pKeys325">${VENTEIA488 ? `${t325('Code d’accès IA')} : <b>${IA.code() ? t325('enregistré') : t325('aucun')}</b> · ` : `${t325('Clé Gemini')} : <b>${k ? t325('enregistrée') : t325('aucune')}</b> · ${cl ? `${t325('Clé Claude')} : <b>${t325('enregistrée')}</b> · ` : ''}`}${VENTE379 ? `${t325('Code familial')} : <b>${g ? t325('enregistré') : t325('aucun')}</b>` : `${t325('Jeton GitHub')} : <b>${g ? t325('enregistré') : t325('aucun')}</b>`}</p>
    <ul class="l325">
      ${VENTEIA488 ? '' : `<li>${t325('Clé Gemini : dans Google Cloud, limitez-la à « Generative Language API » et activez la facturation (offre payante) : avec l’offre gratuite, Google peut lire vos photos pour améliorer ses produits.')}</li>`}
      ${VENTE379 ? '' : `<li>${t325('Jeton GitHub : prenez un jeton « fine-grained » limité au seul dépôt de synchronisation, droit « Contents » en lecture et écriture, avec une date d’expiration.')}</li>`}
      ${host ? `<li>${t325('Toutes les pages publiées sous cette adresse partagent le même stockage du navigateur :')} <b data-no-i18n>${esc(host)}</b>. ${t325('N’y publiez pas d’autre site, ou utilisez un nom de domaine dédié.')}</li>` : ''}
    </ul>
    <div class="btns"><button type="button" class="btn s" id="pForget325" ${k || g || cl || IA.code() ? '' : 'disabled'}>${t325('Oublier les clés sur cet appareil')}</button></div>
    ${reglages379()}
    ${VENTE379 ? droits410() : `<div class="src493"><div class="sub97">${t325('Sites marchands')}</div>
    <label class="chk"><input type="checkbox" id="pShop325" ${shopOn325() ? 'checked' : ''} ${src379() ? 'disabled' : ''}> ${t325('Utiliser les images d’Amazon et d’E.Leclerc (couvertures et dos des livres)')}</label>
    <p class="hint">${t325('Désactivé par défaut : ces sites n’autorisent pas la récupération automatique de leurs images. Si vous l’activez, c’est sous votre responsabilité et pour votre usage personnel.')}</p></div>`}
    <p class="hint" id="pPrivMsg325" aria-live="polite"></p>`;
  const msg = s => { const m = w.querySelector('#pPrivMsg325'); if (m) m.textContent = s; if (m && !m.getClientRects().length) toast(s, 4000); };   // V4.93 : réglage rangé dans un autre thème
  w.querySelector('#pPrivOpen325').addEventListener('click', () => openPrivacy325());
  brancher379(w, msg);
  if (!VENTE379) w.querySelector('#pShop325').addEventListener('change', e => {
    localStorage.setItem('scanly_shop325', e.target.checked ? '1' : '0');
    msg(e.target.checked ? t325('Images des sites marchands activées.') : t325('Images des sites marchands désactivées.'));
    if (e.target.checked && typeof DOS300 !== 'undefined' && DOS300.schedule) DOS300.schedule(20000);
  });
  w.querySelector('#pForget325').addEventListener('click', async e => {
    if (!await ask312(t325(natif463() ? 'Effacer les accès gardés sur cet appareil ? Vos livres ne sont pas touchés. Un abonnement en cours revient à la prochaine ouverture ; la synchronisation reste arrêtée ici jusqu’à ce que vous rejoigniez la famille.' : VENTEIA488 ? 'Effacer le code d’accès IA et le code familial de cet appareil ? Vos livres ne sont pas touchés. L’IA et la synchronisation seront arrêtées ici jusqu’à ce que vous les saisissiez à nouveau.' : VENTE379 ? 'Effacer les clés d’IA et le code familial de cet appareil ? Vos livres ne sont pas touchés. L’IA et la synchronisation seront arrêtées ici jusqu’à ce que vous les saisissiez à nouveau.' : 'Effacer les clés d’IA et le jeton GitHub de cet appareil ? Vos livres ne sont pas touchés. L’IA et la synchronisation seront arrêtées ici jusqu’à ce que vous les saisissiez à nouveau.') + (CH462.fam ? '\n' + t325('Le code familial sera effacé aussi : vérifiez d’abord que vous l’avez noté.') : ''))) return;
    forgetKeys325();
    e.target.disabled = true; const s = w.querySelector('#pKeys325');
    if (s) s.innerHTML = `${VENTEIA488 ? t325('Code d’accès IA') : t325('Clé Gemini')} : <b>${VENTEIA488 ? t325('aucun') : t325('aucune')}</b> · ${VENTE379 ? t325('Code familial') : t325('Jeton GitHub')} : <b>${t325('aucun')}</b>`;
    const pk = document.getElementById('pKey'), st = document.getElementById('syToken'); if (pk) pk.value = ''; if (st) st.value = '';
    msg(t325('Clés effacées de cet appareil.'));
  });
  return [w];
}
function forgetKeys325() {
  ['scanly_key', 'scanly_claude_key', 'scanly_ia_relay_token', 'scanly_ia_stop400', 'scanly_abo497', 'scanly_gh_token', 'scanly_sync_last', 'scanly_fam462', 'scanly_nuage464'].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
  CH462.memo = null; try { if (typeof syncPill === 'function') syncPill(); } catch (e) {}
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
  ['Google Gemini', 'https://ai.google.dev', {fr: 'reconnaissance des photos, traductions et recherches sur le web, si vous le choisissez', en: 'photo recognition, translations and web searches, if you choose it'}],
  ['Claude (Anthropic)', 'https://www.anthropic.com', VENTEIA488 ? {fr: 'reconnaissance des photos, traductions et recherches sur le web, avec votre code d’accès', en: 'photo recognition, translations and web searches, with your access code'} : {fr: 'mêmes usages que Gemini, si vous le choisissez', en: 'same uses as Gemini, if you choose it'}]
];
const OSS325 = [
  ['ZXing-js 0.23.0', 'https://github.com/zxing-js/library', 'Apache License 2.0', {fr: 'lecture des codes-barres', en: 'barcode reading'}],
  ['Outfit', 'https://github.com/Outfitio/Outfit-Fonts', 'SIL Open Font License 1.1', {fr: 'police du logo et des titres', en: 'logo and heading font'}]
];
/* V3.77 : résumé court en tête, puis chaque point à déplier. À relire à CHAQUE version qui envoie, garde ou partage une donnée nouvelle. */
const CONTACT377 = 'https://github.com/pilippe2026/scanly/issues';
function privacyHTML325(en) {
  const L = (fr, eng) => en ? eng : fr, src = SRC325.filter(x => (!src379() || x[0] !== 'Google Books') && !(VENTEIA488 && x[0] === 'Google Gemini')).map(([n, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a> : ${L(d.fr, d.en)}</li>`).join('');
  const oss = OSS325.map(([n, u, lic, d]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a> (${lic}) : ${L(d.fr, d.en)}</li>`).join('');
  const shop = shopOn325(), libre = src379(), S = (t, h) => `<details><summary><h4>${t}</h4></summary>${h}</details>`, a = (u, t) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`;
  return `<div class="pv325" data-no-i18n>
  <p class="v325">LibraID V${VERSION}${VENTE379 ? (pret400() ? '' : ' · ' + L('édition de préparation, pas encore en vente', 'preparation edition, not on sale yet')) : ' · ' + L('version bêta', 'beta version')}</p>
  <ul class="bref377">
    <li>${L('Vos livres, photos et réglages sont enregistrés <b>sur cet appareil</b>. Pas de compte, pas de publicité, pas de mesure d’audience.', 'Your books, photos and settings are stored <b>on this device</b>. No account, no ads, no analytics.')}</li>
    <li>${L('Pour remplir une fiche, l’ISBN, le titre ou l’auteur sont envoyés à des <b>bases de livres</b>. Jamais votre nom.', 'To fill in a record, the ISBN, title or author is sent to <b>book databases</b>. Never your name.')}</li>
    <li>${L('L’<b>IA</b> ne reçoit rien sans votre accord. La <b>synchronisation</b> et la <b>recherche vocale</b> envoient des données seulement si vous les utilisez.', '<b>AI</b> receives nothing without your consent. <b>Sync</b> and <b>voice search</b> send data only if you use them.')}</li>
    <li>${L('Avant 15 ans, <b>rien n’est cherché en ligne sans l’accord d’un parent</b>. Pas d’IA avant 18 ans.', 'Under 15, <b>nothing is looked up online without a parent’s consent</b>. No AI under 18.')}</li>
    <li>${L('Vous pouvez <b>tout effacer</b> à tout moment.', 'You can <b>erase everything</b> at any time.')}</li>
  </ul>
  <p class="hint">${L('Touchez un titre pour le détail.', 'Tap a heading for details.')}</p>
  ${S(L('1. Ce qui est gardé sur cet appareil', '1. What is kept on this device'), `
  <p>${L('Livres, photos, meubles, lectures, citations, prêts (avec le nom de l’emprunteur), contacts de « Conseiller » (nom, téléphone, e-mail), profils des lecteurs (prénom, avatar, tranche d’âge, date de l’accord parental), réglages et clés. Jamais de date de naissance.',
    'Books, photos, bookcases, reading, quotes, loans (with the borrower’s name), “Recommend” contacts (name, phone, e-mail), reader profiles (first name, avatar, age bracket, date of parental consent), settings and keys. Never a date of birth.')}</p>
  <p>${L('Un livre supprimé reste 30 jours dans la corbeille. Les 3 derniers points de sécurité et l’historique d’annulation restent aussi sur l’appareil.', 'A deleted book stays 30 days in the trash. The last 3 safety points and the undo history also stay on the device.')}</p>`)}
  ${S(L('2. Synchronisation (si vous l’activez)', '2. Sync (if you turn it on)'), `
  <p>${VENTE379 ? sync464Priv(L) : L(`Votre bibliothèque est copiée dans VOTRE dépôt GitHub privé : livres, photos, lectures, prêts, mais aussi vos contacts (nom, téléphone, e-mail) et les profils des lecteurs, enfants compris (prénom, tranche d’âge, accord parental). GitHub, aux États-Unis, l’héberge selon ses conditions. La liste des recherches déjà faites (livres et séries concernés) y est aussi, pour ne pas les refaire sur chaque appareil. Toute personne reliée à la bibliothèque voit l’ensemble. Si le dépôt devient public, LibraID arrête l’envoi. ${CH462.fam ? 'Cette copie est chiffrée' : 'Vous pouvez chiffrer cette copie'} avec un code familial, que GitHub ne reçoit jamais : GitHub ne voit alors que la date, le nombre et la taille des fichiers. Les envois faits avant le chiffrement restent dans l’historique du dépôt. Les clés (IA, GitHub) ne sont jamais copiées dans la synchronisation ni dans les sauvegardes. Le QR code qui relie un appareil de la famille contient la clé GitHub et le code familial, chiffrés et valables 10 minutes.`,
    `Your library is copied to YOUR private GitHub repository: books, photos, reading, loans, but also your contacts (name, phone, e-mail) and the reader profiles, children included (first name, age bracket, parental consent). GitHub, in the United States, hosts it under its own terms. The list of look-ups already done (books and series concerned) is there too, so each device does not repeat them. Everyone linked to the library sees all of it. If the repository becomes public, LibraID stops sending. ${CH462.fam ? 'This copy is encrypted' : 'You can encrypt this copy'} with a family code that GitHub never receives: GitHub then sees only the date, number and size of the files. Uploads made before encryption remain in the repository history. Keys (AI, GitHub) are never included in sync data or backups. The QR code that links a family device contains the GitHub key and the family code, encrypted and valid for 10 minutes.`)}</p>`)}
  ${S(L('3. Ce qui est envoyé à d’autres services', '3. What is sent to other services'), `<ul>
    <li>${L('Recherches de livres, couvertures et suggestions : ISBN, titre, auteur, série ou genre sont envoyés aux bases citées plus bas. Comme tout site, elles voient l’adresse internet (IP) de votre appareil.', 'Book look-ups, covers and suggestions: ISBN, title, author, series or genre are sent to the databases listed below. Like any website, they see your device’s internet (IP) address.')}</li>
    <li>${L('Accord pour l’IA : il est demandé avant le premier envoi et se retire dans Paramètres › Intelligence artificielle. L’assistant reçoit votre question et la liste de vos livres : titres, notes, prix, emplacements et prêts, avec le nom de l’emprunteur.', 'AI consent: it is requested before anything is first sent and can be withdrawn in Settings › Artificial intelligence. The assistant receives your question and the list of your books: titles, ratings, prices, locations and loans, with the borrower’s name.')}</li>
    ${VENTEIA488 ? iaPriv400(L, a) : `<li>${L('Intelligence artificielle : les photos (étagères, couvertures, codes-barres) et les textes nécessaires sont envoyés au service choisi dans les Paramètres, Google Gemini ou Claude (Anthropic), avec VOTRE clé, ou à travers le serveur relais si vous en avez indiqué un. Ne photographiez pas de documents personnels. L’IA peut se tromper : vérifiez ses réponses. Un résumé traduit par elle porte la mention « Traduit par IA ».', 'Artificial intelligence: the photos (shelves, covers, barcodes) and texts it needs are sent to the service chosen in Settings, Google Gemini or Claude (Anthropic), with YOUR key, or through the relay server if you entered one. Do not photograph personal documents. AI can be wrong: check its answers. A summary it translated is marked “Translated by AI”.')}</li>`}
    ${VENTEIA488 ? '' : `<li>${L('Conditions de Google (API Gemini) : il faut avoir 18 ans ou plus. Avec l’offre gratuite, Google peut utiliser et faire relire par des personnes ce qui est envoyé pour améliorer ses produits ; pour les utilisateurs de l’Espace économique européen, de Suisse et du Royaume-Uni, seule l’offre payante est autorisée. Activez donc la facturation sur votre clé.', 'Google terms (Gemini API): you must be 18 or older. On the free tier, Google may use what you send, including human review, to improve its products; for users in the European Economic Area, Switzerland and the UK only paid services are allowed. So turn on billing for your key.')} ${a('https://ai.google.dev/gemini-api/terms', L('Lire les conditions', 'Read the terms'))}</li>`}
    <li>${L('Recherche vocale : c’est votre navigateur qui transforme la voix en texte. Selon l’appareil, il peut envoyer l’enregistrement à son éditeur (Apple, Google, Microsoft…). LibraID ne garde pas le son.', 'Voice search: your browser turns speech into text. Depending on the device, it may send the recording to its maker (Apple, Google, Microsoft…). LibraID keeps no sound.')}</li>
    ${VENTE379 ? '' : `<li>${L('Sites marchands (Amazon, E.Leclerc) : ', 'Shops (Amazon, E.Leclerc): ')}<b>${shop ? L('activés par vous', 'turned on by you') : L('désactivés', 'off')}</b>. ${L('Ils ne sont utilisés pour les images de couverture et de dos que si vous les activez dans Paramètres › Couvertures et fiches.', 'They are used for cover and back images only if you turn them on in Settings › Covers and records.')}</li>`}
    ${VENTE379 ? '' : `<li>${L('Google Books : ', 'Google Books: ')}<b>${libre ? L('coupé (sources autorisées seulement)', 'off (authorised sources only)') : L('utilisé', 'in use')}</b>. ${L('Réglage « Sources autorisées seulement » dans Paramètres › Couvertures et fiches : ni Google Books, ni site marchand ; images prises seulement auprès de bibliothèques et de fonds ouverts.', 'Setting “Authorised sources only” in Settings › Covers and records: no Google Books, no shops; images only from libraries and open collections.')}</li>`}
    <li>${L('« Conseiller un livre » et les listes partagées : l’envoi est fait par les applications de votre appareil, jamais par LibraID.', '“Recommend a book” and shared lists: your device’s own apps send them, never LibraID.')} ${L('Les couvertures y sont dessinées par l’application, sauf si vous demandez les vraies.', 'Covers in them are drawn by the app unless you ask for the real ones.')}</li>
    ${VENTE379 ? heb400(L) : `<li>${L('Hébergement : l’application est servie par GitHub Pages (GitHub, Inc., États-Unis), qui peut enregistrer l’adresse IP des visiteurs pour sa sécurité.', 'Hosting: the app is served by GitHub Pages (GitHub, Inc., United States), which may log visitors’ IP addresses for security.')}</li>`}
  </ul>`)}
  ${S(L('4. Enfants et adolescents', '4. Children and teenagers'), `
  <p>${L('Moins de 15 ans : tant qu’un parent n’a pas donné son accord, l’application bloque toute recherche en ligne, la synchronisation, le partage et le micro. Le parent peut retirer son accord dans Plus › Ma famille. Moins de 18 ans : l’intelligence artificielle est coupée.', 'Under 15: until a parent gives consent, the app blocks all online look-ups, sync, sharing and the microphone. The parent can withdraw consent in More › My family. Under 18: artificial intelligence is off.')}</p>`)}
  ${S(L('5. Vos droits : voir, emporter, effacer', '5. Your rights: see, take away, erase'), `
  <p>${L('Emporter : Paramètres › Sauvegarde. Tout effacer : le bouton « Tout effacer de cet appareil », dans Paramètres › Confidentialité et sécurité, retire les livres, photos, contacts, profils, clés, réglages, la corbeille et les points de sécurité.', 'Take away: Settings › Backup. Erase everything: the “Erase everything from this device” button, in Settings › Privacy and security, removes books, photos, contacts, profiles, keys, settings, the trash and the safety points.')}</p>
  <p>${VENTE379 ? droits464(L) : L('Copie en ligne : si vous synchronisez, supprimez aussi le dépôt sur GitHub (page du dépôt › Settings › « Delete this repository »). Les autres appareils reliés gardent leur propre copie. Les photos qui ne servent plus à aucun livre quittent la copie en ligne après 30 jours, mais l’historique du dépôt les garde. Pour les données envoyées à Google, Anthropic ou GitHub, adressez-vous à ces services.', 'Online copy: if you sync, also delete the repository on GitHub (repository page › Settings › “Delete this repository”). Other linked devices keep their own copy. Photos no longer used by any book leave the online copy after 30 days, but the repository history keeps them. For data sent to Google, Anthropic or GitHub, contact those services.')}</p>
  <p>${L('Une réclamation peut être déposée auprès de la CNIL :', 'You can lodge a complaint with the French authority, CNIL:')} ${a('https://www.cnil.fr/fr/plaintes', 'cnil.fr')}</p>`)}
  ${S(L('6. Sécurité', '6. Security'), `
  <p>${L('Une politique de sécurité du navigateur (CSP) empêche tout script venu d’ailleurs de s’exécuter dans LibraID. Les clés sont gardées en clair dans le stockage du navigateur de cet appareil : limitez-les comme indiqué dans les Paramètres.', 'A browser security policy (CSP) prevents any outside script from running in LibraID. Keys are kept as plain text in this device’s browser storage: restrict them as explained in Settings.')}</p>`)}
  ${S(L('7. Sources des notices', '7. Record sources'), `<ul>${src}</ul>
  <p>${L('Les couvertures et les dos restent la propriété de leurs éditeurs, illustrateurs et photographes. Ils sont affichés pour le catalogage personnel de vos propres livres. Vous êtes ayant droit et souhaitez un retrait ? Écrivez-nous (point 9).', 'Covers and back covers remain the property of their publishers, illustrators and photographers. They are shown for the personal cataloguing of your own books. Are you a rights holder asking for a removal? Contact us (point 9).')}</p>`)}
  ${S(L('8. Logiciels libres et licence', '8. Open-source software and licence'), `<ul>${oss}</ul>
  ${VENTE379 ? `<p>${L('© 2026 LibraID. Tous droits réservés.', '© 2026 LibraID. All rights reserved.')}</p>` : `<p>${L('© 2026 LibraID. Tous droits réservés (fichier LICENSE du dépôt). Application en version bêta, fournie sans garantie.', '© 2026 LibraID. All rights reserved (LICENSE file in the repository). Beta software, provided without warranty.')}</p>`}`)}
  ${S(L('9. Contact', '9. Contact'), `
  ${VENTE379 ? contact400(L) : `<p>${L('Une question, une demande sur vos données, un retrait d’image :', 'A question, a request about your data, an image removal:')} ${a(CONTACT377, L('page de contact du projet', 'project contact page'))}. ${L('Cette page est publique et demande un compte GitHub : n’y écrivez aucune donnée personnelle.', 'This page is public and needs a GitHub account: do not write any personal data there.')}</p>`}`)}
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
  + '.pv325 details{border-top:1px solid rgba(184,145,58,.35)}.pv325 summary{display:flex;align-items:center;gap:8px;min-height:44px;cursor:pointer;list-style:none}.pv325 summary::-webkit-details-marker{display:none}.pv325 summary::after{content:"▾";margin-left:auto;color:var(--gold2)}.pv325 details[open]>summary::after{content:"▴"}.pv325 summary h4{margin:0}.bref377{font-size:1rem}'
  + '.pv325 ul{margin:4px 0 8px 18px;padding:0}.pv325 li{margin:4px 0}.pv325 a{color:var(--gold2)}.pv325 .v325{color:var(--slate);font-size:.7813rem;margin:0}';
  document.head.appendChild(st); }

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    const th = T.find(t => t.k === 'set') || T[T.length - 1];
    const prep = async () => { if (typeof openSettings !== 'function') return; openSettings(); await new Promise(r => setTimeout(r, 400));
      const d = document.querySelector('#pPrivOpen325')?.closest('details'); if (d) d.open = true; (d || document.querySelector('#mbox'))?.scrollIntoView?.({block: 'nearest'}); await new Promise(r => setTimeout(r, 200)); };
    if (th && !all.some(p => p.k325)) th.topics.unshift({k325: true, v: ['3.25', '3.77', '3.79'], t: 'Confidentialité et sécurité', s: 'Vos données, vos clés, les sources',
      kw: 'confidentialite vie privee securite rgpd donnees cle gemini jeton github amazon leclerc sources licence a propos csp',
      steps: [
        {x: 'Paramètres › Confidentialité et sécurité : vos livres restent sur l’appareil. « Confidentialité, sources et à propos » dit en quelques lignes ce qui est gardé, ce qui est envoyé et à qui. Touchez un titre pour le détail.', prep, sel: ['#pPrivOpen325', '#mbox']},
        {x: '« Tout effacer de cet appareil » retire les livres, les photos, les contacts, les profils, les clés, les réglages, la corbeille et les points de sécurité. Pour ne retirer que les livres : Paramètres › Corbeille › « Vider la bibliothèque ».', prep, sel: ['.p325 [data-effacer377]', '#mbox']},
        {x: 'Moins de 15 ans : tant qu’un parent n’a pas donné son accord, rien n’est cherché en ligne et le micro est caché. L’accord se donne dans Plus › Ma famille.', sel: ['#mbox']},
        {x: 'Clés : limitez la clé Gemini à « Generative Language API » avec la facturation activée, et prenez un jeton GitHub limité au dépôt de synchronisation. « Oublier les clés sur cet appareil » les efface (avant de prêter ou de vendre l’appareil).', prep, sel: ['#pForget325', '#mbox']},
        {x: 'Les images d’Amazon et d’E.Leclerc (couvertures, dos) sont désactivées par défaut. Cochez la case pour les utiliser quand même, pour votre usage personnel.', prep, sel: ['#pShop325', '#mbox']}]});
    return T;
  });
}
