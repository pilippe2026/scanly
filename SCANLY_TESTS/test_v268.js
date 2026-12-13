// V2.68 : une ambiance (univers + nuit) par meuble, enregistrée dès le choix, gardée après rechargement.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
async function run(name,opt,safe){
 console.log('— '+name);const T=await start({...opt,safe});const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_theme','salon');localStorage.setItem('scanly_dusk','0');
  const a=await newCase('Salon',3),b=await newCase('Bureau',3),c=await newCase('Ancien',3);c.theme='loft';await DB.put('cases',c);
  await DB.putMany('books',[newBook({title:'Un',author:'A',caseId:a.id,row:1,position:1}),newBook({title:'Deux',author:'B',caseId:b.id,row:1,position:1}),newBook({title:'Trois',author:'C',caseId:c.id,row:1,position:1})]);
  localStorage.setItem('scanly_case',a.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>2);await page.waitForTimeout(900);
 const id=n=>page.evaluate(n=>cases.find(c=>c.name===n).id,n);
 const go=async n=>{const i=await id(n);await page.evaluate(i=>{curCase=i;localStorage.setItem('scanly_case',i);renderRoom(true);},i);await page.waitForTimeout(250);};
 const state=()=>page.evaluate(()=>({rt,cls:[...$('#v-lib').classList].filter(c=>c.startsWith('th-')).join(),dusk:$('#v-lib').classList.contains('dusk'),g:localStorage.getItem('scanly_theme')}));
 const pick=async k=>{await page.click('#themeBar [data-dd]');await page.waitForTimeout(150);await page.click(`#themeBar [data-theme="${k}"]`);await page.waitForTimeout(400);};
 const s0=await state();check(s0.rt==='salon','meuble existant sans ambiance : suit l’univers général',JSON.stringify(s0));
 await go('Ancien');check((await state()).rt==='loft','meuble qui avait déjà son univers : conservé');
 await go('Salon');await pick('bnf');
 let s=await state();const saved=await page.evaluate(()=>DB.all('cases').then(a=>a.find(c=>c.name==='Salon').theme));
 check(s.rt==='bnf'&&s.cls==='th-bnf'&&saved==='bnf'&&s.g==='salon','choix sur « Salon » : enregistré tout de suite pour ce meuble seulement',JSON.stringify({s,saved}));
 const toast=await page.evaluate(()=>document.body.innerText.includes('enregistrée pour'));check(toast,'message de confirmation');
 const dirty=await page.evaluate(()=>localStorage.getItem('scanly_sync_dirty'));check(dirty==='1','marqué à synchroniser');
 await go('Bureau');check((await state()).rt==='salon','« Bureau » garde l’univers général');
 await pick('futur');await go('Salon');check((await state()).rt==='bnf','retour sur « Salon » : son ambiance');
 await go('Bureau');check((await state()).rt==='futur','retour sur « Bureau » : son ambiance');
 // nuit par meuble
 await page.evaluate(()=>{const b=$('#camBar [data-cam="dusk"]');b.click();});await page.waitForTimeout(300);
 const dk=await page.evaluate(()=>DB.all('cases').then(a=>a.find(c=>c.name==='Bureau').dusk));
 check((await state()).dusk&&dk===true&&await page.evaluate(()=>localStorage.getItem('scanly_dusk'))==='0','nuit sur « Bureau » : enregistrée pour ce meuble, pas en général',String(dk));
 await go('Salon');check(!(await state()).dusk,'« Salon » reste de jour');
 await go('Bureau');check((await state()).dusk,'« Bureau » retrouve sa nuit');
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_bureau.png'});
 // après rechargement
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>2);await page.waitForTimeout(900);
 s=await state();check(s.rt==='futur'&&s.dusk,'après rechargement : l’ambiance du meuble affiché',JSON.stringify(s));
 await go('Salon');check((await state()).rt==='bnf','après rechargement : « Salon » toujours en BnF');
 // retour à l'univers général
 await page.click('#themeBar [data-dd]');await page.waitForTimeout(150);
 const vis=await page.evaluate(()=>{const b=$('#themeBar [data-pin]');if(!b)return null;const r=b.getBoundingClientRect();return r.width>0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;});
 check(vis===true,'« ↺ Univers général » visible dans la liste',String(vis));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_liste.png'});
 await page.click('#themeBar [data-pin]');await page.waitForTimeout(300);
 check((await state()).rt==='salon'&&await page.evaluate(()=>cases.find(c=>c.name==='Salon').theme)===null,'« ↺ Univers général » : le meuble suit de nouveau l’univers général');
 // vue d'ensemble : univers général
 await page.evaluate(()=>{curCase=ALL;renderRoom(true);});await page.waitForTimeout(250);await pick('magie');
 s=await state();check(s.rt==='magie'&&s.g==='salon'&&await page.evaluate(()=>cases.find(c=>c.name==='Bureau').theme)==='futur','« Tous les meubles » : sa propre ambiance (V2.82), ni l’univers général ni les meubles ne changent',JSON.stringify(s));
 await go('Salon');check((await state()).rt==='salon','meuble sans ambiance : suit l’univers général (V2.82 : pas celui de la vue d’ensemble)');
 const h=await page.evaluate(()=>{const t=themes51().flatMap(x=>x.topics||[]).find(p=>/^decor univers/.test(p.kw||''));return !!(t&&t.v.includes('2.68')&&t.steps.filter(s=>s.s68).length===2);});check(h,'aide : sujet « Changer de décor (ambiance par meuble) » V2.68');
 const tour=await page.evaluate(()=>steps41().find(s=>s.t==='Le décor').x);check(/enregistrée/.test(tour),'visite guidée mise à jour');
 const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(parseFloat(await page.evaluate(()=>VERSION))>=2.68,'version 2.68+');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}},{top:59,bottom:34});
 await run('iPhone SE',{viewport:{width:375,height:667},ctxOpts:{hasTouch:true,isMobile:true}},{top:20,bottom:0});
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:20});
 await run('Mac/PC',{viewport:{width:1440,height:900}},{top:0,bottom:0});
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
