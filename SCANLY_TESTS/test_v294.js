// V2.94 : onglet Séries : une longue série n'affiche que la 1re ligne de numéros ; appui sur la ligne de titre = déplier / replier.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
let run=async function(name,opt){
 console.log('— '+name);
 const T=await start(opt);const {page}=T;
 await T.open(APP,300);
 await page.evaluate(async()=>{const c=await newCase('Salon',3);
  const L=[newBook({title:'Bel-Ami',author:'Guy de Maupassant',series:'Folio classique',volume:65,caseId:c.id,row:1,position:1}),
   newBook({title:'Germinal',author:'Émile Zola',series:'Folio classique',volume:12,caseId:c.id,row:1,position:2}), // V3.02 : une série = au moins 2 livres possédés
   newBook({title:'Astérix 1',author:'Goscinny',series:'Astérix',volume:1,caseId:c.id,row:2,position:1}),
   newBook({title:'Astérix 3',author:'Goscinny',series:'Astérix',volume:3,caseId:c.id,row:2,position:2})];
  await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>2);await page.waitForTimeout(800);
 await page.evaluate(()=>setView('series'));await page.waitForTimeout(500);
 const card=n=>page.evaluate(n=>{const c=[...document.querySelectorAll('#v-series .scard')].find(c=>c.querySelector('.sh b').textContent===n);const v=c.querySelector('.vols');
   const r=v.getBoundingClientRect(),vis=[...v.children].filter(t=>{const q=t.getBoundingClientRect();return q.bottom<=r.bottom+1&&q.top>=r.top-1;}).length;
   return {f:c.classList.contains('f94'),o:c.classList.contains('o94'),vis,tot:v.children.length,h:Math.round(r.height),tile:v.children[0].offsetHeight,more:c.querySelector('.m94')?.textContent||'',exp:c.querySelector('.sh').getAttribute('aria-expanded')};},n);
 let F=await card('Folio classique'),A=await card('Astérix');
 check(F.f&&!F.o,'Folio classique (65 numéros) repliée par défaut',JSON.stringify(F));
 check(F.h<=F.tile+1&&F.vis>0&&F.vis<F.tot,'une seule ligne de numéros visible',F.vis+'/'+F.tot+' h='+F.h);
 check(/Tout afficher/.test(F.more)&&/65/.test(F.more),'lien « Tout afficher (65) »',F.more);
 check(!A.f&&!A.more,'courte série (3 numéros) : rien de replié',JSON.stringify(A));
 if(OUT){await page.evaluate(()=>{document.documentElement.dataset.mode29='dark';document.querySelector('#v-series .scard.f94').scrollIntoView({block:'center'});document.querySelectorAll('.toast,#toast').forEach(t=>t.style.visibility='hidden');});await page.waitForTimeout(300);}
 if(OUT)await page.screenshot({path:OUT+'/series_repliee_'+name+'.png'});
 const tapTitle=async()=>{const sel='#v-series .scard.f94 .sh b';if(opt.ctxOpts?.hasTouch)await page.tap(sel);else await page.click(sel);await page.waitForTimeout(250);};
 await tapTitle();F=await card('Folio classique');
 check(F.o&&F.vis===F.tot&&F.exp==='true','appui sur le titre : tous les numéros affichés',F.vis+'/'+F.tot);
 check(/Replier/.test(F.more),'lien « Replier »',F.more);
 if(OUT){await page.evaluate(()=>document.querySelector('#v-series .scard.f94').scrollIntoView({block:'start'}));await page.waitForTimeout(200);}
 if(OUT)await page.screenshot({path:OUT+'/series_depliee_'+name+'.png'});
 // ajouter un tome aux souhaits ne replie pas la série
 await page.evaluate(()=>{const c=document.querySelector('#v-series .scard.f94');c.querySelector('.vol.miss').click();});await page.waitForTimeout(800);
 F=await card('Folio classique');
 check(F.o,'reste dépliée après un ajout aux souhaits',JSON.stringify(F));
 await tapTitle();F=await card('Folio classique');
 check(!F.o&&F.h<=F.tile+1,'nouvel appui : repliée',JSON.stringify(F));
 await page.evaluate(()=>document.querySelector('#v-series .scard.f94 .m94').click());await page.waitForTimeout(250);F=await card('Folio classique');
 check(F.o,'« Tout afficher » déplie aussi');
 await page.focus('#v-series .scard.f94 .sh');await page.keyboard.press('Enter');await page.waitForTimeout(250);F=await card('Folio classique');
 check(!F.o,'clavier : Entrée replie');
 check(await page.evaluate(()=>!document.querySelector('#v-series .scard.f94 .sh').onclick&&!document.getElementById('v-series').onkeydown),'aucun gestionnaire on* qui renvoie false');
 check(await page.evaluate(()=>themes51().flatMap(t=>t.topics).some(p=>p.k94&&p.v.includes('2.94'))),'aide : « Séries et tomes manquants » mise à jour');
 check(await page.evaluate(()=>steps41().some(s=>/première ligne de numéros/.test(s.x||''))),'visite guidée mise à jour');
 check(await page.evaluate(()=>VERSION)>='2.94','version 2.94');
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
