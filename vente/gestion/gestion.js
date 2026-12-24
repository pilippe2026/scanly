/* SCANIBOOK V4.0 – page privée de gestion des codes d'accès (voir vente/serveur.mjs). Le mot de passe n'est gardé que le temps de la page. */
'use strict';
const $ = s => document.querySelector(s), eur = v => (v || 0).toFixed(2).replace('.', ',') + ' €';
let mdp = '';
const dire = t => { $('#msg').textContent = t; };
async function appel(op, corps) {
  const r = await fetch('/ia/gestion/' + op, {method: 'POST', headers: {'content-type': 'application/json', 'x-scanibook-gestion': mdp}, body: JSON.stringify(corps || {})});
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error((d.error && d.error.message) || 'Erreur ' + r.status); return d;
}
const essayer = async f => { dire(''); try { await f(); } catch (e) { dire(e.message); } };
const montrer = c => { $('#code').hidden = false; $('#valeur').textContent = c; $('#code').scrollIntoView({block: 'center'}); };
function bouton(t, f) { const b = document.createElement('button'); b.type = 'button'; b.className = 's'; b.textContent = t; b.addEventListener('click', () => essayer(f)); return b; }
async function liste() {
  const d = await appel('liste'); $('#entree').hidden = true; $('#page').hidden = false; $('#plafond').placeholder = String(d.defaut).replace('.', ',');
  $('#etat').textContent = `${d.cle ? '' : 'ATTENTION : la clé Claude (ANTHROPIC_KEY) n’est pas enregistrée, l’IA ne répond pas. '}Ce mois-ci : ${d.total.n} demandes, ${eur(d.total.eur)} sur ${eur(d.plafondTotal)} pour tous les clients.`;
  $('#liste').replaceChildren(...d.clients.map(c => {
    const li = document.createElement('li'), t = document.createElement('div'), b = document.createElement('div'), m = c.mois[d.mois] || {n: 0, eur: 0};
    const h = document.createElement('b'); h.textContent = c.nom; if (!c.actif) li.className = 'off';
    t.append(h, ` · code …${c.bout}${c.actif ? '' : ' · suspendu'}${c.fin ? ' · jusqu’au ' + c.fin.split('-').reverse().join('/') : ''} · ${m.n} demandes, ${eur(m.eur)} sur ${eur(c.plafond)}`);
    b.className = 'b'; b.append(
      bouton(c.actif ? 'Suspendre' : 'Réactiver', async () => { await appel('modifier', {id: c.id, actif: !c.actif}); await liste(); }),
      bouton('Plafond', async () => { const v = prompt('Plafond d’IA par mois, en € :', String(c.plafond).replace('.', ',')); if (v == null) return; await appel('modifier', {id: c.id, plafond: v}); await liste(); }),
      bouton('Nouveau code', async () => { if (!confirm('L’ancien code de ' + c.nom + ' ne marchera plus. Continuer ?')) return; const r = await appel('renouveler', {id: c.id}); await liste(); montrer(r.code); }),
      bouton('Supprimer', async () => { if (!confirm('Supprimer ' + c.nom + ' et son code ? C’est définitif.')) return; await appel('supprimer', {id: c.id}); await liste(); }));
    li.append(t, b); return li; }));
}
$('#entree').addEventListener('submit', e => { e.preventDefault(); mdp = $('#mdp').value; essayer(liste); });
$('#nouveau').addEventListener('submit', e => { e.preventDefault(); essayer(async () => {
  const r = await appel('creer', {nom: $('#nom').value, fin: $('#fin').value, ...($('#plafond').value.trim() ? {plafond: $('#plafond').value} : {})}); e.target.reset(); await liste(); montrer(r.code); }); });
$('#copier').addEventListener('click', () => navigator.clipboard.writeText($('#valeur').textContent).then(() => dire('Code copié.'), () => dire('Copie impossible : sélectionnez le code.')));
