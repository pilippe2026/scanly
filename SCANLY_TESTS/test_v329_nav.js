// V3.29 : navigation unifiée (onglets iPhone, vues en boutons, « Plus », Liste en cartes, porte « Ajouter » unique, cadrage auto de la pièce 3D).
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const seed=async page=>page.evaluate(async()=>{const c=await newCase('Salon',3);curCase=c.id;const L=[];
  for(let i=0;i<18;i++)L.push(newBook({title:'Roman numéro '+i+' au titre assez long pour tester la carte',author:'Victor Hugo',series:i<6?'Les Gardiens':'',volume:i<6?String(i+1):'',caseId:c.id,row:1+i%3,position:i,status:i%2?'Lu':'En cours',rating:i%5}));
  L.push(newBook({title:'Envie',author:'W',wish:true}));books.push(...L);await DB.putMany('books',L);renderAll();});
(async()=>{
 {console.log('— iPhone');const T=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;await T.open(APP,600);await seed(page);await page.waitForTimeout(900);
  check(await page.evaluate(()=>VERSION>='3.29'),'version ≥ 3.29');
  const tb=await page.evaluate(()=>[...document.querySelectorAll('#tabs29 button')].map(b=>b.dataset.tab+':'+b.textContent.trim()).join());
  check(tb==='lib:Bibliothèque,reads:Lectures,add:Ajouter,loan:Prêts,more:Plus','5 onglets : Bibliothèque, Lectures, Ajouter, Prêts, Plus',tb);
  const top=await page.evaluate(()=>({sel:!!document.querySelector('#viewCompact19')?.offsetParent,seg:[...document.querySelectorAll('#viewSeg button')].filter(b=>b.offsetParent).map(b=>b.dataset.v).join(),fab:getComputedStyle(document.querySelector('#fab')).display}));
  check(!top.sel&&top.seg==='lib,cat,list,series','en haut : 4 boutons de vues, plus de menu déroulant',JSON.stringify(top));
  check(top.fab==='none','pas de bouton flottant');
  const fr=await page.evaluate(()=>{const u=document.querySelector('#unit .fr')?document.querySelector('#unit').getBoundingClientRect():null,v=document.querySelector('#viewport').getBoundingClientRect();return {z:VIEW.z,w:u&&u.width/v.width,l:u&&u.left>=v.left-1,r:u&&u.right<=v.right+1};});
  check(fr.z>1.3&&fr.w>.6&&fr.l&&fr.r,"pièce 3D cadrée sur le meuble (zoom > 130 %, rien de coupé)",JSON.stringify(fr));
  if(OUT)await page.screenshot({path:OUT+'_iphone_piece.png'});
  await page.click('#viewSeg [data-v=list]');await page.waitForTimeout(500);
  const L=await page.evaluate(()=>{const t=document.querySelector('#tlist'),v=document.querySelector('#v-list');return {cards:t.classList.contains('cards325'),n:t.querySelectorAll('tr.c325').length,th:t.querySelectorAll('th').length,over:v.scrollWidth-v.clientWidth,cov:t.querySelectorAll('tr.c325 .cv325 .cover').length,h:t.querySelector('tr.c325').getBoundingClientRect().height};});
  check(L.cards&&L.n===19&&!L.th&&L.cov===19,'Liste en cartes avec couverture',JSON.stringify(L));
  check(L.over<=1&&L.h<140,'aucun débordement à droite, cartes compactes',JSON.stringify(L));
  if(OUT)await page.screenshot({path:OUT+'_iphone_liste.png'});
  const id=await page.evaluate(()=>document.querySelector('#tlist tr.c325').dataset.id);
  await page.click(`#tlist tr[data-id="${id}"] .ck325 input`);await page.waitForTimeout(200);
  check(await page.evaluate(id=>SEL.has(id)&&document.querySelector(`#tlist tr[data-id="${id}"]`).classList.contains('chk'),id),'case à cocher de la carte');
  await page.evaluate(()=>{SEL.clear();renderAll();});
  await page.click(`#tlist tr[data-id="${id}"] .tx325`);await page.waitForTimeout(700);
  check(await page.evaluate(()=>document.querySelector('#drawer').classList.contains('on')),'toucher la carte ouvre la fiche');
  await page.evaluate(()=>{bookDirty=false;closeDrawer();});await page.waitForTimeout(300);
  await page.click('#tabs29 [data-tab=more]');await page.waitForTimeout(400);
  const M=await page.evaluate(()=>[...document.querySelectorAll('#mbox .more325 .sheet29-b')].map(b=>b.id.replace('mo325','')).join());
  check(M==='mo341Sug,Wish,Dash,Rev,mo484Fam,Save,Set','« Plus » : Suggestions (V3.41), Souhaits, Tableau de bord, À vérifier, Sauvegarder, Paramètres (V3.53 : IA, synchro et aide restent en haut)',M);
  await page.click('#mo325Wish');await page.waitForTimeout(500);
  const W=await page.evaluate(()=>({v:document.querySelector('.view.on').id,tab:tab29,t:document.querySelector('#vtitle325 h2')?.textContent,vis:!!document.querySelector('#vtitle325')?.offsetParent,seg:!!document.querySelector('#viewSeg').offsetParent}));
  check(W.v==='v-wish'&&W.tab==='more'&&W.t==='Souhaits'&&W.vis&&!W.seg,'Souhaits : titre en haut, onglet Plus allumé',JSON.stringify(W));
  await page.click('#vtitle325 .back325');await page.waitForTimeout(400);
  const B=await page.evaluate(()=>({v:document.querySelector('.view.on').id,tab:tab29}));
  check(B.v==='v-list'&&B.tab==='lib','‹ revient à la dernière vue de la bibliothèque (Liste)',JSON.stringify(B));
  await page.click('#tabs29 [data-tab=reads]');await page.waitForTimeout(500);
  const R=await page.evaluate(()=>({v:document.querySelector('.view.on').id,tab:tab29,t:document.querySelector('#vtitle325 h2')?.textContent}));
  check((R.v==='v-reads'||(R.v==='v-dash'&&R.t==='Lectures'))&&R.tab==='reads','onglet Lectures',JSON.stringify(R));
  await page.click('#tabs29 [data-tab=lib]');await page.waitForTimeout(400);
  check(await page.evaluate(()=>document.querySelector('.view.on').id==='v-list'&&tab29==='lib'),'onglet Bibliothèque : retour à la dernière vue choisie');
  await page.click('#tabs29 [data-tab=add]');await page.waitForTimeout(400);
  check(await page.evaluate(()=>!!document.querySelector('#mbox #ad29Cam')),'onglet Ajouter : menu d’ajout');
  await page.evaluate(()=>closeModal());
  const H=await page.evaluate(()=>{const all=themes51().flatMap(t=>t.topics||[]);const p=all.find(x=>x.knav329);return p?p.v.join()+'|'+p.steps.length:'';});
  check(/3\.29.*\|7/.test(H),'aide : sujet « Se repérer : une seule navigation »',H);
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
  await T.close();}
 {console.log('— iPhone SE');const T=await start({viewport:{width:320,height:568},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;await T.open(APP,600);await seed(page);await page.waitForTimeout(700);
  const S=await page.evaluate(()=>{const s=document.querySelector('#viewSeg'),f=document.querySelector('#filtersOpen19').getBoundingClientRect();return {over:s.scrollWidth-s.clientWidth,fr:f.right<=innerWidth};});
  check(S.over<=2&&S.fr,'les 4 vues et « Filtres » tiennent sur un petit écran',JSON.stringify(S));
  if(OUT)await page.screenshot({path:OUT+'_se.png'});await T.close();}
 {console.log('— iPhone couché');const T=await start({viewport:{width:844,height:390},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;await T.open(APP,600);await seed(page);await page.waitForTimeout(700);
  await page.click('#hScan');await page.waitForTimeout(400); // V4.31 : bouton direct (avant : menu ☰)
  check(await page.evaluate(()=>!!document.querySelector('#mbox #ad29Cam')),'bouton Ajouter : même menu');
  check(await page.evaluate(()=>VIEW.z<1.05),'pas de cadrage serré à l’horizontale');await T.close();}
 {console.log('— PC');const T=await start({viewport:{width:1440,height:900}});const {page}=T;await T.open(APP,600);await seed(page);await page.waitForTimeout(700);
  const P=await page.evaluate(()=>({fab:getComputedStyle(document.querySelector('#fab')).display,lb:document.querySelector('#hScan').textContent.trim(),z:VIEW.z,seg:[...document.querySelectorAll('#viewSeg button')].filter(b=>b.offsetParent).length,title:!!document.querySelector('#vtitle325')?.offsetParent}));
  check(P.fab==='none'&&P.lb==='Ajouter','une seule porte « Ajouter » en haut, plus de boutons flottants',JSON.stringify(P));
  check(P.z>=1&&P.seg>=7&&!P.title,'PC : pièce (cadrée depuis la V3.55) et sélecteur de vues',JSON.stringify(P));
  await page.click('#hScan');await page.waitForTimeout(400);
  check(await page.evaluate(()=>['ad29Cam','ad29Imp','ad29Rf','ad29Man','ad29Csv'].every(i=>document.getElementById(i))),'« Ajouter » ouvre le menu commun');
  await page.evaluate(()=>{closeModal();setView('list');});await page.waitForTimeout(400);
  check(await page.evaluate(()=>!document.querySelector('#tlist').classList.contains('cards325')&&document.querySelectorAll('#tlist th').length>=10),'PC : la Liste reste un tableau');
  await page.setViewportSize({width:560,height:900});await page.waitForTimeout(500);
  check(await page.evaluate(()=>document.querySelector('#tlist').classList.contains('cards325')),'fenêtre étroite : la Liste passe en cartes');
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 process.exit(failures()?1:0);
})();
