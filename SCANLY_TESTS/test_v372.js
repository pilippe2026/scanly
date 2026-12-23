// V3.72 : recherche mot à mot (ordre libre, tome, étiquettes, citations, ISBN), livres lus et compteurs justes, filtre du lecteur actif, doublons identiques partout, résumé court.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{const T=await start({viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}});const {page}=T,w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
 await T.ctx.addInitScript(()=>{for(const k of ['scanly_zoomtip29','scanly_read327'])localStorage.setItem(k,'1');localStorage.setItem('scanly_cov69_offer','x');});await T.open(APP,400);
 await ev(async()=>{const c=await newCase('Salon',4),y=today().slice(0,4);localStorage.setItem('scanly_case',c.id);const L=[
  {title:'Astérix le Gaulois',series:'Astérix',volume:1,author:'René Goscinny, Albert Uderzo',isbn:'9782012101333',status:'Lu',readDate:y+'-03-01',tags:['À offrir'],quotes338:[{t:'Ils sont fous ces Romains',p:1}]},
  {title:'Astérix et les Goths',series:'Astérix',volume:3,author:'René Goscinny'},
  {title:'L’Étranger',author:'Albert Camus',status:'Prêté',prevStatus:'Lu',readDate:y+'-02-01',loanTo:'Léa',loanDate:today(),description:'Meursault apprend la mort de sa mère à Alger'},
  {title:'Nana',author:'Émile Zola',readers27:{Tom:{status:'Lu',date:y+'-07-07'}}},
  {title:'Dune',author:'Frank Herbert',publisher:'Pocket',isbn:'978-2-266-32048-1'},{title:'Dune',author:'Herbert Frank',isbn:'9782266320481'},
  {title:'1984',author:'George Orwell',publisher:'Folio',isbn:'9782072878497'},{title:'1984',author:'George Orwell',publisher:'Gallimard',isbn:'9782070368228'},
  {title:'한국 이야기',author:'김'},
  {title:'Emprunt',author:'X',status:'Lu',readDate:y+'-06-06',lib338:{n:'M',d:y+'-05-01',due:'2099-01-01'}},{title:'Souhait',author:'Z',wish:true}];
  await DB.putMany('books',L.map((o,i)=>newBook({...o,caseId:o.wish||o.lib338?null:c.id,position:i+1})));localStorage.setItem('scanly_readers27',JSON.stringify(['Moi','Tom']));});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db&&books.length===11,null,{timeout:20000});await w(900);
 const S=await ev(()=>Object.fromEntries(['camus etranger','étranger camus','zola nana','dune pocket','asterix 3','asterix tome 3','asterix t1','goscinny offrir','fous romains','9782266320481','978-2-266-32048-1','3','asterix 7','camus nana','tranger','이야기','없음'].map(q=>[q,books.filter(b=>matchQ(b,q)).length])));
 check(S['camus etranger']===1&&S['étranger camus']===1&&S['zola nana']===1&&S['dune pocket']===1&&S.tranger===1,'mots dans n’importe quel ordre',JSON.stringify(S));
 check(S['asterix 3']===1&&S['asterix tome 3']===1&&S['asterix t1']===1&&S['asterix 7']===0,'tome cherché, nombre court = mot entier');
 check(S['goscinny offrir']===1&&S['fous romains']===1,'étiquettes et citations');check(S['9782266320481']===2&&S['978-2-266-32048-1']===2,'ISBN avec ou sans tirets');
 check(S['camus nana']===0&&S['이야기']===1&&S['없음']===0,'pas de faux résultat, titres coréens cherchés');
 await ev(()=>setView('cat'));await ev(()=>{const i=document.querySelector('#q');i.value='camus etranger';i.dispatchEvent(new Event('input',{bubbles:true}));});await w(600);
 check(await ev(()=>document.querySelectorAll('#grid .bk').length)===1,'catalogue : un résultat affiché');await ev(()=>document.querySelector('#fReset').click());await w(300);
 const stats=()=>ev(()=>{const R=s=>Object.fromEntries([...document.querySelectorAll(s+' .stat')].map(e=>[e.querySelector('span').innerText.trim(),e.querySelector('b').innerText]));setView('dash');const d=R('#v-dash');setView('cat');return {d,c:R('#stats')};});
 const y=await ev(()=>today().slice(0,4)),A=await stats();
 check(A.d.ouvrages==='9'&&A.c.ouvrages==='9'&&A.c.souhaits==='1','emprunt de médiathèque : ni ouvrage, ni souhait',JSON.stringify(A));
 check(A.d['lus au total · Moi']==='3'&&A.c['lus · Moi']==='3'&&A.d[`lus en ${y} · Moi`]==='3','lus : livre prêté et emprunt comptés, mêmes chiffres partout');
 const flt=st=>ev(st=>{F.status=st;const r=books.filter(passF).map(b=>b.title).sort().join('|');F.status='';return r;},st);
 check(await flt('Lu')==='Astérix le Gaulois|Emprunt|L’Étranger','filtre « Lu » : le livre prêté y reste',await flt('Lu'));check(await flt('Prêté')==='L’Étranger','filtre « Prêté »');
 await ev(()=>setWho339('Tom',true));await w(400);const B=await stats();check(await flt('Lu')==='Nana'&&B.c['lus · Tom']==='1'&&B.d['lus au total · Tom']==='1','lecteur actif Tom : filtre et totaux',JSON.stringify(B.c));
 const li=await ev(()=>{F.status='Lu';setView('list');renderList();const t=document.querySelector('#tlist .st325').innerText;F.status='';renderAll();return t;});check(/Lu/.test(li),'liste : statut du lecteur actif',li);await ev(()=>setWho339('Moi',true));
 const D=await ev(()=>{setView('dash');const f=()=>findDuplicates().map(g=>g.kind+':'+g.items[0].title+g.items.length).sort().join();const a=f(),t=[...document.querySelectorAll('#v-dash .dcard')].find(c=>/Doublons/.test(c.innerText)).innerText;return {a,why:/Même ISBN/i.test(t),r:dupGroups72().length};});
 check(D.a==='doublon:Dune2,edition:19842'&&D.why&&D.r===2,'tableau de bord : mêmes doublons que « À vérifier », éditions à part',JSON.stringify(D));
 check(await ev(async()=>{const g=books.filter(b=>b.title==='Dune');g[0].dupOK72=[g[1].id];g[1].dupOK72=[g[0].id];renderAll();return !findDuplicates().some(x=>x.items[0].title==='Dune');}),'« Garder les 2 » respecté');
 const note=async d=>{await ev(async d=>{const b=books.find(b=>b.title==='L’Étranger');b.description=d;delete b.descLang99;setView('lib');openBook(b.id);},d);await w(800);const r=await ev(()=>/langue d.origine/.test(document.querySelector('#dBody').innerText));await ev(()=>closeFiche89());await w(300);return r;};
 check(!(await note('Meursault apprend la mort de sa mère à Alger')),'résumé français court : aucune proposition de traduction');
 check(await note('The story of a man who is in the city with his mother and the sea, and that was not what they have at the end of it.'),'résumé anglais : proposition gardée');
 check(await ev(()=>{const P=themes51().flatMap(t=>t.topics);return P.some(p=>(p.v||[]).includes('3.72')&&/ordre/.test(p.steps[0].x));}),'aide à jour');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.log('✘ PLANTAGE',e);process.exit(1);});
