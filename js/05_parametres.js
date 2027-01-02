/* SCANIBOOK – 05_parametres.js : Sauvegarde, paramètres, stockage protégé, conversion des images.
   Les fichiers js/ sont chargés dans l'ordre par index.html et partagent les mêmes variables globales. */
'use strict';
/* =====================================================================
   SAUVEGARDE (via l'explorateur) & PARAMÈTRES
   ===================================================================== */
async function backupNow() {
  if (exemple444()) return; // V4.47 : bibliothèque d'exemple
  if (!tous491('books').length && !tous491('cases').length) return toast('Rien à sauvegarder pour l\'instant');
  const data = async () => ({app: 'SCANLY', version: VERSION, date: new Date().toISOString(), cases: await full360(tous491('cases')), imports: await full360(tous491('imports')), books: (await full360(tous491('books'))).map(rendre494).map(b => ({...b, shelfId: b.caseId})),
    shelves: tous491('cases').map(c => ({id: c.id, name: c.name, photos: [], createdAt: c.createdAt})), seriesMeta: SMETA, types: [...TYPES], genres323: [...GENRES], readers27: localStorage.getItem('scanly_readers27'), goal27: localStorage.getItem('scanly_goal27'), contacts85: localStorage.getItem('scanly_contacts85'), prof339: localStorage.getItem('scanly_prof339')});
  const n = await saveFile(`libraid_sauvegarde_${today()}.json`, async () => JSON.stringify(await data()), 'application/json', '.json', 'Sauvegarde LibraID');
  if (n) { localStorage.setItem('scanly_lastsave', new Date().toISOString()); toast('Sauvegarde enregistrée : ' + n); renderDash(); }
}
async function openBackup() {
  if (exemple444()) return; // V4.47 : bibliothèque d'exemple
  if (window.showOpenFilePicker) {
    try { const [h] = await window.showOpenFilePicker({types: [{description: 'Sauvegarde LibraID / ScaniBook / SCANLY', accept: {'application/json': ['.json']}}]}); return importFile(await h.getFile()); }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  $('#jsonIn').click();
}
async function importFile(f) {
  try { const d = JSON.parse(await f.text()); const bk = d.books || [], cs = d.cases || d.shelves || [];
    if (!Array.isArray(bk)) throw new Error('fichier non reconnu');
    bk.forEach(b => { if (b.shelfId && !b.caseId) b.caseId = b.shelfId; delete b.shelfId; if (b.loan && !b.loanTo) { b.loanTo = b.loan; delete b.loan; } });
    if (!await ask312(`Importer ${bk.length} ouvrage(s) et ${cs.length} meuble(s) depuis « ${f.name} » ?\nLes ouvrages déjà présents (même identifiant) seront mis à jour.`)) return;
    if(!await safetyPoint18('Avant import de sauvegarde'))return;
    await DB.putMany('cases', cs.map(c => ({rows: 3, createdAt: Date.now(), ...c}))); await DB.putMany('books', bk);
    if (Array.isArray(d.imports)) await DB.putMany('imports', d.imports);
    if (d.seriesMeta) { SMETA = {...SMETA, ...d.seriesMeta}; localStorage.setItem('scanly_series', JSON.stringify(SMETA)); }
    for (const k of ['readers27', 'goal27', 'contacts85', 'prof339']) if (typeof d[k] === 'string' && !localStorage.getItem('scanly_' + k)) localStorage.setItem('scanly_' + k, d[k]);
    if (Array.isArray(d.types)) applyTypesSetting20([...new Set([...TYPES.filter(t => t !== 'Autre'), ...d.types])]); if (Array.isArray(d.genres323)) applyGenresSetting323([...new Set([...GENRES, ...d.genres323])]);
    await load(); renderAll(); closeModal(); toast('Import terminé');
  } catch (er) { toast('Import impossible : ' + er.message); }
}
$('#jsonIn').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) importFile(f); };
async function exportCsv() {
  const cols = [['title', 'Titre'], ['author', 'Auteur'], ['series', 'Série'], ['cycle', 'Cycle'], ['volume', 'Tome'], ['type', 'Type'], ['genre', 'Genre'], ['publisher', 'Éditeur'], ['year', 'Année'], ['isbn', 'ISBN'], ['pages', 'Pages'], ['price', 'Prix €'], ['priceSource', 'Source prix'], ['paid366', 'Prix payé €'], ['bought366', 'Acheté le'], ['status', 'Statut'], ['wish', 'Souhait'], ['rating', 'Note'], ['readDate', 'Lu le'], ['loanTo', 'Prêté à'], ['loanDue', 'Retour prévu'], ['case', 'Meuble'], ['row', 'Étagère'], ['position', 'Position'], ['notes', 'Notes'], ['tags', 'Étiquettes'], ['quotes', 'Citations'], ['read', 'Lecture'], ['libName', 'Médiathèque'], ['libFrom', 'Emprunté le'], ['libDue', 'À rendre le'], ['libRet', 'Rendu le']];
  // V3.73 : étiquettes, citations, état de lecture (même si le livre est prêté) et emprunts de médiathèque, à la suite des colonnes d'avant
  const plus = {tags: b => (b.tags || []).join(', '), rating: b => note419(b) || '', quotes: b => (vue419(b).quotes338 || []).map(c => `« ${c.t} »${c.p ? ' (p. ' + c.p + ')' : ''}`).join(' | '), read: b => b.wish ? '' : readOf27(b).status,
    libName: b => b.lib338?.n, libFrom: b => b.lib338?.d, libDue: b => b.lib338?.due, libRet: b => b.lib338?.ret};
  const cn = Object.fromEntries(cases.map(c => [c.id, c.name])), q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const csv = '\ufeff' + cols.map(c => c[1]).join(';') + '\n' + books.map(b => cols.map(([k]) => q(plus[k] ? plus[k](b) : k === 'case' ? cn[b.caseId] : k === 'wish' ? (b.wish ? 'oui' : '') : k === 'title' ? dispTitle(b) : (k === 'price' || k === 'paid366') && b[k] != null ? String(b[k]).replace('.', ',') : b[k])).join(';')).join('\n');
  const n = await saveFile(`scanly_catalogue_${today()}.csv`, csv, 'text/csv', '.csv', 'Fichier CSV (Excel)'); if (n) toast('Export enregistré : ' + n);
}
/* ---------- V2.25 : stockage protégé (le navigateur ne doit pas effacer la bibliothèque) ----------
   navigator.storage.persist() demande au navigateur de ne pas vider les données de SCANIBOOK quand
   l'espace manque (Safari iPhone / iPad, Chrome, Edge, Firefox). Le navigateur peut refuser :
   on vérifie donc le résultat, on l'affiche dans les Paramètres et on redemande au premier geste. */
const STORE25 = {persisted: null};
async function askPersist25(force = false) {
  if (EXEMPLE444.on) return true; // V4.47 : rien à protéger dans la bibliothèque d'exemple
  const st = navigator.storage; if (!st?.persist) { STORE25.persisted = null; return true; } // API absente : rien à protéger de plus
  try { let ok = st.persisted ? await st.persisted() : false; if (!ok || force) ok = await st.persist(); STORE25.persisted = !!ok; }
  catch (e) { STORE25.persisted = false; }
  if (!STORE25.persisted && !STORE25.armed) { STORE25.armed = true; // certains navigateurs n'accordent qu'après un geste
    addEventListener('pointerup', async function retry() { removeEventListener('pointerup', retry, true); try { if (await navigator.storage.persist()) { STORE25.persisted = true; renderStore25(); } } catch (e) {} }, true); }
  return STORE25.persisted;
}
const mo25 = n => n >= 1e9 ? (n / 1e9).toLocaleString('fr-FR', {maximumFractionDigits: 1}) + ' Go' : Math.max(1, Math.round(n / 1e6)) + ' Mo';
async function renderStore25() {
  const el = $('#pStore25'); if (!el) return; const st = navigator.storage;
  if (natif463()) { el.textContent = T28('Vos livres restent dans l’application. La supprimer du téléphone les efface : gardez une sauvegarde récente, ou partagez la bibliothèque en famille.'); return; }   // V4.83
  if (!st?.persist) { el.innerHTML = 'Stockage : ce navigateur ne permet pas de le protéger. Enregistrez des sauvegardes régulièrement.'; return; }
  if (STORE25.persisted == null) await askPersist25();
  let used = ''; try { const e = await st.estimate(); if (e?.usage != null) used = `<span> · Espace utilisé : ${mo25(e.usage)}${e.quota ? ' sur ' + mo25(e.quota) + ' disponibles' : ''}</span>`; } catch (e) {}
  const ios = typeof IS_IOS !== 'undefined' && IS_IOS && !(navigator.standalone || matchMedia('(display-mode: standalone)').matches);
  el.innerHTML = STORE25.persisted
    ? `<b style="color:var(--ok, #2c7a4b)">✔ Stockage protégé</b> : le navigateur ne videra pas la bibliothèque pour libérer de la place.${used}`
    : `<b style="color:var(--ko)">⚠︎ Stockage non protégé</b> : le navigateur peut effacer la bibliothèque s'il manque de place.${ios ? ' Sur iPhone / iPad, ajoutez LibraID à l\'écran d\'accueil (Partager › Sur l\'écran d\'accueil) puis ouvrez-le depuis l\'icône.' : ''} Gardez des sauvegardes récentes.${used}
       <br><button class="btn s" id="pPersist25" style="margin-top:6px">Protéger le stockage</button>`;
  const b = $('#pPersist25'); if (b) b.onclick = async () => { const ok = await askPersist25(true); renderStore25(); toast(ok ? '✔ Stockage protégé' : 'Le navigateur a refusé pour l\'instant : il accepte souvent quand LibraID est installé et utilisé régulièrement.', 6000); };
}
/* ---------- V2.26 : conversion des images et ménage ---------- */
async function migrateImgs26() {
  const t = setTimeout(() => toast('Optimisation du stockage des images (une seule fois)…', 60000), 800);
  try { const n = await DB.migrateImgs(); if (n) console.info('LibraID : ' + n + ' fiche(s) converties au stockage d\'images V2.26'); }
  catch (e) { console.warn('LibraID : conversion des images reportée', e); } // les fiches restent lisibles telles quelles
  finally { clearTimeout(t); $('#toast')?.classList.remove('on'); }
}
async function gcImgs26() {
  try { const db = await safetyDB18(), points = await new Promise((res, rej) => { const r = db.transaction('points').objectStore('points').getAll(); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    if (Date.now() - (+localStorage.getItem(ENV439.RECU) || 0) < 3 * 864e5) return setTimeout(gcImgs26, 60000); // V4.87 : réception en cours ou coupée, ses images serviront à la reprise
    if (SY.busy) return setTimeout(gcImgs26, 15000); // V3.60 : une récupération compte sur les images déjà rangées
    const n = await DB.gcImgs(collectRefs(points, new Set())); if (n) console.info('LibraID : ' + n + ' image(s) inutilisée(s) effacée(s)'); }
  catch (e) { console.warn('LibraID : ménage des images reporté', e); } // en cas de doute on ne supprime rien
}
function openSettings() {
  if (exemple444()) return; // V4.47 : bibliothèque d'exemple
  const cur = cfg.model, last = localStorage.getItem('scanly_lastsave');
  openModal(`<div class="dhead"><h3>Paramètres</h3><button class="x" data-close>×</button></div><div class="mbody">
    <div class="step">Langue de l’application</div>
    <label class="l" for="pLanguage">Langue</label>
    <select class="fld" id="pLanguage" aria-label="Langue de l’application" data-no-i18n>${Object.entries(window.SCANLY_I18N?.languages || {fr:'Français',en:'English',es:'Español',ko:'한국어',de:'Deutsch'}).map(([code,name]) => `<option value="${code}" ${code === (window.SCANLY_I18N?.get() || 'fr') ? 'selected' : ''}>${name}</option>`).join('')}</select>
    <p class="hint">Le choix est mémorisé sur cet appareil. Les titres, noms de meubles et données existantes ne sont pas traduits.</p>
    <div class="step">Confort et sécurité</div>
    <label class="l">Durée de l’appui long tactile</label><select class="fld" id="pHoldDelay"><option value="short" ${localStorage.getItem('scanly_hold_delay')==='short'?'selected':''}>Court (0,45 s)</option><option value="normal" ${!localStorage.getItem('scanly_hold_delay')||localStorage.getItem('scanly_hold_delay')==='normal'?'selected':''}>Normal (0,6 s)</option><option value="long" ${localStorage.getItem('scanly_hold_delay')==='long'?'selected':''}>Long (0,9 s)</option></select>
    <div class="btns"><button type="button" class="btn s" id="pSafety">Points de restauration</button><button type="button" class="btn s" id="pReview">À vérifier</button><button type="button" class="btn s" id="pWish">Souhaits</button></div>
    <div class="step">Sources bibliographiques</div>
    <p class="hint">Google Books et Open Library restent les sources principales. La BnF complète uniquement les champs manquants pour un ISBN exact. Les recherches sont mémorisées localement 30 jours.</p>
    <label class="hint"><input type="checkbox" id="pBnfAuto" ${localStorage.getItem('scanly_bnf_auto')!=='0'?'checked':''}> Complément BnF automatique pour les fiches incomplètes</label>
    <div class="btns"><button class="btn s" id="pBiblioClear">Effacer le cache des recherches</button></div>
    <div class="step">Univers général</div>
    <div id="pTheme">${themeGroups().map(g => `<div class="thgrp315">${esc(g.name)}</div><div class="thcards">` + g.keys.map(k => { const t = THEMES[k]; return `<div class="thcard ${k === theme ? 'on' : ''}" data-th="${k}" title="${esc(t.tip || '')}"><img src="${t.thumb}" alt="" loading="lazy" decoding="async"><b>${I(k)}${t.name}</b></div>`; }).join('') + '</div>').join('')}</div>
    <p class="hint">Chaque meuble garde sa propre ambiance : choisissez-la en haut à droite de la pièce quand le meuble est affiché, elle est enregistrée aussitôt. Vous pouvez aussi la changer dans la liste ci-dessous. L'univers général s'applique aux meubles qui n'ont pas encore d'ambiance et à la vue « Tous les meubles ».</p>
    <div class="step" style="margin-top:22px">Intelligence artificielle – Google Gemini</div>
    ${accordHTML463()}
    ${VENTEIA488 ? ia400() : ''}
    <div class="ia328" id="pIA328" ${VENTEIA488 ? 'hidden' : ''}>
    <div class="g328"><div><label class="l">Fournisseur d’IA</label><select class="fld" id="pProv328"><option value="gemini" ${IA.provider() === 'gemini' ? 'selected' : ''}>Google Gemini (bêta)</option><option value="claude" ${IA.provider() === 'claude' ? 'selected' : ''}>Claude (Anthropic)</option></select></div>
      <div><label class="l">Connexion</label><select class="fld" id="pMode328"><option value="cle" ${IA.relay() ? '' : 'selected'}>Clé dans l’application</option><option value="relais" ${localStorage.getItem('scanly_ia_mode') === 'relais' ? 'selected' : ''}>Serveur relais (la clé reste sur le serveur)</option></select></div></div>
    <div data-p328="gemini cle"><p class="hint">Clé gratuite sur <b>aistudio.google.com</b> → « Get API key ». Elle est stockée uniquement sur cet appareil.</p>
    <label class="l">Clé API</label><input class="fld" id="pKey" type="password" value="${esc(cfg.gkey)}" placeholder="AQ.… / AIza…" autocomplete="off"></div>
    <div data-p328="claude cle"><p class="hint">Clé sur <b>platform.claude.com</b> → « API keys » (service payant, facturé à l’usage). Elle est stockée uniquement sur cet appareil.</p>
    <label class="l">Clé API Claude</label><input class="fld" id="pCKey328" type="password" value="${esc(IA.ckey())}" placeholder="sk-ant-…" autocomplete="off"></div>
    <div data-p328="relais"><label class="l">Adresse du serveur relais</label><input class="fld" id="pRelay328" value="${esc(localStorage.getItem('scanly_ia_relay') || '')}" placeholder="https://…" autocapitalize="off" autocorrect="off">
    <label class="l">Code d’accès au relais (facultatif)</label><input class="fld" id="pRTok328" type="password" value="${esc(localStorage.getItem('scanly_ia_relay_token') || '')}" autocomplete="off">
    <p class="hint">Le relais (modèle : outils/relais_ia.js) garde la clé et transmet les demandes à Gemini ou à Claude.</p></div>
    <div class="g328"><div><label class="l">Modèle principal (tranches, photos, web)</label>
    <select class="fld" id="pModel"><option selected data-no-i18n>${esc(cur)}</option></select></div>
    <div><label class="l">Modèle léger (tâches simples)</label><select class="fld" id="pEco328"></select></div></div>
    <p class="hint" id="pNew328"></p>
    <div class="btns"><button class="btn p" id="pSave">Enregistrer</button><button class="btn s" id="pTest">Tester la connexion</button><span class="hint" id="pMsg" style="align-self:center"></span></div>
    <div class="sub97">Consommation</div>
    ${typeof usageHTML328 === 'function' ? usageHTML328() : ''}
    <div class="g328"><div><label class="l">Plafond : appels par jour (0 = aucun)</label><input class="fld" id="pCapD328" type="number" min="0" step="10" value="${IA.capDay()}"></div>
      <div><label class="l">Plafond : coût estimé par mois, en € (0 = aucun)</label><input class="fld" id="pCapM328" type="number" min="0" step="0.5" value="${IA.capMonth()}"></div></div>
    <p class="hint">Au-delà du plafond, les traitements en arrière-plan s’arrêtent jusqu’au lendemain (ils n’utilisent que 70 % du plafond du jour) ; une action que vous demandez vous propose de continuer.</p>
    </div>
    <div class="step" style="margin-top:22px">Meubles (ordre des zones de la vue d'ensemble)</div>
    <div id="pCases">${cases.length ? cases.map((c, i) => `<div class="row455"><button class="btn s sm" data-cup="${c.id}" ${i ? '' : 'disabled'} title="Monter">▲</button><input class="fld" data-cid="${c.id}" value="${esc(c.name)}" title="Nom du meuble">
      <select class="fld" data-cth="${c.id}" title="Univers du meuble"><option value="" ${c.theme ? '' : 'selected'}>Univers général</option>${themeGroups().map(g => `<optgroup label="${esc(g.name)}">` + g.keys.map(k => `<option value="${k}" ${c.theme === k ? 'selected' : ''}>${THEMES[k].name}</option>`).join('') + '</optgroup>').join('')}</select>
      <label class="hint">Étagères <input class="fld" data-crows="${c.id}" type="number" inputmode="numeric" min="1" max="15" value="${Math.max(c.rows || 3, ...books.filter(b => b.caseId === c.id).map(b => b.row || 1))}"></label><span class="hint n455">${books.filter(b => b.caseId === c.id && !b.wish).length} ouvr.</span><button class="btn k sm" data-cdel="${c.id}" title="Supprimer le meuble">✕</button></div>`).join('') : '<p class="hint">Aucun meuble : il sera créé au premier scan.</p>'}</div>
    <button class="btn s" id="pNewCase">＋ Nouveau meuble</button>
    <div class="step" style="margin-top:22px">Synchronisation entre appareils (iPhone, iPad, Mac, PC)</div>
    ${VENTE379 ? sync464() : `<p class="hint" style="margin-top:0">Livres, étagères, meubles, infos IA, tranches et photos d'origine sont stockés dans <b>votre dépôt GitHub privé</b> (gratuit) et retrouvés sur vos autres appareils. Procédure de création : fichier INSTALLER_SUR_IPHONE_IPAD_MAC.txt.</p>
    <div class="g2"><div><label class="l">Pseudo GitHub</label><input class="fld" id="syOwner" value="${esc(SY.owner)}" placeholder="votre-pseudo" autocapitalize="off" autocorrect="off"></div>
      <div><label class="l">Dépôt privé</label><input class="fld" id="syRepo" value="${esc(SY.repo)}" autocapitalize="off" autocorrect="off"></div></div>
    <label class="l">Jeton d'accès GitHub ${SY.token ? '(enregistré – laissez vide pour le garder)' : ''}</label><input class="fld" id="syToken" type="password" placeholder="github_pat_…" autocomplete="off"><p class="hint">Conseil sécurité : créez un jeton « Fine-grained » limité au seul dépôt de données (Repository access › Only select repositories), avec uniquement la permission Contents : Read and write, et une date d'expiration.</p>`}
    <div class="g2"><div><label class="l">Nom de cet appareil</label><input class="fld" id="syDev" value="${esc(SY.device)}"></div>
      <div><label class="l">&nbsp;</label><label class="hint" style="display:flex;gap:6px;align-items:center;margin-top:8px"><input type="checkbox" id="syAuto" ${SY.auto ? 'checked' : ''} style="accent-color:var(--navy)"> Synchronisation automatique</label></div></div>
    <div id="pJoin346"></div>
    ${VENTE379 ? '' : `<div class="btns"><button class="btn s" id="syTest">Tester</button><button class="btn g" id="syPush">⬆︎ Envoyer cette bibliothèque</button><button class="btn p" id="syPull">⬇︎ Récupérer depuis GitHub</button><button class="btn s" id="syOff">Déconnecter</button></div>`}
    <p class="hint" id="syInfo"></p><p class="hint" id="syMsg"></p>
    <div class="step" style="margin-top:22px">Sauvegarde et exports</div>
    <p class="hint">${natif463() ? 'Vos livres sont gardés dans l’application. Vous choisissez à chaque fois où ranger la sauvegarde : Fichiers, iCloud Drive, e-mail…' : `Les données sont stockées dans ce navigateur. Vous choisissez à chaque fois où enregistrer, dans l'explorateur Windows (PC, clé USB, OneDrive…).`} Dernière sauvegarde : <b>${last ? new Date(last).toLocaleString('fr-FR') : 'jamais'}</b></p>
    <p class="hint" id="pStore25"><span class="spin"></span></p>
    <div class="btns"><button class="btn g" id="pExp">Enregistrer une sauvegarde… (Ctrl+S)</button><button class="btn s" id="pImp">Ouvrir une sauvegarde…</button></div>
    <div class="btns"><button class="btn s" id="pCsv">Exporter pour Excel (CSV)…</button><button class="btn s" id="pImg">Montrer mon étagère…</button><button class="btn s" id="pPdf">Inventaire PDF (assurance)…</button></div>
    ${VENTE379 ? '' : '<p class="hint">iPhone : le fichier de sauvegarde est compatible avec BiblioScan, dans les deux sens.</p>'}
    <div class="step" style="margin-top:22px">Corbeille</div><div id="pTrash"><p class="hint"><span class="spin"></span></p></div>
    <div class="btns"><button class="btn s" id="pStraight" title="Re-détourage précis et redressement vertical de toutes les tranches photographiées">Redresser toutes les tranches photo</button><button class="btn s" id="pSize363" title="Remet à la même hauteur les livres d’un même format, même pris sur des photos différentes">Harmoniser les tailles</button><button class="btn s" id="pCov" title="Cherche les couvertures manquantes, fausses ou en double, comme « Identifier avec l’IA »">Corriger les couvertures</button><button class="btn s" id="pCov21" title="Revérifie toutes les couvertures trouvées automatiquement : une couverture qui ne correspond pas au titre est remplacée ou retirée. Les couvertures personnelles ne sont pas touchées.">Revérifier les couvertures automatiques</button><button class="btn s" id="pEnr">Compléter les fiches incomplètes</button><button class="btn k" id="pWipe">Vider la bibliothèque</button></div>
    <p class="hint" id="pInfo"></p></div>`, 'sm');
  $('#pTheme').onclick = e => { const c = e.target.closest('[data-th]'); if (!c) return; theme = c.dataset.th; localStorage.setItem('scanly_theme', theme); renderRoom(true); $$('#pTheme .thcard').forEach(x => x.classList.toggle('on', x.dataset.th === theme)); };
  /* V3.28 : fournisseur, connexion (clé ou relais), modèles principal et léger, plafonds */
  const prov = () => $('#pProv328').value, rel = () => $('#pMode328').value === 'relais';
  const eco = () => { const p = prov(), L = p === 'claude' ? IA.CLAUDE : MODELS, cur = p === 'claude' ? (localStorage.getItem('scanly_claude_eco') || 'claude-haiku-5-5') : (localStorage.getItem('scanly_model_eco') || '');
    $('#pEco328').innerHTML = (p === 'gemini' ? `<option value="" ${cur ? '' : 'selected'}>${T28('Automatique')} (${esc(IA.defEco() || '—')})</option><option value="main" ${cur === 'main' ? 'selected' : ''}>${T28('Le même que le principal')}</option>` : '') +
      L.filter(m => IA.cost(m) <= IA.cost($('#pModel').value || m)).map(m => `<option ${m === cur ? 'selected' : ''} data-no-i18n>${esc(m)}</option>`).join(''); };
  const models = () => { const p = prov(), L = p === 'claude' ? IA.CLAUDE : MODELS, cur = p === 'claude' ? (localStorage.getItem('scanly_claude_model') || 'claude-sonnet-5-5') : IA.mainModel(), sel = $('#pModel');
    sel.innerHTML = L.map(m => `<option ${m === cur ? 'selected' : ''} data-no-i18n>${esc(m)}</option>`).join('') + (L.includes(cur) ? '' : `<option selected data-no-i18n>${esc(cur)}</option>`); eco();
    const nw = p === 'gemini' ? IA.newer() : ''; $('#pNew328').textContent = nw ? `${T28('Modèle plus récent disponible')} : ${nw} (${T28('non activé : choisissez-le ci-dessus si vous le souhaitez')})` : ''; };
  const vis = () => $$('#pIA328 [data-p328]').forEach(d => { const k = d.dataset.p328.split(' '); d.hidden = k.includes('relais') ? !rel() : (rel() || !k.includes(prov())); });
  $('#pProv328').onchange = () => { models(); vis(); }; $('#pMode328').onchange = vis; $('#pModel').onchange = eco; models(); vis();
  if (typeof models81 === 'function') models81(true).then(() => { if ($('#pModel') && prov() === 'gemini') models(); }).catch(() => {});
  if (VENTEIA488) brancher400();   // V4.0 : édition vendue, un code d'accès à la place des clés (js/125_v400.js)
  const save = () => { const p = prov(), ls = localStorage;
    ls.setItem('scanly_ia_provider', p); ls.setItem('scanly_ia_mode', rel() ? 'relais' : 'cle');
    ls.setItem('scanly_key', $('#pKey').value.trim()); ls.setItem('scanly_claude_key', $('#pCKey328').value.trim());
    ls.setItem('scanly_ia_relay', $('#pRelay328').value.trim()); ls.setItem('scanly_ia_relay_token', $('#pRTok328').value.trim());
    ls.setItem(p === 'claude' ? 'scanly_claude_model' : 'scanly_model', $('#pModel').value);
    const e = $('#pEco328').value; if (p === 'claude') ls.setItem('scanly_claude_eco', e); else ls.setItem('scanly_model_eco', e);
    ls.setItem('scanly_ia_cap_jour', String(Math.max(0, parseInt($('#pCapD328').value) || 0)));
    ls.setItem('scanly_ia_cap_mois', String(Math.max(0, parseFloat(String($('#pCapM328').value).replace(',', '.')) || 0))); };
  $('#pSave').onclick = () => { save(); toast('Paramètres enregistrés'); };
  $('#pTest').onclick = async () => { save(); $('#pMsg').innerHTML = '<span class="spin"></span> Test…';
    try { await gemini([{text: 'Réponds uniquement : OK'}], {task: 'test'}); $('#pMsg').innerHTML = T28('Connexion réussie') + ' (' + esc(IA.name() + ' · ' + IA.ecoModel()) + ')'; } catch (e) { $('#pMsg').innerHTML = esc(e.message); } };
  $('#pCases').onchange = async e => { const t = e.target, id = t.dataset.cid || t.dataset.crows || t.dataset.cth, c = cases.find(x => x.id === id); if (!c) return;
    if (t.dataset.cid) c.name = t.value.trim() || c.name;
    else if (t.dataset.crows) { if (fige491(c)) { t.value = c.rows || 3; return; } const used = Math.max(0, ...books.filter(b => b.caseId === c.id).map(b => b.row || 1)); c.rows = clamp(parseInt(t.value) || 3, Math.max(1, used), 15); t.value = c.rows; }
    else c.theme = t.value || null;
    await DB.put('cases', c); renderAll(); };
  $('#pCases').onclick = async e => {
    const up = e.target.closest('[data-cup]'); if (up) { const i = cases.findIndex(c => c.id === up.dataset.cup); if (i > 0) { const a = cases[i - 1], b = cases[i]; [a.createdAt, b.createdAt] = [b.createdAt, a.createdAt]; if (a.createdAt === b.createdAt) b.createdAt -= 1; await DB.putMany('cases', [a, b]); cases.sort((x, y) => x.createdAt - y.createdAt); renderAll(); reopen455(); } return; }
    const id = e.target.dataset.cdel; if (!id) return; const c = cases.find(x => x.id === id); if (fige491(c)) return;
    if (!await ask312(`Supprimer le meuble « ${c.name} » ? Ses ouvrages seront conservés en « Non rangés ».`)) return;
    const mv = books.filter(b => b.caseId === id);
    if (mv.length && await ask312(`Supprimer aussi ses ${mv.length} livre(s) (corbeille) ?\nOK = supprimer les livres · Annuler = les garder en « Non rangés »`)) await deleteBooks(mv.map(b => b.id), 'Meuble « ' + c.name + ' »', false);
    else { mv.forEach(b => b.caseId = null); await DB.putMany('books', mv); } await DB.del('cases', id); cases = cases.filter(x => x.id !== id); renderAll(); reopen455(); };
  $('#pNewCase').onclick = async () => { const n = prompt('Nom du nouveau meuble :'); if (!n) return; curCase = (await newCase(n)).id; renderAll(); reopen455(); };
  renderStore25(); $('#pExp').onclick = backupNow; $('#pImp').onclick = openBackup; $('#pCsv').onclick = exportCsv; $('#pImg').onclick = () => openMontrer445(); $('#pPdf').onclick = openValue366;
  $('#pSize363').onclick = e => harmonize363(e.currentTarget);
  $('#pStraight').onclick = e => restraightenMany(books.filter(b => !b.wish), e.currentTarget);
  $('#pCov').onclick = e => fixCovers(e.currentTarget);
  $('#pCov21').onclick = e => auditCovers21(e.currentTarget);
  $('#pEnr').onclick = async e => { const todo = books.filter(b => !b.wish && b.title && (!hasImg360(b, 'cover') || !b.year || !b.isbn)); if (!todo.length) return toast('Toutes les fiches sont complètes');
    closeModal(); bgComplete(todo, true, true); };
  $('#pWipe').onclick = async () => { if (!await ask312('Effacer tous les livres et les meubles ? Vos contacts, vos profils, vos réglages et les points de sécurité sont gardés. Pensez à enregistrer une sauvegarde avant.') || !await ask312('Confirmer la suppression définitive ?')) return;
    if(!await safetyPoint18('Avant effacement de bibliothèque'))return;
    await DB.clear('books'); await DB.clear('cases'); await DB.clear('imports'); books = []; cases = []; imports = []; Object.assign(HID491, {books: [], cases: [], imports: []}); UNDO.stack = []; UNDO.redo = []; persistUndo(); renderAll(); closeModal(); toast('Bibliothèque vidée'); };
  const loadTrash = async () => { if (!$('#pTrash')) return; $('#pTrash').innerHTML = await trashHTML(); };
  loadTrash();
  $('#pTrash').onclick = async e => { const r = e.target.closest('[data-rest]'); if (r) { await restoreTrash(r.dataset.rest === '__all' ? null : r.dataset.rest); return loadTrash(); }
    if (e.target.id === 'trEmpty' && await ask312('Vider définitivement la corbeille ?')) { await DB.clear('trash'); loadTrash(); } };
  $('#pHoldDelay').onchange=e=>localStorage.setItem('scanly_hold_delay',e.target.value);
  $('#pSafety').onclick=()=>openSafety18().catch(e=>toast(e.message));
  $('#pReview').onclick=()=>{closeModal();setView('review');};$('#pWish').onclick=()=>{closeModal();setView('wish');};
  $('#pBnfAuto').onchange=e=>localStorage.setItem('scanly_bnf_auto',e.target.checked?'1':'0');
  $('#pBiblioClear').onclick=()=>{SCANLY_SOURCES.clear();toast('Cache des recherches effacé');};
  if (window.bindSyncSettings) bindSyncSettings();
  navigator.storage?.estimate?.().then(e => { if ($('#pInfo')) $('#pInfo').textContent = `Espace utilisé : ${(e.usage / 1048576).toFixed(1)} Mo · LibraID V${VERSION}`; });
}

