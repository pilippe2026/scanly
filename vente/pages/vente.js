/* LibraID V4.1 – pages de vente : commande, code après paiement, résiliation, rétractation (serveur : vente/commandes.mjs) */
'use strict';
const $ = s => document.querySelector(s), dire = t => { const m = $('#msg'); if (m) m.textContent = t; };
async function appel(op, corps) {
  let r, d = {}; try { r = await fetch('/ia/vente/' + op, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(corps)}); d = await r.json(); } catch (e) { throw new Error('Pas de réponse du serveur. Vérifiez la connexion, puis réessayez.'); }
  if (!r.ok) throw new Error((d.error && d.error.message) || 'Service momentanément indisponible.'); return d;
}
function fichier(nom, texte) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + texte], {type: 'text/plain;charset=utf-8'})); a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const jour = (s, h) => new Date(s).toLocaleString('fr-FR', {dateStyle: 'long', ...(h ? {timeStyle: 'medium'} : {timeZone: 'UTC'})});

if ($('#commande.carte')) { const f = $('#commande.carte'), b = f.querySelector('button');
  addEventListener('pageshow', () => { b.disabled = f.dataset.ferme === '1'; });
  f.addEventListener('submit', async e => { e.preventDefault(); if (f.dataset.ferme === '1') return; b.disabled = true; dire('Ouverture de la page de paiement…');
    try { const d = await appel('commander', {accord: $('#accord').checked, centimes: +f.dataset.prix, cgv: f.dataset.cgv}); if (!/^https:\/\/([a-z-]+\.)*stripe\.com\//.test(d.url)) throw new Error('Page de paiement inattendue.'); location.href = d.url; } catch (x) { b.disabled = false; dire(x.message); } });
}
if ($('#recu')) { const s = new URLSearchParams(location.search).get('s') || ''; let n = 0;
  const voir = async () => { try { const d = await appel('commande', {s});
    if (d.etat === 'attente') { if (n++ < 6) return setTimeout(voir, 4000); return dire('Le paiement n’est pas encore confirmé. Rechargez cette page dans quelques minutes : votre code s’y affichera.'); }
    if (d.etat) return dire('Cette commande a été annulée : son code ne fonctionne plus.');
    dire('Paiement reçu.'); $('#recu').hidden = false; $('#code').textContent = d.code; $('#ref').textContent = d.commande; $('#fin').textContent = jour(d.fin); const suite = d.resilie ? 'Abonnement résilié : accès jusqu’au' : 'Prochain paiement le'; $('#suite').textContent = suite;
    $('#copier').onclick = () => { navigator.clipboard.writeText(d.code).then(() => dire('Code copié.'), () => dire('Copie impossible : sélectionnez le code.')); };
    $('#garder').onclick = async () => { let c = ''; try { const h = new DOMParser().parseFromString(await (await fetch('/vente/conditions/')).text(), 'text/html'); c = [...h.querySelectorAll('main h1,main h2,main p,main li')].map(x => x.textContent.trim()).join('\n\n'); } catch (e) {}
      fichier(d.commande + '.txt', `LibraID\n\nCommande : ${d.commande}\nCode d’accès : ${d.code}\n${suite} : ${jour(d.fin)}\nRésilier à tout moment : ${location.origin}/vente/resiliation/\nPour changer d’avis (14 jours) : ${location.origin}/vente/retractation/\n\n${c}`); };
  } catch (x) { dire(x.message); } };
  voir();
}
/* V4.32 : vidéo de l'offre, chargée au premier appui et lue depuis la mémoire (iPhone refuse une vidéo si l'hébergeur ne sait pas l'envoyer par morceaux) */
if ($('#voir')) { const b = $('#voir'), v = $('#film'), m = t => { $('#mfilm').textContent = t; };
  b.addEventListener('click', async () => { b.disabled = true;
    try { if (!v.src) { m('Chargement…'); const r = await fetch('/vente/img/film.mp4'); if (!r.ok) throw new Error(); v.src = URL.createObjectURL(await r.blob()); v.controls = true; } m(''); v.currentTime = 0; await v.play(); b.textContent = 'Revoir la vidéo'; } catch (e) { m('La vidéo ne s’ouvre pas. Réessayez plus tard.'); }
    b.disabled = false; });
}
/* résiliation et rétractation : saisir, relire, confirmer, garder l'accusé */
if ($('#declarer')) { const f = $('#declarer'), v = $('#verifier'), c = $('#confirmer'), fin = f.dataset.op === 'resilier', quoi = fin ? 'résiliation' : 'rétractation';
  f.addEventListener('submit', e => { e.preventDefault(); const mail = $('#mail').value.trim(); $('#declaration').textContent = `Je soussigné(e) ${$('#nom').value.trim()} ${fin ? 'résilie le' : 'renonce au'} contrat de la commande ${$('#commande').value.trim().toUpperCase()}. ` + (fin ? `Fin de l’abonnement au terme du mois déjà payé. E-mail : ${mail}.` : `Accusé de réception et remboursement : ${mail}.`); f.hidden = true; v.hidden = false; dire(''); c.focus(); });
  $('#modifier').addEventListener('click', () => { v.hidden = true; f.hidden = false; });
  c.addEventListener('click', async () => { c.disabled = true; dire('Envoi…');
    try { const d = await appel(f.dataset.op, {nom: $('#nom').value, commande: $('#commande').value, mail: $('#mail').value}); dire(''); v.hidden = true; $('#accuse').hidden = false;
      const suite = 'Votre déclaration est enregistrée. Le vendeur la vérifie et vous répond par e-mail', t = `Le ${jour(d.date, true)}, ${d.nom} a ${fin ? 'résilié le' : 'renoncé au'} contrat de la commande ${d.commande}. ` + (fin ? (d.fin ? `La résiliation prend effet le ${jour(d.fin)}. L’accès reste ouvert jusque-là et plus rien n’est prélevé.` : suite + '.')
        : d.rembourse ? 'Le remboursement total est lancé ; il arrive en général en 5 à 10 jours sur le moyen de paiement utilisé. L’abonnement est arrêté et le code est coupé.' : suite + ' ; tout remboursement dû est fait sous 14 jours.');
      $('#texte').textContent = t; $('#garder').onclick = () => fichier((fin ? 'resiliation-' : 'retractation-') + d.commande.replace(/[^\w-]/g, '') + '.txt', `LibraID – Accusé de réception d’une ${quoi}\n\n${t}\n\nDéclaration : ${$('#declaration').textContent}`); $('#garder').focus();
    } catch (x) { dire(x.message); } c.disabled = false; });
}
