// V5.04 : meuble de plus de 250 livres (mode économie) : fond des niches, étagères et livres dans UN SEUL plan (.plan504).
// Avant, c'étaient des calques 3D à la même profondeur : sur Mac, le fond passait devant et le meuble semblait vide.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const IP={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}};
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);const {page}=T,w=ms=>page.waitForTimeout(ms);
 await T.ctx.addInitScript(()=>{Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>10});Object.defineProperty(navigator,'deviceMemory',{get:()=>16});}); // un Mac récent
 await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_a2hs','1');const N=[300,24],cv=document.createElement('canvas'),L=[];cv.width=60;cv.height=400;const x=cv.getContext('2d');
  for(let k=0;k<2;k++){const c=await newCase(['Salon','Petit'][k],[6,3][k]);c.theme='zen';await DB.put('cases',c);if(!k)localStorage.setItem('scanly_case',c.id);
   for(let i=0;i<N[k];i++){x.fillStyle='hsl('+(200+i*37%120)+',80%,45%)';x.fillRect(0,0,60,400);L.push(newBook({title:'Livre '+k+'-'+i,author:'A',caseId:c.id,row:1+i%[6,3][k],position:i,wU:28,height:'moyenne',spineImg:cv.toDataURL('image/png')}));}}
  await DB.putMany('books',L);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=324&&document.querySelectorAll('#unit .book').length>=300,null,{timeout:20000});await w(1500);
 await page.evaluate(()=>{const s=document.createElement('style');s.textContent='*{transition:none!important;animation:none!important}';document.head.append(s);});
 // part des livres réellement VUS (couleur vive du dos à l'écran, bois = terne)
 const vus=async()=>{await w(500);const b=(await page.screenshot()).toString('base64');return page.evaluate(async b=>{const im=new Image();im.src='data:image/png;base64,'+b;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const k=im.width/innerWidth;let n=0,ok=0;
  for(const e of document.querySelectorAll('#unit .book')){const r=e.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height*.5;if(X<3||Y<3||X>innerWidth-3||Y>innerHeight-3)continue;const h=document.elementFromPoint(X,Y);if(!h||h.closest('.book')!==e)continue;n++;const d=x.getImageData(X*k,Y*k,1,1).data;if(d[2]-d[1]>30||Math.max(...d.slice(0,3))-Math.min(...d.slice(0,3))>110)ok++;}return {n,ok};},b);};
 const A=await page.evaluate(()=>{const u=$('#unit'),p=u.querySelector('.plan504'),in3=[...p.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return s.display!=='none'&&/matrix3d/.test(s.transform);});
  return {eco:document.documentElement.classList.contains('eco52'),why:PERF52.why,dans:p.querySelectorAll('.nb356').length===6&&p.querySelectorAll('.book').length===300&&!u.querySelectorAll(':scope>.nb356,:scope>.rowgrp').length,
   flat:getComputedStyle(p).transformStyle,ordre:!!(p.querySelector('.nb356:last-of-type').compareDocumentPosition(p.querySelector('.rowgrp'))&4),in3:in3.map(e=>e.className)};});
 check(A.eco,'plus de 250 livres : mode économie',A.why);check(A.dans&&A.flat==='flat'&&A.ordre,'fonds, étagères et livres dans un même plan plat, les fonds en premier',JSON.stringify(A));
 check(!A.in3.length,'aucune profondeur à l’intérieur du plan (un calque de moins par élément)',A.in3.slice(0,5).join());
 for(const v of ['front','left','right']){await page.evaluate(v=>{CAM.view=v;applyView('reset');applyCam();},v);const s=await vus();check(s.n>40&&s.ok>=s.n*.97,`vue ${v} : les livres se voient`,JSON.stringify(s));}
 // l'ordre que prenait le Mac (fond plus proche que les livres) : vidait le meuble jusqu'à la V5.03
 await page.evaluate(()=>{CAM.view='front';applyView('reset');applyCam();const s=document.createElement('style');s.id='inv';s.textContent='#unit .nb356{transform:translateZ(.5px)}';document.head.append(s);renderRoom(true);});
 const s=await vus();check(s.n>40&&s.ok>=s.n*.97,'fond poussé devant par le navigateur : les livres restent visibles',JSON.stringify(s));await page.evaluate(()=>$('#inv').remove());
 const pl=await page.evaluate(()=>{const r=$('#unit .plaque').getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.width>20&&(!h||!h.closest('.book'));});check(pl,'plaque du meuble au-dessus des livres');
 // livre tiré, sélection, déplacement d'étagère : le livre reste dans le plan et visible
 const B=await page.evaluate(()=>{curCase=cases.find(c=>c.name==='Petit').id;renderRoom(true);return {eco:document.documentElement.classList.contains('eco52'),st:getComputedStyle($('#unit .plan504')).transformStyle,z:/matrix3d/.test(getComputedStyle($('#unit .sh-front')).transform)};});
 if(opt.ctxOpts)check(B.eco&&B.st==='flat','petit meuble sur iPhone : même plan plat');else check(!B.eco&&B.st==='preserve-3d'&&B.z,'petit meuble sur ordinateur : toujours en volume',JSON.stringify(B));
 const s2=await vus();check(s2.n>10&&s2.ok>=s2.n*.97,'petit meuble : les livres se voient',JSON.stringify(s2));
 await page.evaluate(()=>{curCase=ALL;renderRoom(true);});await page.waitForFunction(()=>[...document.querySelectorAll('#unit .book>.fr')].every(e=>/url/.test(e.style.backgroundImage)),null,{timeout:40000});/* iPhone : vignettes préparées */const s3=await vus();check(s3.n>100&&s3.ok>=s3.n*.9,'vue d’ensemble : les livres se voient',JSON.stringify(s3));
 check(await page.evaluate(()=>helpCoverage61().every(x=>x.ok)&&+VERSION>=5.04),'version et aide');check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{await Promise.all([run('Mac',{viewport:{width:1440,height:860}}),run('iPhone',IP)]);console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
