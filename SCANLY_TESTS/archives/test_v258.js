// V2.56 : zoom du livre en 3D (glisser = tourner, toucher = retour). Reprend les vérifs V2.55 : zoom sur le livre de la fiche (toucher/cliquer = zoom, ailleurs/Échap = retour) + résumé lisible clair/sombre.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
async function run(name,opt,safe,mode){
 console.log('— '+name+' ('+mode+')');const touch=!!opt.ctxOpts?.hasTouch;
 const T=await start({...opt,safe});const {page}=T;await T.open(APP,300);
 await page.evaluate(async m=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_mode29',m);const c=await newCase('Salon',3);
  const cv=document.createElement('canvas');cv.width=300;cv.height=450;const g=cv.getContext('2d');g.fillStyle='#c9c2b0';g.fillRect(0,0,300,450);g.fillStyle='#8a1c1c';g.font='bold 30px serif';g.fillText('LA ROUE',60,80);g.strokeStyle='#b8902e';g.lineWidth=14;g.beginPath();g.arc(150,280,80,0,7);g.stroke();
  const sp=document.createElement('canvas');sp.width=40;sp.height=300;const sg=sp.getContext('2d');sg.fillStyle='#1d4f8a';sg.fillRect(0,0,40,300);sg.fillStyle='#fff';sg.fillRect(8,40,24,220);
  const bk=document.createElement('canvas');bk.width=300;bk.height=450;const bg2=bk.getContext('2d');bg2.fillStyle='#e9e2cf';bg2.fillRect(0,0,300,450);bg2.fillStyle='#222';bg2.fillRect(40,60,220,12);bg2.fillRect(40,90,200,12);bg2.fillRect(80,360,140,50);
  const L=[newBook({backCover:bk.toDataURL('image/jpeg'),spineImg:sp.toDataURL('image/jpeg'),title:'La Roue du Temps',author:'Robert Jordan',caseId:c.id,row:1,position:1,cover:cv.toDataURL('image/jpeg'),coverManual:true,genre:'Fantasy',year:2021,pages:524,description:'Ce roman préquel de la saga La Roue du Temps plonge dans les origines de Moiraine Damodred et Lan Mandragoran lors de la Guerre de Aiel.'}),
   newBook({title:'Sans couverture',author:'Auteur Test',caseId:c.id,row:1,position:2,description:'Un résumé.'})];await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);},mode);
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>1);await page.waitForTimeout(1200);
 const vw=await page.evaluate(()=>({w:innerWidth,h:innerHeight}));
 await page.evaluate(()=>openBook(books.find(b=>b.cover).id));await page.waitForTimeout(1600);
 // résumé : contraste
 const ct=await page.evaluate(()=>{const d=$('#dBody .desc');const rgb=s=>(s.match(/[\d.]+/g)||[]).map(Number);
  const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b);};
  // fond effectif : on remonte les fonds en les mélangeant (le hero est #0B1F44)
  let el=d,layers=[];while(el&&el!==document.documentElement){const c=rgb(getComputedStyle(el).backgroundColor);if(c.length>=3&&(c[3]===undefined||c[3]>0))layers.push(c);if(c.length>=3&&(c[3]===undefined||c[3]===1))break;el=el.parentElement;}
  if(el&&el.classList&&el.classList.contains('hero29')){}let bg=[255,255,255];for(const c of layers.reverse()){const a=c[3]===undefined?1:c[3];bg=bg.map((v,i)=>v*(1-a)+c[i]*a);}
  const fg=rgb(getComputedStyle(d).color),L1=lum(fg),L2=lum(bg);return {fg:fg.join(','),bg:bg.map(Math.round).join(','),ratio:+((Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05)).toFixed(1),mode:document.documentElement.dataset.mode29};});
 check(ct.ratio>=7,'résumé lisible (contraste ≥ 7:1)',JSON.stringify(ct));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_'+mode+'_fiche.png'});
 const st0=await page.evaluate(()=>({scroll:$('#dBody').scrollTop,tf:$('#b3v .bx').style.transform}));
 const box=await page.evaluate(()=>{const r=$('#b3v').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};});
 const tap=async(x,y)=>{if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);await page.waitForTimeout(350);};
 await tap(box.x,box.y);
 let z=await page.evaluate(()=>{const o=$('#zoom55.on'),st=o&&o.querySelector('.z56-stage'),bx=st&&st.querySelector('.bx');if(!bx)return o?{flat:true}:null;const r=st.getBoundingClientRect();
   return {faces:bx.querySelectorAll('.fc').length,img:!!bx.querySelector('.front img'),w:Math.round(r.width),h:Math.round(r.height),top:Math.round(r.top),bot:Math.round(r.bottom),tf:bx.style.transform,hint:o.querySelector('.z55-hint').textContent};});
 const spz=await page.evaluate(()=>{const a=getComputedStyle($('#zoom55 .z56-stage .fc.spine')).backgroundImage,b=getComputedStyle($('#b3v .fc.spine')).backgroundImage;return {zoom:a.slice(0,40),fiche:b.slice(0,40)};});
 check(/url\(/.test(spz.zoom)&&/url\(/.test(spz.fiche),'tranche photographiée visible sur le livre 3D',JSON.stringify(spz));
 const cl=await page.evaluate(()=>{const bx=$('#zoom55 .z56-stage .bx'),W=parseFloat(bx.style.width),H=parseFloat(bx.style.height),g=c=>{const e=bx.querySelector('.fc.'+c);return e?{w:parseFloat(e.style.width),h:parseFloat(e.style.height),bg:getComputedStyle(e).backgroundImage!=='none'||getComputedStyle(e).backgroundColor!=='rgba(0, 0, 0, 0)'}:null;};
   const F={front:g('front'),back:g('back'),spine:g('spine'),pages:g('pages'),top:g('top'),bottom:g('bottom')};
   return {closed:Object.values(F).every(x=>x&&x.bg)&&F.pages.h>=H&&F.top.w>=W&&F.bottom.w>=W&&F.spine.h>=H,backImg:!!bx.querySelector('.fc.back img'),frontImg:!!bx.querySelector('.fc.front img')};});
 check(cl.closed,'volume fermé : 6 faces pleines qui se rejoignent',JSON.stringify(cl));
 check(cl.backImg&&cl.frontImg,'couverture et dos du livre ajoutés : présents sur le livre 3D',JSON.stringify(cl));
 if(OUT){await page.evaluate(()=>{Z56.rx=-28;Z56.ry=148;setT56($('#zoom55'));});await page.waitForTimeout(200);await page.screenshot({path:OUT+'_'+slug(name)+'_'+mode+'_dos.png'});
  await page.evaluate(()=>{Z56.rx=32;Z56.ry=-35;setT56($('#zoom55'));});await page.waitForTimeout(200);await page.screenshot({path:OUT+'_'+slug(name)+'_'+mode+'_dessus.png'});
  await page.evaluate(d=>{Z56.rx=d.rx;Z56.ry=d.ry;setT56($('#zoom55'));},{rx:4,ry:28});}
 check(z&&z.faces===6&&z.img,'toucher le livre ouvre le livre en 3D (6 faces, couverture)',JSON.stringify(z));
 if(z&&z.faces){const bh=await page.evaluate(()=>{const b=document.querySelector('#zoom55 .z58-tools');return b?b.offsetHeight+12:0;});check(z.h>=(vw.h-safe.top-safe.bottom-110-bh)*.85||z.w>=(vw.w-(safe.left||0)-(safe.right||0)-40)*.8,'livre nettement agrandi',z.w+'x'+z.h);
  check(z.top>=safe.top&&z.bot<=vw.h-safe.bottom,'zoom hors encoche / barre d’accueil',z.top+'..'+z.bot);
  check(/Glissez/.test(z.hint)&&(touch?/touchez/.test(z.hint):/Échap/.test(z.hint)),'aide adaptée',z.hint);
  if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_'+mode+'_zoom0.png'});
  // glisser dans le zoom : le livre tourne, le zoom reste ouvert
  const cx=vw.w/2,cy=z.top+z.h/2;
  if(touch){const c=await page.context().newCDPSession(page);const ev=(type,x)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:cy}]});await ev('touchStart',cx);for(let i=1;i<=10;i++)await ev('touchMove',cx+i*16);await ev('touchEnd');}
  else{await page.mouse.move(cx,cy);await page.mouse.down();for(let i=1;i<=10;i++)await page.mouse.move(cx+i*16,cy);await page.mouse.up();}
  await page.waitForTimeout(350);
  const r2=await page.evaluate(()=>({open:!!$('#zoom55.on'),tf:$('#zoom55 .z56-stage .bx')?.style.transform}));
  check(r2.open&&r2.tf!==z.tf,'glisser fait tourner le livre sans fermer le zoom',JSON.stringify(r2));
  if(!touch){await page.keyboard.press('ArrowRight');await page.waitForTimeout(300);const t3=await page.evaluate(()=>$('#zoom55 .z56-stage .bx').style.transform);check(t3!==r2.tf,'flèches du clavier : le livre tourne',t3);}
  const lay=await page.evaluate(()=>document.querySelectorAll('#zoom55 .z56-stage *').length);check(lay<=16,'zoom léger (livre 3D : peu d’éléments)',lay);}
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_'+mode+'_zoom.png'});
 if(touch)await tap(20,vw.h-60);else await page.keyboard.press('Escape');await page.waitForTimeout(300);
 const st1=await page.evaluate(()=>({zoom:!!$('#zoom55.on'),drawer:$('#drawer').classList.contains('on')||!!$('#drawer.open')||getComputedStyle($('#drawer')).transform!=='matrix(1, 0, 0, 1, 0, 0)'?true:true,title:$('#dBody h2')?.textContent,scroll:$('#dBody').scrollTop,tf:$('#b3v .bx').style.transform,openId:NAV.cur}));
 check(!st1.zoom&&st1.title==='La Roue du Temps'&&st1.scroll===st0.scroll,(touch?'toucher ailleurs':'Échap')+' ferme le zoom, la fiche reste telle quelle',JSON.stringify(st1));
 if(!touch){await tap(box.x,box.y);await page.mouse.click(10,10);await page.waitForTimeout(300);const s=await page.evaluate(()=>({zoom:!!$('#zoom55.on'),title:$('#dBody h2')?.textContent}));check(!s.zoom&&s.title==='La Roue du Temps','clic ailleurs ferme le zoom, fiche intacte',JSON.stringify(s));}
 // faire tourner le livre n'ouvre pas le zoom
 if(touch){const c=await page.context().newCDPSession(page);const ev=(type,x)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:box.y}]});
  await ev('touchStart',box.x);for(let i=1;i<=6;i++)await ev('touchMove',box.x+i*10);await ev('touchEnd');}
 else{await page.mouse.move(box.x,box.y);await page.mouse.down();for(let i=1;i<=6;i++)await page.mouse.move(box.x+i*10,box.y);await page.mouse.up();}
 await page.waitForTimeout(300);
 const rot=await page.evaluate(()=>({zoom:!!$('#zoom55.on'),tf:$('#b3v .bx').style.transform}));
 check(!rot.zoom&&rot.tf!==st0.tf,'faire tourner le livre ne déclenche pas le zoom',JSON.stringify(rot));
 // V2.58 : barre d'outils tranche / couverture sous le livre 3D
 {const rect=async()=>page.evaluate(()=>{const b=$('#b3v').getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2};});
  const op=async()=>{await page.evaluate(()=>{modalLeaveGuard=null;try{closeModal();}catch(e){}});await page.waitForTimeout(300);const p=await rect();await tap(p.x,p.y);};
  await op();
  const t=await page.evaluate(()=>{const o=$('#zoom55.on');const bar=o&&o.querySelector('.z58-tools');if(!bar)return null;const br=bar.getBoundingClientRect(),st=o.querySelector('.z56-stage').getBoundingClientRect(),hint=o.querySelector('.z55-hint').getBoundingClientRect();
   const bs=[...bar.querySelectorAll('.z58-b')].map(b=>{const r=b.getBoundingClientRect();return {t:b.textContent,h:Math.round(r.height)};});
   return {grps:[...bar.querySelectorAll('.z58-grp')].map(g=>g.dataset.grp),bs,barTop:Math.round(br.top),stBot:Math.round(st.bottom),hintBot:Math.round(hint.bottom)};});
  check(t&&t.grps.includes('spine')&&t.grps.includes('cover'),'barre d’outils : groupes Tranche et Couverture',JSON.stringify(t&&t.grps));
  if(t){const labels=t.bs.map(b=>b.t).join(' | ');check(/Agrandir/.test(labels)&&/détourage/.test(labels)&&/couverture/.test(labels)&&/dos du livre/.test(labels),'outils présents',labels);
   check(t.stBot<=t.barTop+4&&t.hintBot<=vw.h-safe.bottom+1,'livre, outils et aide sans chevauchement, hors barre d’accueil',JSON.stringify({stBot:t.stBot,barTop:t.barTop,hintBot:t.hintBot}));
   check(t.bs.every(b=>b.h>=36),'boutons assez grands pour le doigt',t.bs.map(b=>b.h).join(','));}
  if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_'+mode+'_outils.png'});
  const g=await page.evaluate(()=>{const r=$('#zoom55 .z58-t').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};});await tap(g.x,g.y);
  check(await page.evaluate(()=>!!$('#zoom55.on')),'toucher la barre (hors bouton) ne ferme pas le zoom');
  const pos=async lab=>page.evaluate(l=>{const b=[...$$('#zoom55 .z58-b')].find(x=>x.textContent.includes(l));if(!b)return null;b.scrollIntoView({block:'nearest',inline:'nearest'});const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};},lab);
  let p=await pos('couverture');if(p)await tap(p.x,p.y);await page.waitForTimeout(700);
  let m=await page.evaluate(()=>({zoom:!!$('#zoom55.on'),modal:!!$('#modal.on'),title:($('#modal.on .dhead')||{}).textContent}));
  check(!m.zoom&&m.modal&&/ouverture/i.test(m.title||''),'bouton couverture : ouvre l’outil Couverture',JSON.stringify(m).slice(0,200));
  await op();p=await pos('Agrandir');if(p)await tap(p.x,p.y);await page.waitForTimeout(700);
  m=await page.evaluate(()=>({zoom:!!$('#zoom55.on'),loupe:!!$('#modal.on #lpW')}));
  check(!m.zoom&&m.loupe,'bouton Agrandir : ouvre la tranche en grand',JSON.stringify(m));
  await page.evaluate(()=>{modalLeaveGuard=null;try{closeModal();}catch(e){}});await page.waitForTimeout(300);}
 // livre sans couverture : grande face avec titre
 await page.evaluate(()=>openBook(books.find(b=>!b.cover).id));await page.waitForTimeout(1500);
 const b2=await page.evaluate(()=>{const r=$('#b3v').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};});await tap(b2.x,b2.y);
 const f=await page.evaluate(()=>{const o=$('#zoom55.on .z56-stage .front');return o?{txt:o.textContent,w:Math.round(o.getBoundingClientRect().width),fs:getComputedStyle(o.querySelector('.ftx')).fontSize}:null;});
 const c2=await page.evaluate(()=>{const bx=$('#zoom55 .z56-stage .bx');return bx?{faces:bx.querySelectorAll('.fc').length,imgs:bx.querySelectorAll('img').length}:null;});
 check(c2&&c2.faces===6&&c2.imgs===0,'livre sans couverture ni dos : volume fermé, faces de couleur',JSON.stringify(c2));
 check(f&&/Sans couverture/.test(f.txt)&&f.w>=130&&parseFloat(f.fs)>=14,'livre sans couverture : volume agrandi avec titre lisible',JSON.stringify(f));
 
 if(OUT&&mode==='dark')await page.screenshot({path:OUT+'_'+slug(name)+'_sanscouv.png'});
 if(touch)await tap(vw.w/2,30);else await page.keyboard.press('Escape');await page.waitForTimeout(300);
 check(!(await page.evaluate(()=>!!$('#zoom55.on'))),'zoom refermé');
 const v=await page.evaluate(()=>VERSION);check(v>='2.58','version 2.58',v);
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 for(const mode of ['dark','light']){
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}},{top:59,bottom:34},mode);
 await run('iPhone paysage',{viewport:{width:852,height:393},ctxOpts:{hasTouch:true,isMobile:true}},{top:0,bottom:21,left:59,right:59},mode);
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:20},mode);
 await run('Android',{viewport:{width:412,height:915},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:0},mode);
 await run('PC',{viewport:{width:1440,height:900}},{top:0,bottom:0},mode);}
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
