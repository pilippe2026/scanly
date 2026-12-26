/* =====================================================================
   SCANIBOOK V3.47 – COUVERTURE D'UNE AUTRE ÉDITION
   Quand l'ISBN exact du livre n'a pas d'image dans les bases ouvertes, la recherche de couverture
   (coverFor21, js/01_base.js) prend celle d'une autre édition du MÊME livre, sans IA :
     - Open Library : l'ISBN mène à l'œuvre, puis à ses éditions qui ont une couverture (français d'abord,
       même tome) — otherEdition347 ;
     - BnF : notices de même titre + auteur avec un autre ISBN, couverture cherchée par cet ISBN.
   La couverture est alors marquée b.coverAlt347 = {k: adresse, isbn} : la fiche affiche
   « Couverture d'une autre édition » tant que cette couverture est en place. « Couverture incorrecte ? »
   ou « Modifier la couverture » permettent de la remplacer.
   ===================================================================== */
'use strict';
const t347 = s => (typeof T28 === 'function' ? T28(s) : s);
const isAlt347 = b => !!(b && b.cover && b.coverAlt347 && b.coverAlt347.k === ckey(b.cover) && !b.coverManual);

ficheApres(function (idOrBook, isNew) {
  try { const b = isNew ? idOrBook : books.find(x => x.id === idOrBook), top = $('#dBody .det-top'); if (!top) return;
    const old = top.querySelector('.alt347'); if (old) old.remove(); if (!isAlt347(b)) return;
    const p = document.createElement('p'); p.className = 'alt347';
    p.title = t347('Aucune image n’existe dans les bases ouvertes pour l’ISBN de ce livre : voici celle d’une autre édition du même livre.') + (b.coverAlt347.isbn ? ' (ISBN ' + b.coverAlt347.isbn + ')' : '');
    p.innerHTML = I424('books') + ' ' + esc(t347('Couverture d’une autre édition'));
    const host = top.querySelector(':scope > div[style*="flex:1"]') || top; host.appendChild(p);
  } catch (e) { console.warn('ScaniBook 3.47 fiche', e); } });

/* ---------- Aide « ? » ---------- */
if (typeof sujet51 === 'function') sujet51('add', {k347: true, v: ['3.47'], t: 'Couverture d’une autre édition', s: 'Quand l’édition exacte n’a pas d’image',
  kw: 'couverture autre edition image manquante isbn open library bnf poche grand format',
  steps: [
    {x: 'Si aucune base ouverte n’a d’image pour l’ISBN exact de votre livre, ScaniBook prend la couverture d’une autre édition du même livre (poche, grand format, réédition), trouvée à Open Library ou à la BnF, sans intelligence artificielle.'},
    {x: 'La fiche l’indique par « Couverture d’une autre édition ». Si elle ne vous convient pas : « Couverture incorrecte ? » propose d’autres images, ou « Modifier la couverture » pour mettre votre photo.', sel: ['#dBody .alt347', '#dBody .det-top']}]});
