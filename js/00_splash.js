/* V3.77 : « Tout effacer de cet appareil » (js/122_v377.js) pose la marque scanly_effacer377 puis recharge la page.
   L'effacement se fait ici, avant que l'application n'ouvre ses bases : rien ne peut être réécrit entre-temps
   (une base ouverte ensuite attend la fin de sa suppression). */
try{if(localStorage.getItem('scanly_effacer377')){
[localStorage,sessionStorage].forEach(function(s){Object.keys(s).forEach(function(k){if(/^scan(ly|ebook|ibook)/i.test(k))s.removeItem(k);});});
['scanly','SCANLY_SafetyPoints','SCANLY_Undo70','SCANIBOOK_Thumbs98','LIBRAID_Tranches450','scanly__exemple','SCANLY_SafetyPoints__exemple','SCANLY_Undo70__exemple','SCANIBOOK_Thumbs98__exemple','LIBRAID_Tranches450__exemple'].forEach(function(n){indexedDB.deleteDatabase(n);});
}}catch(e){}
/* V2.83 (fichier depuis la V3.25, politique de sécurité : plus de script écrit dans la page) :
   filet de sécurité (vieux iOS, erreur au démarrage) : l'écran d'ouverture ne reste jamais plus de 8 s */
setTimeout(function(){var s=document.getElementById('splash83');if(s&&s.parentNode)s.parentNode.removeChild(s);},8000);
/* V3.36 : taille du texte et contraste appliqués avant le premier affichage (réglages de js/95_v336.js) */
try{var h336=document.documentElement,t336=localStorage.getItem('scanly_txt336'),c336=localStorage.getItem('scanly_hc336');
if(t336==='1'||t336==='2')h336.className+=' ts336-'+t336;
if(c336==='on'||(c336!=='off'&&window.matchMedia&&matchMedia('(prefers-contrast: more)').matches))h336.className+=' hc336';}catch(e){}
