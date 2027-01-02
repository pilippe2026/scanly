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
const CACHE='scanly-v5.05';
const ASSETS='scanibook-assets-11';
const CODE=['./','./index.html','./scanly.css','./js/00_exemple.js','./js/00_splash.js','./js/00_moderne.js','./js/00_ancien.js','./js/00_langue.js','./js/scanibook.js','./i18n_extra.js'];
/* V3.49 : le code de l’application est regroupé dans js/scanibook.js (node outils/regrouper.js) : 9 fichiers mis en cache au lieu de 116. */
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
 if(u.pathname.endsWith('/sw.js')||/^\/(ia|gestion|vente)\//.test(u.pathname)||/\/(livre(\.html)?|js\/livre\.js)$/.test(u.pathname))return; /* V5.01 : page ouverte par le QR code d’un livre, toujours prise sur le site */ /* V4.0 : serveur et page de gestion de l’édition vendue, jamais en cache */
 if(isAsset(u)){e.respondWith(caches.open(ASSETS).then(c=>c.match(req,{ignoreSearch:true})).then(m=>m||fromNet(req,ASSETS)));return;}
 const nav=req.mode==='navigate'; /* page d’accueil gardée sous « ./ » : Cloudflare redirige index.html, et un navigateur refuse d’ouvrir une page redirigée venue du cache */
 e.respondWith(caches.open(CACHE).then(c=>c.match(nav?'./':req,{ignoreSearch:nav})).then(m=>m||fromNet(req,CACHE).catch(()=>caches.match(req).then(c=>c||Response.error()))));});
