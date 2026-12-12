// V2.40 : logo ScaniBook en police Outfit embarquée (hors ligne), tous écrans.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{for(const [nom,vp,touch,dark] of [['iPhone',{width:390,height:844},true,0],['iPhone SE',{width:320,height:568},true,0],['iPhone paysage',{width:844,height:390},true,0],['iPad',{width:820,height:1180},true,1],['Mac',{width:1440,height:900},false,0],['PC',{width:1280,height:800},false,1]]){
 console.log(` Écran ${nom} ${vp.width}×${vp.height}`);
 const T=await start({viewport:vp,ctxOpts:{...(touch?{hasTouch:true,isMobile:true}:{}),colorScheme:dark?'dark':'light'}});const {page}=T;await T.open(APP,900);
 const r=await page.evaluate(async()=>{await document.fonts.ready;const w=$('header .word'),cs=getComputedStyle(w),hd=document.querySelector('header');
  return {txt:w.textContent,label:w.getAttribute('aria-label'),fam:cs.fontFamily,loaded:document.fonts.check('600 20px Outfit'),vis:cs.display!=='none'&&w.getBoundingClientRect().width>0,
   gold:getComputedStyle(w.querySelector('.b40')).color,over:hd.scrollWidth<=hd.clientWidth+1,right:w.getBoundingClientRect().right<=innerWidth};});
 check(r.txt==='ScaniBook'&&r.label==='SCANIBOOK','logo « ScaniBook » (nom lu : SCANIBOOK)',JSON.stringify(r.txt));
 check(/Outfit/.test(r.fam)&&r.loaded,'police Outfit chargée depuis l\'application',r.fam);
 check(r.over&&r.right,'en-tête sans débordement',JSON.stringify(r));
 check(/rgb\(212, 175, 124\)/.test(r.gold),'« Book » en doré',r.gold);
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
 await page.screenshot({path:'/tmp/claude-0/-home-user/d3594c3b-e0ee-50ee-ad66-378c404be9fc/scratchpad/s37/l40_'+nom.replace(/\W/g,'')+'.png',clip:{x:0,y:0,width:Math.min(vp.width,700),height:Math.min(130,vp.height)}});
 await T.close();}
 // hors ligne : la police est dans le cache du service worker
 const sw=require('fs').readFileSync(require('path').join(APP,'sw.js'),'utf8');check(/assets\/fonts\/outfit-600\.woff2/.test(sw),'police mise en cache pour l\'usage hors ligne');
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
