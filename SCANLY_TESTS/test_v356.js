// V3.56 : étagères « Montants éclairés » — niches en bois, LED verticales dans les parois, couleurs selon l'univers,
// face / 3D gauche / 3D droite ; livres toujours touchables ; vue d'ensemble inchangée ; coût iPhone limité ; aide à jour.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const IP={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:3,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}};
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,300);const touch=!!opt.ctxOpts;const w=ms=>page.waitForTimeout(ms);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_theme','serre');const C=[await newCase('Salon',4),await newCase('Bureau',3)];
  const cols=['#14213d','#6b1e22','#2f4a33','#b58a3c','#e6dcc6','#24324f','#8a3b2b'];const L=[];
  C.forEach((c,ci)=>{for(let i=0;i<(ci?12:36);i++){const cv=document.createElement('canvas');cv.width=40;cv.height=400;const x=cv.getContext('2d');x.fillStyle=cols[i%7];x.fillRect(0,0,40,400);
   L.push(newBook({title:c.name+' '+i,author:'A',caseId:c.id,row:1+i%(ci?3:4),position:i,wU:22+(i%4)*5,spineImg:cv.toDataURL('image/jpeg',.7)}));}});
  await DB.putMany('books',L);localStorage.setItem('scanly_case',C[0].id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=48);await w(1500);
 await page.evaluate(()=>{curCase=cases[0].id;renderRoom(true);});await w(500);
 const A=await page.evaluate(()=>{const u=$('#unit');return {m:u.classList.contains('m356'),nb:u.querySelectorAll('.nb356').length,sw:u.querySelectorAll('.sw356').length,so:u.querySelectorAll('.so356').length,ce:u.querySelectorAll('.ce356').length,ld:u.querySelectorAll('.ld356').length,
  rows:u.querySelectorAll('.shelf').length,glow:getComputedStyle(u.querySelector('.sh-glow')).display,v:VERSION};});
 check(A.v>='3.56','version ≥ 3.56',A.v);
 check(A.m&&A.nb===A.rows&&A.nb===4&&A.sw===2&&A.so===2&&A.ce===1&&A.ld===2,'meuble : une niche éclairée par étagère, 2 montants lumineux + 2 bandes LED visibles de face, 2 flancs, un plafond',JSON.stringify(A));
 check(A.glow==='none','les LED sous les tablettes laissent la place aux montants',A.glow);
 const L=await page.evaluate(()=>{const s=document.querySelector('#unit .sw356');const a=getComputedStyle(s,'::after');const nb=document.querySelector('#unit .nb356');
  return {led:a.backgroundColor,glow:a.boxShadow.length>10,bg:getComputedStyle(nb).backgroundImage,tr:getComputedStyle(s).transform,frame:getComputedStyle($('#unit'),'::before').transform};});
 check(/rgb/.test(L.led)&&L.glow&&/bois356\.webp/.test(L.bg)&&L.tr!=='none','montants : bande LED avec halo, fond en bois veiné, paroi en profondeur',JSON.stringify(L).slice(0,300));
 check(L.frame!=='none'&&/117/.test(L.frame.split(',').slice(-2).join(','))||L.frame.includes('117'),'cadre (même bois que les tablettes) placé à l’avant des niches',L.frame);
 // couleurs selon l'univers
 const col=async k=>page.evaluate(async k=>{const c=cases.find(x=>x.id===curCase);if(c)c.theme=null;theme=k;renderRoom();await new Promise(r=>setTimeout(r,400));
   const cs=getComputedStyle($('#v-lib'));return {k:rt,b:cs.getPropertyValue('--w356b').trim(),led:getComputedStyle(document.querySelector('#unit .sw356'),'::after').backgroundColor};},k);
 const s1=await col('serre'),s2=await col('nordique'),s3=await col('club');
 check(s1.b&&s2.b&&s3.b&&new Set([s1.b,s2.b,s3.b]).size===3,'le bois des niches suit l’univers (Serre, Nordique, Club)',JSON.stringify([s1,s2,s3]));
 await col('serre');
 // vues face / 3D gauche / 3D droite : livres touchables, pas d'erreur
 for(const v of ['front','left','right']){
  await page.evaluate(v=>{CAM.view=v;applyCam();},v);await w(700);
  if(process.env.SHOT)await page.screenshot({path:`/tmp/v356_${name}_${v}.png`});
  // livres visibles dont le centre ne renvoie pas le livre lui-même (perspective : un voisin peut le chevaucher, même sans niches)
  const bad=()=>page.evaluate(()=>[...document.querySelectorAll('#unit .book')].filter(e=>{const r=e.getBoundingClientRect();return r.top>110&&r.bottom<innerHeight-90&&r.left>0&&r.right<innerWidth&&r.width>=3;})
   .filter(e=>{const r=e.getBoundingClientRect();const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height*.6);return h&&h.closest('#unit')&&h.closest('.book')!==e;}).map(e=>e.dataset.id)); // seulement ce qui, DANS le meuble, cache le livre (pas un message en bas d'écran)
  const sw=async on=>{await page.evaluate(on=>{if(!on){window.__m356=meuble356;window.meuble356=undefined;}else window.meuble356=window.__m356;renderRoom();},on);await w(900);};
  let b1=await bad();await sw(false);const b0=await bad();await sw(true);
  let pire=b1.filter(id=>!b0.includes(id));if(pire.length){b1=await bad();pire=b1.filter(id=>!b0.includes(id));}
  check(!pire.length,`vue ${v} : aucun livre touchable sans les niches ne le devient plus avec`,JSON.stringify({pire,avec:b1.length,sans:b0.length}));
 }
 await page.evaluate(()=>{CAM.view='front';applyCam();});
 // mode Nuit : lumière plus forte
 const nuit=await page.evaluate(async()=>{const o=()=>+getComputedStyle(document.querySelector('#unit .nb356'),'::after').opacity;const a=o();CAM.dusk=true;applyCam();await new Promise(r=>setTimeout(r,800));const b=o();CAM.dusk=false;applyCam();return {jour:a,nuit:b};});
 check(nuit.nuit>nuit.jour,'mode Nuit : la lueur des LED augmente',JSON.stringify(nuit));
 // image de la pièce
 const img=await page.evaluate(async()=>{try{return !!(await dessin445({id:curCase}));}catch(e){return 'ERR '+e.message;}});check(img===true,'image du meuble sans erreur',String(img));
 // coût : calques et surface ajoutés (mesuré avec et sans les niches)
 const cdp=await T.ctx.newCDPSession(page);let LAY=[];cdp.on('LayerTree.layerTreeDidChange',e=>{if(e.layers)LAY=e.layers;});await cdp.send('LayerTree.enable');
 const meas=async()=>{await w(1500);return {layers:LAY.length,area:Math.round(LAY.filter(l=>l.drawsContent).reduce((s,l)=>s+l.width*l.height,0)/1e5)/10};};
 const avec=await meas();await page.evaluate(()=>{window.__m356=meuble356;window.meuble356=undefined;renderRoom();});const sans=await meas();
 await page.evaluate(()=>{window.meuble356=window.__m356;renderRoom();});
 check(avec.layers-sans.layers<=10&&avec.area-sans.area<=Math.max(4,sans.area*.2),`${name} : coût limité (≤ 10 calques, surface +20 % au plus)`,JSON.stringify({avec,sans}));
 // vue d'ensemble inchangée
 const all=await page.evaluate(async()=>{curCase=ALL;renderRoom(true);await new Promise(r=>setTimeout(r,400));const u=$('#unit');return {m:u.classList.contains('m356'),nb:u.querySelectorAll('.nb356,.sw356').length,books:u.querySelectorAll('.book').length};});
 check(!all.m&&all.nb===0&&all.books===48,'vue d’ensemble : inchangée (pas de niches, tous les livres)',JSON.stringify(all));
 // aide et visite
 const h=await page.evaluate(()=>{const tp=themes51().flatMap(t=>t.topics||[]).find(p=>p.k356);const st=steps41().find(s=>s.s356);return {tp:!!tp&&tp.v.includes('3.56')&&tp.steps.length===2,tour:!!st};});
 check(h.tp&&h.tour,'aide « Étagères éclairées » et visite complète à jour',JSON.stringify(h));
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();
}
(async()=>{await run('PC',{viewport:{width:1440,height:900}});await run('iPhone',IP);console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
