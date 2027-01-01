/* =====================================================================
   LibraID V4.91 – MEUBLES MASQUÉS AUX ENFANTS, ET LE BON PROFIL À L'OUVERTURE
   1. Paramètres › Bibliothèque › « Masquer aux enfants » (#pCache491) : une case par meuble, et une par étagère.
      Le masquage lui-même est dans js/01_base.js (trie491) : les livres masqués quittent les listes de l'application.
   2. Paramètres › Famille et âge › « À l'ouverture » (#ouvR491), propre à l'appareil (localStorage scanly_ouv491) :
      absent = reprendre avec le dernier lecteur ; 'ask' = « Qui lit ? » à chaque ouverture ; '=Léa' = toujours Léa.
      Une « ouverture » = lancement, ou retour dans l'application après 5 minutes (sur iPhone elle se recharge rarement).
      Un profil d'adulte demande le code parent ; un enfant entre sans code.
   ===================================================================== */
'use strict';
const t491 = s => (typeof T28 === 'function' ? T28(s) : s);

/* ---------- 1. Masquer aux enfants ---------- */
const parentLa491 = () => !HID491.avant && !brut491() || Date.now() < MODE337.until;
const nbEtag491 = (c, B) => Math.max(c.rows || 3, ...B.filter(b => b.caseId === c.id).map(b => b.row || 1));
function cache491() {
  const w = document.createElement('div'); w.id = 'pCache491'; remplit491(w); return w;
}
function remplit491(w) {
  const ouverts = new Set([...w.querySelectorAll('details[open]')].map(d => d.dataset.c491));
  if (!parentLa491()) { w.innerHTML = `<p class="hint">${esc(t491('Ce réglage est réservé aux parents.'))}</p>` + (pin342() ? `<div class="btns"><button type="button" class="btn s" id="code491">${I424('lock')} ${esc(t491('Saisir le code parent'))}</button></div>`
    : `<p class="hint">${esc(t491('Choisissez d’abord le profil d’un adulte (« Qui lit ? »).'))}</p>`); return; }
  const C = tous491('cases').slice().sort((a, b) => a.createdAt - b.createdAt), B = tous491('books'), enfants = V27.readers.filter(min491), sansCode = enfants.length && !pin342() && C.some(c => c.cache491 || rangs491(c).size);
  const nb = n => `<small>${n} ${esc(t491(n > 1 ? 'livres' : 'livre'))}</small>`;
  w.innerHTML = `<p class="hint">${esc(t491('Cochez ce que les enfants ne doivent pas voir. Les livres disparaissent alors partout (pièce, recherche, catalogue, séries…) dès qu’un profil de moins de 18 ans ou le mode enfant est actif. Rien n’est supprimé.'))}</p>
    ${C.map(c => { const r = rangs491(c), n = nbEtag491(c, B), L = B.filter(b => b.caseId === c.id && !b.wish);
      return `<div class="m491"><label class="l491"><input type="checkbox" data-m491="${esc(c.id)}" ${c.cache491 ? 'checked' : ''}><span><b data-no-i18n>${esc(c.name)}</b>${nb(L.length)}</span></label>
        ${c.cache491 ? '' : `<details data-c491="${esc(c.id)}" ${ouverts.has(c.id) ? 'open' : ''}><summary>${esc(t491('Seulement certaines étagères'))}${r.size ? ` (${r.size})` : ''}</summary><div class="e491">${Array.from({length: n}, (_, i) =>
          `<label class="l491"><input type="checkbox" data-m491="${esc(c.id)}" data-r491="${i + 1}" ${r.has(i + 1) ? 'checked' : ''}><span>${esc(t491('Étagère'))} ${i + 1}${nb(L.filter(b => (b.row || 1) === i + 1).length)}</span></label>`).join('')}</div></details>`}</div>`; }).join('') || `<p class="hint">${esc(t491('Aucun meuble pour l’instant.'))}</p>`}
    ${!enfants.length && !kid337() ? `<p class="hint">${esc(t491('Aucun profil d’enfant sur cet appareil : ajoutez-le dans « Famille et âge », avec son âge.'))}</p>` : ''}
    ${sansCode ? `<p class="hint av491">${esc(t491('Sans code parent sur cet appareil, un enfant peut choisir votre profil et tout revoir.'))}</p><div class="btns"><button type="button" class="btn s" id="creer491">${I424('lock')} ${esc(t491('Créer un code parent'))}</button></div>` : ''}`;
}
async function coche491(t) {
  const c = tous491('cases').find(x => x.id === t.dataset.m491); if (!c) return;
  if (!parentLa491() && !(await parent337('Ce réglage est réservé aux parents.', true))) { t.checked = !t.checked; return; }
  if (t.dataset.r491) { const n = +t.dataset.r491, r = rangs491(c); t.checked ? r.add(n) : r.delete(n); if (r.size) c.etag491 = [...r].sort((a, b) => a - b); else delete c.etag491; if (n > (c.rows || 3)) c.rows = n; }
  else if (t.checked) c.cache491 = true; else delete c.cache491;
  J70.J.suspend++; try { await DB.put('cases', c); } finally { J70.J.suspend--; } J70.garde491(c);   // pas une étape de ↶ : un enfant pourrait l'annuler
  renderAll(); const w = $('#pCache491'); if (w) { remplit491(w); w.querySelector(`[data-m491="${CSS.escape(c.id)}"]${t.dataset.r491 ? `[data-r491="${t.dataset.r491}"]` : ':not([data-r491])'}`)?.focus({preventScroll: true}); }
}
document.addEventListener('change', e => { const t = e.target; if (t && t.dataset && t.dataset.m491 && t.closest('#pCache491')) coche491(t); });
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest && e.target.closest('#code491,#creer491'); if (!t) return;
  if (t.id === 'creer491' ? await pinNew342() : await parent337('Ce réglage est réservé aux parents.', true)) { renderAll(); const w = $('#pCache491'); if (w) remplit491(w); }
});
/* profil d'adulte atteint sans code (âge changé, assistant, lecteur retiré…) : le code rend les meubles (masque491, js/01_base.js) */
async function demande491() {
  if (!HID491.demande || $('#pin337') || $('#ouv491')) return;
  const ok = await parent337('Des étagères sont masquées aux enfants. Saisissez le code pour les revoir.', true);
  if (ok) renderAll(); else toast(t491('Étagères toujours masquées. Pour les revoir : Paramètres › Bibliothèque › « Masquer aux enfants ».'), 6000);
}

/* ---------- 2. Le bon profil à l'ouverture ---------- */
const OUV491 = {KEY: 'scanly_ouv491', ABSENCE: 5 * 60000, parti: 0,
  get v() { const v = localStorage.getItem(this.KEY) || ''; return v === 'ask' || (v[0] === '=' && V27.readers.includes(v.slice(1))) ? v : ''; },
  set v(x) { if (x) localStorage.setItem(this.KEY, x); else localStorage.removeItem(this.KEY); }};
function ouvRenomme491(a, b) { if (localStorage.getItem(OUV491.KEY) === '=' + a) OUV491.v = '=' + b; }
/* dans « Famille et âge », sous la liste des lecteurs (fam339, js/98_v339.js) */
function ouvReglage491() {
  if (!FAM339.on) return ''; const v = OUV491.v, o = (k, s, brut) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${brut || esc(t491(s))}</option>`;
  return `<div id="ouvR491"><label class="l" for="ouvS491">${esc(t491('À l’ouverture, sur cet appareil'))}</label><select class="fld" id="ouvS491">${o('', 'Reprendre avec le dernier lecteur')}${o('ask', 'Demander « Qui lit ? »')}${V27.readers.map(n => o('=' + n, '', `${esc(t491('Toujours ouvrir pour'))} ${esc(n)}`)).join('')}</select>
    <p class="hint">${esc(t491('Appareil personnel : choisissez son prénom. Appareil partagé : « Qui lit ? » s’affiche au lancement et après 5 minutes d’absence ; un adulte saisit le code parent, un enfant entre sans code.'))}</p></div>`;
}
document.addEventListener('change', async e => {
  const t = e.target; if (!t || t.id !== 'ouvS491') return; const v = t.value, avant = OUV491.v;
  if (brut491() && !(await parent337('Ce réglage est réservé aux parents.', true))) { t.value = avant; return; }
  if (v === 'ask' && !pin342() && V27.readers.some(min491)) await pinNew342(t491('Pour qu’un enfant ne puisse pas ouvrir le profil d’un adulte, choisissez un code parent.'));
  OUV491.v = v; toast(t491('Réglage enregistré'), 2000);
});
const adulte491 = n => !min491(n) && pin342() && V27.readers.some(min491);   // ce profil demande le code parent à l'ouverture
function ecran491() {
  if ($('#ouv491')) return;
  const el = document.createElement('div'); el.id = 'ouv491'; el.className = 'a312';
  el.innerHTML = `<div class="o491" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="ouvT491"><h2 id="ouvT491">${esc(t491('Qui lit ?'))}</h2>
    <div class="who339g">${V27.readers.map(n => `<button type="button" class="whob339" data-ouv491="${esc(n)}"><span class="av339 big" aria-hidden="true">${fig422(FAM339.av(n))}</span><b data-no-i18n>${esc(n)}</b>${adulte491(n) ? `<small>${I424('lock')} ${esc(t491('code parent'))}</small>` : ''}</button>`).join('')}</div></div>`;
  el.addEventListener('click', async e => {
    const b = e.target.closest('[data-ouv491]'); if (!b) return; const n = b.dataset.ouv491;
    if (adulte491(n) && !(await parent337('Changer de lecteur', true))) return;
    if (n !== who339() && !(await setWho339(n, true))) return;
    el.remove(); document.documentElement.classList.remove('ouv491'); renderAll();
  });
  document.documentElement.classList.add('ouv491'); document.body.appendChild(el); el.querySelector('.o491').focus({preventScroll: true});
}
/* tant que la question est à l'écran, le clavier ne commande pas l'application derrière */
window.addEventListener('keydown', e => { if ($('#ouv491') && !(e.target.closest && e.target.closest('.a312')) && !$('#pin337')) { e.stopImmediatePropagation(); e.preventDefault(); $('#ouv491 button').focus(); } }, true);
document.addEventListener('focusin', e => { if ($('#ouv491') && !e.target.closest('.a312')) $('#ouv491 button').focus(); });
/* appelée au lancement et au retour. Jamais d'un enfant vers un adulte sans code : on reste alors sur le profil de l'enfant */
function ouvre491() {
  const v = OUV491.v; if (!v || !FAM339.on || EXEMPLE444.on || $('#who342')) return;
  if (v === 'ask') return ecran491();
  const n = v.slice(1); if (n === who339() || (brut491() && !min491(n) && pin342())) return;
  return setWho339(n, true);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { OUV491.parti = Date.now(); return; }
  if (OUV491.parti && Date.now() - OUV491.parti >= OUV491.ABSENCE) ouvre491(); OUV491.parti = 0;
});
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => ouvre491()); else ouvre491();

{ const s = document.createElement('style'); s.id = 'css491'; s.textContent = `
.m491{border-bottom:1px solid var(--line);padding:4px 0}
.l491{display:flex;align-items:center;gap:12px;min-height:44px;cursor:pointer}.l491 input{width:22px;height:22px;flex:none;margin:0;accent-color:var(--gold)}
.l491 span{display:flex;flex-wrap:wrap;gap:0 8px;align-items:baseline;min-width:0;overflow-wrap:anywhere}.l491 small{opacity:.75;font-size:.8125rem}
.m491 details{margin-left:34px}.m491 summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-size:.875rem;text-decoration:underline;text-underline-offset:3px}
.e491{display:grid;grid-template-columns:repeat(auto-fill,minmax(11rem,1fr));gap:0 12px;padding-bottom:6px}
.av491{font-weight:600}#ouvR491{margin-top:14px}
#ouv491{z-index:10050;background:#0B1F44;color:#F8F6F0;overflow:auto}html.ouv491 .a312:not(#ouv491){z-index:10070}
.o491:focus{outline:none}.o491{width:min(34rem,100%);margin:auto;text-align:center}.o491 h2{font:600 1.75rem var(--fT);color:#D4AF7C;margin:0 0 24px}
.o491 .who339g{grid-template-columns:repeat(auto-fit,minmax(7.5rem,9rem));justify-content:center;gap:14px}.o491 .whob339{border-color:rgba(212,175,124,.45);padding:18px 8px}.o491 .whob339 small{display:inline-flex;align-items:center;gap:4px}`;
  document.head.appendChild(s); }

/* ---------- Aide « ? » et visite guidée ---------- */
const voir491 = (sec, id) => async () => { if (brut491()) return; openSettings(); if (typeof H51 !== 'undefined') H51.modal = true; await sleep(400); const d = document.querySelector(`#mbox details[data-k=v97${sec}]`); if (d) d.open = true; $(id)?.scrollIntoView({block: 'center'}); await sleep(250); };
if (typeof sujet51 === 'function') sujet51('set', {k491: true, v: ['4.91'], t: 'Masquer un meuble aux enfants', s: 'Un meuble entier ou quelques étagères, et le bon profil à l’ouverture',
  kw: 'cacher masquer meuble etagere enfant enfants code parent profil automatique ouverture qui lit adulte interdit reserve tablette partagee', steps: [
    {x: 'Paramètres › « Bibliothèque » › « Masquer aux enfants » : cochez un meuble, ou seulement certaines de ses étagères.', prep: voir491('lib', '#pCache491'), sel: ['#pCache491', '#mbox']},
    {x: 'Ces livres disparaissent partout quand un profil de moins de 18 ans ou le mode enfant est actif. Ils reviennent avec le profil d’un adulte, protégé par le code parent. Rien n’est supprimé, et le choix suit sur vos autres appareils.', sel: ['#who339', '#hHelp41']},
    {x: 'Paramètres › « Famille et âge » › « À l’ouverture, sur cet appareil » : reprendre avec le dernier lecteur, toujours ouvrir pour la même personne, ou demander « Qui lit ? ».', prep: voir491('mode', '#ouvR491'), sel: ['#ouvR491', '#pFam339', '#mbox']}]});
