/* Parcours automatique dans l'application iPhone, sur un iPhone simulé (jamais dans l'application publiée : mobile/preparer.js --essai).
   Chaque étape écrit Documents/etape-N.json ; l'application photographie alors l'écran (AppDelegate.swift, mode Debug) et simulateur.sh relit le tout.
   La bibliothèque familiale d'essai est créée sur le serveur d'essai, puis effacée. */
'use strict';
(async () => {
  if (localStorage.getItem('essai')) return; const pause = ms => new Promise(r => setTimeout(r, ms)), F = () => window.Capacitor.Plugins.Filesystem;
  let n = 0; const etape = async (nom, ok, info) => { n++; await F().writeFile({path: `etape-${n}.json`, directory: 'DOCUMENTS', encoding: 'utf8', data: JSON.stringify({nom, ok: !!ok, info: info === undefined ? '' : info})});
    for (let i = 0; i < 40; i++) { await pause(500); try { await F().stat({path: `photo-${n}.jpg`, directory: 'DOCUMENTS'}); break; } catch (e) {} } };   // attend la photo de l'écran (AppDelegate.swift)
  const essayer = async (nom, f) => { try { const r = await Promise.race([f(), pause(80000).then(() => { throw new Error('pas de réponse après 80 s'); })]); await etape(nom, r.ok, r.info); } catch (e) { await etape(nom, false, String((e && e.message) || e).slice(0, 300)); } };
  const attendre = async (f, ms = 30000) => { for (const t = Date.now(); Date.now() - t < ms; await pause(200)) if (f()) return true; return false; };
  window.addEventListener('error', e => { window.erreurs = (window.erreurs || []).concat(String(e.message).slice(0, 200)); });
  await attendre(() => typeof books !== 'undefined' && DB.db && window.Capacitor && F()); await pause(5000);
  await essayer('Première ouverture', async () => ({ok: natif463() && VENTE379, info: {version: VERSION, adresse: location.href, extensions: Object.keys(Capacitor.Plugins), ecran: [innerWidth, innerHeight], haut: getComputedStyle(document.documentElement).getPropertyValue('--sat') || ''}}));
  localStorage.setItem('scanly_age340', 'adult'); localStorage.setItem('scanly_tuto41', 'off'); document.querySelector('#who342')?.remove(); document.querySelectorAll('#welcome.on').forEach(e => e.classList.remove('on'));
  await essayer('Livres dans la pièce 3D', async () => { const c = await newCase('Salon', 3), cv = document.createElement('canvas'); cv.width = 120; cv.height = 700; const x = cv.getContext('2d');
    await DB.putMany('books', Array.from({length: 24}, (_, i) => { x.fillStyle = `hsl(${i * 37 % 360},45%,38%)`; x.fillRect(0, 0, 120, 700); x.fillStyle = '#fff'; x.font = '600 44px sans-serif'; x.save(); x.translate(76, 60); x.rotate(Math.PI / 2); x.fillText('Livre d’essai ' + (i + 1), 0, 0); x.restore();
      return newBook({id: 'e' + i, title: 'Livre d’essai ' + (i + 1), author: 'LibraID', caseId: c.id, row: 1 + i % 3, position: i, spineImg: cv.toDataURL('image/jpeg', .9)}); })); await load(); renderRoom(); await pause(1500); return {ok: books.length === 24 && document.querySelectorAll('#unit .book').length > 0, info: books.length}; });
  await essayer('Fiche d’un livre', async () => { openBook('e3'); await pause(1200); return {ok: !!document.querySelector('#drawer.on')}; });
  await essayer('Paramètres : sauvegarde et synchronisation', async () => { document.querySelector('#drawer [data-close],#drawer .x')?.click(); await settings51('#pJoin346'); await pause(800); return {ok: !!document.querySelector('[data-partager484]')}; });
  await essayer('Fichier de sauvegarde écrit par le téléphone', async () => { const b = new Blob([JSON.stringify(books).repeat(20)], {type: 'application/json'}), uri = await deposer463(new File([b], 'essai.json')), s = await F().stat({path: 'partage/essai.json', directory: 'CACHE'}); return {ok: /^file:/.test(uri) && s.size === b.size, info: [b.size, s.size]}; });
  await essayer('Appareil photo disponible', async () => ({ok: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia), info: {codeBarresIntegre: 'BarcodeDetector' in window}}));
  await essayer('Recherche d’un livre par ISBN sur internet', async () => { const r = await fetch('https://openlibrary.org/api/books?bibkeys=ISBN:9782070612758&format=json&jscmd=data'), d = await r.json(); return {ok: r.ok, info: (Object.values(d)[0] || {}).title || 'réponse vide'}; });
  await essayer('Bibliothèque familiale : créer et envoyer', async () => { closeModal(); await pause(500); creer464(); document.querySelector('#ok464').click();
    const ok = await attendre(() => NU464.v && SY.last && !SY.dirty && !SY.busy, 60000); return {ok, info: SY.err || (document.querySelector('#m462') || {}).textContent || ((await attendre(() => document.querySelector('#qrImg346'), 15000)) ? 'QR code affiché' : 'envoyée, sans QR code (serveur pas encore à jour ?)')}; });
  await essayer('Bibliothèque familiale : relire puis effacer', async () => { if (!NU464.v) return {ok: false, info: 'non créée'}; const h = await headInfo(); await joindre464(NU464.v, '', 'DELETE'); oublier464(); return {ok: h.hasData, info: h.sha ? 'relue' : ''}; });
  // l'autorisation des notifications n'est pas demandée ici : sur le Mac de GitHub, le simulateur iOS 27 saturé n'y répond pas ; à essayer sur un vrai iPhone (LISEZMOI_IPHONE.md)
  await essayer('Rappels de prêt : case dans les Paramètres', async () => { await settings51('#pNotif27'); await pause(800); return {ok: !!document.querySelector('#pNotif27').offsetParent}; });
  // l'App Store n'a pas encore ces abonnements : l'écran doit le dire sans se bloquer ; les achats s'essaient avec un compte « Sandbox » (LISEZMOI_IPHONE.md)
  await essayer('Abonnement : écran et réponse de l’App Store', async () => { await settings51('#ia400'); const ok = await attendre(() => document.querySelector('[data-ach497],[data-lire497]'), 40000); document.querySelector('#of497')?.scrollIntoView({block: 'center'}); await pause(500); return {ok: ok && !!ext463('Abonnement') && !document.querySelector('#c400'), info: document.querySelector('#of497').innerText.slice(0, 120)}; });
  localStorage.setItem('essai', '1');
  await essayer('Fin', async () => ({ok: !(window.erreurs || []).length, info: window.erreurs || []}));
})();
