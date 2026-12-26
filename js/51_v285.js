/* =====================================================================
   SCANIBOOK V2.85 – CONSEILLER UN LIVRE À QUELQU'UN (SMS / E-MAIL)
   1. Bouton « Conseiller » dans la fiche (sous le livre) et dans le livre 3D › Notice.
   2. On choisit une personne de « notre liste » : lecteurs de la bibliothèque familiale (V2.27),
      personnes à qui on a déjà prêté un livre, personnes déjà conseillées. On peut en ajouter une.
   3. Le téléphone et l'e-mail de la personne sont enregistrés (réglage synchronisé
      scanly_contacts85 = {« Nom » : {tel, mail, vous}}) : la prochaine fois, ils sont déjà là.
   4. Le message (titre, auteur, série, résumé court, ISBN, lien vers la notice, couverture
      Internet, petit mot) est prêt et modifiable. L'envoi s'adapte à l'appareil :
        iPhone / iPad / Mac : SMS (Messages, « sms:num&body= ») ou e-mail ;
        Android : SMS (« sms:num?body= ») ou e-mail ;
        PC : e-mail en premier ; « Partager… » (Web Share, avec l'image de couverture si possible)
        quand le navigateur le permet ; « Copier » partout.
   5. Historique sur la fiche : b.reco85 = [{to, d, via}] (« Déjà conseillé à … »).
   Aucun calque ni animation en plus (mode économie V2.52 respecté). Aucun gestionnaire on*
   qui renvoie false (règle V2.73).
   ===================================================================== */
'use strict';
const CT85 = {
  get all() { try { const o = JSON.parse(localStorage.getItem('scanly_contacts85') || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } },
  set all(v) { localStorage.setItem('scanly_contacts85', JSON.stringify(v)); try { SY.dirty = true; } catch (e) {} },
  get(n) { const A = this.all, k = Object.keys(A).find(x => x.toLowerCase() === String(n || '').trim().toLowerCase()); return k ? {name: k, ...A[k]} : {name: String(n || '').trim()}; },
  put(n, o) { n = String(n || '').trim(); if (!n) return; const A = this.all; const k = Object.keys(A).find(x => x.toLowerCase() === n.toLowerCase()) || n;
    const c = {...(A[k] || {}), ...o}; Object.keys(c).forEach(x => { if (c[x] === '' || c[x] == null || c[x] === false) delete c[x]; }); A[k] = c; this.all = A; },
  forget(n) { const A = this.all, k = Object.keys(A).find(x => x.toLowerCase() === String(n || '').toLowerCase()); if (k) { delete A[k]; this.all = A; } }
};
const UA85 = navigator.userAgent || '';
const DEV85 = {
  apple: typeof IS_IOS !== 'undefined' && IS_IOS || /Macintosh|Mac OS X/.test(UA85),
  android: /Android/i.test(UA85),
  get phone() { return (typeof IS_IOS !== 'undefined' && IS_IOS) || this.android; },
  get sms() { return this.apple || this.android; }          // Messages (Apple) ou appli SMS (Android) ; un PC n'a pas d'appli SMS fiable
};
const t85 = s => (typeof T28 === 'function' ? T28(s) : s);
/* « notre liste » : lecteurs, emprunteurs, personnes déjà conseillées, contacts enregistrés */
function people85() {
  const me = (typeof V27 !== 'undefined' ? V27.me : 'Moi').toLowerCase(), seen = new Map();
  const add = n => { n = String(n || '').trim(); if (n && n.toLowerCase() !== me && n.toLowerCase() !== 'moi' && !seen.has(n.toLowerCase())) seen.set(n.toLowerCase(), n); };
  Object.keys(CT85.all).forEach(add);
  if (typeof V27 !== 'undefined') V27.others.forEach(add);
  (typeof books !== 'undefined' ? books : []).forEach(b => { add(b.loanTo); (b.reco85 || []).forEach(r => add(r.to)); });
  return [...seen.values()].sort((a, b) => a.localeCompare(b, 'fr', {sensitivity: 'base'}));
}
const tel85 = s => String(s || '').replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
const mailOk85 = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim());
function short85(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length <= n) return s;
  const c = s.slice(0, n), p = Math.max(c.lastIndexOf('. '), c.lastIndexOf('! '), c.lastIndexOf('? '));
  return p > n * .5 ? c.slice(0, p + 1) : c.replace(/\s+\S*$/, '') + '…'; }
function link85(b) { const i = String(b.isbn || '').replace(/[^\dX]/gi, '');
  if (src379()) return i.length === 13 || i.length === 10 ? 'https://openlibrary.org/isbn/' + i : 'https://openlibrary.org/search?q=' + encodeURIComponent([dispTitle(b), b.author].filter(Boolean).join(' '));
  return i.length === 13 || i.length === 10 ? 'https://books.google.com/books?vid=ISBN' + i : 'https://www.google.com/search?tbm=bks&q=' + encodeURIComponent([dispTitle(b), b.author].filter(Boolean).join(' ')); }
function coverUrl85(b) { const u = b.coverUrl75 || b.cover || ''; return /^https?:\/\//.test(u) ? u : ''; }
/* le message, tutoiement ou vouvoiement */
function text85(b, o) {
  const v = o.vous, first = String(o.to || '').trim().split(/\s+/)[0];
  const ser = b.series ? ` (${b.series}${b.volume ? ', tome ' + b.volume : ''})` : '';
  const L = [`Bonjour${first ? ' ' + first : ''},`, '',
    `${v ? 'Je vous conseille' : 'Je te conseille'} « ${dispTitle(b)} »${b.author ? (/^[aeiouyéèêàâîïôûh]/i.test(b.author) ? ' d’' : ' de ') + b.author : ''}${ser}.`];
  if (o.note && o.note.trim()) L.push(o.note.trim());
  if (o.desc && b.desc) L.push('', short85(b.desc, 260));
  const meta = [b.publisher, b.year].filter(Boolean).join(', ');
  if (meta || b.isbn) L.push('', [meta, b.isbn ? 'ISBN ' + b.isbn : ''].filter(Boolean).join(' – '));
  if (o.link) { L.push(link85(b)); const c = coverUrl85(b); if (c && o.cover) L.push((v ? 'Couverture' : 'La couverture') + ' : ' + c); }
  L.push('', 'Bonne lecture !');
  return L.join('\n');
}
async function coverFile85(b) {
  if (!partage379()) { try { const c = fakeCover92(b, 480, 700), bl = await new Promise(r => c.toBlob(r, 'image/jpeg', .88)); return bl && new File([bl], 'couverture.jpg', {type: 'image/jpeg'}); } catch (e) { return null; } }   // V3.79 : couverture dessinée
  try { const u = b.cover || ''; if (!u) return null;
    if (/^§img:/.test(u)) return null; const bl = isBlobImg(u) ? IMG74.blob.get(HASHOF.get(u)) : await (await fetch(u)).blob(); if (!/^image\//.test(bl.type)) return null;
    return new File([bl], 'couverture.' + (bl.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg'), {type: bl.type}); } catch (e) { return null; }
}
function openReco85(b) {
  if (!b) return;
  const list = people85(), last = (b.reco85 || []).slice(-3).reverse();
  const S = {to: '', edited: false};
  openModal(`<div class="dhead"><h3>${esc(t85('Conseiller ce livre'))}</h3><button class="x" data-close>×</button></div><div class="mbody r85">
    <p class="hint" style="margin-top:0" data-no-i18n>« ${esc(dispTitle(b))} »${b.author ? ' – ' + esc(b.author) : ''}</p>
    ${last.length ? `<p class="hint h85">${esc(t85('Déjà conseillé à'))} ${last.map(r => `<b data-no-i18n>${esc(r.to)}</b> (${fmtD(r.d)})`).join(', ')}</p>` : ''}
    <label>${esc(t85('À qui ?'))}</label>
    <div class="ch85" id="ch85">${list.map(n => `<button type="button" class="c85" data-p85="${esc(n)}" data-no-i18n>${esc(n)}</button>`).join('') || `<span class="hint">${esc(t85('Personne pour l’instant : ajoutez-la ci-dessous.'))}</span>`}</div>
    <input class="fld" id="who85" placeholder="${esc(t85('Ou une autre personne (prénom)'))}" autocomplete="off" autocapitalize="words" enterkeyhint="next">
    <div class="g2 k85"><div><label>${esc(t85('Téléphone'))}</label><input class="fld" id="tel85" type="tel" inputmode="tel" autocomplete="off" placeholder="06 12 34 56 78"></div>
      <div><label>${esc(t85('E-mail'))}</label><input class="fld" id="mail85" type="email" inputmode="email" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="nom@exemple.fr"></div></div>
    <p class="hint s85" id="sv85"></p>
    <label>${esc(t85('Petit mot (facultatif)'))}</label>
    <input class="fld" id="note85" placeholder="${esc(t85('Ex. : il m’a fait penser à toi !'))}">
    <div class="o85"><label><input type="checkbox" id="vous85"> ${esc(t85('Vouvoyer'))}</label><label><input type="checkbox" id="desc85" ${b.desc ? 'checked' : 'disabled'}> ${esc(t85('Résumé'))}</label><label><input type="checkbox" id="link85" checked> ${esc(t85('Lien vers le livre'))}</label>${coverUrl85(b) ? `<label><input type="checkbox" id="cov85" checked> ${esc(t85('Lien de la couverture'))}</label>` : ''}</div>
    <label>${esc(t85('Message'))}</label>
    <textarea class="fld" id="txt85" rows="8" data-no-i18n></textarea>
    <div class="btns b85" id="b85"></div>
    <p class="hint" id="dv85"></p></div>`, 'sm');
  const $m = s => $('#mbox ' + s);
  const opts = () => ({to: S.to, vous: $m('#vous85').checked, note: $m('#note85').value, desc: $m('#desc85').checked, link: $m('#link85').checked, cover: !$m('#cov85') || $m('#cov85').checked});
  const regen = () => { if (!S.edited) $m('#txt85').value = text85(b, opts()); };
  const buttons = () => {
    const tel = tel85($m('#tel85').value), mail = $m('#mail85').value.trim();
    const sms = `<button type="button" class="btn ${DEV85.phone && (tel || !mail) ? 'p' : 's'}" id="sms85">${esc(t85('SMS'))}</button>`;
    const em = `<button type="button" class="btn ${!DEV85.phone || (!tel && mail) ? 'p' : 's'}" id="em85">${esc(t85('E-mail'))}</button>`;
    let h = DEV85.phone ? (tel || !mail ? sms + em : em + sms) : (em + (DEV85.sms ? sms : ''));
    if (navigator.share) h += `<button type="button" class="btn s" id="sh85">${esc(t85('Partager…'))}</button>`;
    h += `<button type="button" class="btn s" id="cp85">${esc(t85('Copier'))}</button>`;
    $m('#b85').innerHTML = h;
    $m('#dv85').textContent = t85(DEV85.phone ? 'Le SMS s’ouvre dans Messages avec le texte prêt : il reste à appuyer sur Envoyer.'
      : DEV85.apple ? 'Sur Mac, « SMS » ouvre Messages (iMessage) ; « E-mail » ouvre votre messagerie.' : 'Sur ordinateur, « E-mail » ouvre votre messagerie avec le message prêt.');
  };
  const pick = n => {
    S.to = String(n || '').trim(); const c = CT85.get(S.to);
    $m('#tel85').value = c.tel || ''; $m('#mail85').value = c.mail || ''; $m('#vous85').checked = !!c.vous;
    $('#mbox').querySelectorAll('.c85').forEach(x => x.classList.toggle('on', x.dataset.p85.toLowerCase() === S.to.toLowerCase()));
    $m('#sv85').textContent = S.to ? (c.tel || c.mail ? t85('Coordonnées enregistrées pour cette personne.') : t85('Ajoutez son téléphone ou son e-mail : ils seront retenus pour la prochaine fois.')) : '';
    S.edited = false; regen(); buttons();
  };
  $('#mbox').querySelectorAll('.c85').forEach(x => x.addEventListener('click', () => { $m('#who85').value = ''; pick(x.dataset.p85); }));
  $m('#who85').addEventListener('input', () => pick($m('#who85').value));
  ['#note85', '#vous85', '#desc85', '#link85', '#cov85'].forEach(s => { const el = $m(s); if (el) el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => { S.edited = false; regen(); }); });
  ['#tel85', '#mail85'].forEach(s => $m(s).addEventListener('input', buttons));
  $m('#txt85').addEventListener('input', () => { S.edited = true; });
  /* enregistre la personne et l'historique, puis ouvre l'application */
  const need = () => { if (S.to) return true; toast(t85('Choisissez d’abord à qui conseiller ce livre.')); $m('#who85').focus(); return false; };
  const done = async via => {
    const tel = $m('#tel85').value.trim(), mail = $m('#mail85').value.trim();
    CT85.put(S.to, {tel, mail: mailOk85(mail) ? mail : '', vous: $m('#vous85').checked});
    if (books.some(x => x.id === b.id)) { b.reco85 = [...(b.reco85 || []), {to: S.to, d: today(), via}].slice(-20); try { await saveBook(b); } catch (e) {} }
  };
  const subj = () => `${t85($m('#vous85').checked ? 'Un livre pour vous' : 'Un livre pour toi')} : ${dispTitle(b)}`;
  const go = url => { const a = document.createElement('a'); a.href = url; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); };
  $m('#b85').addEventListener('click', async e => {
    const id = e.target.closest('button') && e.target.closest('button').id; if (!id || !need()) return;
    const t = $m('#txt85').value, tel = tel85($m('#tel85').value), mail = $m('#mail85').value.trim();
    if (id === 'sms85') { await done('sms'); go('sms:' + tel + (DEV85.apple ? '&' : '?') + 'body=' + encodeURIComponent(t)); toast(t85('Message prêt dans Messages'), 3000); }
    else if (id === 'em85') { if (mail && !mailOk85(mail)) { toast(t85('Adresse e-mail incomplète')); return; } await done('mail');
      go('mailto:' + encodeURIComponent(mail).replace(/%40/g, '@') + '?subject=' + encodeURIComponent(subj()) + '&body=' + encodeURIComponent(t)); }
    else if (id === 'sh85') { const data = {title: subj(), text: t}; const f = await coverFile85(b);
      if (f && navigator.canShare && navigator.canShare({files: [f]})) data.files = [f];
      try { await navigator.share(data); await done('share'); } catch (err) { if (err && err.name !== 'AbortError' && data.files) { try { delete data.files; await navigator.share(data); await done('share'); } catch (e2) {} } } }
    else if (id === 'cp85') { try { await navigator.clipboard.writeText(t); await done('copy'); toast(t85('Message copié')); } catch (err) { $m('#txt85').select(); toast(t85('Sélectionnez le texte et copiez-le')); } }
  });
  pick(list.length === 1 ? list[0] : '');
}

/* ---------- 1. Boutons : fiche (sous le livre) et livre 3D › Notice ---------- */
function fiche85(b, isNew) {
  const body = $('#dBody'); if (!body || isNew || $('#dBody #bReco85')) return;
  const box = body.querySelector('.fsub20 .btns') || body.querySelector('.fsub20');
  if (box) { const h = document.createElement('button'); h.type = 'button'; h.className = 'btn s sm'; h.id = 'bReco85'; h.textContent = t85('Conseiller à quelqu’un (SMS, e-mail)');
    h.addEventListener('click', () => openReco85(books.find(x => x.id === b.id) || b)); box.appendChild(h); }
  const host = $('#dBody .bk78') || ($('#dBody #b3v') && $('#dBody #b3v').parentNode);
  if (host && !$('#dBody #reco85')) { const v = document.createElement('button'); v.type = 'button'; v.className = 'reco85'; v.id = 'reco85';
    v.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg><span>${esc(t85('Conseiller'))}</span>`;
    v.title = t85('Conseiller ce livre à quelqu’un (SMS, e-mail)');
    v.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openReco85(books.find(x => x.id === b.id) || b); }); host.appendChild(v); }
}
{
  ficheApres(function (idOrBook, isNew) {
  try { const b = isNew ? idOrBook : books.find(x => x.id === (idOrBook && idOrBook.id || idOrBook)); if (b) fiche85(b, isNew); } catch (e) { console.warn('ScaniBook V2.85 fiche', e); }
}); }
if (typeof TOOLS58 !== 'undefined' && !TOOLS58.notice.includes('#bReco85')) TOOLS58.notice.push('#bReco85');
if (typeof NOTICE78 !== 'undefined' && !NOTICE78.includes('#bReco85')) NOTICE78.push('#bReco85');
if (typeof LAB78 !== 'undefined') LAB78.bReco85 = 'Conseiller à quelqu’un (SMS, e-mail)';
if (typeof ICON60 !== 'undefined') ICON60.reco85 = '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>';
if (typeof IC60 !== 'undefined') IC60.bReco85 = 'reco85';

/* ---------- Styles ---------- */
(function () { const s = document.createElement('style'); s.id = 'css85';
  s.textContent = '.reco85{display:-webkit-inline-box;display:inline-flex;-webkit-box-align:center;align-items:center;gap:5px;margin:8px auto 0;padding:5px 11px;min-height:32px;border-radius:999px;border:1px solid rgba(127,127,127,.35);background:rgba(255,255,255,.1);color:inherit;font:600 .75rem/1 var(--fB, system-ui);cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '.reco85 svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}.det-top.hero29 .reco85{color:#eef2f8;border-color:rgba(255,255,255,.35)}'
    + 'html.c53 .det-top.hero29 .reco85{margin-top:3px;padding:4px 9px;min-height:28px;font-size:.6875rem}'
    + '.r85 label{display:block;margin:10px 0 4px;font-weight:600}.ch85{display:-webkit-box;display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.c85{padding:7px 12px;min-height:36px;border-radius:999px;border:1px solid var(--line, #ccc);background:transparent;color:inherit;font:500 .875rem/1 var(--fB, system-ui);cursor:pointer}'
    + '.c85.on{background:var(--navy, #1d2a44);color:#fff;border-color:transparent}.k85 label{margin-top:6px}.o85{display:-webkit-box;display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:8px}.o85 label{display:-webkit-box;display:flex;align-items:center;gap:5px;margin:0;font-weight:500}'
    + '.r85 textarea{font-size:.875rem;line-height:1.4}.r85 .fld{font-size:1rem}.b85 .btn{-webkit-box-flex:1;flex:1 1 auto}.s85{min-height:1em;margin:4px 0 0}@media (max-width:520px){.k85{grid-template-columns:1fr}}';
  document.head.appendChild(s); })();

/* ---------- Aide intégrée ---------- */
if (typeof themes51 === 'function') {
  aide51(function (T51) {
    const T = T51, all = T.flatMap(t => t.topics || []);
    if (!all.some(p => p.k85)) {
      const th = T.find(t => t.k === 'read') || T[0];
      th.topics.push({k85: true, t: 'Conseiller un livre par SMS ou e-mail', s: 'À une personne de votre liste, selon l’appareil', v: ['2.85'],
        kw: 'conseiller recommander partager envoyer sms texto message mail e-mail courriel ami lecteur emprunteur contact telephone',
        steps: [
          {x: 'Dans la fiche d’un livre, le bouton « Conseiller » sous le livre (ou livre 3D › Notice › « Conseiller à quelqu’un ») prépare un message pour recommander ce livre.', prep: () => fiche51('#reco85'), sel: ['#reco85', '#b3v']},
          {x: 'Choisissez la personne : vos lecteurs (bibliothèque familiale), les personnes à qui vous avez prêté un livre ou déjà conseillé, ou tapez un autre prénom. Son téléphone et son e-mail sont retenus (et synchronisés) pour la prochaine fois.'},
          {x: 'Le message contient le titre, l’auteur, la série, un résumé court, l’ISBN, un lien vers le livre et votre petit mot ; il reste modifiable. Sur iPhone, iPad et Android : « SMS » ouvre Messages avec le texte prêt ; sur ordinateur, « E-mail » ouvre votre messagerie (sur Mac, « SMS » ouvre Messages). « Partager… » envoie aussi l’image de la couverture quand l’appareil le permet.', prep: () => zoomMenu62('notice'), sel: ['#zoom55 .z60-item[data-t58="bReco85"]', '#zoom55 .z60-menu']}]});
    }
    return T;
  });
}
