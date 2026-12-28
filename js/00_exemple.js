/* V4.47 : bibliothèque d'exemple, étanche. Chargé AVANT tout le reste (index.html), sans rien qui dépende de l'application.
   Quand la marque libraid_exemple est dans sessionStorage (cet onglet seulement), l'application entière tourne sur des
   rangements à part, sans le savoir :
   - localStorage et sessionStorage : chaque clé est lue et écrite dans sessionStorage, avec un préfixe ;
   - IndexedDB : chaque base porte le suffixe __exemple ;
   - réseau : une règle de sécurité (CSP) limite tout au site lui-même (ni synchronisation, ni base de livres, ni IA).
   La vraie bibliothèque, ses réglages, sa clé GitHub et ses sauvegardes ne sont donc ni lus ni écrits.
   Entrée : EXEMPLE444.entrer() ou l'adresse ?exemple. Sortie : EXEMPLE444.sortir() ; les bases d'exemple sont
   supprimées au rechargement. Application fermée pendant l'exemple : le ménage se fait à une ouverture suivante (24 h). */
var EXEMPLE444=(function(){
var FLAG='libraid_exemple',FIN='libraid_exemple_fin',PL='ex444:',PS='ex444s:',SUF='__exemple',DATE='scanly_exemple444';
var BASES=['scanly','SCANLY_SafetyPoints','SCANLY_Undo70','SCANIBOOK_Thumbs98','LIBRAID_Tranches450'];
/* réglages de confort et protections de l'appareil, recopiés à l'entrée (lecture seule) */
var REPRIS=['scanly_language','scanly_txt336','scanly_hc336','scanly_perf52','scanly_slow52','scanly_age340','scanly_consent340','scanly_mode337','scanly_pin337','scanly_rec342'];
var X={on:false,reel:false,entrer:function(){},sortir:function(){}},L,S,P,get,set,rem;
try{L=window.localStorage;S=window.sessionStorage;P=Storage.prototype;get=P.getItem;set=P.setItem;rem=P.removeItem;}catch(e){return X;}
function vider(){var k=[],i;for(i=0;i<S.length;i++)k.push(S.key(i));k.forEach(function(x){if(x===FLAG||x.indexOf(PL)===0||x.indexOf(PS)===0)rem.call(S,x);});}
function supprimer(){BASES.forEach(function(n){try{indexedDB.deleteDatabase(n+SUF);}catch(e){}});try{rem.call(L,DATE);}catch(e){}}
function preparer(){
 vider();set.call(S,FLAG,'1');set.call(L,DATE,String(Date.now()));
 var d={scanly_age340:'adult',scanly_tuto41:'off',scanly_zoomtip29:'1',scanly_a2hs:'1',scanly_tip425:'1',scanly_cov69_offer:'x',scanly_read327:'1',
  scanly_auto84:'0',scanly_bib84:'0',scanly_bnf_auto:'0',scanly_back300:'0',scanly_back301:'0',scanly_isbn322:'0',scanly_release_auto27:'0',scanly_lastsave:new Date().toISOString()},k;
 REPRIS.forEach(function(c){var v=get.call(L,c);if(v!=null)d[c]=v;});
 for(k in d)set.call(S,PL+k,d[k]);
 /* une vraie bibliothèque existe déjà sur cet appareil : le bouton dira « Quitter l'exemple » */
 if(get.call(L,'scanly_case'))set.call(S,PL+'reel444','1');
}
X.entrer=function(){preparer();location.reload();};
X.sortir=function(echec){try{vider();set.call(S,FIN,echec?'2':'1');}catch(e){}location.reload();};
try{
 if(/[?&]exemple(=|&|$)/.test(location.search)){
  if(!get.call(S,FLAG))preparer();
  history.replaceState(null,'',location.pathname+location.hash);
 }
 if(!get.call(S,FLAG)){
  var f=get.call(S,FIN),t=+get.call(L,DATE)||0;
  if(f){rem.call(S,FIN);X.echec=f==='2';}
  if(f||(t&&Date.now()-t>864e5))supprimer();
  return X;
 }
 X.reel=get.call(S,PL+'reel444')==='1';
 var cle=function(s,k){return s===L?PL+k:s===S?PS+k:k;},ou=function(s){return s===L?S:s;};
 var F=IDBFactory.prototype,ouvrir=F.open,effacer=F.deleteDatabase;
 F.open=function(n,v){return v===undefined?ouvrir.call(this,n+SUF):ouvrir.call(this,n+SUF,v);};
 F.deleteDatabase=function(n){return effacer.call(this,n+SUF);};
 P.getItem=function(k){return get.call(ou(this),cle(this,k));};
 P.setItem=function(k,v){return set.call(ou(this),cle(this,k),v);};
 P.removeItem=function(k){return rem.call(ou(this),cle(this,k));};
 P.clear=function(){};
 var m=document.createElement('meta');m.httpEquiv='Content-Security-Policy';m.content="connect-src 'self' data: blob:; img-src 'self' data: blob:";document.head.appendChild(m);
 document.documentElement.className+=' ex444';X.on=true;
}catch(e){
 /* protection impossible (très vieux navigateur) : pas d'exemple du tout, les vrais rangements restent en place */
 P.getItem=get;P.setItem=set;P.removeItem=rem;if(effacer){F.open=ouvrir;F.deleteDatabase=effacer;}
 X.on=false;X.echec=true;try{vider();}catch(x){}
}
return X;})();
