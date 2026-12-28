// V3.41 : vue « Suggestions » — lignes qui défilent par genre/type (auteurs préférés + genre),
// ligne « La suite de vos séries », livres possédés jamais proposés, « Pas pour moi », « ♡ Ajouter à mes souhaits »,
// Google Books simulé (aucune IA), accès Plus › Suggestions sur iPhone, bouton du sélecteur de vues sur PC.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const vol=(id,t,a,extra={})=>({id,volumeInfo:{title:t,authors:[a],language:'fr',publishedDate:'2020',publisher:'Éd. Test',pageCount:200,
  description:'Résumé de '+t,imageLinks:{thumbnail:'https://books.test/'+id+'.jpg'},industryIdentifiers:[{type:'ISBN_13',identifier:'978'+String(1e9+id.length*7919+id.charCodeAt(0)*31+id.charCodeAt(id.length-1)).slice(-10)}],...extra}});
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);
  const Q=[];
  T.st.mock={'www.googleapis.com':(r,u)=>{const q=u.searchParams.get('q')||'';Q.push(q+' |'+u.searchParams.get('langRestrict'));let items=[];
    if(/inauthor:"Brandon Sanderson"/.test(q))items=[vol('a1','Fils-des-Brumes','Brandon Sanderson'),vol('a2','Elantris','Brandon Sanderson'),vol('a3','Le Livre déjà là','Brandon Sanderson'),vol('a4','Livre adulte','Brandon Sanderson',{maturityRating:'MATURE'})];
    else if(/subject:"fantasy"/.test(q))items=[vol('s1','Le Nom du vent','Patrick Rothfuss'),vol('s2','Gardiens des Cités perdues - tome 9','Shannon Messenger'),vol('s3','Elantris','Brandon Sanderson')];
    else if(/inauthor:"Agatha Christie"/.test(q))items=[vol('c1','Mort sur le Nil','Agatha Christie'),vol('c2','Dix petits nègres','Agatha Christie')];
    else if(/intitle:"Gardiens des Cités perdues" 4/.test(q))items=[vol('g4','Gardiens des Cités perdues - tome 4 - Les Invisibles','Shannon Messenger')];
    return r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify({totalItems:items.length,items})});},
   'books.test':(r)=>r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="80" height="120"><rect width="80" height="120" fill="#456"/></svg>'})};
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');});
  await T.open(APP,800);await w(500);
  check(await page.evaluate(()=>VERSION>='3.41'),'version ≥ 3.41');
  await page.evaluate(async()=>{const c=await newCase('Salon',2);curCase=c.id;const L=[];let p=1;
   const add=o=>L.push(newBook({caseId:c.id,row:1,position:p++,pages:300,...o}));
   add({title:'Le Livre déjà là',author:'Brandon Sanderson',genre:'Fantasy',status:'Lu',rating:5});
   add({title:'Les Archives de Roshar',author:'Brandon Sanderson',genre:'Fantasy'});
   add({title:'Le Crime de l’Orient-Express',author:'Agatha Christie',genre:'Policier'});
   for(const v of [1,2,3])add({title:'Gardiens T'+v,series:'Gardiens des Cités perdues',volume:v,author:'Shannon Messenger',genre:'Fantasy',type:'Jeunesse'});
   books.push(...L);await DB.putMany('books',L);renderAll();});
  const vis=sel=>page.evaluate(s=>{const e=document.querySelector(s);return !!e&&getComputedStyle(e).display!=='none'&&e.getClientRects().length>0;},sel);
  // 1. Accès
  if(name==='iPhone'){await page.click('#tabs29 [data-tab="more"]');await w(400);
    check(await vis('#mo341Sug'),'Plus › « Suggestions »');await page.click('#mo341Sug');}
  else{check(await vis('#viewSeg [data-n355="more"]'),'bouton « Plus » dans le sélecteur de vues (V3.55)');await page.click('#viewSeg [data-n355="more"]');await w(400);check(await vis('#mo341Sug'),'Plus › « Suggestions »');await page.click('#mo341Sug');}
  await w(1500);
  check(await vis('#v-sug .sug341'),'vue Suggestions affichée');
  const rows=await page.evaluate(()=>[...document.querySelectorAll('#v-sug .row341')].map(s=>s.dataset.row341));
  check(rows[0]==='ser'&&rows.includes('g:Fantasy')&&rows.includes('g:Policier')&&rows.indexOf('g:Fantasy')<rows.indexOf('g:Policier'),'lignes : séries puis genres (Fantasy avant Policier)',JSON.stringify(rows));
  if(name==='iPhone')check(/Suggestions/.test(await page.textContent('#vtitle325 h2')),'titre « Suggestions » en haut (iPhone)');
  // 2. Contenu des lignes
  await page.evaluate(()=>document.querySelector('#v-sug .row341[data-row341="g:Policier"]').scrollIntoView());await w(300);await page.evaluate(()=>document.querySelector('#v-sug .row341[data-row341="g:Fantasy"]').scrollIntoView());await page.waitForFunction(()=>['ser','g:Fantasy','g:Policier'].every(k=>SUG341.rows.find(r=>r.k===k).items),null,{timeout:15000}).catch(()=>{});await w(300);
  const R=await page.evaluate(()=>{const t=k=>[...document.querySelectorAll(`#v-sug .row341[data-row341="${k}"] .cd341 b`)].map(b=>b.textContent);return {ser:t('ser'),fan:t('g:Fantasy'),pol:t('g:Policier')};});
  check(R.ser.length===1&&/tome 4/.test(R.ser[0]),'séries : le tome 4 suivant est proposé',JSON.stringify(R.ser));
  check(R.fan.includes('Fils-des-Brumes')&&R.fan.includes('Elantris')&&R.fan.includes('Le Nom du vent'),'Fantasy : livres de l’auteur préféré + du genre',JSON.stringify(R.fan));
  check(!R.fan.includes('Le Livre déjà là'),'livre déjà possédé jamais proposé');
  check(!R.fan.includes('Livre adulte'),'contenu adulte écarté');
  check(!R.fan.some(t=>/Gardiens/.test(t)),'tomes d’une série possédée : seulement dans la ligne Séries');
  check(R.fan.filter(t=>t==='Elantris').length===1,'pas de doublon dans une ligne');
  check(R.pol.includes('Mort sur le Nil'),'Policier : Agatha Christie',JSON.stringify(R.pol));
  check(Q.every(q=>/\|fr$/.test(q)),'recherches en français (langRestrict=fr)');
  check(await page.evaluate(()=>{const t=document.querySelector('#v-sug .row341[data-row341="g:Fantasy"] .trk341');const cs=getComputedStyle(t);return cs.overflowX==='auto'&&cs.display==='flex';}),'ligne qui défile de côté');
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_sug.png'});
  // 3. Flèches sur PC
  if(name==='PC'){const sc=await page.evaluate(async()=>{const s=document.querySelector('#v-sug .row341[data-row341="g:Fantasy"]'),t=s.querySelector('.trk341');t.style.maxWidth='300px';arrows341(s);
      s.querySelector('.ar341.r').click();await new Promise(r=>setTimeout(r,700));return t.scrollLeft;});
    check(sc>0,'flèche › fait défiler la ligne',sc);}
  // 4. Fiche d'une suggestion → souhaits
  const n0=await page.evaluate(()=>books.length);
  await page.evaluate(()=>{[...document.querySelectorAll('#v-sug .row341[data-row341="g:Fantasy"] .cd341')].find(c=>/Fils-des-Brumes/.test(c.textContent)).click();});await w(400);
  await page.waitForFunction(()=>document.querySelector('#sugBody348 .dl348'),null,{timeout:8000}).catch(()=>{});const q0=Q.length; // V3.48 : la fiche se complète d'abord
  check(await vis('#sugWish341')&&/Résumé de Fils-des-Brumes/.test(await page.textContent('#mbox')),'fiche avec résumé');
  await page.click('#sugWish341');await w(600);
  const wb=await page.evaluate(()=>{const b=books.find(x=>x.title==='Fils-des-Brumes');return b&&{wish:b.wish,genre:b.genre,cover:!!b.cover,isbn:!!b.isbn,case:b.caseId};});
  check(wb&&wb.wish&&wb.genre==='Fantasy'&&wb.cover&&wb.isbn&&!wb.case,'ajouté aux souhaits (genre, couverture, ISBN, hors meuble)',JSON.stringify(wb));
  check(await page.evaluate(()=>![...document.querySelectorAll('#v-sug .cd341 b')].some(b=>b.textContent==='Fils-des-Brumes')),'disparaît des suggestions');
  check(Q.length===q0,'aucune nouvelle recherche pour redessiner');
  // 5. Pas pour moi
  await page.evaluate(()=>{[...document.querySelectorAll('#v-sug .row341[data-row341="g:Policier"] .cd341')].find(c=>/Mort sur le Nil/.test(c.textContent)).click();});await w(400);
  await page.click('#sugHide341');await w(400);
  check(await page.evaluate(()=>![...document.querySelectorAll('#v-sug .cd341 b')].some(b=>b.textContent==='Mort sur le Nil')&&/gb:c1/.test(localStorage.getItem('scanly_sug341_hide')||'')),'« Pas pour moi » masque le livre');
  // 6. Tome de série → souhait dans la série
  await page.evaluate(()=>document.querySelector('#v-sug .row341[data-row341="ser"] .cd341').click());await w(400);
  await page.click('#sugWish341');await w(600);
  const sb=await page.evaluate(()=>{const b=books.find(x=>x.wish&&x.series==='Gardiens des Cités perdues');return b&&{v:b.volume,cover:!!b.cover};});
  check(sb&&sb.v===4&&sb.cover,'tome 4 ajouté aux souhaits de la série, avec couverture',JSON.stringify(sb));
  // 7. Mémoire : revenir ne relance pas les recherches
  const q1=Q.length;await page.evaluate(()=>{setView('cat');setView('sug');});await w(1200);
  check(Q.length===q1,'résultats gardés (pas de nouvelle recherche)',Q.length-q1);
  // 8. Aide
  check(await page.evaluate(()=>themes51().flatMap(t=>t.topics||[]).some(p=>p.k341&&(p.v||[]).includes('3.41'))),'aide : sujet « Suggestions de livres »');
  check(T.errors.length===0,'aucune erreur JS',T.errors.join(' | '));
  await T.close();
 }
 console.log(failures()?`ÉCHECS : ${failures()}`:'TOUT VERT');process.exit(failures()?1:0);
})();
