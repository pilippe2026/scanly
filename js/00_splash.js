/* V2.83 (fichier depuis la V3.25, politique de sécurité : plus de script écrit dans la page) :
   filet de sécurité (vieux iOS, erreur au démarrage) : l'écran d'ouverture ne reste jamais plus de 8 s */
setTimeout(function(){var s=document.getElementById('splash83');if(s&&s.parentNode)s.parentNode.removeChild(s);},8000);
/* V3.36 : taille du texte et contraste appliqués avant le premier affichage (réglages de js/95_v336.js) */
try{var h336=document.documentElement,t336=localStorage.getItem('scanly_txt336'),c336=localStorage.getItem('scanly_hc336');
if(t336==='1'||t336==='2')h336.className+=' ts336-'+t336;
if(c336==='on'||(c336!=='off'&&window.matchMedia&&matchMedia('(prefers-contrast: more)').matches))h336.className+=' hc336';}catch(e){}
