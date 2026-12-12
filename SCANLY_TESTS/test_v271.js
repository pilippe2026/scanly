// V2.71 : laisser un espace (serre-livre) entre des livres d'une étagère : menu d'étagère, choix d'un livre,
// largeur, déplacement, retrait, ↶/↷, ajout après l'espace, photo d'étagère, livre déplacé/supprimé. iPhone, iPad, Mac/PC.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
async function run(name,opt,safe,touch){
 console.log('— '+name);const T=await start({...opt,safe});const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','k');localStorage.setItem('scanly_cov69_offer','1');const c=await newCase('Salon',3),d=await newCase('Bureau',3);
  await DB.putMany('books',['A','B','C'].map((t,i)=>newBook({title:t,author:'X',caseId:c.id,row:1,position:i+1})).concat([newBook({title:'Z',author:'Y',caseId:d.id,row:1,position:1})]));
  localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>3);await page.waitForTimeout(900);
 const ev=async(fn,arg)=>{await page.evaluate(()=>document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));return page.evaluate(fn,arg);}; // V2.70 : un geste = une étape de ↶
 const tap=async sel=>{const el=await page.$(sel);if(!el)throw new Error('absent '+sel);if(touch)await el.tap();else await el.click();await page.waitForTimeout(250);};
 const st=()=>page.evaluate(()=>books.filter(b=>b.caseId===cases.find(c=>c.name==='Salon').id&&(b.row||1)===1).sort((a,b)=>a.position-b.position).map(b=>b.title+(b.gapAfter?'['+b.gapAfter+']':'')).join(' '));
 const shelf=()=>page.evaluate(()=>{openShelfMenu20(cases.find(c=>c.name==='Salon').id+'|1');});
 check(await st()==='A B C','étagère de départ, sans espace');
 check(await ev(()=>$$('#unit .gap71').length)===0,'aucun serre-livre ajouté tant qu’on n’en demande pas');
 // espace au bout
 await shelf();await page.waitForTimeout(200);
 const btns=await ev(()=>[!!$('#shGapEnd71'),!!$('#shGapPick71')]);check(btns[0]&&btns[1],'menu d’étagère : « Espace au bout » et « Espace après un livre… »');
 await tap('#shGapEnd71');
 check(await st()==='A B C[45]','« Espace au bout » : espace après le dernier livre',await st());
 const g=await ev(()=>{const e=$('#unit .gap71');if(!e)return null;const r=e.getBoundingClientRect();return {w:r.width,n:$$('#unit .gap71').length};});
 check(g&&g.n===1&&g.w>5,'serre-livre visible dans la pièce 3D',JSON.stringify(g));
 const saved=await ev(()=>DB.all('books').then(a=>a.find(b=>b.title==='C').gapAfter));check(saved===45,'espace enregistré avec le livre (sauvegarde/synchro)',String(saved));
 // un livre ajouté ensuite se place après l'espace
 await ev(async()=>{const c=cases.find(c=>c.name==='Salon');const b=newBook({title:'D',author:'X',caseId:c.id,row:1,position:nextPos(c.id,1)});await saveBook(b);renderRoom();});await page.waitForTimeout(200);
 const gapPx=await ev(()=>{const R=id=>$(`#unit .book[data-id="${id}"] .fr`).getBoundingClientRect();const c=books.find(b=>b.title==='C'),d=books.find(b=>b.title==='D'),b=books.find(b=>b.title==='B');return {cd:R(d.id).left-R(c.id).right,bc:R(c.id).left-R(b.id).right};});
 check(await st()==='A B C[45] D'&&gapPx.cd>gapPx.bc+10,'livre ajouté plus tard : après l’espace, pas collé',JSON.stringify(gapPx));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_espace.png'});
 // menu du serre-livre
 await tap('#unit .gap71');
 check(await ev(()=>!!$('#mbox .g71')&&/C/.test($('#mbox .g71').textContent)),'toucher le serre-livre ouvre son menu');
 const fit=await ev(()=>{const r=$('#mbox').getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;});check(fit,'menu dans l’écran');
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_menu.png'});
 await tap('[data-g71w="80"]');check(await st()==='A B C[80] D','largeur « Grand »');
 await tap('[data-g71m="-1"]');check(await st()==='A B[80] C D','déplacé d’un livre à gauche',await st());
 await ev(()=>closeModal());
 await ev(()=>undo());await page.waitForTimeout(300);check(await st()==='A B C[80] D','↶ annule le déplacement',await st());
 await ev(()=>undo());await page.waitForTimeout(300);check(await st()==='A B C[45] D','↶ annule la largeur',await st());
 await ev(()=>redo());await page.waitForTimeout(300);check(await st()==='A B C[80] D','↷ rétablit',await st());
 // choisir un livre
 await shelf();await page.waitForTimeout(200);await tap('#shGapPick71');
 check(await ev(()=>document.body.classList.contains('pick71')&&$('#pick71').classList.contains('on')),'mode « touchez le livre » affiché');
 await ev(()=>{const id=books.find(b=>b.title==='A').id;$(`#unit .book[data-id="${id}"]`).click();});await page.waitForTimeout(400);
 check(await st()==='A[45] B C[80] D'&&!(await ev(()=>!!$('#mbox .fiche,#drawer.on'))),'livre touché : espace après lui, pas d’ouverture de fiche',await st());
 // livre qui tient l'espace déplacé vers un autre meuble : l'espace reste entre les mêmes groupes
 await ev(async()=>{await moveBooks([books.find(b=>b.title==='C').id],cases.find(c=>c.name==='Bureau').id,1,'test');});await page.waitForTimeout(300);
 check(await st()==='A[45] B[80] D','livre déplacé ailleurs : l’espace passe au livre précédent',await st());
 check(await ev(()=>!books.find(b=>b.title==='C').gapAfter),'le livre déplacé n’emporte pas l’espace');
 await ev(()=>undo());await page.waitForTimeout(300);check(await st()==='A[45] B C[80] D','↶ remet le livre et son espace',await st());
 // suppression puis restauration
 await ev(async()=>{await deleteBooks([books.find(b=>b.title==='C').id],'test',false);});await page.waitForTimeout(500);
 check(await st()==='A[45] B[80] D','livre supprimé : l’espace reste',await st());
 await ev(async()=>{const t=(await DB.all('trash')).pop();await restoreTrash(t.trashBatch);});await page.waitForTimeout(500);
 check(await st()==='A[45] B C[80] D','restauré depuis la corbeille : un seul espace, à sa place',await st());
 // photo d'étagère : la case « Laisser un espace »
 await ev(async()=>{const c=cases.find(c=>c.name==='Bureau');closeModal();openScan();await new Promise(r=>setTimeout(r,400));
   const cv=document.createElement('canvas');cv.width=300;cv.height=200;shots=[cv.toDataURL('image/jpeg',.8)];
   detected=[1,2].map(j=>({id:uid(),title:'Scan '+j,author:'B',type:'Roman',_shot:0,_sel:true,row:1,position:j,_prow:1}));REV38.base=1;renderReview();$('#rCase').value=c.id;});
 await page.waitForTimeout(300);
 check(await ev(()=>!!$('#rGap71')),'photo d’étagère : case « Laisser un espace » proposée');
 await ev(()=>{$('#rGap71').checked=true;$('#rGB').checked=false;$('#rAI').checked=false;window.confirm=m=>{window._m71=m;return true;};});
 await ev(()=>$('#rAdd').click());await page.waitForTimeout(1500);
 const bz=await ev(()=>books.filter(b=>b.caseId===cases.find(c=>c.name==='Bureau').id).sort((a,b)=>a.position-b.position).map(b=>b.title+(b.gapAfter?'['+b.gapAfter+']':'')).join(' '));
 check(bz==='Z C[80] Z[45] Scan 1 Scan 2'||/\[45\] Scan 1 Scan 2$/.test(bz),'livres de la photo rangés après un espace',bz);
 check(/espace \(serre-livre\)/.test(await ev(()=>window._m71||'')),'confirmation : mentionne l’espace');
 await ev(()=>undo());await page.waitForTimeout(500);
 const bz2=await ev(()=>books.filter(b=>b.caseId===cases.find(c=>c.name==='Bureau').id).map(b=>b.title+(b.gapAfter?'['+b.gapAfter+']':'')).join(' '));
 check(!/Scan/.test(bz2)&&!/Z\[/.test(bz2),'↶ retire les livres ajoutés ET l’espace',bz2);
 // retirer depuis le menu
 await ev(()=>{curCase=cases.find(c=>c.name==='Salon').id;renderRoom(true);});await page.waitForTimeout(200);
 await ev(()=>{const id=books.find(b=>b.title==='A').id;$(`#unit .gap71[data-gap="${id}"]`).click();});await page.waitForTimeout(250);
 await tap('#g71Del');check(await st()==='A B C[80] D','« Retirer l’espace »',await st());
 // ranger automatiquement
 await ev(()=>autoSort('title'));await page.waitForTimeout(500);check(!/\[/.test(await st()),'« Ranger automatiquement » retire les espaces',await st());
 await ev(()=>undo());await page.waitForTimeout(400);check(await st()==='A B C[80] D','↶ les remet',await st());
 // vue d'ensemble
 await ev(()=>{curCase=ALL;renderRoom(true);});await page.waitForTimeout(250);
 check(await ev(()=>$$('#unit .gap71').length)>=1,'vue « Tous les meubles » : serre-livre affiché');
 // aide
 const h=await ev(()=>{const t=themes51().flatMap(x=>x.topics||[]).find(p=>p.g71);return !!(t&&t.v.includes('2.71')&&t.steps.length===3);});check(h,'aide : sujet « Laisser un espace sur une étagère » V2.71');
 const srch=await ev(()=>themes51().flatMap(x=>x.topics).filter(p=>/serre/.test(p.kw||'')).length);check(srch>=1,'recherche « serre-livre » dans l’aide');
 const tour=await ev(()=>steps41().find(s=>s.t==='Les numéros d’étagère')?.x||'');check(/espace/.test(tour)||!tour,'visite guidée mise à jour');
 const cov=await ev(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(await ev(()=>VERSION)>='2.71','version 2.71');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}},{top:59,bottom:34},true);
 await run('iPhone paysage',{viewport:{width:852,height:393},ctxOpts:{hasTouch:true,isMobile:true}},{top:0,bottom:21},true);
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:20},true);
 await run('Mac/PC',{viewport:{width:1440,height:900}},{top:0,bottom:0},false);
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
