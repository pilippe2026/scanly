// V4.99 : une collection d'éditeur ne remplace plus le titre du livre ; les vraies séries ne changent pas.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{const T=await start({viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}}),P=T.page;await T.open(APP,300);
 const r=await P.evaluate(async()=>{localStorage.setItem('scanly_isbn319on','0');const c=await newCase('Salon',3);const D=[
  ['tour','Le Tour du monde en 80 jours','Classiques & Cie Collège',25,'Roman','Jules Verne'],['dalai','Voyage aux confins de l’esprit','Aventure Secrète',9190,'Essai','Le Dalaï-Lama'],['folio','Candide','Folio',31,'Roman','Voltaire'],['bouddha','Le Sens de la vie','Spiritualités vivantes',88,'Essai','Kalou'],
  ['clans','Retour à l’état sauvage','La Guerre des Clans',1,'Roman','Erin Hunter'],['piece','One Piece','One Piece',104,'Manga','Oda'],['aster','Le Devin','Astérix',19,'BD','Goscinny'],['perry','Le Piège','Perry Rhodan',142,'Roman','Scheer'],['perry1','Opération Astrée','Perry Rhodan',1,'Roman','Scheer'],['choix','Mon livre','Ma série',70,'Roman','X']];
  const L=D.map(([id,title,series,volume,type,author],i)=>newBook({id,title,series,volume,type,author,caseId:c.id,row:1,position:i+1}));await DB.putMany('books',L);books.push(...L);SMETA['ma serie']={natU:'oui'};renderAll();setView('cat');await sleep(300);
  const o={};document.querySelectorAll('#grid .bk').forEach(e=>{o[e.dataset.id]=e.querySelector('.t').textContent.trim();});setView('list');await sleep(200);const li=document.querySelector('#tlist tr[data-id=tour]').textContent;setView('lib');renderRoom(true);await sleep(300);
  o.liste=li;o.piece3d=document.querySelector('#unit .book[data-id=tour]').textContent;return o;});
 const V={tour:'Le Tour du monde en 80 jours',dalai:'Voyage aux confins de l’esprit',folio:'Candide',bouddha:'Le Sens de la vie',clans:'La Guerre des Clans – T1',piece:'One Piece – T104',aster:'Astérix – T19',perry:'Perry Rhodan – T142',perry1:'Perry Rhodan – T1',choix:'Ma série – T70'};

 const cv=await P.evaluate(async()=>{setView('cat');await sleep(300);const f=i=>document.querySelector('#grid .bk[data-id='+i+'] .phc');return {t:f('tour').textContent,n:!!f('tour').querySelector('.phv'),c:f('clans').querySelector('.phv').textContent,large:[...document.querySelectorAll('#grid .phv')].some(e=>e.offsetWidth>e.parentElement.clientWidth)};});
 check(/Tour du monde/.test(cv.t)&&!/Classiques/.test(cv.t)&&!cv.n&&cv.c==='1'&&!cv.large,'couverture dessinée : le titre, sans numéro de collection ; rien ne déborde',JSON.stringify(cv));
 for(const k in V)check(r[k]===V[k],'catalogue : '+V[k],r[k]);
 check(/Collège n° 25/.test(r.liste),'liste : numéro de collection',r.liste);check(/Tour du monde/.test(r.piece3d)&&!/25/.test(r.piece3d),'pièce 3D : le titre sur le dos, sans numéro de tome',r.piece3d);
 if(OUT){await P.evaluate(()=>setView('cat'));await P.waitForTimeout(400);await P.screenshot({path:OUT+'_catalogue.png'});}
 const ms=await P.evaluate(()=>{const g=books.splice(0);for(let i=0;i<3000;i++)books.push(newBook({title:'Titre '+i,series:'Série '+i%300,volume:i%90+1,type:'Roman'}));const t=performance.now();books.forEach(tome499);const m=Math.round(performance.now()-t);books.length=0;books.push(...g);return m;});check(ms<300,'3 000 livres : sans attente',ms+' ms');
 check(await P.evaluate(()=>helpCoverage61().every(x=>x.ok)&&+VERSION>=4.99),'version et aide');check(!T.errors.length,'aucune erreur',T.errors.slice(0,3).join(' | '));await T.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})().catch(e=>{console.error(e);process.exit(1);});
