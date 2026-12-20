// V3.49 : allègement — le code de l'application est regroupé en UN fichier, js/scanibook.js (node outils/regrouper.js),
// au lieu de 108 fichiers chargés un par un. Vérifie : fichier à jour, index.html et sw.js, aucune erreur au démarrage
// (PC + iPhone), et que l'application regroupée est la MÊME que celle chargée fichier par fichier (fonctions, aide, visite).
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');
const APP=process.argv[2];
(async()=>{
 const R=require(path.join(path.resolve(APP),'outils','regrouper.js'));await R.assurer();
 const idx=fs.readFileSync(path.join(APP,'index.html'),'utf8'),sw=fs.readFileSync(path.join(APP,'sw.js'),'utf8');
 const src=fs.readFileSync(path.join(APP,'js/01_base.js'),'utf8');
 check(+((src.match(/const VERSION = '([\d.]+)'/)||[])[1])>=3.49,'VERSION >= 3.49');
 const tags=[...idx.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 check(tags.length<=6&&tags.includes(R.CONF.sortie),'index.html : '+tags.length+' scripts dont '+R.CONF.sortie,tags.join(' '));
 check(!tags.some(t=>R.CONF.fichiers.includes(t)),'index.html ne charge plus les sources une par une');
 check(sw.includes("'./"+R.CONF.sortie+"'")&&!sw.includes("'./js/01_base.js'"),'sw.js met en cache le fichier regroupé (et plus les sources)');
 check(R.aJour(),R.CONF.sortie+' correspond aux sources');
 const code=fs.readFileSync(path.join(APP,R.CONF.sortie),'utf8');
 check(/^\/\*[\s\S]*?\*\/\n"use strict";/.test(code),'fichier regroupé en mode strict');
 const tot=R.sources().reduce((a,[,c])=>a+Buffer.byteLength(c),0);
 check(Buffer.byteLength(code)<tot*.85,'plus léger que les sources',Math.round(tot/1024)+' Ko → '+Math.round(Buffer.byteLength(code)/1024)+' Ko');
 const etat=()=>({fns:Object.keys(window).filter(k=>typeof window[k]==='function'&&/^[a-z_$][\w$]*$/i.test(k)).sort(),
   topics:themes51().map(t=>t.k+':'+(t.topics||[]).length).join(','),steps:steps41().length,v:VERSION,
   cover:helpCoverage61().filter(c=>!c.ok).map(c=>c.v),i18n:!!window.SCANLY_I18N&&!!window.SCANLY_SOURCES,
   prefs:typeof openBook+typeof renderRoom+typeof openSettings+typeof ficheApres});
 const res={};
 for(const [name,opt] of [['PC',{viewport:{width:1440,height:900}}],['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}]]){
  for(const mode of ['regroupe','sources']){
   const T=await start(opt);const {page,errors}=T;const js=[];
   page.on('request',r=>{const u=new URL(r.url());if(u.host==='scanly.test'&&/\.js$/.test(u.pathname))js.push(u.pathname);});
   if(mode==='sources')await page.route('https://scanly.test/',async r=>{ // l'ancienne façon : chaque source dans son <script>
     const h=idx.replace(`<script src="${R.CONF.sortie}"></script>`,R.CONF.fichiers.map(f=>`<script src="${f}"></script>`).join('\n'));
     r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:h});});
   await T.open(APP,1500);
   res[name+mode]=await page.evaluate(etat);res[name+mode].errors=errors.slice();res[name+mode].js=js.length;
   await T.close();
  }
  const a=res[name+'regroupe'],b=res[name+'sources'];console.log('— '+name);
  check(!a.errors.length,'aucune erreur au démarrage',a.errors.slice(0,3).join(' | '));
  check(a.js<=6,'scripts chargés au démarrage : '+a.js+' (avant : '+b.js+')');
  check(a.fns.length>500&&a.fns.join()===b.fns.join(),'mêmes fonctions qu’en chargeant les sources une par une',a.fns.length+' / '+b.fns.length+' '+a.fns.filter(x=>!b.fns.includes(x)).concat(b.fns.filter(x=>!a.fns.includes(x))).slice(0,5).join());
  check(a.topics===b.topics&&a.steps===b.steps&&a.steps>3,'même aide « ? » et même visite guidée',a.steps+' étapes');
  check(a.prefs==='functionfunctionfunctionfunction'&&a.i18n,'fonctions principales et traductions présentes');
  check(!a.cover.length,'aide : chaque version couverte ou exemptée (dont 3.49)',a.cover.join());
 }
 // hors français : i18n_extra.js chargé avant le code, interface traduite
 {const T=await start({viewport:{width:1280,height:850}});const {page,errors}=T;await T.ctx.addInitScript(()=>localStorage.setItem('scanly_language','en'));
  await T.open(APP,2000);const r=await page.evaluate(()=>({x:!!window.SCANLY_I18N_EXTRA,l:SCANLY_I18N.get(),t:document.body.innerText}));
  check(r.x&&r.l==='en'&&!errors.length,'anglais : traductions chargées, aucune erreur',errors.join(' | '));
  check(/Library|Settings|Add/.test(r.t),'anglais : interface traduite');await T.close();}
 console.log(failures()?`ÉCHECS : ${failures()}`:'TOUT EST OK');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
