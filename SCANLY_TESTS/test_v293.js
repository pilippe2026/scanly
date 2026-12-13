// V2.93 : étagère rephotographiée : livres déjà présents remis dans l'ordre de la photo, sans doublon ; livres rangés ailleurs déplacés ; nouveaux livres à leur place ; annulable en une fois.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
let run=async function(name,opt){
 console.log('— '+name);const touch=!!opt.ctxOpts?.hasTouch;
 const T=await start(opt);const {page}=T;
 await T.open(APP,300);
 await page.evaluate(async()=>{const s=await newCase('Salon',3),b=await newCase('Bureau',2);
  const mk=(t,c,r,p,o={})=>newBook({title:t,author:'Auteur '+t,caseId:c.id,row:r,position:p,...o});
  await DB.putMany('books',[mk('Alpha',s,1,1),mk('Zeta',s,1,2),mk('Bravo',s,1,3),mk('Charlie',s,1,4),mk('Delta',s,1,5),mk('Echo',s,1,6),
   mk('Foxtrot',s,2,1),mk('Golf',s,2,2),mk('Xray',b,1,1),mk('Yankee',b,1,2),mk('Astérix',s,3,1,{series:'Astérix',volume:5,author:'Goscinny'})]);
  localStorage.setItem('scanly_case',s.id);localStorage.setItem('scanly_key','AIzaTEST123456');});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>10);await page.waitForTimeout(800);
 await page.evaluate(()=>{window.confirm=()=>true;window.prompt=()=>null;});
 // photo : rangée du haut = étagère 1 (C, A, Nouveau, X [autre meuble], F [étagère 2], B) ; 2e rangée = étagère 2 (G, Mike [nouveau]) ; 3e rangée : Astérix tome 5 lu avec un autre titre
 const setup=()=>page.evaluate(()=>{openScan();const salon=cases.find(c=>c.name==='Salon').id;
  const d=(t,prow,pos,o={})=>{const b=newBook({title:t,author:'Auteur '+t,row:prow,position:pos,type:'Roman',...o});b._prow=prow;b._shot=0;b._box=null;b.spineImg='';
   b._dup=!!t&&books.some(x=>!x.wish&&keyOf(x)===keyOf(b));b._sel=!b._dup;return b;};
  detected=[d('Charlie',1,1),d('Alpha',1,2),d('Nouveau',1,3),d('Xray',1,4),d('Foxtrot',1,5),d('Bravo',1,6),d('Golf',2,1),d('Mike',2,2),d('Le Combat des chefs',3,1,{series:'Astérix',volume:5,author:'Goscinny'})];
  REV38.base=1;REV38.merge=false;$('#sCase').value=salon;renderReview();$('#rCase').value=salon;renderReview();});
 await setup();await page.waitForTimeout(300);
 const rv=await page.evaluate(()=>({ord:!!$('#rOrd93')&&$('#rOrd93').checked,bad:[...document.querySelectorAll('#review tr.m93')].map(t=>t.querySelector('.badge.k')?.textContent),rows:detected.map(d=>d.row),ast:detected[8]._sel}));
 check(rv.ast===false,'Astérix reconnu (autre titre lu) : ligne décochée automatiquement');
 check(rv.ord,'case « Remettre dans l’ordre de la photo » cochée');
 check(rv.bad.length===7&&rv.bad.some(t=>/Vient de Bureau/.test(t))&&rv.bad.some(t=>/remis en ordre/.test(t)),'badges : déjà présent (remis à sa place / ailleurs : déplacé ici)',JSON.stringify(rv.bad));
 check(JSON.stringify(rv.rows)==='[1,1,1,1,1,1,2,2,3]','étagères calculées avec tous les livres (pas seulement les cochés)',JSON.stringify(rv.rows));
 if(OUT){await page.evaluate(()=>{const t=$('#review tr.m93');t&&t.scrollIntoView({block:'start'});});await page.waitForTimeout(200);await page.screenshot({path:OUT+'/reprise_tableau_'+name+'.png'});await page.evaluate(()=>$('#rOrd93').scrollIntoView({block:'center'}));await page.waitForTimeout(200);await page.screenshot({path:OUT+'/reprise_case_'+name+'.png'});}
 const n0=await page.evaluate(()=>books.length);
 await page.evaluate(()=>{$('#rAdd').scrollIntoView({block:'center'});});await page.waitForTimeout(150);
 await page.click('#rAdd');await page.waitForTimeout(2200);
 const st=()=>page.evaluate(()=>{const s=cases.find(c=>c.name==='Salon').id,b=cases.find(c=>c.name==='Bureau').id;const sh=(c,r)=>books.filter(x=>!x.wish&&x.caseId===c&&(x.row||1)===r).sort((p,q)=>p.position-q.position).map(x=>x.title).join(',');
  return {n:books.length,s1:sh(s,1),s2:sh(s,2),s3:sh(s,3),b1:sh(b,1),dups:books.length-new Set(books.map(x=>keyOf(x))).size,last:R93.last};});
 let S=await st();
 check(S.n===n0+2,'2 nouveaux livres seulement (aucun doublon)',S.n-n0);
 check(S.dups===0,'aucun doublon dans la bibliothèque',S.dups);
 check(S.s1==='Charlie,Alpha,Zeta,Nouveau,Xray,Foxtrot,Bravo,Delta,Echo','étagère 1 dans l’ordre de la photo, nouveau livre à sa place, absents gardés',S.s1);
 check(S.s2==='Golf,Mike','étagère 2 : Foxtrot parti, Mike ajouté après Golf',S.s2);
 check(S.b1==='Yankee','Xray déplacé depuis l’autre meuble',S.b1);
 check(S.s3==='Astérix','Astérix tome 5 reconnu (même série + tome) : pas de doublon',S.s3);
 check(S.last&&S.last.moved===2&&S.last.added===2,'bilan : 2 déplacés, 2 ajoutés',JSON.stringify(S.last));
 const pos=await page.evaluate(()=>{const s=cases.find(c=>c.name==='Salon').id;const L=books.filter(x=>x.caseId===s&&x.row===1).map(x=>x.position).sort((a,b)=>a-b);return L.join(',');});
 check(pos==='1,2,3,4,5,6,7,8,9','positions continues 1…9',pos);
 if(OUT)await page.screenshot({path:OUT+'/reprise_piece_'+name+'.png'});
 // annulation en une fois
 await page.evaluate(()=>undo());await page.waitForTimeout(1500);S=await st();
 check(S.n===n0&&S.s1==='Alpha,Zeta,Bravo,Charlie,Delta,Echo'&&S.s2==='Foxtrot,Golf'&&S.b1==='Xray,Yankee','↶ annule tout en une fois',JSON.stringify(S));
 // case décochée : ancien fonctionnement (nouveaux au bout, rien ne bouge)
 await setup();await page.waitForTimeout(300);await page.evaluate(()=>{$('#rOrd93').click();});await page.waitForTimeout(300);
 await page.evaluate(()=>{$('#rAdd').scrollIntoView({block:'center'});});await page.click('#rAdd');await page.waitForTimeout(2000);S=await st();
 check(S.s1==='Alpha,Zeta,Bravo,Charlie,Delta,Echo,Nouveau'&&S.b1==='Xray,Yankee','case décochée : nouveaux livres au bout, rien ne bouge',S.s1+' | '+S.b1);
 await page.evaluate(()=>{R93.on=true;});
 // seulement des livres déjà présents (aucun coché) : la remise en ordre se fait quand même
 await page.evaluate(()=>undo());await page.waitForTimeout(1200);
 await page.evaluate(()=>{openScan();const salon=cases.find(c=>c.name==='Salon').id;const d=(t,pos)=>{const b=newBook({title:t,author:'Auteur '+t,row:1,position:pos});b._prow=1;b._shot=0;b._dup=true;b._sel=false;return b;};
  detected=[d('Echo',1),d('Delta',2),d('Alpha',3)];REV38.base=1;$('#sCase').value=salon;renderReview();$('#rCase').value=salon;renderReview();});
 await page.evaluate(()=>{$('#rAdd').scrollIntoView({block:'center'});});await page.click('#rAdd');await page.waitForTimeout(1800);S=await st();
 check(S.s1==='Echo,Delta,Alpha,Zeta,Bravo,Charlie','sans nouveau livre : livres présents remis dans l’ordre de la photo',S.s1);
 check(S.n===n0,'aucun livre ajouté',S.n-n0);
 // aide, visite, version
 check(await page.evaluate(()=>themes51().flatMap(t=>t.topics).some(p=>p.k93&&p.v.includes('2.93'))),'aide : « Rephotographier une étagère déjà rangée »');
 check(await page.evaluate(()=>steps41().some(s=>/ordre de la photo/.test(s.x||''))),'visite guidée mise à jour');
 check(await page.evaluate(()=>VERSION)>='2.93','version 2.93');
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
};
(async()=>{
const ONLY=process.env.ONLY;const R0=run;run=(n,o)=>!ONLY||ONLY.split(',').includes(n)?R0(n,o):null;
 await run('pc',{viewport:{width:1280,height:900}});
 await run('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:47,bottom:34}});
 await run('ipad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:24,bottom:20}});
 console.log(failures()?'ÉCHECS : '+failures():'TOUT OK');process.exit(failures()?1:0);
})();
