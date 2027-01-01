/* =====================================================================
   SCANIBOOK V3.39 – FAMILLE (profils lecteurs)
   Proposition 4 de la critique par âges de la V3.35. S'appuie sur les lecteurs de la V2.27
   (scanly_readers27 : le premier = lecteur principal, ses lectures sont les champs habituels du livre ;
   les autres dans b.readers27[nom] = {status, date, page, start}) et sur le mode enfant de la V3.37.
   1. Profils : avatar (figurine dorée depuis la V4.22, enregistrée sous forme d'emoji) et case « enfant » par lecteur → scanly_prof339 {nom: {av, kid}}, synchronisé
      et sauvegardé comme les lecteurs. Paramètres › Bibliothèque › « Famille » (#pFam339) : ajouter,
      renommer (les lectures, objectifs et propriétaires suivent), retirer, choisir l'avatar.
   2. « Qui lit ? » : lecteur actif propre à l'appareil (scanly_who339, non synchronisé). Pastille avatar
      en haut (#who339, seulement s'il y a au moins 2 lecteurs) et rangée d'avatars en tête de « Mes lectures ».
      La carte « Ma lecture » de la fiche, « Mes lectures » (objectif, en cours, historique, pile à lire),
      les étoiles du mode enfant et le filtre « Lu par » suivent le lecteur actif.
      Technique (sans surcouche) : readOf27 (js/09) lit par défaut le lecteur actif ; card327/act327/reads327 (js/87)
      appellent card339/act339/reads339, passF/openFilters19/renderDash/openSettings (js/09) pass339/filters339/dash339/settings339 ; pour un lecteur non principal, card327/act327/
      reads327 travaillent sur une vue du livre (view339) dont les champs status/readDate/page/readStart
      sont ceux du lecteur, puis back339 recopie dans b.readers27. Rien ne change pour le lecteur principal.
   3. Fiche : rangée « Famille » sous « Ma lecture » (statut de chacun, toucher un avatar = lire pour lui) ;
      formulaire : avatars + « Appartient à » (b.own339, facultatif).
   4. Filtre « Les livres de … » (F.who339) : livres qui lui appartiennent, ou qu'il lit ou a lus.
   5. Profil « enfant » : le choisir active le mode enfant (si un code parent existe) ; en sortir demande le code.
   Aucune nouvelle couche 3D.
   ===================================================================== */
'use strict';
const t339 = s => (typeof T28 === 'function' ? T28(s) : s);
/* V4.22 : figurines dessinées au trait doré dans un médaillon marine, comme les icônes des onglets et des Paramètres (avant : emojis en
   couleurs, différents sur chaque appareil). La valeur enregistrée (scanly_prof339[nom].av) reste l'emoji : les choix déjà faits sont gardés
   et un appareil resté sur une ancienne version affiche l'emoji correspondant. Nouvelle figurine = une ligne ici (cadre 32 × 32, tout dans
   un cercle de rayon 14 ; class="p" = partie pleine) + son nom « Figurine : … » dans i18n_extra.js. Ne pas changer l'ordre des 16 premières :
   un lecteur sans choix prend la figurine de son rang. */
const FIG422 = {
  '🦊': ['Figurine : renard', '<path d="M6 6.5l5.6 4.3h8.8L26 6.5l-1.2 10.5L16 26.5 7.2 17z"/><path d="M7.2 17l5 .8L16 22.5l3.8-4.7 5-.8"/><circle class="p" cx="12.4" cy="14.8" r="1.15"/><circle class="p" cx="19.6" cy="14.8" r="1.15"/><circle class="p" cx="16" cy="25.3" r="1.5"/>'],
  '🐻': ['Figurine : ours', '<path d="M8.6 11.9A3.4 3.4 0 1 1 13 8.6M19 8.6a3.4 3.4 0 1 1 4.4 3.3"/><circle cx="16" cy="17" r="9"/><ellipse cx="16" cy="20.5" rx="4" ry="3.2"/><ellipse class="p" cx="16" cy="19.3" rx="1.7" ry="1.1"/><circle class="p" cx="12.4" cy="15" r="1.15"/><circle class="p" cx="19.6" cy="15" r="1.15"/>'],
  '🐼': ['Figurine : panda', '<path class="p" d="M8.6 11.9A3.4 3.4 0 1 1 13 8.6zM19 8.6a3.4 3.4 0 1 1 4.4 3.3z"/><circle cx="16" cy="17" r="9"/><ellipse class="p" cx="12" cy="16.2" rx="1.9" ry="2.6" transform="rotate(28 12 16.2)"/><ellipse class="p" cx="20" cy="16.2" rx="1.9" ry="2.6" transform="rotate(-28 20 16.2)"/><path d="M14.2 21.8q1.8 1.5 3.6 0"/><circle class="p" cx="16" cy="20" r="1.2"/>'],
  '🐨': ['Figurine : koala', '<path d="M8.6 19.4A4.6 4.6 0 1 1 11 10M23.4 19.4A4.6 4.6 0 1 0 21 10"/><path d="M16 8.5c-5 0-7.8 3.7-7.8 8.7 0 4.8 3.2 7.8 7.8 7.8s7.8-3 7.8-7.8c0-5-2.8-8.7-7.8-8.7z"/><ellipse class="p" cx="16" cy="18.5" rx="1.9" ry="3"/><circle class="p" cx="12" cy="15" r="1.15"/><circle class="p" cx="20" cy="15" r="1.15"/>'],
  '🐯': ['Figurine : tigre', '<path d="M8.6 11.9A3.4 3.4 0 1 1 13 8.6M19 8.6a3.4 3.4 0 1 1 4.4 3.3"/><circle cx="16" cy="17" r="9"/><path d="M16 8.3v4M13 9.5l.6 2M19 9.5l-.6 2M7.3 17l2.7.5M8 21l2.5-.6M24.7 17l-2.7.5M24 21l-2.5-.6"/><path d="M13 22q1.5 1.3 3-.5 1.5 1.8 3 .5"/><path class="p" d="M14.3 18.8h3.4L16 21z"/><circle class="p" cx="12.4" cy="15.5" r="1.15"/><circle class="p" cx="19.6" cy="15.5" r="1.15"/>'],
  '🦁': ['Figurine : lion', '<path d="M16 5.7A3.1 3.1 0 0 1 21.6 7.3A3.1 3.1 0 0 1 25.4 11.7A3.1 3.1 0 0 1 26.2 17.5A3.1 3.1 0 0 1 23.8 22.7A3.1 3.1 0 0 1 18.9 25.9A3.1 3.1 0 0 1 13.1 25.9A3.1 3.1 0 0 1 8.2 22.7A3.1 3.1 0 0 1 5.8 17.5A3.1 3.1 0 0 1 6.6 11.7A3.1 3.1 0 0 1 10.4 7.3A3.1 3.1 0 0 1 16 5.7z"/><circle cx="16" cy="16.3" r="6.9"/><path class="p" d="M14.4 16.8h3.2L16 18.8z"/><path d="M13.5 20q1.3 1 2.5-.7 1.2 1.7 2.5.7"/><circle class="p" cx="13.1" cy="14.3" r="1.15"/><circle class="p" cx="18.9" cy="14.3" r="1.15"/>'],
  '🐸': ['Figurine : grenouille', '<path d="M8 13.8a3.9 3.9 0 1 1 7-3h2a3.9 3.9 0 1 1 7 3c1.3 1.3 2 2.7 2 4.4 0 4-4.3 6.8-10 6.8S6 22.2 6 18.2c0-1.7.7-3.1 2-4.4z"/><path d="M10 18.8q6 4.4 12 0"/><circle class="p" cx="11.2" cy="10.8" r="1.5"/><circle class="p" cx="20.8" cy="10.8" r="1.5"/><circle class="p" cx="15" cy="15.5" r="0.6"/><circle class="p" cx="17" cy="15.5" r="0.6"/>'],
  '🐵': ['Figurine : singe', '<path d="M8 19.5a3.5 3.5 0 1 1 .3-6.8M24 19.5a3.5 3.5 0 1 0-.3-6.8"/><circle cx="16" cy="16" r="8.9"/><path d="M16 12.6c-1.5-2-5.8-1.5-5.6 2 .1 1.5.8 2.2.8 2.9-1 4 1.8 5.3 4.8 5.3s5.8-1.3 4.8-5.3c0-.7.7-1.4.8-2.9.2-3.5-4.1-4-5.6-2z"/><path d="M13.7 19.5q2.3 1.8 4.6 0"/><circle class="p" cx="13.3" cy="15.2" r="1.15"/><circle class="p" cx="18.7" cy="15.2" r="1.15"/>'],
  '🦉': ['Figurine : chouette', '<path d="M7.5 6.2c2.5.2 4.5 1 6 2.2h5c1.5-1.2 3.5-2 6-2.2-.8 2-.6 3.7-.3 5.3V18c0 5-3.5 8-8.2 8s-8.2-3-8.2-8v-6.5c.3-1.6.5-3.3-.3-5.3z"/><circle cx="12" cy="13.8" r="3.2"/><circle cx="20" cy="13.8" r="3.2"/><path class="p" d="M14.8 16.8h2.4L16 19.5z"/><path d="M12.5 22q1.2 1.2 2.3 0M17.2 22q1.2 1.2 2.3 0"/><circle class="p" cx="12" cy="13.8" r="1.3"/><circle class="p" cx="20" cy="13.8" r="1.3"/>'],
  '🐧': ['Figurine : manchot', '<path d="M16 5.5c-5 0-7.5 3.7-7.5 8.5 0 1.8-1.7 3.7-2.3 6 1 .3 2 0 2.7-.6.7 4.2 3 6.6 7.1 6.6s6.4-2.4 7.1-6.6c.7.6 1.7.9 2.7.6-.6-2.3-2.3-4.2-2.3-6 0-4.8-2.5-8.5-7.5-8.5z"/><path d="M16 11.3c-1.5-1.7-5-1-4.7 2 .1 1.3.7 2 .6 3.3-.4 4.2 1 6.8 4.1 6.8s4.5-2.6 4.1-6.8c-.1-1.3.5-2 .6-3.3.3-3-3.2-3.7-4.7-2z"/><path class="p" d="M14.2 15.3h3.6L16 17.9z"/><circle class="p" cx="13.5" cy="13" r="1"/><circle class="p" cx="18.5" cy="13" r="1"/>'],
  '🐢': ['Figurine : tortue', '<path d="M5.5 20.5C5.5 14 9 9.5 14 9.5s8.5 4.5 8.5 11z"/><path d="M22.3 18.5c1.2-.3 1.3-1.6 1.3-2.8 0-1.6 1.1-2.7 2.4-2.7 1.5 0 2.4 1.1 2.4 2.6 0 3-2.4 4.9-5.9 4.9"/><path d="M8.5 20.5v3h3.2v-3M16.5 20.5v3h3.2v-3"/><path d="M11.5 13.5h5l1.5 3.5-1.5 3.5M11.5 13.5L10 17l1.5 3.5M10 17H6.5M18 17h3.5"/><circle class="p" cx="26" cy="15.3" r="0.8"/>'],
  '🦄': ['Figurine : licorne', '<path d="M13.5 9.5L8 4.5l2.2 7.5"/><path d="M13.5 9.5c1-1.3 2-2 3.2-2.3l.3 2.6c4.3 1 7 4.7 7 9.7 0 2.7-.6 4.8-1.5 6.5M10.2 12C9 14.5 7.5 16.5 6.5 18.7c-.7 1.7.2 3.3 1.9 3.6 1.6.3 2.6-.6 3.8-1.7 1-.9 2.2-1.2 3.6-1.2-.2 2.6-1.3 4.4-3 6.6"/><path d="M17 9.8c-.6 1.9.6 2.7 1.5 3.7s.4 2.2 1 3.2 1.5 1.6 1.2 3.3"/><circle class="p" cx="12.3" cy="14.5" r="1.1"/>'],
  '🐙': ['Figurine : pieuvre', '<path d="M8.5 18.5C7.5 16.8 7 15 7 13.5 7 9 11 5.8 16 5.8s9 3.2 9 7.7c0 1.5-.5 3.3-1.5 5"/><path d="M8.5 18.5c.3 2-.6 3.2-2.7 3.2M11.8 19.5c.3 3-.6 5.2-3 5.8M14.6 20c.1 2.6-.1 4.5-1.3 6.3M17.4 20c-.1 2.6.1 4.5 1.3 6.3M20.2 19.5c-.3 3 .6 5.2 3 5.8M23.5 18.5c-.3 2 .6 3.2 2.7 3.2"/><path d="M14.3 16.3q1.7 1.5 3.4 0"/><circle class="p" cx="12.4" cy="13.3" r="1.4"/><circle class="p" cx="19.6" cy="13.3" r="1.4"/>'],
  '🐝': ['Figurine : abeille', '<path d="M13.3 6.3C12.8 5 11.8 4.5 10.8 4.7M18.7 6.3c.5-1.3 1.5-1.8 2.5-1.6"/><circle cx="16" cy="8.8" r="3.2"/><path d="M16 12c-3.3 0-5 2.7-5 6.3 0 4 2.5 7 5 8.7 2.5-1.7 5-4.7 5-8.7 0-3.6-1.7-6.3-5-6.3z"/><path d="M11.3 16.5h9.4M11.2 20h9.6M12.8 23.5h6.4"/><path d="M12 13.5C9 9.5 4.5 10 4.5 13c0 2.8 3.5 4.5 6.6 4M20 13.5c3-4 7.5-3.5 7.5-.5 0 2.8-3.5 4.5-6.6 4"/>'],
  '🐬': ['Figurine : dauphin', '<path d="M4.8 15.2c1.2-.2 2-.6 2.7-1.5C9.7 10.7 12.5 9 16 9c.3-1.8 1.5-3.2 3.5-4 0 2 .3 3.5 1.3 5 3.5 2.3 5 6 4.7 10.2 1.6.9 2.4 2.4 2.3 4.3-1.5-.7-2.8-.8-4-.3-1 .8-2.2 1.2-3.8 1 .3-2 1.3-3.3 2.9-4.2-.3-2.7-1.7-4.7-4.4-5.4-1.5 1-2.5 2.3-4.3 2.9.1-1.3.3-2.3.8-3.3-2.8-.1-4.5 1-6.5 1.3-1.7.2-3.1-.2-3.7-1.3z"/><circle class="p" cx="11" cy="13" r="1"/>'],
  '🐱': ['Figurine : chat', '<path d="M7.5 5.5l4.7 4.2c2.5-.7 5.1-.7 7.6 0l4.7-4.2.5 10c0 5.5-4 9.5-9 9.5s-9-4-9-9.5z"/><path class="p" d="M14.5 18h3L16 19.9z"/><path d="M13.3 21.3q1.5 1 2.7-.9 1.2 1.9 2.7.9M4 17l5 1M4.5 21.5l4.7-1.3M28 17l-5 1M27.5 21.5l-4.7-1.3"/><circle class="p" cx="12.2" cy="14.8" r="1.3"/><circle class="p" cx="19.8" cy="14.8" r="1.3"/>'],
  '🧙': ['Figurine : magicien', '<path d="M8.5 13.8C11 11 12.5 7 17.5 4c-.3 2 .2 3.3 1.7 4.2-1 .2-1.5.3-1.7.8 2 1.2 4.3 3 6 4.8"/><path d="M4.5 15c7 2.8 16 2.8 23 0-1.2-1.1-2.5-1.6-4-1.7-5 1.5-10 1.5-15 0-1.5.1-2.8.6-4 1.7z"/><path d="M9 17c0 5 3.5 7.5 7 11 3.5-3.5 7-6 7-11"/><path d="M12 21.5c1.5.3 3-.3 4-1.5 1 1.2 2.5 1.8 4 1.5"/><circle class="p" cx="13.3" cy="18.6" r="1"/><circle class="p" cx="18.7" cy="18.6" r="1"/>'],
  '👸': ['Figurine : reine', '<path d="M9.5 11.5L8.5 5l4 3L16 4l3.5 4 4-3-1 6.5z"/><path d="M10.5 11.5c-1 6 1.2 10.5 5.5 10.5s6.5-4.5 5.5-10.5"/><path d="M9.5 11.5C6.5 15 8 19 6.5 22.5c1.7.8 3.3.6 4.7-.4M22.5 11.5c3 3.5 1.5 7.5 3 11-1.7.8-3.3.6-4.7-.4"/><path d="M13.7 18.5q2.3 1.8 4.6 0M11.5 24.7q4.5 2.6 9 0"/><circle class="p" cx="13.3" cy="15.3" r="1"/><circle class="p" cx="18.7" cy="15.3" r="1"/>'],
  '🛡️': ['Figurine : chevalier', '<path d="M16 6.5c-5 0-8 3.3-8 8V22l8 4.5 8-4.5v-7.5c0-4.7-3-8-8-8z"/><path d="M8 14.5l8 2 8-2M8 18.5l8 1.8 8-1.8"/><path class="p" d="M10 16.3l4.7 1.2v1.2L10 17.6zM22 16.3l-4.7 1.2v1.2l4.7-1.1z"/><path d="M16 20.3v6M12.5 21.8v1.5M19.5 21.8v1.5"/><path d="M16 6.5C16.3 4 18.5 2.7 21 3.2c2.5.5 4.3 2 5 4.3-2-1-3.7-1-5.5-.2"/>'],
  '🏴‍☠️': ['Figurine : pirate', '<path d="M4.5 13C7 7.5 11 5 16 5s9 2.5 11.5 8c-7.5-2.6-15.5-2.6-23 0z"/><path d="M8.5 12v4.5c0 5.3 3 9 7.5 9s7.5-3.7 7.5-9V12"/><path d="M8.7 13l14.8 6.2"/><path class="p" d="M17.5 15.3l5 2.1c-.2 2-1.3 3-2.7 2.7-1.5-.3-2.4-2-2.3-4.8z"/><path d="M13 21.8q3 1.7 5.5-.3"/><circle class="p" cx="12.7" cy="17.5" r="1.2"/><circle class="p" cx="16" cy="8.8" r="1.5"/>'],
  '🕵️': ['Figurine : détective', '<path d="M9.5 12.5l1-5.5c.3-1.5 1.7-1.8 3-1.2l2.5 1 2.5-1c1.3-.6 2.7-.3 3 1.2l1 5.5"/><path d="M4.5 13.5c7 2 16 2 23 0-1.3-1-2.9-1.4-5-1-4.3.8-8.7.8-13 0-2.1-.4-3.7 0-5 1z"/><path d="M9 15.5c0 6 2.7 10 7 10s7-4 7-10"/><circle cx="19.3" cy="18" r="2.7"/><path d="M21 20.2l1.5 4.3"/><path class="p" d="M16 21.3c-1.3-.9-3-.3-4 .9 1.5.6 3 .5 4-.2 1 .7 2.5.8 4 .2-1-1.2-2.7-1.8-4-.9z"/><circle class="p" cx="12.7" cy="18" r="1.1"/><circle class="p" cx="19.3" cy="18" r="0.9"/>'],
  '🧑‍🚀': ['Figurine : astronaute', '<circle cx="16" cy="15" r="9.5"/><path d="M10 14.5c0-3 2.5-4.5 6-4.5s6 1.5 6 4.5-2.5 5-6 5-6-2-6-5z"/><path d="M9.5 22l-1.5 4.5h16L22.5 22"/><path d="M6.5 13H4.8v4h1.7M25.5 13h1.7v4h-1.7"/><path d="M12.5 14.3c.1-1 .8-1.6 1.9-1.8"/><path class="p" d="M19.3 14.2l.6 1.3 1.3.1-1 .9.3 1.3-1.2-.7-1.2.7.3-1.3-1-.9 1.3-.1z" transform="translate(-1 -1.2)"/>'],
  '🤖': ['Figurine : robot', '<rect x="8" y="10" width="16" height="12.5" rx="3.5"/><path d="M16 10V6.5M8 14H5.5v4.5H8M24 14h2.5v4.5H24M12.5 22.5v3.5h7v-3.5"/><path d="M12.5 19.3h7M14.8 18.5v1.6M17.2 18.5v1.6"/><circle class="p" cx="16" cy="5.3" r="1.5"/><circle class="p" cx="12.5" cy="14.8" r="1.5"/><circle class="p" cx="19.5" cy="14.8" r="1.5"/>'],
  '👻': ['Figurine : fantôme', '<path d="M16 5c-5 0-8.3 3.7-8.3 9v12l2.8-2 2.7 2.2L16 24l2.8 2.2 2.7-2.2 2.8 2V14c0-5.3-3.3-9-8.3-9z"/><path d="M11 20l5 1.2 5-1.2v-4.7l-5 1.2-5-1.2zM16 16.5v4.7"/><circle class="p" cx="13" cy="11.7" r="1.3"/><circle class="p" cx="19" cy="11.7" r="1.3"/>']
};
const AV339 = Object.keys(FIG422);
/* dessin d'une figurine (« a » = valeur enregistrée) ; un emoji inconnu est montré tel quel */
const fig422 = a => { const f = Object.prototype.hasOwnProperty.call(FIG422, a) && FIG422[a]; return f ? `<svg class="fig422" viewBox="0 0 32 32" aria-hidden="true" focusable="false">${f[1]}</svg>` : esc(a); };
/* pictogrammes au trait : qui utilise l'appareil, mode d'utilisation */
const PICTO422 = {
  me: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.5-4.5 3.3-7 7.5-7s7 2.5 7.5 7"/>',
  family: '<circle cx="7.5" cy="7" r="3"/><circle cx="16.5" cy="7" r="3"/><circle cx="12" cy="14.5" r="2.2"/><path d="M2.5 19c0-4 1.5-6.5 5-6.5M21.5 19c0-4-1.5-6.5-5-6.5M8 21c.3-2 1.7-3.3 4-3.3s3.7 1.3 4 3.3"/>',
  kid: '<circle cx="12" cy="12.5" r="8"/><path d="M12 4.5c-.5-1.5.5-2.5 2-2.3M9 15q3 2.6 6 0"/><path d="M9.2 11.5h.01M14.8 11.5h.01" stroke-width="2.6"/>',
  full: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
  simple: '<path d="M12 6.5C10 5 7 4.5 3.5 4.5v13.5c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2V4.5C17 4.5 14 5 12 6.5zM12 6.5V20"/>'
};
const picto422 = k => `<span class="pic422"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${PICTO422[k]}</svg></span>`;
const FAM339 = {
  get prof() { try { const p = JSON.parse(localStorage.getItem('scanly_prof339') || '{}'); return p && typeof p === 'object' ? p : {}; } catch (e) { return {}; } },
  set prof(v) { localStorage.setItem('scanly_prof339', JSON.stringify(v)); try { SY.dirty = true; } catch (e) {} },
  get on() { return V27.readers.length > 1; },
  get who() { let w = ''; try { w = localStorage.getItem('scanly_who339') || ''; } catch (e) {} return V27.readers.includes(w) ? w : V27.me; },
  set who(v) { try { if (!v || v === V27.me) localStorage.removeItem('scanly_who339'); else localStorage.setItem('scanly_who339', v); } catch (e) {} },
  av(n) { const p = this.prof[n]; if (p && p.av) return p.av; const i = Math.max(0, V27.readers.indexOf(n)); return AV339[i % AV339.length]; },
  kid(n) { const p = this.prof[n]; return !!(p && p.kid); },
  main() { return FAM339.who === V27.me; }
};
const who339 = () => FAM339.who;
const avH339 = n => `<span class="av339" aria-hidden="true">${fig422(FAM339.av(n))}</span>`;

/* ---------- Lectures par personne ---------- */
{ const g27 = V27.goal; V27.goal = function (year, reader) { return g27.call(V27, year, reader || who339()); }; }
/* V4.19 : note, citations et relectures propres à chaque lecteur. Lecteur principal = champs habituels du livre (rating,
   quotes338, reads338) ; les autres = b.perso419 = {nom: {rating, quotes338, reads338}} (mêmes formes). Champ à part, et non dans
   readers27 : un appareil resté sur une ancienne version recopie perso419 sans y toucher, alors qu'il réécrit readers27. */
const PK419 = ['rating', 'quotes338', 'reads338', 'carte433'];   // carte433 (V4.33) : humeur et citations choisies
const plein419 = v => Array.isArray(v) ? v.length > 0 : !!v;
const perso419 = (b, P) => (b.__v339 || !P || P === V27.me ? b : (b.perso419 || {})[P] || {});
const note419 = (b, P) => +perso419(b, P || (b.__v339 ? '' : who339())).rating || 0;
/* écrit {rating, quotes338, reads338} (ceux présents dans « o ») pour P ; une valeur vide est retirée */
function setPerso419(b, P, o) {
  const main = !P || P === V27.me, x = main ? b : Object.assign({}, (b.perso419 || {})[P]);
  PK419.forEach(k => { if (!(k in o)) return; if (plein419(o[k]) || (main && k === 'rating')) x[k] = o[k]; else delete x[k]; });
  if (main) return;
  const A = Object.assign({}, b.perso419); if (Object.keys(x).length) A[P] = x; else delete A[P];
  if (Object.keys(A).length) b.perso419 = A; else delete b.perso419;
}
/* vue du livre pour le lecteur actif (le livre lui-même pour le lecteur principal) */
const vue419 = b => (!b || b.__v339 || !FAM339.on || FAM339.main() ? b : view339(b, who339()));
/* vue d'un livre pour le lecteur P : les champs de lecture habituels portent ceux de P */
function view339(b, P) {
  const r = (b.readers27 || {})[P] || {}, v = Object.assign({}, b, {__v339: P, readDate: r.date || '', page: r.page ?? null, readStart: r.start || null});
  if (b.status === 'Prêté') v.prevStatus = r.status || 'À lire'; else v.status = r.status || 'À lire';
  const p = perso419(b, P); PK419.forEach(k => { if (Array.isArray(p[k])) v[k] = p[k].map(x => Object.assign({}, x)); else if (p[k]) v[k] = p[k]; else delete v[k]; });
  return v;
}
function back339(b, P, v) {
  const st = v.status === 'Prêté' ? (v.prevStatus || 'À lire') : (v.status || 'À lire');
  const R = Object.assign({}, b.readers27 || {}), e = {status: st, date: v.readDate || '', page: v.page ?? null};
  if (v.readStart) e.start = v.readStart;
  if (st === 'À lire' && !e.date && !e.page && !e.start) delete R[P]; else R[P] = e;
  setPerso419(b, P, Object.fromEntries(PK419.map(k => [k, v[k]])));
  /* les autres champs (médiathèque, exemplaire V3.38…) restent ceux du livre */
  const own = new Set(['__v339', 'status', 'prevStatus', 'readDate', 'page', 'readStart', 'readers27', 'perso419', ...PK419]);
  Object.keys(v).forEach(k => { if (!own.has(k)) b[k] = v[k]; }); Object.keys(b).forEach(k => { if (!own.has(k) && !(k in v)) delete b[k]; });
  if (Object.keys(R).length) b.readers27 = R; else delete b.readers27;
}
const stOf339 = (b, P) => readOf27(b, P).status;
/* « les livres de P » : lui appartiennent, ou il les lit / les a lus */
const mine339 = (b, P) => b.own339 === P || (!b.wish && stOf339(b, P) !== 'À lire');

/* appelées par card327 / act327 / reads327 (js/87_v327.js) */
function card339(b) {
    if (!FAM339.on || !b || b.wish) return cardBase327(b);
    const P = who339(), html = cardBase327(P === V27.me ? b : view339(b, P));
    const head = html.replace(/<b>[^<]*<\/b>/, `<b class="rd339">${avH339(P)}<span data-no-i18n>${esc(P)}</span></b>`);
    const own = b.own339 && V27.readers.includes(b.own339) ? `<p class="hint own339">${esc(t339('Appartient à'))} ${avH339(b.own339)}<span data-no-i18n>${esc(b.own339)}</span></p>` : '';
    const row = `<div class="fam339" role="group" aria-label="${esc(t339('Lectures de la famille'))}">${V27.readers.filter(n => n !== P).map(n => { const s = stOf339(b, n);
      return `<button type="button" class="famb339 s-${s === 'Lu' ? 'lu' : s === 'En cours' ? 'cours' : 'alire'}" data-who339="${esc(n)}" title="${esc(t339('Lire pour'))} ${esc(n)}">${avH339(n)}<span class="n339" data-no-i18n>${esc(n)}</span><small>${s === 'Lu' ? '✓ ' + esc(t339('Lu')) : s === 'En cours' ? I424('book') + ' ' + esc(t339('En cours')) : '—'}${note419(b, n) ? ` <span class="nt419" role="img" aria-label="${note419(b, n)}/5">${'★'.repeat(note419(b, n))}</span>` : ''}</small></button>`; }).join('')}</div>${own}`;
    const i = head.indexOf('<dl class="rd327-info">'), j = i >= 0 ? i : head.lastIndexOf('</section>');
    return head.slice(0, j) + row + head.slice(j);
}
function act339(b, fn) { const P = who339(); if (!FAM339.on || P === V27.me) return actBase327(b, fn);
  return actBase327(b, x => { const v = view339(x, P); fn(v); back339(x, P, v); }); }
function reads339() {
    const P = who339(), v = $('#v-reads');
    if (FAM339.on && P !== V27.me) { const real = books; FAM339.real = real; books = real.map(b => view339(b, P)); try { readsBase327(); } finally { books = real; FAM339.real = null; } }   // V3.45 : FAM339.real = vrais livres (défi familial)
    else readsBase327();
    if (v && v.classList.contains('on') && FAM339.on && !v.querySelector('.rv339')) {
      const h = v.querySelector('.rv327-head'); if (h) h.insertAdjacentHTML('afterend', `<div class="rv339" role="radiogroup" aria-label="${esc(t339('Qui lit ?'))}">${V27.readers.map(n =>
        `<button type="button" class="rvb339${n === P ? ' on' : ''}" role="radio" aria-checked="${n === P}" data-who339="${esc(n)}">${avH339(n)}<span data-no-i18n>${esc(n)}</span></button>`).join('')}</div>`); }
}
/* « Mes lectures » d'un autre lecteur : les gestes écrivent dans ses lectures */
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t || !t.closest('#v-reads')) return;
  const P = who339(); if (!FAM339.on || P === V27.me) return;
  const dn = t.closest('[data-done327]'), ok = t.closest('#rvGoalOk327'), pile = t.closest('#rvPile327');
  if (!dn && !ok && !pile) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (dn) { const b = books.find(x => x.id === dn.dataset.done327); if (!b) return; const v = view339(b, P); done327(v); back339(b, P, v); await saveBook(b);
    try { renderAll(); } catch (er) {} reads327(); toast(t339('Bravo ! Livre terminé') + ' : ' + dispTitle(b), 2500); return; }
  if (ok) { const G = V27.goals, n = parseInt($('#rvGoalIn327').value) || 0, k = RD327.year + '|' + P; if (n > 0) G[k] = n; else delete G[k]; V27.goals = G; RD327.goalEdit = false; reads327(); return; }
  if (pile) { F.who339 = P; F.whoSt339 = 'À lire'; setView('cat'); renderAll(); }
}, true);
document.addEventListener('change', async e => {
  const t = e.target; if (!t || !t.dataset || !t.dataset.pg327 || !t.closest('#v-reads')) return;
  const P = who339(); if (!FAM339.on || P === V27.me) return; e.stopImmediatePropagation();
  const b = books.find(x => x.id === t.dataset.pg327); if (!b) return; const v = view339(b, P), n = Math.max(0, parseInt(t.value) || 0);
  if (n && b.pages && n >= Number(b.pages) && await ask312(t339('Dernière page atteinte : marquer ce livre comme « Lu » ?'))) done327(v);
  else { v.page = n || null; if (n && v.status === 'À lire') { v.status = 'En cours'; if (!v.readStart) v.readStart = today(); } }
  back339(b, P, v); await saveBook(b); reads327();
}, true);

/* ---------- Changer de lecteur ---------- */
async function setWho339(n, quiet) {
  if (!V27.readers.includes(n) || n === who339()) return false;
  const kidNow = typeof kid337 === 'function' && kid337();
  /* V4.91 : passer d'un enfant à un autre est libre ; quitter un profil enfant ou mineur demande le code parent (avant : seulement en mode enfant) */
  if ((kidNow ? modeOf342(n) !== 'kid' : brut491() && !min491(n)) && !(await parent337('Changer de lecteur', true))) return false;
  if (min491(n)) MODE337.until = 0;
  FAM339.who = n;
  /* V3.42 : âge et mode suivent le profil choisi (js/101_v342.js : enfant → mode enfant, code créé s'il manque ; 11–14 ans → simple) */
  if (typeof mode342 === 'function') await mode342(n, {sw: true});
  head339();
  try { renderAll(); } catch (e) {}
  try { reads327(); } catch (e) {}
  if ($('#drawer') && $('#drawer').classList.contains('on') && NAV.cur) { const d = $('#dBody'), sc = d ? d.scrollTop : 0; openBook(NAV.cur, false, true); const d2 = $('#dBody'); if (d2) d2.scrollTop = sc; }
  if (!quiet) toast(`${t339('Lecteur actif')} : ${n}`, 2200);
  /* V4.14 : profil sans âge après un profil mineur : l'appareil garderait l'âge du mineur (IA coupée) sans le dire → on demande l'âge.
     Monter de tranche passe par le code parent ou une confirmation (up340) ; sans réponse, rien n'est débloqué. */
  if (!FAM339.prof[n]?.age && !FAM339.kid(n) && typeof minor340 === 'function' && minor340()) setTimeout(() => ask340(true), 60);
  return true;
}
function head339() {
  const help = document.getElementById('hHelp41'); let c = document.getElementById('who339');
  if (!FAM339.on || !help || !help.parentElement) { if (c) c.remove(); return; }
  if (!c) { c = document.createElement('button'); c.type = 'button'; c.id = 'who339'; c.className = 'hbtn who339b'; help.parentElement.insertBefore(c, help); }
  const n = who339(); c.innerHTML = `${avH339(n)}<span class="lb" data-no-i18n>${esc(n)}</span>`;
  const l = `${t339('Qui lit ?')} ${n}`; c.title = l; c.setAttribute('aria-label', l);
}
function sheet339() {
  const P = who339();
  openModal(`<div class="dhead"><h3>${esc(t339('Qui lit ?'))}</h3><button class="x" data-close aria-label="${esc(t339('Fermer'))}">×</button></div><div class="mbody">
    <div class="who339g" role="radiogroup" aria-label="${esc(t339('Qui lit ?'))}">${V27.readers.map(n => `<button type="button" class="whob339${n === P ? ' on' : ''}" role="radio" aria-checked="${n === P}" data-who339="${esc(n)}"><span class="av339 big" aria-hidden="true">${fig422(FAM339.av(n))}</span><b data-no-i18n>${esc(n)}</b>${FAM339.kid(n) ? `<small>${esc(t339('enfant'))}</small>` : ''}</button>`).join('')}</div>
    <div class="btns"><button type="button" class="btn s" id="whoBooks339">${I424('books')} ${esc(t339('Les livres de'))} <span data-no-i18n>${esc(P)}</span></button><button type="button" class="btn s" id="whoSet339">${I424('gear')} ${esc(t339('Gérer la famille'))}</button></div>
    <p class="hint">${esc(t339('Le lecteur choisi est propre à cet appareil. « Ma lecture », « Mes lectures » et l’objectif de l’année suivent ce lecteur.'))}</p></div>`, 'sm');
}
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t) return;
  if (t.closest('#who339')) { e.preventDefault(); return sheet339(); }
  const w = t.closest('[data-who339]');
  if (w) { e.preventDefault(); const inSheet = !!w.closest('.who339g'); const ok = await setWho339(w.dataset.who339, !inSheet);
    if (inSheet && (ok || w.dataset.who339 === who339())) closeModal(); return; }
  if (t.closest('#whoBooks339')) { const P = who339(); closeModal(); F.who339 = P; F.whoSt339 = ''; setView('cat'); try { renderAll(); } catch (er) {} return; }
  if (t.closest('#whoSet339')) { closeModal(); if (typeof kid337 === 'function' && kid337() && !(await parent337('Gérer la famille'))) return; openSettings(); setTimeout(() => { const d = $('#pFam339')?.closest('details'); if (d) d.open = true; $('#pFam339')?.scrollIntoView({block: 'center'}); }, 300); }
});

/* ---------- Filtre « Les livres de … » ---------- */
/* appelées par passF et openFilters19 (js/09_v227.js) */
function pass339(b) { const P = F.who339; if (!P || !V27.readers.includes(P)) return true;
  return F.whoSt339 ? !b.wish && stOf339(b, P) === F.whoSt339 : mine339(b, P); }
function filters339(panel, apply) {
    if (!FAM339.on) return;
    const d = document.createElement('details'); d.open = !!F.who339;
    d.innerHTML = `<summary>${esc(t339('Famille'))}</summary><label class="l" for="filterWho339">${esc(t339('Les livres de'))}</label><select class="fld" id="filterWho339" data-no-i18n><option value="">${esc(t339('Toute la famille'))}</option>${V27.readers.map(n => `<option value="${esc(n)}" ${n === F.who339 ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select><p class="hint">${esc(t339('Livres qui lui appartiennent, ou qu’il ou elle lit ou a lus.'))}</p>`;
    const last = panel.querySelector('details:last-of-type'); (last || panel).after(d);
    const reset = $('#filterReset19'); if (reset) reset.addEventListener('click', () => { const s = $('#filterWho339'); if (s) s.value = ''; });
    const orig = apply.onclick; apply.onclick = function () { F.who339 = $('#filterWho339')?.value || ''; F.whoSt339 = ''; return orig.apply(this, arguments); };
}
document.addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('#filterClear19')) { F.who339 = ''; F.whoSt339 = ''; } }, true);

/* ---------- Fiche (formulaire) : avatars + « Appartient à » ---------- */
ficheApres(function (idOrBook, isNew = false) {
  if (!FAM339.on) return; const b = isNew ? idOrBook : books.find(x => x.id === idOrBook); if (!b || b.wish) return;
  const sec = $('#dBody details[data-sec="reading27"] .fsec20-body'); if (!sec || $('#eOwn339')) return;
  sec.querySelectorAll('.fsub20 .g3 > div:first-child > label.l[data-no-i18n]').forEach(l => { if (!l.querySelector('.av339')) l.insertAdjacentHTML('afterbegin', avH339(l.textContent.trim()) + ' '); });
  const w = document.createElement('div'); w.className = 'own339f';
  w.innerHTML = `<label class="l" for="eOwn339">${esc(t339('Appartient à'))}</label><select class="fld" id="eOwn339" data-no-i18n><option value="">${esc(t339('Toute la famille'))}</option>${V27.readers.map(n => `<option value="${esc(n)}" ${n === b.own339 ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  sec.appendChild(w);
  w.querySelector('select').addEventListener('change', () => { try { bookDirty = true; } catch (e) {} });
  const save = $('#bSave'); if (!save) return; const orig = save.onclick;
  save.onclick = function () { const v = $('#eOwn339') ? $('#eOwn339').value : ''; if (v) b.own339 = v; else delete b.own339; return orig ? orig.apply(this, arguments) : undefined; };
});

/* ---------- Paramètres › Bibliothèque › Famille ---------- */
function fam339() {
  const w = document.createElement('div'); w.id = 'pFam339'; w.className = 'p339';
  const R = V27.readers;
  w.innerHTML = `<p class="hint">${esc(t339('Chaque lecteur a son avatar, ses lectures, son objectif et son bilan. Le premier est le lecteur principal. Indiquez l’âge de chacun : moins de 18 ans, pas d’IA ; 11 à 14 ans, mode simple ; moins de 11 ans (ou « enfant » coché), mode enfant protégé par le code parent.'))}</p>
    <div class="fam339l">${R.map((n, i) => `<div class="famr339" data-n339="${esc(n)}">
      <button type="button" class="avb339" data-avb339="${i}" aria-label="${esc(t339('Choisir l’avatar de'))} ${esc(n)}" aria-expanded="false">${fig422(FAM339.av(n))}</button>
      <input class="fld" data-nm339="${i}" value="${esc(n)}" maxlength="40" aria-label="${esc(t339('Prénom'))}" data-no-i18n>${typeof ageSel342 === 'function' ? ageSel342(n, i) : ''}
      ${i === 0 ? `<span class="hint main339">${esc(t339('principal'))}</span>` : `<label class="kid339"><input type="checkbox" data-kid339="${i}" ${FAM339.kid(n) ? 'checked' : ''}> ${esc(t339('enfant'))}</label><button type="button" class="btn s sm" data-rm339="${i}" aria-label="${esc(t339('Retirer'))} ${esc(n)}">✕</button>`}
      <div class="avg339" hidden>${AV339.map(a => `<button type="button" data-av339="${a}" aria-pressed="${a === FAM339.av(n)}" aria-label="${esc(t339(FIG422[a][0]))}">${fig422(a)}</button>`).join('')}</div></div>`).join('')}</div>
    <div class="add339"><input class="fld" id="famNew339" maxlength="40" placeholder="${esc(t339('Prénom du nouveau lecteur'))}" aria-label="${esc(t339('Prénom du nouveau lecteur'))}" data-no-i18n><button type="button" class="btn p" id="famAdd339">＋ ${esc(t339('Ajouter'))}</button></div>
    <p class="hint" id="famMsg339" role="status"></p>${typeof reprise419 === 'function' ? reprise419() : ''}${ouvReglage491()}`;
  return w;
}
function refam339() { const o = $('#pFam339'); if (!o) return; const n = fam339(); o.replaceWith(n); const i = $('#pReaders27'); if (i) i.value = V27.readers.join(', '); head339(); }
async function rename339(oldN, newN) {
  const R = V27.readers, i = R.indexOf(oldN); if (i < 0) return;
  R[i] = newN; V27.readers = R;
  const P = FAM339.prof; if (P[oldN]) { P[newN] = P[oldN]; delete P[oldN]; FAM339.prof = P; }
  const G = V27.goals, G2 = {}; Object.keys(G).forEach(k => { const [y, r] = k.split('|'); G2[r === oldN ? y + '|' + newN : k] = G[k]; }); V27.goals = G2;
  try { if (localStorage.getItem('scanly_who339') === oldN) localStorage.setItem('scanly_who339', newN); } catch (e) {}
  if (F.who339 === oldN) F.who339 = newN; if (F.reader27 === oldN) F.reader27 = newN;
  ouvRenomme491(oldN, newN);
  const L = [];
  tous491('books').forEach(b => { let ch = false;
    if (b.readers27 && b.readers27[oldN]) { const r = Object.assign({}, b.readers27); r[newN] = r[oldN]; delete r[oldN]; b.readers27 = r; ch = true; }
    if (b.perso419 && b.perso419[oldN]) { const r = Object.assign({}, b.perso419); r[newN] = r[oldN]; delete r[oldN]; b.perso419 = r; ch = true; }
    if (b.own339 === oldN) { b.own339 = newN; ch = true; }
    if (ch) { b.updatedAt = Date.now(); L.push(b); } });
  if (L.length) await DB.putMany('books', L);
}
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t || !t.closest('#pFam339')) return;
  const msg = $('#famMsg339');
  const ab = t.closest('[data-avb339]'); if (ab) { const g = ab.parentElement.querySelector('.avg339'); g.hidden = !g.hidden; ab.setAttribute('aria-expanded', String(!g.hidden)); return; }
  const av = t.closest('[data-av339]'); if (av) { const n = av.closest('[data-n339]').dataset.n339, P = FAM339.prof; P[n] = Object.assign({}, P[n], {av: av.dataset.av339}); FAM339.prof = P; refam339(); try { renderAll(); } catch (er) {} return; }
  const rm = t.closest('[data-rm339]'); if (rm) { const n = rm.closest('[data-n339]').dataset.n339;
    if (!(await ask312(t339('Retirer ce lecteur de la famille ?') + ' ' + n + '\n' + t339('Ses lectures restent dans les fiches : le rajouter plus tard les retrouve.')))) return;
    V27.readers = V27.readers.filter(x => x !== n); if (localStorage.getItem('scanly_who339') === n) FAM339.who = ''; if (F.who339 === n) F.who339 = '';
    refam339(); try { renderAll(); } catch (er) {} toast(t339('Lecteur retiré'), 2200); return; }
  if (t.closest('#famAdd339')) { const inp = $('#famNew339'), n = String(inp.value || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    if (!n) { msg.textContent = t339('Indiquez un prénom.'); inp.focus(); return; }
    if (V27.readers.some(x => x.toLowerCase() === n.toLowerCase())) { msg.textContent = t339('Ce prénom est déjà dans la famille.'); return; }
    const R = V27.readers, P = FAM339.prof; R.push(n); V27.readers = R;
    if (!P[n]) { const used = new Set(R.map(x => FAM339.av(x))); P[n] = {av: AV339.find(a => !used.has(a)) || AV339[R.length % AV339.length]}; FAM339.prof = P; }
    refam339(); try { renderAll(); } catch (er) {} toast(`${n} ${t339('ajouté à la famille')}`, 2500); setTimeout(() => $('#famNew339')?.focus(), 50); }
});
document.addEventListener('change', async e => {
  const t = e.target; if (!t || !t.closest || !t.closest('#pFam339')) return;
  if (t.dataset.kid339 != null) { const n = t.closest('[data-n339]').dataset.n339, P = FAM339.prof; P[n] = Object.assign({}, P[n], {kid: t.checked}); if (!t.checked) delete P[n].kid; FAM339.prof = P; return; }
  if (t.dataset.nm339 != null) { const oldN = t.closest('[data-n339]').dataset.n339, n = String(t.value || '').trim().replace(/\s+/g, ' ').slice(0, 40), msg = $('#famMsg339');
    if (!n || n === oldN) { t.value = oldN; return; }
    if (V27.readers.some(x => x !== oldN && x.toLowerCase() === n.toLowerCase())) { msg.textContent = t339('Ce prénom est déjà dans la famille.'); t.value = oldN; return; }
    await rename339(oldN, n); refam339(); try { renderAll(); } catch (er) {} toast(t339('Prénom modifié : lectures et objectifs suivent'), 2500); }
});
document.addEventListener('keydown', e => { const t = e.target; if (e.key === 'Enter' && t && t.id === 'famNew339') { e.preventDefault(); $('#famAdd339')?.click(); } });
/* appelée par la section « Lecteurs de la famille » des Paramètres (js/09_v227.js) */
function settings339() { const i = $('#pReaders27'); if (!i || $('#pFam339')) return; i.classList.add('h339');
  const h = i.previousElementSibling; if (h && h.classList.contains('hint')) h.classList.add('h339'); i.after(fam339()); }
/* le champ texte d'origine (caché) reste utilisable : on suit ses changements */
document.addEventListener('change', e => { if (e.target && e.target.id === 'pReaders27') setTimeout(() => { refam339(); head339(); }, 0); });

/* ---------- Tableau de bord : avatars sur les objectifs ---------- */
/* appelée par le tableau de bord (js/09_v227.js) */
function dash339() { if (FAM339.on) $$('#v-dash .goal27 > div:first-child > b').forEach(b => { const n = b.textContent.trim(); if (V27.readers.includes(n) && !b.querySelector('.av339')) b.insertAdjacentHTML('afterbegin', avH339(n) + ' '); }); }

/* ---------- Styles ---------- */
(function css339() { if (document.getElementById('css339')) return; const st = document.createElement('style'); st.id = 'css339';
  st.textContent = `
.av339,.avb339,.avg339 button{background:var(--navy);color:var(--gold);box-shadow:inset 0 0 0 1px rgba(212,175,124,.6)}
.fig422{display:block;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}.fig422 .p{fill:currentColor;stroke:none}
.pic422{display:inline-flex;align-items:center;justify-content:center;width:2.25rem;height:2.25rem;border-radius:10px;background:var(--navy);color:var(--gold);flex:none}.pic422 .ico{width:1.375rem;height:1.375rem}
.av339{display:inline-flex;align-items:center;justify-content:center;width:1.75em;height:1.75em;border-radius:50%;overflow:hidden;line-height:1;font-size:1rem;vertical-align:middle;flex:none}
.av339.big{width:3.5rem;height:3.5rem;font-size:1.6rem}
.who339b .av339{width:2rem;height:2rem}.famb339 .av339,.rvb339 .av339{width:2.125rem;height:2.125rem}
.who339b{gap:6px;min-width:44px;min-height:44px;padding:0 10px}.who339b .lb{max-width:7em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media (max-width:520px){.who339b .lb{display:none}.who339b{padding:0 4px}}
.who339g{display:grid;grid-template-columns:repeat(auto-fill,minmax(6.5rem,1fr));gap:10px;margin-bottom:12px}
.whob339{display:flex;flex-direction:column;align-items:center;gap:4px;min-height:44px;padding:12px 6px;border:1px solid var(--line);border-radius:14px;background:transparent;color:inherit;font:inherit;cursor:pointer}
.whob339 b{font-size:.9375rem;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.whob339 small{opacity:.75;font-size:.75rem}
.whob339.on{border-color:var(--gold,#c9a24a);box-shadow:inset 0 0 0 2px var(--gold,#c9a24a)}
.rd339{display:inline-flex;align-items:center;gap:6px}
.fam339{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}
.famb339{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:4px 10px 4px 4px;border:1px solid var(--line);border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:.8125rem;cursor:pointer}
.famb339 .n339{font-weight:600}.famb339 small{opacity:.8;font-size:.75rem}.famb339.s-lu{border-color:rgba(46,160,90,.6)}.famb339.s-cours{border-color:rgba(201,162,74,.7)}
.own339{margin:4px 0 0}
.rv339{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
.rvb339{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:4px 14px 4px 4px;border:1px solid var(--line);border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:.875rem;font-weight:600;cursor:pointer}
.rvb339.on{border-color:var(--gold,#c9a24a);box-shadow:inset 0 0 0 2px var(--gold,#c9a24a)}
.h339{display:none!important}
.p339 .fam339l{display:grid;gap:8px;margin:8px 0}
.famr339{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.famr339 .fld{flex:1;min-width:8rem;margin:0}
.avb339{width:48px;height:48px;padding:0;border-radius:50%;border:0;overflow:hidden;font-size:1.4rem;cursor:pointer;flex:none}
.kid339{display:inline-flex;align-items:center;gap:4px;font-size:.8125rem;min-height:44px}.main339{font-size:.75rem;margin:0}
.avg339{display:grid;grid-template-columns:repeat(8,48px);gap:10px;width:100%;padding:6px 3px 10px}.avg339[hidden]{display:none}
.avg339 button{width:48px;height:48px;padding:0;border:0;border-radius:50%;font-size:1.4rem;cursor:pointer}
.avg339 button[aria-pressed="true"]{outline:3px solid var(--gold);outline-offset:2px}
@media (max-width:520px){.avg339{grid-template-columns:repeat(auto-fill,48px);justify-content:space-between}}
.add339{display:flex;gap:8px;flex-wrap:wrap}.add339 .fld{flex:1;min-width:10rem;margin:0}
.own339f{margin-top:8px}`;
  document.head.appendChild(st); })();

head339();
document.addEventListener('DOMContentLoaded', () => setTimeout(head339, 0));
/* mode enfant (V3.37) : head337 recrée ses boutons ; on garde la pastille à sa place */
if (typeof MODE337 !== 'undefined') { const ap = MODE337.apply; MODE337.apply = function () { const r = ap.apply(this, arguments); try { head339(); } catch (e) {} return r; }; }
/* synchronisation : les lecteurs peuvent changer depuis un autre appareil */
setInterval(() => { if (!document.hidden) { const c = $('#who339'); if (!!c !== FAM339.on || (c && !c.textContent.includes(who339()))) head339(); } }, 5000);

/* ---------- Aide « ? » et visite guidée ---------- */
if (typeof sujet51 === 'function') sujet51('read', {k339: true, v: ['3.39', '4.22'], t: 'Profils de la famille', s: 'Un avatar, des lectures et un objectif par personne',
  kw: 'famille profil profils lecteur lecteurs avatar figurine dessin animal personnage enfant parent qui lit objectif personne livres de lea filtre appartient',
  steps: [
    {x: 'Paramètres › « Famille et âge » : ajoutez chaque lecteur, choisissez son avatar et son âge, renommez-le (ses lectures et son objectif suivent). Un profil enfant passe l’appareil en mode enfant quand on le choisit.',
      prep: async () => { if (typeof openSettings !== 'function' || (typeof kid337 === 'function' && kid337())) return; openSettings(); if (typeof H51 !== 'undefined') H51.modal = true; await new Promise(r => setTimeout(r, 400));
        const d = $('#pFam339')?.closest('details'); if (d) d.open = true; $('#pFam339')?.scrollIntoView({block: 'center'}); await new Promise(r => setTimeout(r, 250)); }, sel: ['#pFam339', '#mbox']},
    {x: 'Touchez le médaillon à gauche d’un prénom pour changer de figurine : 24 dessins dorés, 16 animaux et 8 personnages d’histoires. Votre choix actuel est entouré.', sel: ['#pFam339 .avb339', '#pFam339', '#mbox']},
    {x: '« Qui lit ? » : touchez l’avatar en haut de l’écran, ou en tête de « Mes lectures ». La carte « Ma lecture » de la fiche, « Mes lectures », l’objectif de l’année et le bilan suivent alors ce lecteur.', sel: ['#who339', '#hHelp41']},
    {x: 'Dans la fiche d’un livre, la rangée « Famille » montre où en est chacun ; toucher un avatar lit pour cette personne. « Modifier la fiche » propose aussi « Appartient à ».', sel: ['#rd327', '#dBody']},
    {x: 'Filtres › Famille › « Les livres de … » : les livres qui appartiennent à une personne, ou qu’elle lit ou a lus. Dans la fenêtre « Qui lit ? », le bouton « Les livres de … » y mène directement.', sel: ['#filtersOpen19', '#viewCompact19', '#hHelp41']}]});
if (typeof visite41 === 'function') visite41(function (S) {
  if (S.some(x => x && x.s339)) return S;
  const i = S.findIndex(x => x && x.s327);
  S.splice(i >= 0 ? i + 1 : Math.max(0, S.length - 1), 0, {s339: true, t: 'Qui lit ?', sel: ['#who339', '#tabs29 [data-tab="reads"]', '#hHelp41'],
    x: 'À plusieurs à la maison ? Paramètres › « Famille et âge » donne à chacun son avatar, ses lectures et son objectif. L’avatar en haut choisit qui lit.'});
  return S;
});
