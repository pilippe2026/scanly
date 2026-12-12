// V2.95 : « À vérifier » › « Sans couverture » : relancer la recherche des couvertures en masse (progression, arrêt, ↶ en une fois, rien d'écrasé).
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const PNG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
let run=async function(name,opt){
 console.log('— '+name);
 const T=await start(opt);const {page}=T;
 await T.open(APP,300);
 await page.evaluate(async png=>{const c=await newCase('Chambre',3);
  const L=[newBook({id:'A',title:'Le guide de la numérologie',author:'Jean-Daniel Fermier',caseId:c.id,row:1,position:1}),
   newBook({id:'B',title:'Grammaire pratique du coréen',author:'Ahn Jean-myung',caseId:c.id,row:1,position:2}),
   newBook({id:'C',title:'Livre introuvable',author:'Personne',caseId:c.id,row:1,position:3}),
   newBook({id:'D',title:'Couverture photographiée',cover:png,coverManual:true,caseId:c.id,row:1,position:4}),
   newBook({id:'E',title:'',unknown:true,caseId:c.id,row:1,position:5}),
   newBook({id:'F',title:'Autre livre',author:'X',caseId:c.id,row:2,position:1})];
  await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);},PNG);
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>5);await page.waitForTimeout(800);
 // moteur simulé : lent, B reçoit une couverture photographiée pendant la recherche, C introuvable
 await page.evaluate(png=>{window.CALLS95=[];coverFor=async b=>{CALLS95.push(b.id);await new Promise(r=>setTimeout(r,250));
   if(b.id==='B'){b.cover='data:image/png;base64,USER';b.coverManual=true;}return b.id==='C'?null:png;};
   setView('review');REVIEW18.filter='cover';renderReviewQueue18();},PNG);
 await page.waitForTimeout(300);
 const btn=await page.evaluate(()=>document.querySelector('#rc95b')?.textContent||'');
 check(/Relancer la recherche des couvertures/.test(btn)&&/\(4\)/.test(btn),'bouton « Relancer la recherche des couvertures (4) » (sans le livre non reconnu ni la couverture photographiée)',btn);
 if(OUT){await page.evaluate(()=>{document.documentElement.dataset.mode29='dark';document.querySelectorAll('.toast,#toast').forEach(t=>t.style.visibility='hidden');});await page.waitForTimeout(200);await page.screenshot({path:OUT+'/relancer_couvertures_'+name+'.png'});}
 const nUndo0=await page.evaluate(()=>J70.J.undo.length);
 const tap=async sel=>{if(opt.ctxOpts?.hasTouch)await page.tap(sel);else await page.click(sel);};
 await tap('#rc95b');await page.waitForTimeout(120);
 const prog=await page.evaluate(()=>({on:!!document.querySelector('#rc95.on .rc95-bar'),t:document.querySelector('#rc95t')?.textContent||'',stop:!!document.querySelector('[data-rc95="stop"]')}));
 check(prog.on&&prog.stop&&/\/4/.test(prog.t),'progression affichée avec « Arrêter »',JSON.stringify(prog));
 if(OUT){await page.waitForTimeout(300);await page.screenshot({path:OUT+'/relancer_progression_'+name+'.png'});}
 // l'utilisateur touche l'écran pendant la recherche : toujours UNE étape d'annulation
 await page.mouse.click(5,300);
 await page.waitForFunction(()=>!RC95.on,null,{timeout:15000});await page.waitForTimeout(300);
 let S=await page.evaluate(()=>{const g=id=>books.find(b=>b.id===id);return {A:!!g('A').cover,B:g('B').cover,C:!!g('C').cover,D:g('D').coverManual&&!!g('D').cover,calls:CALLS95.slice().sort().join(''),n:RC95.n,undo:J70.J.undo.length};});
 check(S.A&&!S.C,'couverture trouvée pour A, rien pour C',JSON.stringify(S));
 check(S.B==='data:image/png;base64,USER','couverture photographiée pendant la recherche jamais écrasée',S.B);
 check(S.calls==='ABCF'&&S.D,'seuls les livres listés sont cherchés',S.calls);
 check(S.undo-nUndo0===1,'une seule étape d’annulation',(S.undo-nUndo0)+' étape(s)');
 await page.evaluate(()=>J70.undo());await page.waitForTimeout(600);
 S=await page.evaluate(()=>({A:!!books.find(b=>b.id==='A').cover,F:!!books.find(b=>b.id==='F').cover}));
 check(!S.A&&!S.F,'↶ annule toutes les couvertures trouvées en une fois',JSON.stringify(S));
 // arrêt
 await page.evaluate(()=>{setView('review');REVIEW18.filter='cover';renderReviewQueue18();});await page.waitForTimeout(200);
 await tap('#rc95b');await page.waitForTimeout(100);await tap('[data-rc95="stop"]');
 await page.waitForFunction(()=>!RC95.on,null,{timeout:15000});
 S=await page.evaluate(()=>({k:RC95.k,tot:RC95.tot,btn:!!document.querySelector('#rc95b')}));
 check(S.k<S.tot&&S.btn,'« Arrêter » interrompt la recherche',JSON.stringify(S));
 check(await page.evaluate(()=>!document.querySelector('#rc95b').onclick&&!document.querySelector('[data-rc95]').onclick),'aucun gestionnaire on* qui renvoie false');
 check(await page.evaluate(()=>themes51().flatMap(t=>t.topics).some(p=>p.k95&&p.v.includes('2.95'))),'aide : « Retrouver les couvertures manquantes »');
 check(await page.evaluate(()=>steps41().some(s=>/Sans couverture/.test(s.x||''))),'visite guidée mise à jour');
 check(await page.evaluate(()=>VERSION)>='2.95','version 2.95');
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
