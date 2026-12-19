/* SCANIBOOK V3.09 – service worker « cache d'abord ».
   1. Le code (HTML, JS, CSS, traductions) est mis en cache à l'installation de chaque version, dans un cache
      au nom de la version : il est ensuite servi TOUT DE SUITE depuis l'appareil, sans attendre le réseau.
      La nouvelle version arrive par la mise à jour du service worker (sw.js n'est jamais pris dans le cache
      HTTP, V2.30) : nouveau cache complet, puis rechargement de la page (js/01_base.js registerSW30).
      Avant (V2.52) : réseau d'abord, 83 requêtes à chaque ouverture et jusqu'à 3 s d'attente en 4G faible.
   2. Les images et bibliothèques qui ne changent pas (fonds d'univers, icônes, police, lecteur de codes-barres)
      vont dans un cache permanent ASSETS, gardé d'une version à l'autre : elles ne sont plus retéléchargées
      à chaque version. Les fonds d'univers y entrent quand ils servent (un seul en général) ; le lecteur de
      codes-barres est copié une fois, en arrière-plan, pour marcher hors ligne.
   3. Les autres requêtes du site : réseau d'abord avec repli sur le cache (comme avant). */
const CACHE='scanly-v3.47';
const ASSETS='scanibook-assets-3';
const CODE=['./','./index.html','./scanly.css','./js/00_splash.js','./js/00_moderne.js','./js/00_ancien.js','./js/00_langue.js','./js/01_base.js','./js/01_ia.js','./js/02_piece.js','./js/03_fiche.js','./js/04_scan.js','./js/05_parametres.js','./js/06_demarrage.js','./js/07_synchro.js','./js/08_tactile_et_v2.js','./js/09_v227.js','./js/10_v229.js','./js/11_v233.js','./js/12_v234.js','./js/13_v236.js','./js/14_v241.js','./js/15_v243.js','./js/16_v246.js','./js/17_v249.js','./js/18_v250.js','./js/19_v251.js','./js/20_v252.js','./js/21_v253.js','./js/22_v255.js','./js/23_v256.js','./js/24_v258.js','./js/25_v259.js','./js/26_v260.js','./js/27_v261.js','./js/28_v262.js','./js/29_v263.js','./js/30_v264.js','./js/31_v265.js','./js/32_v266.js','./js/33_v267.js','./js/34_v268.js','./js/35_v269.js','./js/36_v270.js','./js/37_v271.js','./js/38_v272.js','./js/39_v273.js','./js/40_v274.js','./js/41_v275.js','./js/42_v276.js','./js/43_v277.js','./js/44_v278.js','./js/45_v279.js','./js/46_v280.js','./js/47_v281.js','./js/48_v282.js','./js/49_v283.js','./js/50_v284.js','./js/51_v285.js','./js/52_v286.js','./js/54_v288.js','./js/55_v289.js','./js/56_v290.js','./js/57_v291.js','./js/58_v292.js','./js/59_v293.js','./js/60_v294.js','./js/61_v295.js','./js/62_v296.js','./js/63_v297.js','./js/64_v298.js','./js/65_v299.js','./js/66_v300.js','./js/67_v301.js','./js/68_v302.js','./js/69_v303.js','./js/70_v304.js','./js/71_v305.js','./js/72_v306.js','./js/73_v307.js','./js/74_v308.js','./js/75_v309.js','./js/76_v312.js','./js/77_v313.js','./js/78_v314.js','./js/79_v315.js','./js/80_v319.js','./js/81_v321.js','./js/82_v322.js','./js/83_v323.js','./js/84_v324.js','./js/85_v325.js','./js/86_v326.js','./js/87_v327.js','./js/88_v328.js','./js/89_v329.js','./js/90_v331.js','./js/91_v332.js','./js/92_v333.js','./js/93_v334.js','./js/94_v335.js','./js/95_v336.js','./js/96_v337.js','./js/97_v338.js','./js/98_v339.js','./js/99_v340.js','./js/100_v341.js','./js/101_v342.js','./js/102_v343.js','./js/103_v344.js','./js/104_v345.js','./js/105_v346.js','./js/106_v347.js','./i18n_extra.js','./i18n.js','./book_sources.js'];
const STATIC=['./assets/symbole.png','./assets/symbole_inverse.png','./assets/fonts/outfit-600.woff2','./assets/icon-64.png'];
const LATER=['./js/vendor/zxing.min.js'];
const isAsset=u=>/\/assets\/|\/js\/vendor\//.test(u.pathname);
self.addEventListener('install',e=>{e.waitUntil(Promise.all([
 caches.open(CACHE).then(c=>c.addAll(CODE.map(u=>new Request(u,{cache:'reload'})))),
 caches.open(ASSETS).then(c=>Promise.all(STATIC.map(u=>c.match(u).then(m=>m||c.add(u).catch(()=>{})))))]));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x!==ASSETS).map(x=>caches.delete(x)))).then(()=>self.clients.claim()).then(()=>
 caches.open(ASSETS).then(c=>Promise.all(LATER.map(u=>c.match(u).then(m=>m||c.add(u).catch(()=>{}))))).catch(()=>{})));});
const fromNet=(req,cache)=>fetch(req,{cache:'no-cache'}).then(r=>{if(r&&r.ok&&r.type==='basic'){const c=r.clone();caches.open(cache).then(x=>x.put(req,c));}return r;});
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.endsWith('/sw.js'))return;
 if(isAsset(u)){e.respondWith(caches.open(ASSETS).then(c=>c.match(req,{ignoreSearch:true})).then(m=>m||fromNet(req,ASSETS)));return;}
 const nav=req.mode==='navigate';
 e.respondWith(caches.open(CACHE).then(c=>c.match(nav?'./index.html':req,{ignoreSearch:nav})).then(m=>m||fromNet(req,CACHE).catch(()=>caches.match(req).then(c=>c||Response.error()))));});
