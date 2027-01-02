/* LibraID V5.01 – page livre.html, ouverte par le QR code d'une étiquette (js/184_v501.js).
   Adresse : livre.html#<base64url de [1, titre, auteur, éditeur, année, ISBN, genre, mot]>. Format FIGÉ : des étiquettes imprimées
   l'utilisent ; pour le changer, ajouter un nouveau numéro en tête et continuer à lire le 1.
   N'importe qui peut fabriquer une telle adresse : tout est écrit en texte simple (textContent), jamais en HTML ni en lien, et coupé. */
'use strict';
(function () {
  var T = {
    en: {carte: 'Identity card', mot: 'A note left with this book', vide: 'This label is incomplete', vide2: 'Scan the QR code again, flat and in full.', devise: 'Every book has an ID.', invite: 'What about yours? LibraID arranges them in a 3D library and gives each one its card. Nothing to install to get started.', essai: 'Try it with sample books', creer: 'Create my library', prive: 'Everything you read here is in the QR code: this page stores nothing.', ne2: 'Born in {0} at {1}', ne1: 'Born in {0}', ne0: 'Born at {1}'},
    es: {carte: 'Carné de identidad', mot: 'Unas palabras dejadas con este libro', vide: 'Esta etiqueta está incompleta', vide2: 'Escanee de nuevo el código QR, plano y entero.', devise: 'Cada libro tiene una identidad.', invite: '¿Y los suyos? LibraID los ordena en una biblioteca en 3D y da a cada uno su carné. Nada que instalar para empezar.', essai: 'Probar con libros de ejemplo', creer: 'Crear mi biblioteca', prive: 'Todo lo que lee aquí está en el código QR: esta página no guarda nada.', ne2: 'Nacido en {0} en {1}', ne1: 'Nacido en {0}', ne0: 'Nacido en {1}'},
    ko: {carte: '신분증', mot: '이 책과 함께 남긴 한마디', vide: '라벨 정보가 완전하지 않습니다', vide2: 'QR 코드를 평평하게 펴고 전체가 보이도록 다시 스캔하세요.', devise: '모든 책에는 ID가 있습니다.', invite: '내 책은 어떨까요? LibraID는 책을 3D 서재에 정리하고 책마다 신분증을 만들어 줍니다. 설치 없이 바로 시작할 수 있습니다.', essai: '예시 책으로 체험하기', creer: '내 서재 만들기', prive: '여기 보이는 내용은 모두 QR 코드에 들어 있으며, 이 페이지는 아무것도 저장하지 않습니다.', ne2: '{0}년 {1}에서 태어남', ne1: '{0}년에 태어남', ne0: '{1}에서 태어남'},
    de: {carte: 'Personalausweis', mot: 'Ein paar Worte zu diesem Buch', vide: 'Dieses Etikett ist unvollständig', vide2: 'Scannen Sie den QR-Code noch einmal, flach und vollständig.', devise: 'Jedes Buch hat eine Identität.', invite: 'Und Ihre Bücher? LibraID ordnet sie in einer 3D-Bibliothek und gibt jedem seinen Ausweis. Zum Start ist keine Installation nötig.', essai: 'Mit Beispielbüchern ausprobieren', creer: 'Meine Bibliothek anlegen', prive: 'Alles, was Sie hier lesen, steht im QR-Code: Diese Seite speichert nichts.', ne2: 'Geboren {0} bei {1}', ne1: 'Geboren {0}', ne0: 'Geboren bei {1}'}
  }, FR = {ne2: 'Né en {0} chez {1}', ne1: 'Né en {0}', ne0: 'Né chez {1}'};
  var l = String(navigator.language || 'fr').slice(0, 2).toLowerCase(), t = l === 'fr' ? FR : T[l] || T.en, $ = function (i) { return document.getElementById(i); };
  if (t !== FR) { document.documentElement.lang = T[l] ? l : 'en'; document.querySelectorAll('[data-t]').forEach(function (e) { e.textContent = t[e.dataset.t]; }); document.title = 'LibraID – ' + t.carte; }
  function lire() {
    try { var s = atob(location.hash.slice(1).replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) o[i] = s.charCodeAt(i);
      var L = JSON.parse(new TextDecoder().decode(o)); return Array.isArray(L) && L[0] === 1 && typeof L[1] === 'string' && L[1].trim() ? L.slice(1).map(function (x) { return String(x == null ? '' : x).slice(0, 120); }) : null; } catch (e) { return null; }
  }
  function montrer() {
    var L = lire(); $('carte').hidden = !L; $('vide').hidden = !!L; if (!L) return;
    var met = function (i, x) { $(i).textContent = x; $(i).hidden = !x; }, e = L[2] || '', a = /^\d{1,4}$/.test(L[3] || '') ? L[3] : '', k = a && e ? 'ne2' : a ? 'ne1' : 'ne0';
    met('titre', L[0]); $('couv').textContent = L[0]; met('auteur', L[1] || ''); met('genre', L[5] || ''); met('ne', a || e ? t[k].split('{0}').join(a).split('{1}').join(e) : ''); met('isbn', /^[\dX]{10,13}$/i.test(L[4] || '') ? 'ISBN ' + L[4] : '');
    $('texte').textContent = L[6] || ''; $('mot').hidden = !L[6];
  }
  addEventListener('hashchange', montrer); montrer();
})();
