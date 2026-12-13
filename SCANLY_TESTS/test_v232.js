// V2.32 : la mise en page remplit exactement l'écran sur tous les appareils (onglets jamais tronqués, aucune bande vide).
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const ECRANS=[
 ['iPhone SE',375,667,true],['iPhone 15',390,844,true],['iPhone 16 Pro',393,852,true],['iPhone Pro Max',430,932,true],
 ['iPad portrait',820,1180,true],['iPad paysage',1180,820,true],['iPad Pro',1024,1366,true],
 ['iPhone paysage',844,390,true],['Mac',1440,900,false],['PC',1920,1080,false],['PC petit',1280,720,false]];
(async()=>{let errs=[];
 for(const [nom,w,h,touch] of ECRANS){
  const T=await start({viewport:{width:w,height:h},ctxOpts:touch?{hasTouch:true,isMobile:w<900}:{}});const {page}=T;await T.open(APP,900);
  for(const app of [false,true]){
   await page.evaluate(a=>{document.documentElement.classList.toggle('app32',a);localStorage.setItem('scanly_zoomtip29','1');},app);await page.waitForTimeout(150);
   for(const v of ['lib','cat']){
    await page.evaluate(v=>{if(typeof setView==='function')setView(v);},v);await page.waitForTimeout(250);
    const r=await page.evaluate(()=>{const H=innerHeight,W=innerWidth,t=$('#tabs29'),tv=t&&getComputedStyle(t).display!=='none';
     const m=$('main').getBoundingClientRect(),b=document.body.getBoundingClientRect(),se=document.scrollingElement;
     const o={H,W,tabs:tv,mainTop:Math.round(m.top),mainBot:Math.round(m.bottom),bodyBot:Math.round(b.bottom),scrollY:Math.round(se.scrollTop),wide:Math.round(document.body.scrollWidth)};
     if(tv){const tr=t.getBoundingClientRect();o.tabTop=Math.round(tr.top);o.tabBot=Math.round(tr.bottom);
      o.labels=[...t.querySelectorAll('button')].every(bt=>{const q=bt.getBoundingClientRect();return q.bottom<=H+0.5&&q.top>=tr.top-0.5&&q.height>=40;});}
     return o;});
    const tag=`${nom} ${w}×${h}${app?' (mode app)':''} [${v}]`;
    let ok=r.bodyBot===r.H&&r.mainBot<=r.H&&r.mainBot-r.mainTop>150&&r.scrollY===0&&r.wide<=r.W+1;
    if(r.tabs) ok=ok&&r.tabBot===r.H&&r.mainBot===r.tabTop&&r.labels;
    else ok=ok&&r.H-r.mainBot<=1;
    check(ok,tag+(r.tabs?' : onglets en bas, entiers':' : la pièce remplit l\'écran'),JSON.stringify(r));
   }
  }
  // le clavier/scroll ne doit pas décaler la coque
  if(w<900&&h>500){await page.evaluate(()=>{document.documentElement.classList.add('app32');window.scrollTo(0,80);});await page.waitForTimeout(100);
   const d=await page.evaluate(()=>{const t=$('#tabs29').getBoundingClientRect();return {bot:Math.round(t.bottom),H:innerHeight,top:Math.round($('header').getBoundingClientRect().top)};});
   check(d.bot===d.H&&d.top===0,`${nom} : rien ne bouge si la page défile`,JSON.stringify(d));}
  errs=errs.concat(T.errors);await T.close();
 }
 check(errs.length===0,'aucune erreur JavaScript',errs.join(' | '));
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
