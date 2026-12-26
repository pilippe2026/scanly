// V3.61 : recherche sans reconstruire la pièce, Catalogue / Liste par lots au-delà de 400 livres, journal des erreurs,
// et groupe « Non rangés » de nouveau affiché dans la pièce (perdu depuis la V3.38).
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const SEED=async n=>{const C=[await newCase('Salon',4),await newCase('Bureau',4)];
  await DB.putMany('books',[...Array(n)].map((_,i)=>newBook({id:'b'+i,title:(i%3?'Livre ':'Roman ')+String(i).padStart(3,'0')+(i===n-1?' Zébulon':''),author:'Auteur '+i%40,caseId:C[i%2].id,row:1+i%4,position:i+1,addedAt:1e12})));
  await load();localStorage.setItem('scanly_case',C[0].id);curCase=C[0].id;renderAll();};
// état de chaque livre affiché : estompé, mis en valeur
const STATE=()=>$$('#unit .book').map(e=>e.dataset.id+(e.classList.contains('dim')?'-':'')+(e.classList.contains('hit')?'+':'')).join();
(async()=>{
 await Promise.all([['PC',{}],['iPhone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}}]].map(async([W,o])=>{
  const T=await start(o),{page}=T;await T.open(APP,300);const ok=(c,l,d)=>check(c,W+' : '+l,d);await page.evaluate(SEED,520);await page.waitForTimeout(800);
  const type=async t=>{await page.evaluate(t=>{const q=$('#q');q.value=t;q.oninput({target:q});},t);await page.waitForTimeout(350);};
  // même résultat que la pièce redessinée, en vue d'ensemble et sur un meuble
  for(const all of [true,false]){await page.evaluate(a=>{curCase=a?ALL:cases[0].id;renderRoom();},all);let fast=0,full=0;
   for(const t of ['rom','roman 00','']){await page.evaluate(()=>{SEARCH361.fast=SEARCH361.full=0;});await type(t);const f=await page.evaluate(()=>[SEARCH361.fast,SEARCH361.full]);fast+=f[0];full+=f[1];
    const a=await page.evaluate(STATE);await page.evaluate(()=>renderRoom());const b=await page.evaluate(STATE);ok(a===b,`recherche « ${t} » (${all?'vue d’ensemble':'meuble'}) : même affichage que la pièce redessinée`);}
   ok(fast===3&&full===0,'aucune reconstruction pendant la frappe',fast+','+full);}
  await type('zebulon');ok(await page.evaluate(()=>curCase===cases[1].id&&$$('#unit .book.hit').length===1),'trouvé dans un autre meuble (sans accent) : ce meuble s’affiche');
  ok(await page.evaluate(()=>{const b=books.find(b=>b.id==='b1');b.title='Xylophone';const r=matchQ(b,'xylo');b.title='Livre 001';return r&&!matchQ(b,'xylo');}),'fiche modifiée : la recherche suit');
  // recherche depuis le Catalogue : la pièce se met à jour en y revenant
  await type('');await page.evaluate(()=>setView('cat'));await type('roman');
  ok(await page.evaluate(()=>$$('#grid .bk').length)===174,'Catalogue : résultats de la recherche');
  await page.evaluate(()=>setView('lib'));ok(await page.evaluate(()=>$$('#unit .book.dim').length>0&&!SEARCH361.late),'retour à la pièce : recherche appliquée');await type('');
  // grandes listes : début tout de suite, tout à la fin, dans le même ordre
  for(const [v,sel] of [['cat','#grid .bk'],['list','#tlist tr[data-id]']]){
   const n=await page.evaluate(([v,s])=>{setView(v);return $$(s).length;},[v,sel]);await page.waitForTimeout(900);
   const r=await page.evaluate(s=>({n:$$(s).length,ord:$$(s).map(e=>e.dataset.id).join()===visible().map(b=>b.id).join(),tb:$('#tlist').tBodies.length}),sel);
   ok(n===150&&r.n===520&&r.ord&&r.tb<2,(v==='cat'?'Catalogue':'Liste')+' : 150 livres aussitôt, puis les 520 dans l’ordre',n+' → '+JSON.stringify(r));}
  ok(await page.evaluate(()=>{renderList();dispatchEvent(new Event('beforeprint'));const n=$$('#tlist tr[data-id]').length;dispatchEvent(new Event('afterprint'));return n;})===520,'impression : liste complète');
  // livres sans meuble
  ok(await page.evaluate(async()=>{const b=books.find(b=>b.id==='b7');b.caseId=null;await saveBook(b);setView('lib');curCase=ALL;renderRoom();return caseGroups().some(g=>g.id===NONE)&&!!$('#unit .book[data-id="b7"]');}),'livre sans meuble : visible dans « Non rangés »');
  // journal
  const seen=T.errors.length,boom=()=>page.evaluate(()=>{setTimeout(()=>{throw new Error('Essai panne ?key=AIzaSecret123456');},0);});
  await page.evaluate(()=>LOG361.clear());await boom();await page.waitForTimeout(100);
  await page.evaluate(()=>{Promise.reject(new Error('Promesse ghp_abcdefghij1234567890'));console.warn('ScaniBook essai',new Error('rattrapée'));console.warn('autre chose');});
  await boom();await page.waitForTimeout(200);T.errors.length=seen;
  const j=await page.evaluate(()=>({n:LOG361.load().length,raw:localStorage.getItem('scanly_journal361')||''}));
  ok(j.n===3&&/"n":2/.test(j.raw)&&!/Secret123|abcdefghij/.test(j.raw)&&/rattrapée/.test(j.raw),'journal : erreurs notées une fois, clés masquées',j.raw.slice(0,200));
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length===520);await page.waitForTimeout(500);
  await page.evaluate(()=>{openSettings();});await page.waitForTimeout(500);await page.click('details[data-k=v97about]>summary');await page.waitForTimeout(400);await page.evaluate(()=>$('#jrn361').scrollIntoView());
  const u=await page.evaluate(()=>{const r=$('#jrn361'),b=r.getBoundingClientRect();return {k:r.closest('details').dataset.k,rows:r.querySelectorAll('.list361>div').length,fit:b.width>200&&b.right<=innerWidth,txt:text361()};});
  ok(u.k==='v97about'&&u.rows===3&&u.fit&&/V\d+\.\d+/.test(u.txt)&&/Essai panne/.test(u.txt),'journal dans Paramètres › Aide et à propos',JSON.stringify({...u,txt:u.txt.slice(0,80)}));
  if(process.env.SHOT)await page.screenshot({path:`/tmp/b/j_${W}.png`});
  await page.click('[data-j361=clear]');ok(await page.evaluate(()=>/Aucune erreur/.test($('#jrn361').textContent)&&!localStorage.getItem('scanly_journal361')),'journal effacé');
  ok(await page.evaluate(()=>themes51().flatMap(t=>t.topics).filter(p=>(p.v||[]).includes('3.61')).length===2&&!helpCoverage61().some(x=>!x.ok)),'aide mise à jour (3.61)');
  ok(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 }));
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
