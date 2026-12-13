// V3.12 : fiche simple, « Supprimer » discret, confirmations dans l'application (ask312).
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 for(const [name,opt] of [['PC',{}],['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,400);
  await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',3);await DB.putMany('books',[newBook({id:'b1',title:'Livre un',author:'A',publisher:'Pocket',year:2005,caseId:c.id,row:1,position:0}),newBook({id:'b2',title:'Livre deux',author:'B',caseId:c.id,row:1,position:1})]);localStorage.setItem('scanly_case',c.id);});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=2);await page.waitForTimeout(800);
  await page.evaluate(()=>openBook('b1'));await page.waitForTimeout(1200);
  const s1=await page.evaluate(()=>{const e=document.querySelector('#dBody details.fsec20[data-sec=edit78]'),m=document.getElementById('bMore312'),d=document.getElementById('bDel');return {simple:document.documentElement.classList.contains('fs312'),editVis:!!(e&&e.offsetParent),more:m&&m.offsetParent?m.textContent:'',del:d?d.className:'',delBg:d?getComputedStyle(d).backgroundColor:''};});
  check(s1.simple&&!s1.editVis&&/Afficher toute la fiche/.test(s1.more),'fiche simple par défaut : « Édition et classement » rangée, bouton visible',JSON.stringify(s1));
  const ov=await page.evaluate(()=>{const d=document.getElementById('bDel'),m=document.getElementById('bMore312');return {r:Math.round(d.getBoundingClientRect().right),W:innerWidth,inFoot:!!(m&&m.closest('#dFoot')),inBody:!!(m&&m.closest('#dBody'))};});
  check(ov.r<=ov.W&&!ov.inFoot&&ov.inBody,'boutons du bas dans l’écran ; « Afficher toute la fiche » en bas du contenu',JSON.stringify(ov));
  check(/del312/.test(s1.del)&&/rgba\(0, 0, 0, 0\)|transparent/.test(s1.delBg),'« Supprimer » discret (sans fond rouge)',JSON.stringify(s1));
  await page.evaluate(()=>{const b=document.getElementById('bMore312');b.scrollIntoView();b.click();});await page.waitForTimeout(400);
  const s2=await page.evaluate(()=>{const e=document.querySelector('#dBody details.fsec20[data-sec=edit78]');return {vis:!!(e&&e.offsetParent),open:!!(e&&e.open),pub:(e&&e.querySelector('input[value="Pocket"],#ePublisher'))?1:0,ls:localStorage.getItem('scanly_fiche312'),lbl:document.getElementById('bMore312').textContent};});
  check(s2.vis&&s2.open&&s2.ls==='full'&&/Fiche simple/.test(s2.lbl),'« Afficher toute la fiche » : section visible et ouverte, choix gardé',JSON.stringify(s2));
  await page.evaluate(()=>openBook('b2'));await page.waitForTimeout(800);
  check(await page.evaluate(()=>{const e=document.querySelector('#dBody details.fsec20[data-sec=edit78]');return !!(e&&e.offsetParent);}),'fiche suivante : reste complète');
  await page.evaluate(()=>{localStorage.setItem('scanly_fiche312','simple');apply312();});
  // confirmation dans l'application
  await page.evaluate(()=>{window.ASK312_FORCE=true;window.__p=deleteBooks(['b2'],'test');});await page.waitForTimeout(400);
  const a=await page.evaluate(()=>{const e=document.getElementById('ask312');if(!e)return null;const r=e.querySelector('.a312-box').getBoundingClientRect();return {t:e.querySelector('.a312-t').textContent,b:[...e.querySelectorAll('button')].map(x=>x.textContent+':'+x.className),inView:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth};});
  check(a&&a.inView&&a.b.length===2,'suppression : panneau de confirmation de l’application, dans l’écran',JSON.stringify(a));
  if(OUT&&name==='iPhone')await page.screenshot({path:OUT+'/confirmation_iphone.png'});
  await page.click('#ask312 [data-a="0"]');await page.evaluate(()=>window.__p);await page.waitForTimeout(300);
  check(await page.evaluate(()=>books.some(b=>b.id==='b2')&&!document.getElementById('ask312')),'« Annuler » : le livre reste');
  await page.evaluate(()=>{window.__p=deleteBooks(['b2'],'test');});await page.waitForTimeout(400);await page.keyboard.press('Enter');await page.evaluate(()=>window.__p);await page.waitForTimeout(300);
  check(await page.evaluate(()=>!books.some(b=>b.id==='b2')),'Entrée = confirmer : le livre est supprimé');
  // rappels de prêt à l'ouverture
  await page.evaluate(async()=>{const c=cases[0];await DB.putMany('books',[newBook({id:'p1',title:'Prêté en retard',caseId:c.id,row:2,loanTo:'Paul',loanDate:addDays(today(),-40),loanDue:addDays(today(),-3),status:'Prêté'}),newBook({id:'p2',title:'Prêté loin',caseId:c.id,row:2,loanTo:'Léa',loanDate:today(),loanDue:addDays(today(),20),status:'Prêté'})]);localStorage.removeItem('scanly_loan312d');window.LOAN312_FORCE=true;});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=3);await page.evaluate(()=>{window.LOAN312_FORCE=true;});
  await page.waitForFunction(()=>!!document.getElementById('loan312'),null,{timeout:12000}).catch(()=>{});
  const lp=await page.evaluate(()=>{const e=document.getElementById('loan312');return e?{rows:[...e.querySelectorAll('.ln312')].map(r=>r.dataset.id),txt:e.textContent.slice(0,120)}:null;});
  check(lp&&lp.rows.join()==='p1','à l’ouverture : panneau « Prêts à rendre » avec le prêt en retard seulement',JSON.stringify(lp));
  if(OUT&&name==='iPhone')await page.screenshot({path:OUT+'/prets_iphone.png'});
  await page.click('[data-g312="p1"]');await page.waitForTimeout(500);
  {const r=await page.evaluate(()=>{const b=books.find(x=>x.id==='p1');return {loan:b.loanTo,modal:!!document.querySelector('#modal.on'),el:!!document.getElementById('loan312')};});check(!r.loan&&!r.modal,'« Rendu » : prêt terminé, panneau fermé',JSON.stringify(r));}
  check(await page.evaluate(()=>!loanPanel312(false)),'une seule fois par jour');
  check(await page.evaluate(()=>{const e=themes51().flatMap(t=>t.topics);return e.some(p=>(p.v||[]).includes('3.12'))&&!helpCoverage61().some(x=>!x.ok)&&VERSION>='3.12';}),'aide et version 3.12');
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
  await T.close();
 }
 console.log(failures()?`\n${failures()} échec(s)`:'\nV3.12 : tout est OK');process.exit(failures()?1:0);
})();
