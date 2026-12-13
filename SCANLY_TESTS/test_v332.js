// V3.32 : après un scan de code-barres, la recherche se voit (bandeau « ⟳ Recherche du livre » + étape) et
// « Ajouter à ma bibliothèque » répond tout de suite : le livre est enregistré, puis complété quand la recherche aboutit.
// Même chose pour le scan de plusieurs livres et pour les boutons qui lancent une recherche.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const CORS={'access-control-allow-origin':'*'};
const DELAY=3500;   // Google Books lent : la recherche dure ~3,5 s
const VOL={'9782070612758':['Le Petit Prince','Antoine de Saint-Exupéry','Gallimard'],'9782266155489':['Dune','Frank Herbert','Pocket'],
  '9782010210228':['Astérix le Gaulois','René Goscinny','Hachette'],'9782743642105':['Le Hobbit','J.R.R. Tolkien','Rivages']};
const gb=(r,u)=>{const m=decodeURIComponent(u.search).match(/isbn:(\d{13})/),v=m&&VOL[m[1]];
  setTimeout(()=>r.fulfill({status:200,headers:CORS,contentType:'application/json',body:JSON.stringify(v?{totalItems:1,items:[{volumeInfo:{title:v[0],authors:[v[1]],publisher:v[2],publishedDate:'2007',pageCount:120,industryIdentifiers:[{type:'ISBN_13',identifier:m[1]}]}}]}:{totalItems:0})}).catch(()=>{}),DELAY);};
(async()=>{
 for(const [name,opt] of [['PC',{viewport:{width:1440,height:900}}],['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;
  T.st.mock={'www.googleapis.com':gb,'openlibrary.org':r=>r.fulfill({status:200,headers:CORS,contentType:'application/json',body:'{}'}),'covers.openlibrary.org':r=>r.fulfill({status:404,body:''})};
  await T.open(APP,600);
  await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_back301','0');localStorage.setItem('scanly_back300','0');localStorage.setItem('scanly_bnf_auto','0');
   const c=await newCase('Salon',3);curCase=c.id;renderAll();});
  const w=ms=>page.waitForTimeout(ms);
  check(await page.evaluate(()=>VERSION>='3.32'),'version ≥ 3.32');

  // 1. ISBN tapé (= code-barres lu) : la fiche s'ouvre tout de suite, le bandeau montre la recherche
  await page.evaluate(()=>{addManual();});await w(300);
  await page.fill('#aIsbn','9782070612758');const t0=Date.now();await page.evaluate(()=>document.querySelector('#aGo').click());
  await page.waitForFunction(()=>$('#drawer').classList.contains('on')&&$('#dBody #eIsbn'),null,{timeout:5000}).catch(()=>{});
  const open1=Date.now()-t0;check(open1<1500,'la fiche s’ouvre tout de suite (sans attendre la recherche)',open1+' ms');
  await w(1200);
  const b1=await page.evaluate(()=>{const a=document.querySelector('#dBody #act332');return {in:!!a&&!a.hidden&&a.offsetParent!==null,txt:a?a.textContent:'',title:$('#dBody #eTitle').value};});
  check(b1.in&&/Recherche du livre/.test(b1.txt)&&/\d+ s/.test(b1.txt),'bandeau « Recherche du livre » avec l’étape et les secondes',b1.txt);
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_fiche.png'});
  check(/enregistrer/i.test(b1.txt),'le bandeau dit qu’on peut enregistrer sans attendre',b1.txt);
  // « Ajouter à ma bibliothèque » pendant la recherche : réponse immédiate
  const s1=await page.evaluate(async()=>{const t=performance.now();await $('#drawer #bSave').onclick();const ms=performance.now()-t;const x=books.find(b=>b.isbn==='9782070612758');
   return {ms,saved:!!x,unknown:x&&x.unknown,open:$('#drawer').classList.contains('on'),toast:$('#toast').textContent};});
  check(s1.saved&&s1.ms<1500,'« Ajouter » enregistre tout de suite pendant la recherche',Math.round(s1.ms)+' ms');
  check(!s1.open&&/recherche continue/i.test(s1.toast),'fiche fermée, message « la recherche continue »',s1.toast);
  await w(400);const pill=await page.evaluate(()=>{const a=document.getElementById('act332');return a?{fl:a.classList.contains('fl332'),txt:a.textContent}:null;});
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_pastille.png'});
  check(pill&&pill.fl,'la recherche reste visible en bas de l’écran (pastille)',JSON.stringify(pill));
  await page.waitForFunction(()=>{const x=books.find(b=>b.isbn==='9782070612758');return x&&x.title==='Le Petit Prince';},null,{timeout:15000}).catch(()=>{});
  const d1=await page.evaluate(async()=>{const x=(await DB.all('books')).find(b=>b.isbn==='9782070612758');return x&&{t:x.title,a:x.author,p:x.publisher,u:!!x.unknown,toast:$('#toast').textContent};});
  check(d1&&d1.t==='Le Petit Prince'&&d1.a==='Antoine de Saint-Exupéry'&&d1.p==='Gallimard'&&!d1.u,'le livre enregistré est complété à la fin de la recherche',JSON.stringify(d1));
  check(d1&&/complétée/.test(d1.toast),'message « fiche complétée »',d1&&d1.toast);
  await w(600);check(await page.evaluate(()=>!document.getElementById('act332')),'la pastille disparaît à la fin');

  // 2. On attend sans toucher : la fiche se remplit toute seule
  await page.evaluate(()=>newFromIsbn('9782266155489'));
  await page.waitForFunction(()=>$('#dBody #eTitle')&&$('#dBody #eTitle').value==='Dune',null,{timeout:15000}).catch(()=>{});
  const f2=await page.evaluate(()=>({t:$('#dBody #eTitle').value,a:$('#dBody #eAuthor').value,h2:($('#dBody h2')||{}).textContent||''}));
  check(f2.t==='Dune'&&f2.a==='Frank Herbert'&&/Dune/.test(f2.h2),'fiche remplie toute seule (titre, auteur, en-tête)',JSON.stringify(f2));
  const s2=await page.evaluate(async()=>{const t=performance.now();await $('#drawer #bSave').onclick();return {ms:performance.now()-t,ok:books.some(b=>b.title==='Dune'&&!b.unknown)};});
  check(s2.ok&&s2.ms<1500,'recherche finie : « Ajouter » enregistre normalement',Math.round(s2.ms)+' ms');

  // 3. Scan de plusieurs livres : « Ranger » sans attendre, chaque ligne montre son étape
  await page.evaluate(()=>openRafale27());await w(500);
  for(const c of ['9782010210228','9782743642105']){await page.fill('#rfIn',c);await page.press('#rfIn','Enter');await w(100);}
  await w(300);
  const r3=await page.evaluate(()=>({dis:$('#rfSave').disabled,btn:$('#rfSave').textContent,txt:$('#rfList').innerText}));
  check(!r3.dis&&/en recherche/.test(r3.btn),'« Ranger » possible pendant les recherches',r3.btn);
  check(/Recherche/.test(r3.txt),'chaque ligne indique « Recherche… »',JSON.stringify(r3.txt).slice(0,160));
  await page.evaluate(()=>$('#rfSave').click());await w(400);
  const r3b=await page.evaluate(()=>({n:books.filter(b=>['9782010210228','9782743642105'].includes(b.isbn)).length,toast:$('#toast').textContent}));
  check(r3b.n===2&&/arrière-plan/.test(r3b.toast),'livres rangés tout de suite, « se complètent en arrière-plan »',JSON.stringify(r3b));
  await page.waitForFunction(()=>books.some(b=>b.title==='Le Hobbit')&&books.some(b=>b.title==='Astérix le Gaulois'),null,{timeout:20000}).catch(()=>{});
  check(await page.evaluate(()=>books.filter(b=>['Le Hobbit','Astérix le Gaulois'].includes(b.title)&&!b.unknown).length)===2,'les deux livres rangés sont complétés ensuite');

  // 4. Un bouton qui lance une recherche tourne jusqu'à la fin ; pastille en bas hors fiche/fenêtre
  const b4=await page.evaluate(async()=>{const bt=document.createElement('button');bt.className='btn s';bt.id='t332';bt.textContent='Chercher';document.body.appendChild(bt);
   bt.addEventListener('click',()=>{SCANLY_SOURCES.request('https://www.googleapis.com/books/v1/volumes?q=isbn:9782070612758&t332=1','json',{force:true}).catch(()=>{});});
   bt.click();await new Promise(r=>setTimeout(r,1200));const a=document.getElementById('act332');
   const o={busy:bt.classList.contains('busy332'),pill:a?a.className+' '+a.textContent:'',dr:$('#drawer').className,md:$('#modal').className};await new Promise(r=>setTimeout(r,3500));o.after=bt.classList.contains('busy332');o.gone=!document.getElementById('act332');bt.remove();return o;});
  check(b4.busy&&!b4.after,'le bouton touché tourne pendant la recherche puis s’arrête',JSON.stringify(b4));
  check(/fl332/.test(b4.pill)&&/Google Books/.test(b4.pill)&&b4.gone,'pastille « Google Books… » en bas puis disparue',b4.pill);
  // les travaux de fond (IA en arrière-plan) ne s'affichent pas
  const bg=await page.evaluate(async()=>{const h=act332('Tranches reconnues en fond',{bg:true});await new Promise(r=>setTimeout(r,1000));const x=!!document.getElementById('act332');h.end();return x;});
  check(!bg,'travail de fond : pas de pastille');

  // 5. Aide et visite guidée
  const h=await page.evaluate(()=>({help:themes51().flatMap(t=>t.topics).filter(p=>p.k332).length,tour:steps41().filter(s=>s&&s.s332).length}));
  check(h.help===1&&h.tour===1,'aide « Recherches en cours » + étape de visite guidée',JSON.stringify(h));
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | ').slice(0,300));
  await T.close();}
 process.exit(failures()?1:0);
})();
