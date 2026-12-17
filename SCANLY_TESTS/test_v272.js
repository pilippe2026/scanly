// V2.72 : « À vérifier » simplifié : puces, doublons côte à côte (différences), garder / fusionner / garder les 2,
// localiser les doublons dans la pièce, toucher un livre = fiche ouvrage, ↶. iPhone SE, iPhone, iPad, Mac/PC.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
async function run(name,opt,safe,touch){
 console.log('— '+name);const T=await start({...opt,safe});const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','k');localStorage.setItem('scanly_cov69_offer','1');
  const c=await newCase('Salon',3),d=await newCase('Bureau',3);
  await DB.putMany('books',[
   newBook({title:'Dune',author:'Frank Herbert',isbn:'9782266320481',publisher:'Pocket',year:2021,caseId:c.id,row:1,position:1,cover:'data:image/gif;base64,R0lGODlhAQABAAAAACw=',rating:4}),
   newBook({title:'Dune',author:'F. Herbert',isbn:'978-2-266-32048-1',year:2005,notes:'offert par Paul',caseId:d.id,row:2,position:3}),
   newBook({title:'Astérix',author:'Goscinny',series:'Astérix',volume:3,caseId:c.id,row:2,position:1,cover:'data:image/gif;base64,R0lGODlhAQABAAAAACw='}),
   newBook({title:'Astérix et les Goths',author:'Goscinny',series:'Astérix',volume:3,caseId:c.id,row:2,position:2,cover:'data:image/gif;base64,R0lGODlhAQABAAAAACw='}),
   newBook({title:'Le Petit Prince',author:'Saint-Exupéry',caseId:c.id,row:1,position:2,cover:'data:image/gif;base64,R0lGODlhAQABAAAAACw='}),
   newBook({title:'Le Petit Prince',author:'Saint-Exupéry',caseId:c.id,row:1,position:3,cover:'data:image/gif;base64,R0lGODlhAQABAAAAACw='}),
   newBook({title:'',unknown:true,author:'',caseId:c.id,row:3,position:1}),
   newBook({title:'Sans image',author:'Z',caseId:d.id,row:1,position:1})]);
  localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>7);await page.waitForTimeout(900);
 const ev=async(fn,arg)=>{await page.evaluate(()=>document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));return page.evaluate(fn,arg);};
 const tap=async sel=>{const el=await page.$(sel);if(!el)throw new Error('absent '+sel);await el.scrollIntoViewIfNeeded();if(touch)await el.tap();else await el.click();await page.waitForTimeout(350);};
 const go=async()=>{await ev(()=>{closeDrawer&&closeDrawer();setView('review');});await page.waitForTimeout(300);};
 await go();
 const s=await ev(()=>({chips:$$('#v-review [data-f72]').map(b=>b.dataset.f72+':'+b.querySelector('b').textContent).join(' '),groups:$$('#v-review .dup72').length,cards:$$('#v-review .rv72-card').length,old:$$('#v-review [data-review-open],[data-review-tool]').length}));
 check(s.groups===3,'3 groupes de doublons (ISBN, série+tome, titre+auteur)',JSON.stringify(s));
 check(/duplicate:3/.test(s.chips)&&/unknown:1/.test(s.chips)&&/cover:3/.test(s.chips),'puces avec leur nombre',s.chips);
 check(s.cards===1&&s.old===0,'livres à compléter en cartes (V3.35 : « À traiter » sans les livres seulement sans couverture), plus de « Corriger / Agrandir »',JSON.stringify(s));
 // côte à côte
 const lay=await ev(()=>{const g=[...$$('#v-review .dup72')].find(x=>/Dune/.test(x.textContent));const c=[...g.querySelectorAll('.dup72-col')].map(e=>e.getBoundingClientRect());
  const diffs=[...g.querySelectorAll('.d72 dt')].map(e=>e.textContent);const same=[...g.querySelectorAll('dl>div:not(.d72) dt')].map(e=>e.textContent);
  return {side:Math.abs(c[0].top-c[1].top)<2&&c[1].left>=c[0].right-1,fit:c[1].right<=innerWidth+1,w:Math.round(c[0].width),diffs,same,where:g.querySelector('.dup72-where').textContent,why:g.querySelector('.dup72-h .hint').textContent,scroll:document.documentElement.scrollWidth<=innerWidth+1};});
 check(lay.side&&lay.fit,'les 2 fiches côte à côte dans l’écran',JSON.stringify(lay));
 check(lay.diffs.includes('Auteur')&&lay.diffs.includes('Année')&&lay.diffs.includes('Éditeur')&&lay.same.includes('ISBN')&&lay.same.includes('Titre'),'différences surlignées (auteur, année, éditeur), pas l’ISBN identique',lay.diffs.join(',')+' / '+lay.same.join(','));
 check(/Salon/.test(lay.where)&&/étagère 1/.test(lay.where)&&/1er livre/.test(lay.where)&&/ISBN/.test(lay.why),'emplacement physique et raison affichés',lay.where+' | '+lay.why);
 check(lay.scroll,'pas de défilement horizontal de la page');
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_doublons.png',fullPage:false});
 // puce Doublons
 await tap('#v-review [data-f72="duplicate"]');
 check(await ev(()=>$$('#v-review .dup72').length===3&&!$$('#v-review .rv72-card').length),'puce « Doublons » : seulement les groupes');
 await tap('#v-review [data-f72="unknown"]');
 check(await ev(()=>!$$('#v-review .dup72').length&&$$('#v-review .rv72-card').length===1),'puce « Non reconnus »');
 await tap('#v-review [data-f72="all"]');
 // toucher un livre à compléter = fiche ouvrage directe
 await tap('#v-review .rv72-card');
 const f=await ev(()=>({on:$('#drawer').classList.contains('on'),title:$('#drawer h3,#drawer .dhead')?.textContent||'',tool:!!$('#mbox .loupe,#modal.on')}));
 check(f.on&&!f.tool,'toucher un livre ouvre directement sa fiche (sans outil Agrandir)',JSON.stringify(f));
 await go();
 // localiser
 await tap('#v-review .dup72 [data-loc72]');await page.waitForTimeout(700);
 const loc=await ev(()=>({lib:$('#v-lib').classList.contains('on'),hl:$$('#unit .locate20').length,pins:$$('#unit .locpin72').map(p=>p.textContent).join(','),cur:curCase===ALL,back:getComputedStyle($('#back72')).display!=='none'}));
 check(loc.lib&&loc.hl===2&&loc.pins==='1,2'&&loc.back,'« Voir dans la bibliothèque » : les 2 fiches surlignées et numérotées',JSON.stringify(loc));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_localiser.png'});
 await tap('#back72');check(await ev(()=>$('#v-review').classList.contains('on')),'« ↩ À vérifier » ramène à la page');
 // garder celle-ci
 const n0=await ev(()=>books.length);
 await ev(()=>{const g=[...$$('#v-review .dup72')].find(x=>/Petit Prince/.test(x.textContent));g.querySelectorAll('[data-keep72]')[1].click();});await page.waitForTimeout(700);
 check(await ev(()=>books.filter(b=>b.title==='Le Petit Prince').length)===1&&await ev(()=>books.length)===n0-1,'« Garder celle-ci » : l’autre fiche part à la corbeille');
 check(await ev(()=>$$('#v-review .dup72').length)===2,'le groupe disparaît de la page');
 await ev(()=>undo());await page.waitForTimeout(600);
 check(await ev(()=>books.filter(b=>b.title==='Le Petit Prince').length)===2,'↶ remet la fiche');
 // fusionner
 await go();
 await ev(()=>{const g=[...$$('#v-review .dup72')].find(x=>/Dune/.test(x.textContent));g.querySelector('[data-merge72]').click();});await page.waitForTimeout(700);
 const m=await ev(()=>{const L=books.filter(b=>b.title==='Dune');return {n:L.length,b:L[0]&&{pub:L[0].publisher,year:L[0].year,notes:L[0].notes,cover:!!L[0].cover,rating:L[0].rating,case:cases.find(c=>c.id===L[0].caseId)?.name}};});
 check(m.n===1&&m.b.pub==='Pocket'&&m.b.notes==='offert par Paul'&&m.b.cover&&m.b.rating===4&&m.b.case==='Salon','« Fusionner » : une fiche, la plus complète, complétée (notes de l’autre)',JSON.stringify(m));
 await ev(()=>undo());await page.waitForTimeout(600);
 const um=await ev(()=>{const L=books.filter(b=>b.title==='Dune');return L.length+'|'+(L.find(b=>b.publisher==='Pocket')?.notes||'');});
 check(um==='2|','↶ annule la fusion (2 fiches, notes d’origine)',um);
 // garder les 2
 await go();
 await ev(()=>{const g=[...$$('#v-review .dup72')].find(x=>/Astérix/.test(x.textContent));g.querySelector('[data-both72]').click();});await page.waitForTimeout(600);
 const b2=await ev(()=>({g:$$('#v-review .dup72').length,ok:books.filter(b=>b.series==='Astérix').every(b=>Array.isArray(b.dupOK72)&&b.dupOK72.length===1),saved:null}));
 const sv=await ev(()=>DB.all('books').then(a=>a.filter(b=>b.series==='Astérix').map(b=>(b.dupOK72||[]).length).join()));
 check(b2.g===2&&b2.ok&&sv==='1,1','« Garder les 2 » : l’alerte disparaît, choix enregistré (synchro)',JSON.stringify(b2)+' '+sv);
 // un 3e exemplaire réveille l'alerte
 await ev(async()=>{const c=cases.find(c=>c.name==='Salon');await saveBook(newBook({title:'Astérix T3',author:'Goscinny',series:'Astérix',volume:3,caseId:c.id,row:2,position:3}));renderAll();});await page.waitForTimeout(300);
 check(await ev(()=>{const g=[...$$('#v-review .dup72')].find(x=>/Astérix/.test(x.textContent));return g?g.querySelectorAll('.dup72-col').length:0;})===3,'un nouvel exemplaire refait apparaître le groupe (3 fiches)');
 await ev(()=>undo());await page.waitForTimeout(400);await ev(()=>undo());await page.waitForTimeout(500);
 check(await ev(()=>books.filter(b=>b.series==='Astérix').length===2&&books.filter(b=>b.series==='Astérix').every(b=>!b.dupOK72?.length))&&await ev(()=>$$('#v-review .dup72').length)===3,'↶ annule « Garder les 2 »');
 // « C'est bon »
 await ev(()=>{const k=$('#v-review [data-ok72]');k.click();});await page.waitForTimeout(500);
 check(await ev(()=>$$('#v-review .rv72-card').length)===0,'« C’est bon » masque les alertes du livre');
 // aide
 const h=await ev(()=>{const t=themes51().flatMap(x=>x.topics||[]).find(p=>p.g72);return !!(t&&t.v.includes('2.72')&&t.steps.length===3);});check(h,'aide : sujet « Régler les doublons » V2.72');
 check(await ev(()=>themes51().flatMap(x=>x.topics).filter(p=>/doublon/.test(p.kw||'')).length)>=1,'recherche « doublon » dans l’aide');
 check(/vérifier/.test(await ev(()=>steps41().find(s=>s.t==='Les vues')?.x||'')),'visite guidée mise à jour');
 const cov=await ev(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 // langue
 await ev(()=>{SCANLY_I18N.set&&SCANLY_I18N.set('en');});
 check(await ev(()=>VERSION)>='2.72','version 2.72');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone SE',{viewport:{width:320,height:568},ctxOpts:{hasTouch:true,isMobile:true}},{top:20,bottom:0},true);
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}},{top:59,bottom:34},true);
 await run('iPhone paysage',{viewport:{width:852,height:393},ctxOpts:{hasTouch:true,isMobile:true}},{top:0,bottom:21},true);
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:20},true);
 await run('Mac/PC',{viewport:{width:1440,height:900}},{top:0,bottom:0},false);
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
