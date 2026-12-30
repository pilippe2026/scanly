// V4.68 : un livre glissé se redresse entre deux livres debout, se couche au-dessus d'eux ou sur une pile ; repère, livre tenu, ordre, ↶, message, langues.
// PHOTO=prefixe : captures d'écran pendant le glisser et après.
const {start,check,failures}=require('./harness');const APP=process.argv[2],wait=n=>new Promise(r=>setTimeout(r,n));
const shot=(p,n)=>process.env.PHOTO?p.screenshot({path:process.env.PHOTO+n}):null;
(async()=>{await Promise.all([['iPhone',{width:390,height:844},{hasTouch:true,isMobile:true,deviceScaleFactor:3}],['PC',{width:1440,height:900},{}]].map(async([nom,vp,ctx])=>{
 const ok=(c,n,d)=>check(c,nom+' : '+n,d),S=await start({viewport:vp,ctxOpts:ctx});const {page}=S;await S.open(APP,300);
 await page.evaluate(async()=>{const c=await newCase('Essai',3);curCase=c.id;localStorage.setItem('scanly_case',c.id);const C=['#1d2f5e','#7a1f2b','#205a3a','#5a3a7a','#a0521d','#24566b'];let i=0;
  const add=async(title,row,position,couche466)=>{const w=60+i*13%26,x=document.createElement('canvas');x.width=w*2;x.height=600;const k=x.getContext('2d');k.fillStyle=C[i++%6];k.fillRect(0,0,w*2,600);k.fillStyle='#f33';k.fillRect(w/2,20,w,24);k.save();k.translate(w,560);k.rotate(-Math.PI/2);k.fillStyle='#fff';k.font='bold 54px Arial';k.textBaseline='middle';k.fillText(title,0,0);k.restore();
   const b=newBook({title,caseId:c.id,row,position,hU:145,wU:Math.round(w*145/300),spineImg:x.toDataURL('image/jpeg',.95)});if(couche466)b.couche466=couche466;await DB.put('books',b);books.push(b);};
  for(let n=1;n<=4;n++)await add('T'+n,1,n);await add('COUCHÉ',1,5,'dessus');for(let n=5;n<=8;n++)await add('T'+n,1,n+1);await add('PILE A',2,1,'pile');await add('PILE B',2,2,'pile');for(let n=1;n<=3;n++)await add('B'+n,2,n+2);setView('lib');renderAll();});
 await wait(1200);
 const cdp=ctx.hasTouch?await page.context().newCDPSession(page):null;
 const R=t=>page.evaluate(t=>{const r=document.querySelector(`#unit .book[data-id="${books.find(b=>b.title===t).id}"] .fr`).getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height,x:r.left+r.width/2,y:r.top+r.height/2};},t);
 const zone=n=>page.evaluate(n=>{const r=document.querySelector(`.dropz[data-row="${n}"]`).getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height};},n);
 const etat=n=>page.evaluate(n=>books.filter(b=>b.row===n).sort((a,b)=>a.position-b.position).map(b=>b.title+(b.couche466?'='+b.couche466:'')).join(' '),n);
 /* glisser : doigt tenu 600 ms sur iPhone, souris sur PC ; renvoie le repère et le livre tenu juste avant de lâcher */
 const glisse=async(t,x,y,photo)=>{const a=await R(t);const touch=(type,X,Y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:X,y:Y}]});
  if(cdp){await touch('touchStart',a.x,a.y);await wait(750);for(let i=1;i<=6;i++){await touch('touchMove',a.x+(x-a.x)*i/6,a.y+(y-a.y)*i/6);await wait(30);}}
  else{await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(x,y,{steps:6});}
  await wait(260);const v=await page.evaluate(()=>{const m=document.querySelector('#dropMark'),r=m.getBoundingClientRect(),g=document.querySelector('#dragGhost')?.getBoundingClientRect();return {vu:m.style.display==='block',couche:r.width>r.height,l:r.left,r:r.right,t:r.top,b:r.bottom,g:g?(g.width>g.height?'couché':'debout'):''};});
  if(photo)await shot(page,nom+'_'+photo+'.png');if(cdp)await touch('touchEnd');else await page.mouse.up();await wait(1300);v.msg=await page.evaluate(()=>document.querySelector('#undoTxt').textContent);return v;};
 const annule=async()=>{await page.evaluate(()=>document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));await page.evaluate(()=>undo());await wait(900);};
 const depart=await etat(1),dep2=await etat(2);
 let c=await R('T2'),d=await R('T3'),v=await glisse('COUCHÉ',(c.r+d.l)/2,c.y,'redresse');const q=await R('COUCHÉ');
 ok(await etat(1)==='T1 T2 COUCHÉ T3 T4 T5 T6 T7 T8','couché → entre deux livres debout : debout, à cette place',await etat(1));
 ok(v.vu&&!v.couche&&v.g==='debout'&&/redressé/.test(v.msg),'repère et livre tenu debout avant de lâcher, message clair',JSON.stringify(v));
 ok(q.h>q.w*3&&Math.abs(q.h-c.h)<c.h*.05,'tranche à ses proportions',`${q.w.toFixed(0)}×${q.h.toFixed(0)}`);await shot(page,nom+'_apres1.png');
 await annule();ok(await etat(1)===depart,'↶ : recouché, à sa place d’avant',await etat(1));
 c=await R('T6');d=await R('T7');const lie=await R('T2');v=await glisse('T2',(c.r+d.l)/2,c.t-c.h*.15,'couche');let k=await R('T2');
 ok(/T2=dessus/.test(await etat(1))&&/T6 T2=dessus T7/.test(await etat(1)),'debout → au-dessus des livres : couché là',await etat(1));
 ok(v.vu&&v.couche&&v.g==='couché'&&/couché/.test(v.msg)&&[(await R('T6')).t,(await R('COUCHÉ')).t].some(y=>Math.abs(k.b-y)<4)&&k.w>k.h*3,'repère couché, livre posé sur ses voisins',JSON.stringify([v,k]));await shot(page,nom+'_apres2.png');
 await annule();ok(await etat(1)===depart,'↶ : remis debout',await etat(1));
 c=await R('PILE A');v=await glisse('T8',c.x,c.t+1);ok(await etat(2)==='PILE A=pile T8=pile PILE B=pile B1 B2 B3','debout → dans la pile, entre deux livres couchés',await etat(2)+JSON.stringify(v));await annule();
 c=await R('PILE B');await glisse('T8',c.x,c.t-6);ok(await etat(2)==='PILE A=pile PILE B=pile T8=pile B1 B2 B3','debout → en haut de la pile',await etat(2));await annule();
 c=await R('B1');d=await R('B2');await glisse('PILE B',(c.r+d.l)/2,c.y);ok(await etat(2)==='PILE A=pile B1 PILE B B2 B3','livre de la pile → entre deux livres debout',await etat(2));await annule();
 c=await R('T5');d=await R('T6');await glisse('T1',(c.r+d.l)/2,c.t+3);ok(/^T2.* T5 T1 T6/.test(await etat(1)),'déplacement ordinaire près du haut des livres : reste debout',await etat(1));await annule();
 let z=await zone(3);await glisse('COUCHÉ',z.l+z.w*.5,z.b-z.h*.35);ok(await etat(3)==='COUCHÉ=pile','planche vide : le livre couché reste couché',await etat(3));await annule();
 z=await zone(3);await glisse('T1',z.l+z.w*.5,z.b-z.h*.35);ok(await etat(3)==='T1','planche vide : le livre debout reste debout',await etat(3));await annule();
 ok(await etat(1)===depart&&await etat(2)===dep2&&!await page.evaluate(()=>document.querySelector('#dragGhost')),'tout est revenu comme au départ',await etat(1));
 await page.evaluate(()=>{const b=books.find(b=>b.title==='T1');b.faceOut=true;b.cover=b.spineImg;renderAll();});await wait(400);c=await R('T6');await glisse('T1',c.x,c.t-c.h*.15);ok(!/T1=/.test(await etat(1)),'livre présenté de face : jamais couché',await etat(1));
 const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));ok(!h.length&&await page.evaluate(()=>+VERSION>=4.68&&JSON.stringify(themes51()).includes('Le repère doré vous le montre')),'aide à jour',h.join());
 ok(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();}));
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
