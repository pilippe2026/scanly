const CACHE='scanly-v2.68';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./index.html','./scanly.css','./js/01_base.js','./js/02_piece.js','./js/03_fiche.js','./js/04_scan.js','./js/05_parametres.js','./js/06_demarrage.js','./js/07_synchro.js','./js/08_tactile_et_v2.js','./js/09_v227.js','./js/10_v229.js','./js/11_v233.js','./js/12_v234.js','./js/13_v236.js','./js/14_v241.js','./js/15_v243.js','./js/16_v246.js','./js/17_v249.js','./js/18_v250.js','./js/19_v251.js','./js/20_v252.js','./js/21_v253.js','./js/22_v255.js','./js/23_v256.js','./js/24_v258.js','./js/25_v259.js','./js/26_v260.js','./js/27_v261.js','./js/28_v262.js','./js/29_v263.js','./js/30_v264.js','./js/31_v265.js','./js/32_v266.js','./js/33_v267.js','./js/34_v268.js','./i18n_extra.js','./i18n.js','./book_sources.js','./assets/piece_canopee.jpg','./assets/piece_loft.jpg','./assets/piece_salon.jpg','./assets/piece_futur.jpg','./assets/piece_magie.jpg','./assets/piece_bnf.jpg','./assets/symbole.png','./assets/symbole_inverse.png','./assets/fonts/outfit-600.woff2','./assets/icon-64.png'].map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
/* V2.52 : réseau d'abord, mais si le réseau est lent (plus de 3 s, 4G faible), la version déjà en cache est servie tout de suite ;
   la réponse du réseau, quand elle arrive, met le cache à jour pour la prochaine fois. Sans cache, on attend le réseau. */
const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));}return r;});
e.waitUntil(net.catch(()=>{}));
e.respondWith(new Promise(res=>{let done=false;const give=r=>{if(!done){done=true;res(r);}};
 const t=setTimeout(()=>caches.match(e.request).then(c=>{if(c)give(c);}),3000);
 net.then(r=>{clearTimeout(t);give(r);},()=>{clearTimeout(t);caches.match(e.request).then(c=>give(c||Response.error()));});}));});
