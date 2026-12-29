// V4.66 : livres posés à l'horizontal : repérés sur la photo (sur une rangée, en pile), cadre à la main, rangés couchés sans déformation,
// ancien livre écrasé réparé, position modifiable dans la fiche. PHOTO=préfixe : captures à regarder.
const {start,check,failures}=require('./harness');const fs=require('fs');const APP=process.argv[2];const wait=ms=>new Promise(r=>setTimeout(r,ms));
const shot=(p,n,o={})=>process.env.PHOTO?p.screenshot({path:process.env.PHOTO+n,...o}):null;
(async()=>{for(const [nom,vp,ctx] of [['iPhone',{width:390,height:844},{hasTouch:true,isMobile:true,deviceScaleFactor:3}],['PC',{width:1440,height:900},{}]]){
 console.log(nom);const S=await start({viewport:vp,ctxOpts:ctx});const {page}=S;await S.open(APP,300);
 await page.evaluate(()=>{localStorage.setItem('scanly_mode','fast');localStorage.setItem('scanly_key','k');cfg.key='k';
  const W=2400,H=2300,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#d9d2c8';x.fillRect(0,0,W,H);x.fillStyle='#7d5f45';for(const y of [0,1100,2180])x.fillRect(0,y,W,120);
  const T=[];const tr=(t,X,y,w,h,col,plat,env)=>{x.save();if(plat){x.translate(X,y);if(env){x.translate(w,h);x.rotate(Math.PI);}}else{x.translate(X,y+h);x.rotate(-Math.PI/2);}
    const L=plat?w:h,E=plat?h:w;x.fillStyle=col;x.fillRect(0,0,L,E);x.fillStyle='#f2dd9a';x.fillRect(18,0,8,E);x.fillRect(L-60,0,8,E);x.fillStyle='#fff';x.font=`bold ${Math.round(E*.5)}px Arial`;x.textBaseline='middle';x.fillText(t,L*.14,E*.52,L*.6);x.fillStyle='#e33';x.fillRect(L-44,E*.3,26,E*.4);x.restore();
    x.strokeStyle='rgba(0,0,0,.65)';x.lineWidth=3;x.strokeRect(X,y,w,h);T.push({t,x0:X,y0:y,x1:X+w,y1:y+h,plat,env});};
  const C=['#1d2f5e','#7a1f2b','#1f5a3c','#5b3a7a','#a0541b','#24556b','#6b6420','#813b5e'];
  let X=300;for(let i=0;i<8;i++){const w=96+i*17%30;tr('Tome '+(i+1),X,1100-560,w,560,C[i]);X+=w+3;}
  tr('MERLIN',430,1100-560-104,556,102,'#2b3038',true,true);           // couché sur la rangée, tête en bas
  for(let i=0;i<3;i++)tr('PILE '+'ABC'[i],1500+i*12,1100-(i+1)*92,540,90,['#8c2f1c','#2a6d75','#3c3c78'][i],true);   // pile sur la planche
  X=300;for(let i=0;i<9;i++){const w=90+i*23%34;tr('Bas '+(i+1),X,2180-600,w,600,C[(i+3)%8]);X+=w+3;}
  window.P={u:c.toDataURL('image/jpeg',.93),W,H,T};const n0=nettes450;window.LS=[];nettes450=async function(u,L,a,b,v){LS.push({L,v});return n0.apply(this,arguments);};
  window.trouve=(s,v)=>{const q=s.Q.map(z=>v?v(z):z),X=q.reduce((n,p)=>n+p[0],0)/4,Y=q.reduce((n,p)=>n+p[1],0)/4;return T.find(g=>X>g.x0&&X<g.x1&&Y>g.y0&&Y<g.y1);};
  window.sansPlat=false;gemini=async parts=>{const t=parts[0].text||'';
   if(/Tu es un expert/.test(t)){window.ENS=t;return {livres:T.filter(g=>!sansPlat||!g.plat).map((g,i)=>{const j=(i*7%5-2)*3;return {titre:g.t,confiance:.9,...(g.plat?{couche:true}:{}),boite:[(g.y0+j)/H*1000,(g.x0-j)/W*1000,(g.y1+j)/H*1000,(g.x1+j)/W*1000]};})};}
   if(/tranches de livres/.test(t)){const K=parts.filter(q=>/^Tranche k=/.test(q.text||''));window.OFF=window.OFF||0;const v=LS[0].v,A=[...LS.filter(l=>!l.L[0].plat).flatMap(l=>l.L),...LS.filter(l=>l.L[0]&&l.L[0].plat).flatMap(l=>l.L)].slice(OFF,OFF+K.length);OFF+=K.length;
    return A.map((s,k)=>{const g=trouve(s,v);return g?{k:k+1,titre:g.t,confiance:.95,...(g.env&&/posé à plat/.test(K[k].text)?{envers:true}:{})}:{k:k+1,livre:false};});}return [];};});
 const scan=()=>page.evaluate(async()=>{LS.length=0;OFF=0;const c=await newCase('Test '+cases.length,3);curCase=c.id;localStorage.setItem('scanly_case',c.id);openScan(c.id);shots.length=0;shots.push(P.u);renderShots();await analyze();
  return detected.map(d=>({t:d.title,r:d.row,p:d.position,c:d.couche466||'',b:d._box.map(Math.round)}));});
 const D=await scan();const att=await page.evaluate(()=>P.T.map(g=>({t:g.t,b:[g.y0/P.H,g.x0/P.W,g.y1/P.H,g.x1/P.W].map(v=>Math.round(v*1000))})));
 check(D.length===21&&new Set(D.map(d=>d.t)).size===21,'chaque livre repéré une fois, debout, couché ou en pile',D.map(d=>d.t+(d.c?'='+d.c:'')).join(', '));
 const ec=att.map(a=>{const d=D.find(x=>x.t===a.t);return [a.t,d?Math.max(...d.b.map((v,i)=>Math.abs(v-a.b[i]))):99];}).filter(e=>e[1]>5);check(!ec.length,'cadres justes (écart ≤ 0,5 % de la photo)',JSON.stringify(ec));
 const f=t=>D.find(d=>d.t===t)||{};check(f('MERLIN').c==='dessus'&&f('MERLIN').r===1&&['A','B','C'].every(k=>f('PILE '+k).c==='pile'&&f('PILE '+k).r===1)&&f('PILE A').p<f('PILE B').p&&f('PILE B').p<f('PILE C').p&&f('Bas 1').r===2&&!f('Tome 3').c,'bonne étagère, bonne pose, pile du bas vers le haut');
 await page.evaluate(()=>document.querySelector('#review .shotv').scrollIntoView());await wait(300);await shot(page,nom+'_verif.png');
 const sens=await page.evaluate(async()=>{const im=await srcToImg(detected.find(d=>d.title==='MERLIN').spineImg),c=document.createElement('canvas');c.width=imgW(im);c.height=imgH(im);const x=c.getContext('2d');x.drawImage(im,0,0);const p=y=>[...x.getImageData(Math.round(c.width*.5),Math.round(c.height*y),1,1).data].slice(0,3);return {w:c.width,h:c.height,haut:p(31/556),bas:p(1-31/556)};});
 check(sens.h>sens.w*4&&sens.haut[0]>180&&sens.haut[1]<110&&!(sens.bas[0]>180&&sens.bas[1]<110),'tranche enregistrée debout, tête en haut même photographiée à l’envers',JSON.stringify(sens));
 await page.evaluate(async()=>{document.querySelector('#rGB').checked=false;document.querySelector('#rAI').checked=false;AUTO84&&(AUTO84.on=false);await addDetected();});await wait(1500);
 const geo=()=>page.evaluate(()=>{const o={};document.querySelectorAll('#unit .book').forEach(e=>{const b=books.find(x=>x.id===e.dataset.id),s=e.style,f=e.querySelector('.fr').getBoundingClientRect(),r=e.getBoundingClientRect();o[b.title]={x:parseFloat(s.left),y:parseFloat(s.top),w:parseFloat(s.width),h:parseFloat(s.height),fw:f.width,fh:f.height,rw:r.width,rh:r.height,plat:e.classList.contains('plat466')};});return o;});
 let g=await geo();const M=g.MERLIN,T3=g['Tome 3'],A=g['PILE A'],B=g['PILE B'],C2=g['PILE C'];
 check(M&&M.plat&&M.w>M.h*3&&Math.abs(M.y+M.h-T3.y)<2,'pièce 3D : livre couché posé sur les livres debout',JSON.stringify([M,T3]));
 check(Math.abs(M.fw-M.rw)<M.rw*.06&&Math.abs(M.fw/M.fh-M.w/M.h)<M.w/M.h*.08,'photo de la tranche à ses proportions',`${M.fw.toFixed(0)}×${M.fh.toFixed(0)}`);
 check(Math.abs(A.y-B.y-B.h)<1&&Math.abs(B.y-C2.y-C2.h)<1&&Math.abs(A.y+A.h-(T3.y+T3.h))<1&&A.x>g['Tome 8'].x,'pile posée sur la planche',JSON.stringify([A,B,C2].map(o=>[o.x,o.y,o.w,o.h])));
 const ord=['Tome 1','Tome 2','Tome 3','Tome 4'].map(t=>g[t]);check(ord.slice(1).every((o,i)=>Math.abs(o.x-ord[i].x-ord[i].w)<3),'les livres debout restent serrés dessous');
 await page.evaluate(()=>closeModal());await wait(500);await shot(page,nom+'_piece.png');
 /* glisser : l'ordre ne change pas à cause du livre qui dépasse */
 check(await page.evaluate(()=>{const c=curCase,L=books.filter(b=>b.caseId===c&&b.row===1).sort((a,b)=>a.position-b.position).map(b=>b.id);return rowSlots(c,1).map(s=>s.id).join()===L.join();}),'rang des livres gardé pour le glisser-déposer');
 /* image partagée */
 const im=await page.evaluate(async()=>{const f=await dessin445({id:curCase});return new Promise(r=>{const q=new FileReader();q.onload=()=>r(q.result);q.readAsDataURL(f);});});check(im.length>50000,'image « Montrer mon étagère » dessinée');if(process.env.PHOTO)fs.writeFileSync(process.env.PHOTO+nom+'_montrer.jpg',Buffer.from(im.split(',')[1],'base64'));
 /* fiche */
 const id=await page.evaluate(()=>books.find(b=>b.title==='MERLIN').id);
 const fi=await page.evaluate(async id=>{openBook(id);await sleep(600);const s=document.querySelector('#ePose466'),av=books.find(b=>b.id===id).spineImg,q=JSON.stringify(books.find(b=>b.id===id).quad);if(!s)return null;const v=s.value;s.closest('details')&&(s.closest('details').open=true);document.querySelector('#bSens466').click();await sleep(900);const b=books.find(b=>b.id===id),tourne=b.spineImg!==av&&JSON.stringify(b.quad)!==q;document.querySelector('#ePose466').value='';document.querySelector('#bSave').click();await sleep(1100);const debout=!books.find(b=>b.id===id).couche466&&!document.querySelector(`#unit .book[data-id="${id}"]`).classList.contains('plat466');document.querySelector('#ePose466').value='dessus';document.querySelector('#bSave').click();await sleep(1100);return {v,tourne,debout,re:books.find(b=>b.id===id).couche466};},id);
 check(fi&&fi.v==='dessus'&&fi.tourne&&fi.debout&&fi.re==='dessus','fiche : position modifiable, tranche retournée',JSON.stringify(fi));
 await page.evaluate(()=>{const s=document.querySelector('#ePose466');for(let e=s;e;e=e.parentElement)if(e.tagName==='DETAILS')e.open=true;s.scrollIntoView({block:'center'});});await wait(300);await shot(page,nom+'_fiche.png');
 /* recadrage automatique dans l'éditeur */
 const ed=await page.evaluate(async id=>{const b=books.find(x=>x.id===id);b.quad=b.quad.map((p,i)=>[p[0]+(i%2?.004:-.004),p[1]+.004]);await openBookTool(b,'quad');await sleep(500);document.querySelector('#qeAuto').click();document.querySelector('#qeOk').click();await sleep(1500);const n=books.find(x=>x.id===id),B=quadBox(n.quad);closeModal();return {B:[B.y0,B.x0,B.y1,B.x1].map(v=>Math.round(v*1000)),c:n.couche466,r:n.wU/n.hU};},id);
 const am=att.find(a=>a.t==='MERLIN').b;check(ed.c==='dessus'&&ed.B.every((v,i)=>Math.abs(v-am[i])<=5)&&ed.r<.3,'« Détection automatique » suit un livre couché',JSON.stringify([ed,am]));
 /* cadre à la main : l'IA n'a pas vu les livres couchés */
 await page.evaluate(()=>{sansPlat=true;document.querySelector('#drawer .x')?.click();});const D2=await scan();check(!D2.some(d=>/MERLIN/.test(d.t)),'(IA qui oublie les livres couchés)',String(D2.length));
 await page.evaluate(()=>document.querySelector('[data-add48]').click());await page.waitForSelector('#qePlat466');await wait(500);await page.evaluate(()=>{const o=ED452.ed.setQ;ED452.ed.setQ=q=>{window.Q466=q;o(q);};});await page.click('#qePlat466');await wait(200);
 const q=await page.evaluate(()=>{const B=quadBox(Q466);return {r:(B.x1-B.x0)/(B.y1-B.y0),txt:document.querySelector('#qePlat466').textContent};});check(q.r>2&&q.txt==='Livre debout','« Livre couché » met le cadre à l’horizontale',JSON.stringify(q));await shot(page,nom+'_cadre.png');
 const mn=await page.evaluate(async()=>{const g=P.T.find(t=>t.t==='MERLIN');ED452.ed.setQ([[g.x0,g.y0],[g.x1,g.y0],[g.x1,g.y1],[g.x0,g.y1]]);ED452.ed.nudge(0,0);await sleep(150);document.querySelector('#qeOk').click();await sleep(700);const d=detected.find(x=>x.added48),i=await srcToImg(d.spineImg);return {c:d.couche466,r:d.row,p:d.position,h:imgH(i),w:imgW(i),hU:d.hU,wU:d.wU};});
 check(mn.c==='dessus'&&mn.r===1&&mn.h>mn.w*4&&mn.hU>mn.wU*4,'livre oublié ajouté à la main : couché sur ses voisins, sans déformation',JSON.stringify(mn));
 /* livre déjà enregistré avec une tranche écrasée */
 const rp=await page.evaluate(async()=>{closeModal();const x=document.createElement('canvas');x.width=500;x.height=100;const k=x.getContext('2d');k.fillStyle='#234';k.fillRect(0,0,500,100);k.fillStyle='#f00';k.fillRect(480,0,20,100);const b=newBook({title:'Écrasé',caseId:curCase,row:2,position:4,hU:90,wU:95,spineImg:x.toDataURL('image/jpeg',.95),quad:[[.2,.3],[.4,.3],[.4,.34],[.2,.34]]});await DB.put('books',b);books.push(b);const n=await repare466(),i=await srcToImg(b.spineImg);const n2=await repare466();return {n,n2,c:b.couche466,w:imgW(i),h:imgH(i),r:b.wU/b.hU,q:b.quad[0]};});
 check(rp.n===1&&rp.n2===0&&rp.c==='dessus'&&rp.h===500&&rp.w===100&&Math.abs(rp.r-.2)<.02&&Math.abs(rp.q[0]-.4)<.001,'livre déjà enregistré, tranche écrasée : réparé une seule fois',JSON.stringify(rp));
 if(nom==='PC'){await page.evaluate(()=>{curCase=ALL;renderRoom(true);});await wait(700);check(await page.evaluate(()=>[...document.querySelectorAll('#unit .plat466')].length>=5),'vue d’ensemble : livres couchés aussi');await shot(page,'ensemble.png');}
 const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length&&await page.evaluate(()=>+VERSION>=4.66&&JSON.stringify(themes51()).includes('Livres posés à l’horizontal')&&/couche/.test(ENS)),'aide à jour',h.join());
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
