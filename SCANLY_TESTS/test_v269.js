// V2.69 : couvertures automatiques malgré le refus de Google Books sans clé (429) ; clé Gemini / Books ; OL éditions ; BnF ; rattrapage ; aide.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAADCAYAAAC56t6BAAAAEUlEQVR42mNk+M9QzwAEjDAGACCDAv8cI7IoAAAAAElFTkSuQmCC','base64');
const ED={key:'/books/OL32008086M',title:'Gardiens des Cités perdues - tome 7 Réminiscences',cover_i:10675347,isbn:['9782371021891','237102189X'],publisher:['LUMEN']};
const BNF=`<?xml version="1.0"?><srw:searchRetrieveResponse xmlns:srw="http://www.loc.gov/zing/srw/" xmlns:mxc="info:lc/xmlns/marcxchange-v2"><srw:records><srw:record><srw:recordData><mxc:record format="Unimarc" id="ark:/12148/cb45612345x"><mxc:datafield tag="010"><mxc:subfield code="a">978-2-37102-171-6</mxc:subfield></mxc:datafield><mxc:datafield tag="200"><mxc:subfield code="a">Nocturna</mxc:subfield></mxc:datafield><mxc:datafield tag="700"><mxc:subfield code="a">Messenger</mxc:subfield><mxc:subfield code="b">Shannon</mxc:subfield></mxc:datafield></mxc:record></srw:recordData></srw:record></srw:records></srw:searchRetrieveResponse>`;
function mocks(T,log,gb){T.st.mock={
 'www.googleapis.com':(r,u)=>{log.push('GB '+(u.searchParams.get('key')||'-'));return gb(r,u);},
 'openlibrary.org':(r,u)=>{log.push('OL '+u.pathname+' '+(u.searchParams.get('q')||u.searchParams.get('bibkeys')||''));
   if(u.pathname==='/search.json'){const q=u.searchParams.get('q')||'';const docs=/R[ée]miniscences/.test(q)?[{key:'/works/OL17938213W',title:'Flashback',author_name:['Shannon Messenger'],cover_i:8268621,editions:{numFound:1,docs:[ED]}}]:[];return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({docs})});}
   if(u.pathname==='/api/books'){const k=u.searchParams.get('bibkeys');const o={};if(/9782371021716/.test(k))o['ISBN:9782371021716']={title:'Gardiens des Cités perdues - tome 6 Nocturna',authors:[{name:'Shannon Messenger'}],cover:{medium:'https://covers.openlibrary.org/b/id/999-M.jpg'}};return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});}
   return r.fulfill({status:404,body:''});},
 'covers.openlibrary.org':r=>r.fulfill({status:200,contentType:'image/png',body:PNG}),
 'books.google.com':r=>r.fulfill({status:200,contentType:'image/png',body:PNG}),
 'catalogue.bnf.fr':(r,u)=>{log.push('BNF '+u.searchParams.get('query'));return r.fulfill({status:200,contentType:'application/xml',headers:{'access-control-allow-origin':'*'},body:/Nocturna/.test(u.searchParams.get('query'))?BNF:'<srw:searchRetrieveResponse xmlns:srw="http://www.loc.gov/zing/srw/"/>'});},
 'generativelanguage.googleapis.com':r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:'{"isbn":null}'}]}}]})}),
};}
const q429=r=>r.fulfill({status:429,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"error":{"code":429}}'});
async function seed(page,extra){await page.evaluate(async x=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','2.69');Object.entries(x||{}).forEach(([k,v])=>localStorage.setItem(k,v));const c=await newCase('Salon',3);
 await DB.putMany('books',[newBook({title:'Réminiscences',author:'Shannon Messenger',series:'Gardiens des Cités Perdues',volume:7,caseId:c.id,row:1,position:1}),newBook({title:'Nocturna',author:'Shannon Messenger',series:'Gardiens des Cités Perdues',volume:6,caseId:c.id,row:1,position:2}),newBook({title:'Livre introuvable',author:'Personne',caseId:c.id,row:1,position:3})]);localStorage.setItem('scanly_case',c.id);},extra);
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>2);await page.waitForTimeout(700);}
const get=(page,t)=>page.evaluate(t=>{const b=books.find(x=>x.title===t);return {cover:b.cover||null,isbn:b.isbn||null};},t);
async function run(name,opt,safe){
 console.log('— '+name);
 // 1. sans clé : Google Books 429 -> Open Library (éditions) et BnF
 {const T=await start({...opt,safe});const {page}=T,log=[];mocks(T,log,q429);await T.open(APP,300);await seed(page);
  await page.evaluate(()=>bgComplete(books.slice(),true,false));await page.waitForFunction(()=>!BG.running,null,{timeout:30000});await page.waitForTimeout(300);
  const a=await get(page,'Réminiscences'),n=await get(page,'Nocturna'),x=await get(page,'Livre introuvable');
  check(a.cover==='https://covers.openlibrary.org/b/id/10675347-M.jpg'&&a.isbn==='9782371021891','après scan : couverture de l’édition française trouvée sur Open Library (+ ISBN)',JSON.stringify(a));
  check(n.cover==='https://covers.openlibrary.org/b/id/999-M.jpg'&&n.isbn==='9782371021716','après scan : ISBN retrouvé par la BnF puis couverture',JSON.stringify(n));
  check(!x.cover,'livre introuvable : pas de couverture inventée');
  const gbn=log.filter(l=>l.startsWith('GB')).length;check(gbn<=5,'Google Books refusé : mis de côté (pas d’appels répétés)',gbn);
  check(await page.evaluate(()=>GB69.down&&/sans clé/.test(GB69.why)),'cause détectée : recherches sans clé refusées');
  await page.waitForFunction(()=>GB69.notice,null,{timeout:15000}).catch(()=>{});check(await page.evaluate(()=>/n’accepte plus les recherches sans clé/.test(GB69.notice||'')&&$('#toast').textContent===GB69.notice),'message explicatif affiché après la fin des fiches');
  // fiche + livre 3D
  await page.evaluate(()=>openBook(books.find(b=>b.title==='Réminiscences').id));await page.waitForTimeout(1200);
  const img=await page.evaluate(()=>!!$('#b3v .fc.front img[src*="10675347"]'));check(img,'la couverture s’affiche sur le livre 3D de la fiche');
  if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_fiche.png'});
  await page.evaluate(()=>{closeDrawer&&closeDrawer();});await page.waitForTimeout(300);
  check(T.errors.length===0,'aucune erreur JavaScript (sans clé)',T.errors.join(' | '));await T.close();}
 // 2. clé Gemini refusée par Books (403) -> marquée, puis sans clé ; bouton par livre ; rattrapage
 {const T=await start({...opt,safe,offer69:true});const {page}=T,log=[];mocks(T,log,(r,u)=>u.searchParams.get('key')?r.fulfill({status:403,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{}'}):q429(r));await T.open(APP,300);await seed(page,{scanly_key:'AIzaGEMINI'});
  await page.evaluate(()=>openBook(books.find(b=>b.title==='Réminiscences').id));await page.waitForTimeout(1200);
  const has=await page.evaluate(()=>!!$('#dBody #bCoverFind69'));check(has,'fiche sans couverture : bouton « Chercher la couverture sur Internet »');
  await page.evaluate(()=>{const b=$('#b3v');b&&b.click();});await page.waitForTimeout(900);
  const zo=await page.evaluate(()=>!!$('#zoom55.on'));
  if(zo){await page.click('#zoom55 .z60-tab[data-grp60="cover"]');await page.waitForTimeout(250);
   const it=await page.evaluate(()=>[...$$('#zoom55 .z60-item')].map(x=>x.dataset.t58));check(it.includes('bCoverFind69'),'livre 3D › Couverture : « Chercher la couverture sur Internet »',it.join());
   if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_menu.png'});
   await page.click('#zoom55 .z60-item[data-t58="bCoverFind69"]');}
  else {check(false,'zoom 3D ouvert');await page.click('#dBody #bCoverFind69');}
  await page.waitForFunction(()=>books.find(b=>b.title==='Réminiscences').cover,null,{timeout:20000}).catch(()=>{});await page.waitForTimeout(1500);
  const a=await get(page,'Réminiscences');check(!!a.cover,'bouton : couverture trouvée et enregistrée',JSON.stringify(a));
  check(await page.evaluate(()=>localStorage.getItem('scanly_gb69_gem')===hash69('AIzaGEMINI')),'clé Gemini refusée par Google Books : mémorisée, plus réessayée');
  check(log.filter(l=>l==='GB AIzaGEMINI').length===1,'clé Gemini essayée une seule fois',log.filter(l=>l.startsWith('GB')).join());
  if(OUT){await page.waitForTimeout(600);await page.screenshot({path:OUT+'_'+slug(name)+'_trouvee.png'});}
  // rattrapage proposé
  await page.evaluate(()=>{closeZoom55&&closeZoom55();closeDrawer&&closeDrawer();localStorage.removeItem('scanly_cov69_offer');});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>2);await page.waitForTimeout(1500);await page.evaluate(()=>setView('review'));await page.waitForSelector('#offer69',{timeout:12000}).catch(()=>{}); // V3.34 : la proposition est dans « À vérifier »
  const of=await page.evaluate(()=>{const o=$('#offer69');if(!o)return null;const r=o.getBoundingClientRect();return {t:o.innerText,in:r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1};});
  check(of&&/2 livres/.test(of.t)&&of.in,'après mise à jour : proposition de chercher les couvertures manquantes (visible)',JSON.stringify(of));
  if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_proposition.png'});
  if(of){await page.click('#offer69 [data-o69="go"]');await page.waitForFunction(()=>!COV69.running,null,{timeout:30000});await page.waitForTimeout(300);
   const n=await get(page,'Nocturna');check(!!n.cover,'rattrapage : couverture trouvée pour un livre déjà scanné');
   check(await page.evaluate(()=>!$('#offer69')&&!!localStorage.getItem('scanly_cov69_offer')&&(renderReviewQueue18(),!$('#offer69'))),'proposition faite une seule fois');}
  // Paramètres
  await page.evaluate(()=>openSettings());await page.waitForTimeout(400);
  const ps=await page.evaluate(()=>({k:!!$('#pGbKey69'),b:$('#pCovMiss69')?.textContent}));check(ps.k&&/manquantes \(1\)/.test(ps.b||''),'Paramètres : clé Google Books + « Chercher les couvertures manquantes (1) »',JSON.stringify(ps));
  if(OUT){await page.evaluate(()=>{const e=$('#pGbKey69');e.closest('details')&&(e.closest('details').open=true);e.scrollIntoView({block:'center'});});await page.waitForTimeout(300);await page.screenshot({path:OUT+'_'+slug(name)+'_parametres.png'});}
  check(T.errors.length===0,'aucune erreur JavaScript (clé Gemini)',T.errors.join(' | '));await T.close();}
 // 3. clé Google Books valable : couverture Google Books
 {const T=await start({...opt,safe});const {page}=T,log=[];mocks(T,log,(r,u)=>u.searchParams.get('key')==='BOOKSKEY'?r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({items:/Réminiscences|R%C3%A9miniscences|Gardiens/i.test(decodeURIComponent(u.search))?[{volumeInfo:{title:'Réminiscences',subtitle:'Gardiens des Cités perdues 7',authors:['Shannon Messenger'],language:'fr',industryIdentifiers:[{type:'ISBN_13',identifier:'9782371021891'}],imageLinks:{thumbnail:'http://books.google.com/books/content?id=XYZ&printsec=frontcover&img=1&zoom=1&edge=curl'}}}]:[]})}):q429(r));
  await T.open(APP,300);await seed(page,{scanly_gbkey:'BOOKSKEY'});
  await page.evaluate(()=>bgComplete(books.filter(b=>b.title==='Réminiscences'),true,false));await page.waitForFunction(()=>!BG.running,null,{timeout:30000});
  const a=await get(page,'Réminiscences');check(/books\.google\.com\/books\/content\?id=XYZ/.test(a.cover||'')&&!/edge=curl/.test(a.cover),'clé Google Books : couverture Google Books comme avant',JSON.stringify(a));
  check(log.filter(l=>l.startsWith('GB')).every(l=>l==='GB BOOKSKEY'),'la clé Google Books est bien utilisée');
  check(await page.evaluate(()=>!Object.keys(JSON.parse(localStorage.getItem('scanly_biblio_cache_v1')||'{}')).some(k=>k.includes('BOOKSKEY'))),'la clé n’est jamais gardée dans le cache');
  const h=await page.evaluate(()=>{const t=themes51().flatMap(x=>x.topics||[]).find(p=>p.k69);return !!(t&&t.v.includes('2.69')&&t.steps.length>=4);});check(h,'aide : sujet « Couvertures automatiques » V2.69');
  check(await page.evaluate(()=>/Google Books/.test(steps41().find(s=>s.t==='Profil et paramètres'||s.t==='Paramètres').x)),'visite guidée mise à jour');
  const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
  check(await page.evaluate(()=>VERSION)>='2.69','version 2.69');
  check(T.errors.length===0,'aucune erreur JavaScript (clé Books)',T.errors.join(' | '));await T.close();}
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}},{top:59,bottom:34});
 await run('iPhone SE',{viewport:{width:375,height:667},ctxOpts:{hasTouch:true,isMobile:true}},{top:20,bottom:0});
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:20});
 await run('Mac/PC',{viewport:{width:1440,height:900}},{top:0,bottom:0});
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
