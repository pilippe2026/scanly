// V3.04 : menu Outils (clé à molette) de la barre du bas — un seul toucher ouvre chaque outil, dans un meuble et dans la vue d'ensemble ; « Image » utilisable sur iPhone.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
async function run(name,opt,touch){
 console.log('— '+name);const T=await start(opt);const {page}=T;
 if(touch)await T.ctx.addInitScript(()=>{delete window.showSaveFilePicker;}); // comme Safari iOS/iPadOS
 await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');
  for(const n of ['A','B']){const c=await newCase(n,3);const L=[];for(let i=0;i<20;i++)L.push(newBook({id:n+i,title:'T'+(97-i),author:'Aut'+String.fromCharCode(90-i),caseId:c.id,row:1+i%3,position:i}));await DB.putMany('books',L);}});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=40,null,{timeout:20000});await page.waitForTimeout(1200);
 const tap=async s=>{const b=await page.locator(s).first().boundingBox();if(touch)await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);else await page.mouse.click(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(600);};
 const modal=()=>page.evaluate(()=>document.querySelector('#modal').classList.contains('on')?document.querySelector('#mbox h3')?.textContent:'');
 const close=()=>page.evaluate(()=>{closeModal();$$('.ddw.open').forEach(w=>w.classList.remove('open'));});
 for(const v of ['ensemble','meuble']){
  await page.evaluate(v=>{curCase=v==='ensemble'?ALL:cases[1].id;renderRoom(true);},v);await page.waitForTimeout(700);
  await tap('#camBar .ddt[title="Outils"]');
  check(await page.evaluate(()=>!!document.querySelector('#camBar .ddw.open [data-act=sort]')),`${v} : la clé à molette ouvre le menu au 1er toucher`);
  // le menu ne bouge pas pendant le toucher (survol simulé par Safari)
  const jump=await page.evaluate(async()=>{const b=document.querySelector('#camBar [data-act=sort]'),r1=b.getBoundingClientRect();b.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));const r2=b.getBoundingClientRect();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const r3=b.getBoundingClientRect();return Math.max(Math.abs(r1.x-r2.x),Math.abs(r1.x-r3.x),Math.abs(r1.y-r2.y));});
  check(jump<1,`${v} : le menu ne saute pas au survol (${jump}px)`);
  await tap('#camBar [data-act=sort]');check(/Rangement/.test(await modal()),`${v} : Ranger s'ouvre au 1er toucher`);
  const first=()=>page.evaluate(()=>books.filter(b=>b.caseId===cases[1].id).sort((a,b)=>a.row-b.row||a.position-b.position)[0].author);
  const before=await first();
  await tap('#mbox [data-sort=author]');await page.waitForTimeout(2200);
  const after=await first();
  check(before!==after&&after==='AutG',`${v} : Ranger par auteur range le meuble (${before} → ${after})`);
  await close();await page.evaluate(()=>undo());await page.waitForTimeout(900);
  await tap('#camBar .ddt[title="Outils"]');await tap('#camBar [data-act=imports]');check(/Imports/.test(await modal()),`${v} : Imports s'ouvre au 1er toucher`);await close();
  await tap('#camBar .ddt[title="Outils"]');await tap('#upd34Btn');check(/Mettre à jour/.test(await modal()),`${v} : Mettre à jour s'ouvre au 1er toucher`);await close();
  await tap('#camBar .ddt[title="Outils"]');await tap('#camBar [data-cam=select]');check(await page.evaluate(()=>CAM.sel&&$('#selBar').classList.contains('on')),`${v} : Sélection s'active au 1er toucher`);
  await tap('#camBar .ddt[title="Outils"]');await tap('#camBar [data-cam=select]');check(await page.evaluate(()=>!CAM.sel),`${v} : Sélection se désactive au 1er toucher`);
  if(touch){
   await tap('#camBar .ddt[title="Outils"]');await tap('#camBar [data-act=shot]');
   await page.waitForFunction(()=>document.querySelector('#img304')&&document.querySelector('#img304').complete,null,{timeout:8000}).catch(()=>{});
   const im=await page.evaluate(()=>{const i=document.querySelector('#img304');return i?{w:i.naturalWidth,btn:!!document.querySelector('#img304Go')}:null;});
   check(im&&im.w>800&&im.btn,`${v} : Image affiche l'image + bouton Partager / Enregistrer`,JSON.stringify(im));
   if(OUT)await page.screenshot({path:OUT+'/image_'+v+'_'+name+'.png'});
   await close();
  }
 }
 if(touch&&await page.evaluate(()=>matchMedia('(hover:none)').matches)){ // pas d'ouverture au survol sur écran tactile
  await page.locator('#camBar .ddt[title="Outils"]').hover().catch(()=>{});
  check(await page.evaluate(()=>getComputedStyle(document.querySelector('#camBar [data-act=sort]').closest('.dd')).display==='none'),'tactile : pas d’ouverture au survol');
 }
 check(await page.evaluate(()=>themes51().flatMap(t=>t.topics).some(p=>/menu Outils/.test(p.t)&&(p.v||[]).includes('3.04'))),'aide mise à jour (3.04)');
 check(await page.evaluate(()=>VERSION)>='3.04','version 3.04');
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
}
(async()=>{
 const ONLY=process.env.ONLY;const R=(n,o,t)=>!ONLY||ONLY.split(',').includes(n)?run(n,o,t):null;
 await R('pc',{viewport:{width:1280,height:900}},false);
 await R('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'},safe:{top:47,bottom:34}},true);
 await R('ipad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:24,bottom:20}},true);
 console.log(failures()?'ÉCHECS : '+failures():'TOUT OK');process.exit(failures()?1:0);
})();
