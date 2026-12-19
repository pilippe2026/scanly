// V3.48 : Suggestions — toucher une couverture ouvre une fiche complète : auteur, type, genre, série + nombre de tomes,
// pages, éditeur, parution, résumé entier (notice Google Books du volume, sans IA), gardés pour la réouverture et dans le souhait.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const LONG='Vin est une jeune voleuse des bas-fonds. '.repeat(40);
const V={fdb:{title:'Fils-des-Brumes, Tome 1 : L’Empire ultime',authors:['Brandon Sanderson'],language:'fr',publishedDate:'2010-03-17',publisher:'Orbit',pageCount:688,
  categories:['Fiction / Fantasy / Epic'],description:'<p>'+LONG+'</p>',imageLinks:{thumbnail:'https://books.test/fdb.jpg'},industryIdentifiers:[{type:'ISBN_13',identifier:'9782352943593'}]}};
const short=(id)=>({id,volumeInfo:{...V[id],description:'Court.',pageCount:undefined}});
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);const Q=[];
  const json=(r,o)=>r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(o)});
  T.st.mock={'www.googleapis.com':(r,u)=>{Q.push(u.pathname+u.search);
      const m=/\/volumes\/([^/?]+)$/.exec(u.pathname);if(m)return json(r,V[m[1]]?{id:m[1],volumeInfo:V[m[1]]}:{});
      const q=u.searchParams.get('q')||'';let items=[];
      if(/inauthor:"Brandon Sanderson"/.test(q))items=[short('fdb')];
      else if(/intitle:"Fils-des-Brumes"/.test(q))items=[1,2,3,4,5,6,7].map(n=>({id:'x'+n,volumeInfo:{title:'Fils-des-Brumes, Tome '+n,authors:['Brandon Sanderson']}}));
      return json(r,{totalItems:items.length,items});},
    'books.test':r=>r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="80" height="120"/>'})};
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');});
  await T.open(APP,800);await w(500);
  check(await page.evaluate(()=>VERSION>='3.48'),'version ≥ 3.48');
  await page.evaluate(async()=>{const c=await newCase('Salon',2);curCase=c.id;
   const L=[newBook({title:'Elantris',author:'Brandon Sanderson',genre:'Fantasy',type:'Roman',status:'Lu',caseId:c.id,row:1,position:1})];books.push(...L);await DB.putMany('books',L);renderAll();setView('sug');});
  await w(1800);
  check(await page.evaluate(()=>[...document.querySelectorAll('#v-sug .cd341 b')].some(b=>/Fils-des-Brumes/.test(b.textContent))),'suggestion affichée');
  await page.evaluate(()=>[...document.querySelectorAll('#v-sug .cd341')].find(c=>/Fils-des-Brumes/.test(c.textContent)).click());
  await page.waitForFunction(()=>document.querySelector('#sugBody348 .dl348'),null,{timeout:8000}).catch(()=>{});
  const F=await page.evaluate(()=>{const o={};document.querySelectorAll('#sugBody348 .dl348 dt').forEach(dt=>o[dt.textContent]=dt.nextElementSibling.textContent);o.res=(document.querySelector('#sugBody348 .ds341')||{}).textContent||'';return o;});
  check(F.Auteur==='Brandon Sanderson','auteur',F.Auteur);
  check(F.Type==='Roman'&&F.Genre==='Fantasy','type et genre',F.Type+' / '+F.Genre);
  check(/Fils-des-Brumes/.test(F['Série']||'')&&/tome 1/.test(F['Série']||''),'série et tome',F['Série']);
  check(/au moins 7 tomes/.test(F.Tomes||''),'nombre de tomes parus',F.Tomes);
  check(F.Pages==='688'&&F['Éditeur']==='Orbit'&&/2010/.test(F.Parution||''),'pages, éditeur, parution',JSON.stringify([F.Pages,F['Éditeur'],F.Parution]));
  check(F.res.length>1000&&!/<p>/.test(F.res),'résumé entier, sans balises',F.res.length);
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_fiche.png'});
  // réouverture : aucune nouvelle recherche
  await page.evaluate(()=>closeModal());await w(200);const q0=Q.length;
  await page.evaluate(()=>[...document.querySelectorAll('#v-sug .cd341')].find(c=>/Fils-des-Brumes/.test(c.textContent)).click());await w(300);
  check(Q.length===q0&&await page.evaluate(()=>!!document.querySelector('#sugBody348 .dl348')),'réouverture immédiate, sans nouvelle recherche');
  // souhait complet
  await page.click('#sugWish341');await w(600);
  const b=await page.evaluate(()=>{const b=books.find(x=>x.wish&&/Fils-des-Brumes/.test(x.title));return b&&{p:b.pages,s:b.series,v:b.volume,g:b.genre,t:b.type,d:(b.description||'').length,pub:b.publisher};});
  check(b&&b.p===688&&b.s==='Fils-des-Brumes'&&b.v===1&&b.g==='Fantasy'&&b.t==='Roman'&&b.d>1000&&b.pub==='Orbit','souhait avec pages, série, tome, genre, type, résumé',JSON.stringify(b));
  check(await page.evaluate(()=>themes51().flatMap(t=>t.topics||[]).some(p=>p.k341&&(p.v||[]).includes('3.48'))),'aide mise à jour (3.48)');
  check(T.errors.length===0,'aucune erreur JS',T.errors.join(' | '));
  await T.close();
 }
 console.log(failures()?`ÉCHECS : ${failures()}`:'TOUT VERT');process.exit(failures()?1:0);
})();
