// L'édition vendue se rouvre : Cloudflare redirige /index.html vers / (307). La page gardée par sw.js ne doit pas être cette réponse
// redirigée, que les navigateurs refusent (31 décembre 2026 : première visite bonne, puis plus rien). Un appareil déjà bloqué se répare seul.
const {check,failures}=require('./harness');const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),os=require('os'),path=require('path');
const APP=path.resolve(process.argv[2]||'.');
const TYPES={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
(async()=>{
  const D=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'lien-')),'dist');await require(path.join(APP,'outils','edition_vendue.js')).fabriquer(D);
  const neuf=fs.readFileSync(path.join(D,'sw.js'),'utf8'),vieux=neuf.replace("c.match(nav?'./':req","c.match(nav?'./index.html':req").replace(/const CACHE='[^']+'/,"const CACHE='scanly-v4.77-ancien'");let sw=neuf;
  check(vieux.includes("nav?'./index.html'"),'ancien sw.js reconstitué pour l’essai');
  const srv=http.createServer((q,r)=>{let u=decodeURIComponent(new URL(q.url,'http://x').pathname);
    if(u.endsWith('/index.html')){r.writeHead(307,{location:u.slice(0,-10)});return r.end();}if(u.endsWith('/'))u+='index.html';
    if(u==='/sw.js'){r.writeHead(200,{'content-type':TYPES['.js'],'cache-control':'no-cache'});return r.end(sw);}
    const f=path.join(D,u);if(!f.startsWith(D)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
    r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));});
  await new Promise(k=>srv.listen(0,'127.0.0.1',k));const U=`http://127.0.0.1:${srv.address().port}/`;
  const br=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
  const ouvrir=async(p,u=U)=>{try{await p.goto(u,{timeout:20000});await p.waitForFunction(()=>typeof VERSION!=='undefined'&&typeof DB!=='undefined'&&DB.db,null,{timeout:15000});return true;}catch(e){return false;}},pris=p=>p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:15000}).then(()=>true,()=>false);
  { const c=await br.newContext(),p=await c.newPage();check(await ouvrir(p)&&await pris(p),'première visite');
    check(await ouvrir(p),'deuxième visite');check(await ouvrir(p,U+'?x=1')&&await ouvrir(p,U+'index.html'),'autres formes de l’adresse');
    await c.setOffline(true);check(await ouvrir(p),'sans connexion');await c.close(); }
  { sw=vieux;const c=await br.newContext(),p=await c.newPage();await ouvrir(p);await pris(p);check(!await ouvrir(p),'avec l’ancien sw.js : la panne est bien reproduite');
    sw=neuf;let n=0,ok=false;while(!ok&&n<4){n++;ok=await ouvrir(p);if(!ok)await p.waitForTimeout(2500);}
    check(ok,'appareil déjà bloqué : réparé sans rien effacer',n+' ouverture(s)');await c.close(); }
  await br.close();srv.close();process.exit(failures()?1:0);
})();
