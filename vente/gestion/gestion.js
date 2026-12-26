/* ScaniBook V4.0 – page privée de gestion des codes d'accès (voir vente/serveur.mjs). Le mot de passe n'est gardé que le temps de la page. */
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
  $('#etat').textContent = `${d.cle ? '' : 'ATTENTION : la clé Claude (ANTHROPIC_KEY) n’est pas enregistrée, l’IA ne répond pas. '}Ce mois-ci : ${d.total.n} demandes, ${eur(d.total.eur)} sur ${eur(d.plafondTotal)} pour tous les clients.${d.stripe ? '' : ' Paiement Stripe non branché : créez les codes à la main.'}`;
  const ETAT = {a_rembourser: 'À REMBOURSER dans Stripe, et abonnement à arrêter', a_resilier: 'À RÉSILIER dans Stripe, à la fin du mois payé', resilie: 'faite', a_verifier: 'À VÉRIFIER : commande ou e-mail non reconnus, répondez au client', hors_delai: 'hors délai, répondez au client', rembourse: 'remboursée, abonnement arrêté', classe: 'classée'}, R = d.retractations || [];
  $('#retr').hidden = !R.length;
  $('#retractations').replaceChildren(...R.map(r => { const li = document.createElement('li'), t = document.createElement('div'); t.textContent = `${new Date(r.date).toLocaleString('fr')} · ${r.type === 'resiliation' ? 'Résiliation' : 'Rétractation'} · ${r.ref} · ${r.nom} · ${r.mail} · ${ETAT[r.etat] || r.etat}`; li.append(t);
    if (r.etat !== 'classe') { const b = document.createElement('div'), m = document.createElement('a'), q = r.type === 'resiliation' ? 'résiliation' : 'rétractation'; b.className = 'b'; m.className = 's'; m.textContent = 'Répondre par e-mail';
      m.href = `mailto:${encodeURIComponent(r.mail).replace('%40', '@')}?subject=${encodeURIComponent(`ScaniBook : votre ${q}, commande ${r.ref}`)}&body=${encodeURIComponent(`Bonjour,\n\nVotre ${q} de la commande ${r.ref} a été reçue le ${new Date(r.date).toLocaleString('fr')}.\n`)}`;
      b.append(m, bouton('Traitée', async () => { if (!confirm('Le client a reçu la confirmation par e-mail, et rien ne reste à faire dans Stripe ?')) return; await appel('classer', {id: r.k}); await liste(); })); li.append(b); } else li.className = 'off'; return li; }));
  $('#liste').replaceChildren(...d.clients.map(c => {
    const li = document.createElement('li'), t = document.createElement('div'), b = document.createElement('div'), m = c.mois[d.mois] || {n: 0, eur: 0};
    const h = document.createElement('b'); h.textContent = c.nom; if (!c.actif) li.className = 'off';
    t.append(h, ` · code …${c.bout}${c.actif ? '' : ' · suspendu'}${c.abo ? (c.abo === 'actif' ? ' · abonné, mois payé jusqu’au ' : ' · résilié, jusqu’au ') + c.jusqu.split('-').reverse().join('/') : c.fin ? ' · jusqu’au ' + c.fin.split('-').reverse().join('/') : ''} · ${m.n} demandes, ${eur(m.eur)} sur ${eur(c.plafond)}`);
    b.className = 'b'; b.append(
      bouton(c.actif ? 'Suspendre' : 'Réactiver', async () => { await appel('modifier', {id: c.id, actif: !c.actif}); await liste(); }),
      bouton('Plafond', async () => { const v = prompt('Plafond d’IA par mois, en € :', String(c.plafond).replace('.', ',')); if (v == null) return; await appel('modifier', {id: c.id, plafond: v}); await liste(); }),
      bouton('Nouveau code', async () => { if (!confirm('L’ancien code de ' + c.nom + ' ne marchera plus. Continuer ?')) return; const r = await appel('renouveler', {id: c.id}); await liste(); montrer(r.code); }),
      bouton('Supprimer', async () => { if (!confirm((c.abo === 'actif' ? 'ABONNEMENT EN COURS : arrêtez-le d’abord dans Stripe, sinon le client continue de payer. ' : '') + 'Supprimer ' + c.nom + ' et son code ? C’est définitif.')) return; await appel('supprimer', {id: c.id}); await liste(); }));
    li.append(t, b); return li; }));
}
$('#entree').addEventListener('submit', e => { e.preventDefault(); mdp = $('#mdp').value; essayer(liste); });
$('#nouveau').addEventListener('submit', e => { e.preventDefault(); essayer(async () => {
  const r = await appel('creer', {nom: $('#nom').value, fin: $('#fin').value, ...($('#plafond').value.trim() ? {plafond: $('#plafond').value} : {})}); e.target.reset(); await liste(); montrer(r.code); }); });
$('#copier').addEventListener('click', () => navigator.clipboard.writeText($('#valeur').textContent).then(() => dire('Code copié.'), () => dire('Copie impossible : sélectionnez le code.')));
