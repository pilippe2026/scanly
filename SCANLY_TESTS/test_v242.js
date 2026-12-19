// V2.42 : guide sans ombre géante (plantage Safari iPhone), garde-fou, assistant IA à côté de la loupe.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const seed=async page=>{await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',3);const L=[];for(let r=1;r<=3;r++)for(let p=1;p<=8;p++)L.push(newBook({title:'Livre '+r+'-'+p,author:'A',caseId:c.id,row:r,position:p}));await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});};
const reload=async page=>{await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(3200);};
(async()=>{for(const [nom,vp,touch] of [['iPhone',{width:390,height:844},true],['iPhone SE',{width:320,height:568},true],['iPad',{width:820,height:1180},true],['PC',{width:1280,height:800},false]]){
 console.log(` Écran ${nom} ${vp.width}×${vp.height}`);
 const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{},tuto:true});const {page}=T;await T.open(APP,300);await seed(page);
 await page.evaluate(()=>localStorage.removeItem('scanly_tuto41'));await reload(page);
 // 1. plus aucune ombre géante dans le guide, voile en panneaux autour du halo
 const g=async()=>page.evaluate(()=>{const o=$('#tuto41');const big=[...o.querySelectorAll('*')].concat([o]).map(e=>getComputedStyle(e).boxShadow).filter(b=>b&&b!=='none'&&b.split(/,(?![^(]*\))/).some(x=>{const n=(x.match(/-?[\d.]+px/g)||[]).map(parseFloat);return n.some(v=>Math.abs(v)>80);}));
   const h=o.querySelector('.t41-hole').getBoundingClientRect(),A=[...o.querySelectorAll('.t41-sh')].reduce((s,e)=>{const r=e.getBoundingClientRect();return s+r.width*r.height;},0);
   const hole=getComputedStyle(o.querySelector('.t41-hole')).display==='none'?0:h.width*h.height;return {on:o.classList.contains('on'),big:big.length,cover:Math.abs(A+hole-innerWidth*innerHeight)/(innerWidth*innerHeight)};});
 let s=await g();check(s.on&&s.big===0&&s.cover<.02,'proposition : voile léger en panneaux, aucune ombre géante',JSON.stringify(s));
 await page.click('#t41B');await page.waitForTimeout(800);let zmax=0;const N=await page.evaluate(()=>TUTO41.steps.length),titles=[];
 for(let i=1;i<N;i++){s=await g();const z=await page.evaluate(()=>[VIEW.z,TUTO41.steps[TUTO41.i].t]);zmax=Math.max(zmax,z[0]);titles.push(z[1]);if(s.big||s.cover>.02){check(false,'étape '+z[1]+' : voile',JSON.stringify(s));}await page.click('#t41B');await page.waitForTimeout(650);}
 check(zmax<=3.01,'zoom de la pièce limité pendant le guide (moins de mémoire)',zmax.toFixed(2));
 check(titles.includes('Assistant IA')||await page.evaluate(()=>TUTO41.court>0&&steps41().some(s=>s.t==='Assistant IA')),'le guide présente l\'assistant IA (V3.44 : dans la visite complète si la visite proposée est courte)');
 // 2. garde-fou : page fermée pendant le guide -> plus proposé automatiquement
 await page.evaluate(()=>{localStorage.removeItem('scanly_tuto41');localStorage.setItem('scanly_tuto41_run','123');});await reload(page);
 const gf=await page.evaluate(()=>({on:!!$('#tuto41.on'),pref:localStorage.getItem('scanly_tuto41')}));
 check(!gf.on&&gf.pref==='done','page fermée pendant le guide : pas reproposé à l\'ouverture',JSON.stringify(gf));
 // 3. assistant IA à côté de la loupe
 const a=await page.evaluate(()=>{const ai=$('#hAI'),r=ai.getBoundingClientRect(),q=$('.hsearch').getBoundingClientRect(),h=document.querySelector('header');
  return {vis:r.width>30&&getComputedStyle(ai).display!=='none',gap:Math.round(r.left-q.right),inView:r.right<=innerWidth,over:h.scrollWidth<=h.clientWidth+1,next:ai.previousElementSibling===$('.hsearch')};});
 check(a.vis&&a.next&&a.gap>=0&&a.gap<=30&&a.inView&&a.over,'bouton Assistant IA visible juste à droite de la loupe',JSON.stringify(a));
 const c=await page.evaluate(async()=>{localStorage.setItem('scanly_key','k');let n=0;const g0=gemini;gemini=async(parts,o)=>{n++;if(n===1)throw new Error('Service IA momentanément indisponible.');return 'Voici ma réponse.';};
  $('#hAI').click();await new Promise(r=>setTimeout(r,400));const open=$('#drawer').classList.contains('on');$('#aiQ').value='Quels livres lire ?';$('#aiSend').click();await new Promise(r=>setTimeout(r,300));
  const err=$('#chat').innerText,btn=!!$('#chat [data-retry42]');$('#chat [data-retry42]')?.click();await new Promise(r=>setTimeout(r,300));const ok=$('#chat').innerText;gemini=g0;closeDrawer();return {open,err:/n’a pas pu répondre/.test(err)&&/indisponible/.test(err),btn,ok:/Voici ma réponse/.test(ok),n};});
 check(c.open,'le bouton ouvre l\'assistant');
 check(c.err&&c.btn&&c.ok&&c.n===2,'en cas d\'erreur : message clair et bouton « Réessayer » qui relance',JSON.stringify(c));
 if(nom==='PC'){await page.evaluate(()=>localStorage.setItem('scanly_language','ko'));await reload(page);
  const k=await page.evaluate(async()=>{gemini=async()=>{throw new Error('x');};$('#hAI').click();await new Promise(r=>setTimeout(r,300));$('#aiQ').value='q';$('#aiSend').click();await new Promise(r=>setTimeout(r,300));const t=$('#chat').innerText;closeDrawer();return t+' | '+$('#hAI').title;});
  check(/답변하지 못했습니다/.test(k)&&/다시 시도/.test(k)&&!/Réessayer|pas pu/.test(k),'message d\'erreur traduit (coréen)',k.slice(-120));await page.evaluate(()=>localStorage.setItem('scanly_language','fr'));}
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
