/* =====================================================================
   LibraID V4.90 – RAPPELS DE PRÊT DANS L'APPLICATION IPHONE
   Dans un navigateur, un rappel n'apparaît que si LibraID est ouvert (notify27, js/09_v227.js) : rien ne change.
   Dans l'application (extension Capacitor LocalNotifications), le téléphone garde les rappels et les montre, LibraID fermé :
   - deux jours avant le retour prévu, puis le lendemain de la date si le livre n'est pas rendu, à 10 h ;
   - liste refaite après chaque changement (livre rendu, date déplacée, réception d'un autre appareil) ; 60 rappels au plus (iOS en garde 64) ;
   - l'autorisation est demandée au premier prêt avec une date de retour, jamais au lancement ;
   - toucher le rappel ouvre la fiche du livre.
   ===================================================================== */
'use strict';
const t490 = s => (typeof T28 === 'function' ? T28(s) : s);
const RP490 = {KEY: 'scanly_loan_notif27', LISTE: 'scanly_rappels490', HEURE: 10, MAX: 60, DELAI: 15000, t: 0, demande: false, get x() { return natif463() ? ext463('LocalNotifications') : null; }, get oui() { return localStorage.getItem(this.KEY) === '1'; }};
/* numéro stable (32 bits) d'un rappel : le même livre et le même jour redonnent le même */
const num490 = s => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) | 0; return h & 0x7fffffff; };
function voulus490(now = Date.now()) {
  const L = [];
  for (const b of books) { if (!isLoaned(b) || !/^\d{4}-\d\d-\d\d$/.test(b.loanDue || '')) continue;
    for (const [n, titre, quand] of [[-2, 'Retour de prêt bientôt', 'à rendre le'], [1, 'Prêt en retard', 'retour prévu le']]) {
      const [y, m, d] = b.loanDue.split('-').map(Number), at = new Date(y, m - 1, d + n, RP490.HEURE);
      if (+at <= now + 60000) continue;
      const body = `« ${dispTitle(b)} » – ${b.loanTo || '?'} – ${t490(quand)} ${fmtD(b.loanDue)}`;
      L.push({id: num490([b.id, n, b.loanDue, body].join('|')), title: t490(titre), body, schedule: {at}, extra: {livre: b.id}, threadIdentifier: 'prets'}); } }
  return L.sort((a, b) => a.schedule.at - b.schedule.at).slice(0, RP490.MAX);
}
/* si le service de notifications du téléphone ne répond pas, LibraID n'attend pas : la liste sera refaite au prochain changement */
const repond490 = p => Promise.race([p, sleep(RP490.DELAI).then(() => { throw new Error('notifications : le téléphone ne répond pas'); })]);
/* La liste des rappels posés est gardée ici : demander au téléphone la sienne (getPending) reste sans réponse tant que les
   notifications ne sont pas autorisées (constaté sur l'iPhone simulé, iOS 27), et la question ne serait jamais posée. */
async function rappels490() {
  const X = RP490.x; if (!X || !DB.db) return; const deja = JSON.parse(localStorage.getItem(RP490.LISTE) || '[]'), garder = L => localStorage.setItem(RP490.LISTE, JSON.stringify(L));
  const V = RP490.oui && (await repond490(X.checkPermissions())).display === 'granted' ? voulus490() : [], ids = V.map(n => n.id);
  const trop = deja.filter(i => !ids.includes(i)), neufs = V.filter(n => !deja.includes(n.id));
  if (trop.length) { await repond490(X.cancel({notifications: trop.map(id => ({id}))})); garder(deja.filter(i => ids.includes(i))); }
  if (neufs.length) { await repond490(X.schedule({notifications: neufs})); garder(ids); }
}
const bientot490 = (ms = 1500) => { if (!RP490.x) return; clearTimeout(RP490.t); RP490.t = setTimeout(() => { rappels490().then(proposer490).catch(e => console.warn('LibraID V4.90', e)); }, ms); };
async function activer490() {
  const p = (await RP490.x.requestPermissions()).display, ok = p === 'granted'; localStorage.setItem(RP490.KEY, ok ? '1' : '0');
  toast(ok ? t490('Rappels de prêt activés') : t490('Notifications refusées. Pour les autoriser : Réglages du téléphone › LibraID › Notifications.'), 6000);
  await rappels490().catch(e => console.warn('LibraID V4.90', e)); return ok;
}
/* une seule fois, au premier prêt qui a une date de retour */
async function proposer490() {
  if (RP490.demande || localStorage.getItem(RP490.KEY) !== null || (typeof kid337 === 'function' && kid337()) || !voulus490().length) return;
  RP490.demande = true; for (let i = 0; i < 240 && busy326(); i++) await sleep(500); if (busy326()) { RP490.demande = false; return; }
  if (await ask312(t490('Voulez-vous un rappel sur ce téléphone deux jours avant le retour d’un livre prêté, et le lendemain s’il n’est pas rendu ?'), {ok: 'Oui, me prévenir', cancel: 'Non merci', danger: false})) await activer490(); else localStorage.setItem(RP490.KEY, '0');
}
if (natif463()) {
  for (const k of ['put', 'putMany', 'delMany', 'replaceAll']) { if (typeof DB[k] !== 'function') continue; const o = DB[k].bind(DB); DB[k] = async function (st) { const r = await o(...arguments); if (k === 'replaceAll' || st === 'books') bientot490(); return r; }; }
  document.addEventListener('visibilitychange', () => { if (DB.db) bientot490(document.hidden ? 0 : 1500); });
  setTimeout(() => bientot490(6000), 0);
  try { RP490.x && RP490.x.addListener('localNotificationActionPerformed', async e => { const id = e && e.notification && e.notification.extra && e.notification.extra.livre; for (let i = 0; i < 60 && !(DB.db && books.length); i++) await sleep(250); if (books.some(b => b.id === id)) openBook(id); }); } catch (e) { console.warn('LibraID V4.90', e); }
}
if (natif463() && typeof sujet51 === 'function') sujet51('read', {k490: true, v: ['4.90'], t: 'Rappels de prêt sur le téléphone', s: 'Même quand LibraID est fermé',
  kw: 'pret rappel notification retour retard echeance telephone iphone', steps: [
    {x: 'Donnez une date de retour au prêt : le téléphone vous prévient deux jours avant, puis le lendemain de la date si le livre n’est pas rendu. Toucher le rappel ouvre la fiche du livre.'},
    {x: 'Pour couper ou remettre les rappels : cette case, dans les Paramètres.', prep: () => settings51('#pNotif27'), sel: '#pNotif27'}]});
