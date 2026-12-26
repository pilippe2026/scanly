// V4.31 : iPhone couché – « Plus » en haut à droite (même fenêtre que l'onglet), « Ajouter » direct, plus de doublon ; rien ne change ailleurs.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const M={isMobile:true,hasTouch:true,deviceScaleFactor:3},N={left:59,right:59,top:0,bottom:21};
(async()=>{
 for(const [name,w,h,safe] of [['SE couché',667,375],['iPhone couché',852,393,N],['Pro Max couché',956,440,N],['iPhone debout',393,852],['iPad',1024,768],['PC',1500,900]]){
  const T=await start({viewport:{width:w,height:h},safe,ctxOpts:name==='PC'?{}:M}),{page}=T,ok=(c,l,x)=>check(c,name+' · '+l,x),couche=/couché/.test(name);await T.open(APP,300);
  await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_welcome','1');for(const k of ['owner','repo','token'])localStorage.setItem('scanly_gh_'+k,'x');localStorage.setItem('scanly_sync_auto','0');
   localStorage.setItem('scanly_prof339',JSON.stringify({Philippe:{av:'🦊'},Anna:{av:'🐱'}}));
   const c=await newCase('Salon',3);await DB.putMany('books',Array.from({length:24},(_,i)=>newBook({title:'Livre '+i,author:'A',caseId:c.id,row:1+i%3,position:i})));localStorage.setItem('scanly_case',c.id);});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(900);
  await page.evaluate(()=>{V27.readers=['Philippe','Anna'];head339();syncPill();});await page.waitForTimeout(500);
  const vis=()=>page.evaluate(()=>{document.body.classList.add('tbopen');const v=s=>{const e=document.querySelector(s);return !!(e&&e.offsetWidth);};
   const R=[...document.querySelectorAll('header .hright > *')].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect()),H=document.querySelector('header'),cs=getComputedStyle(H),hr=H.getBoundingClientRect();
   const o={rl:Math.round(R[0].left),br:Math.round(document.querySelector('.brand').getBoundingClientRect().right),rr:Math.round(R[R.length-1].right),ver:VERSION,menu:v('#hMenu'),scan:v('#hScan'),seg:v('#viewSeg .b355[data-n355=more]'),tab:v('#tabs29 [data-tab=more]'),set:v('#hSet'),n:R.length,who:v('#who339'),
    fit:R.every(r=>r.right<=hr.right-parseFloat(cs.paddingRight)+1)&&R.every((r,i)=>!i||r.left>=R[i-1].right-1)&&R[0].left>=document.querySelector('.brand').getBoundingClientRect().right-1,
    last:[...document.querySelectorAll('header .hright > *')].filter(e=>e.offsetWidth).pop().id};document.body.classList.remove('tbopen');return o;});
  const r=await vis();ok(r.ver>='4.31','version',r.ver);ok(r.fit&&r.who,'l’en-tête tient sans débordement, lecteur compris',JSON.stringify(r));
  if(couche){
   ok(r.menu&&r.last==='hMenu'&&r.scan&&!r.seg&&!r.tab&&!r.set,'« Ajouter » et un seul « Plus », tout à droite');
   if(OUT)await page.screenshot({path:`${OUT}_${name.replace(/ /g,'_')}.png`});
   await page.tap('#hMenu');await page.waitForTimeout(300);
   ok(await page.evaluate(()=>['mo341Sug','mo325Wish','mo325Dash','mo325Rev','mo325Save','mo325Set'].every(i=>document.getElementById(i)?.offsetWidth)),'« Plus » : la même fenêtre qu’en portrait');
   if(OUT)await page.screenshot({path:`${OUT}_${name.replace(/ /g,'_')}_plus.png`});
   await page.evaluate(()=>document.querySelector('#mo325Dash').click());await page.waitForTimeout(400);
   ok(await page.evaluate(()=>document.querySelector('#v-dash').classList.contains('on')&&document.querySelector('#hMenu').classList.contains('on')),'Tableau de bord ouvert, « Plus » allumé');
   await page.evaluate(()=>setView('lib'));await page.tap('#hScan');await page.waitForTimeout(300);ok(await page.evaluate(()=>!!document.querySelector('#ad29Cam')),'« Ajouter » en un geste');
   await page.evaluate(()=>{closeModal();document.documentElement.classList.add('kid337');});
   ok(await page.evaluate(()=>!!document.querySelector('#hMenu').offsetWidth),'mode enfant : « Plus » reste accessible, comme en portrait');
  }else ok(!r.menu&&[r.seg,r.tab].filter(Boolean).length===1,'inchangé : un seul « Plus », à sa place habituelle',JSON.stringify(r));
  ok(await page.evaluate(()=>themes51().flatMap(t=>t.topics||[]).some(p=>(p.v||[]).includes('4.31'))),'aide mise à jour');
  ok(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 }
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);
})();
