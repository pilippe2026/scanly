// V4.76 : tranche = le titre fait foi, code-barres = l'ISBN ; ISBN et couvertures d'un autre livre corrigés seuls ; « À vérifier » ne garde que les vrais doutes. ECRANS=dossier : captures.
const {start,check,failures}=require('./harness');const path=require('path');const APP=process.argv[2],DIR=process.env.ECRANS;const wait=ms=>new Promise(r=>setTimeout(r,ms));
const SER='La Guerre des Clans',AU='Erin Hunter';
const T=[['Vision',1],['Rivière noire',2],['Exil',3],['Éclipse',4],['Un écho lointain',2],['La quatrième apprentie',1],['Soleil levant',6]];
const c13=s=>{let n=0;for(let i=0;i<12;i++)n+=+s[i]*(i%2?3:1);return s+((10-n%10)%10);},IS=T.map((_,i)=>c13('97822660010'+i+'')),DUNE=c13('978226600210'),SEUL=c13('978226600211');
(async()=>{
 const S=await start({viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:DIR?2:1}});const {page,st}=S;st.mock={};const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 let coupe=false;const js=(r,o)=>r.fulfill({status:coupe?503:200,contentType:'application/json',headers:H,body:JSON.stringify(o)}).catch(()=>{});
 for(const h of ['www.wikidata.org','query.wikidata.org','data.bnf.fr','www.sudoc.fr','www.loc.gov','archive.org','api.crossref.org','api.europeana.eu','openlibrary.org'])st.mock[h]=r=>js(r,{});
 st.mock['catalogue.bnf.fr']=r=>r.fulfill({status:coupe?503:200,contentType:'text/xml',headers:H,body:'<r/>'});
 const it=i=>({id:'idgoogle'+i,volumeInfo:{title:`${SER} : ${T[i][0]}`,authors:[AU],publisher:'Pocket Jeunesse',publishedDate:'20'+(10+i),language:'fr',description:'Résumé de '+T[i][0],industryIdentifiers:[{type:'ISBN_13',identifier:IS[i]}],imageLinks:{thumbnail:`https://books.google.com/books/content?id=idgoogle${i}&printsec=frontcover&zoom=1`}}});
 const dune={id:'dune00001',volumeInfo:{title:'Dune',authors:['Frank Herbert'],industryIdentifiers:[{type:'ISBN_13',identifier:DUNE}]}};
 st.mock['www.googleapis.com']=(r,u)=>{const v=/volumes\/idgoogle(\d)/.exec(u.pathname);if(v)return js(r,it(+v[1]));const q=u.searchParams.get('q')||'',m=/isbn:(\d{13})/.exec(q);const L=m?(m[1]===DUNE?[dune]:T.map((_,i)=>i).filter(i=>IS[i]===m[1]).map(it)):T.map((_,i)=>it(i));return js(r,{totalItems:L.length,items:L});};
 st.mock['books.google.com']=r=>r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="#246"/></svg>'});
 await S.open(APP,300);
 const poser=()=>page.evaluate(async({T,IS,SER,AU,DUNE,SEUL})=>{
  localStorage.setItem('scanly_auto84','0');localStorage.setItem('scanly_isbn319on','0');for(const b of [...books])await DB.del('books',b.id);books.length=0;V476.pris.clear();
  const cid=cases[0]?.id||null,cv=i=>`https://books.google.com/books/content?id=idgoogle${i}&printsec=frontcover&zoom=1`;
  const p=(id,t,v,isbn,cov,x={})=>newBook({id,title:t,series:SER,volume:v,author:AU,isbn,cover:cov,importId:'imp1',scanConfidence:.9,caseId:cid,row:1,position:books.length+1,...x});
  const L=[p('vis',T[0][0],1,IS[0],cv(0)),p('riv',T[1][0],2,IS[2],cv(2),{description:'faux',year:1999}),p('exi',T[2][0],3,IS[2],cv(2)),p('ecl',T[3][0],4,IS[0],cv(3),{coverPick87:1}),p('ech',T[4][0],2,IS[5],cv(4)),p('app',T[5][0],1,IS[5],cv(5)),
   p('inc',T[6][0],6,IS[6],cv(6),{scanConfidence:.65}),
   newBook({id:'bar',title:'Dune, le livre scanné',author:'Frank Herbert',isbn:DUNE,par476:'isbn',cover:cv(1),caseId:cid}),
   newBook({id:'spi',title:'Fondation',author:'Isaac Asimov',isbn:DUNE,importId:'imp1',scanConfidence:.9,cover:cv(1),caseId:cid}),
   newBook({id:'mu1',title:'Le Horla',author:'Maupassant',isbn:SEUL,importId:'imp1',cover:cv(1),caseId:cid}),newBook({id:'mu2',title:'Germinal',author:'Émile Zola',isbn:SEUL,importId:'imp1',cover:cv(1),caseId:cid})];
  await DB.putMany('books',L);books.push(...L);renderAll();reviewCache18=new Map();},{T,IS,SER,AU,DUNE,SEUL});
 const lire=()=>page.evaluate(()=>{reviewCache18=new Map();return Object.fromEntries(books.map(b=>[b.id,{t:b.title,i:b.isbn,c:(/idgoogle\d/.exec(b.coverUrl75||b.cover||'')||[''])[0],d:b.description,r:reviewReasons18(b).filter(k=>k!=='cover'),s:b.scanConfidence,y:b.year}]));});
 /* 1. qui fait foi */
 await poser();
 const a=await page.evaluate(()=>{const n=x=>autorite476({title:'x',isbn:'9782266001007',...x});return [n({importId:'a'}),n({}),n({importId:'a',par476:'isbn'}),n({prov84:{isbn:['BnF']}}),n({isbnVerified19:'9782266001007'}),n({importId:'a',isbnOld313:'1',isbnVerified19:'9782266001007'}),autorite476({title:'x'})].join();});
 check(a==='titre,isbn,isbn,titre,isbn,isbn,titre','la façon d’ajouter décide',a);
 let B=await lire();check(['riv','exi','ech','app','mu1','mu2'].every(k=>B[k].r.includes('isbn83')),'avant : les ISBN partagés sont signalés, comme sur la capture',JSON.stringify(B.riv));
 /* 2. bases injoignables : rien ne change */
 coupe=true;await page.evaluate(()=>{SCANLY_SOURCES.clear();return V476.run();});let C=await lire();
 check(Object.keys(B).every(k=>B[k].i===C[k].i&&B[k].c===C[k].c),'sans réseau : rien n’est retiré');coupe=false;
 /* 3. correction */
 await page.evaluate(()=>{SCANLY_SOURCES.clear();GB69.coupe=false;V476.pris.clear();});await page.evaluate(()=>V476.run());C=await lire();
 const bon=(k,i)=>C[k].i===IS[i]&&C[k].c==='idgoogle'+i;
 check(bon('riv',1)&&C.riv.d==='Résumé de Rivière noire'&&C.riv.y===2011,'Rivière noire : son ISBN, sa couverture, son résumé',JSON.stringify(C.riv));check(bon('exi',2),'Exil garde les siens',JSON.stringify(C.exi));
 check(bon('ech',4)&&bon('app',5),'Un écho lointain : bon ISBN, bonne couverture gardée',JSON.stringify([C.ech,C.app]));check(C.ecl.i===IS[3]&&C.ecl.c==='idgoogle3','couverture choisie à la main gardée, ISBN corrigé',JSON.stringify(C.ecl));
 check(C.bar.i===DUNE&&C.spi.i!==DUNE,'code-barres : son ISBN reste ; le livre photographié le rend',JSON.stringify([C.bar,C.spi]));check(!C.mu1.i&&!C.mu2.i,'aucune base ne connaît cet ISBN : il n’est laissé à aucun des deux titres',JSON.stringify([C.mu1,C.mu2]));
 check(C.inc.s>=.75,'titre et auteur confirmés par une notice : plus « incertain »',C.inc.s);
 const reste=Object.entries(C).filter(([,b])=>b.r.some(k=>k!=='duplicate'));check(!reste.length,'« À vérifier » : plus aucune fausse alerte',JSON.stringify(reste));
 const n2=await page.evaluate(async()=>{V476.pris.clear();return await V476.run();});check(!n2,'deuxième passage : rien de plus à corriger',n2);
 /* 4. vrai doute : deux codes-barres scannés, même ISBN, titres différents */
 const d=await page.evaluate(async()=>{const x=newBook({id:'bar2',title:'Hypérion',author:'Dan Simmons',isbn:books.find(b=>b.id==='bar').isbn,par476:'isbn',cover:'https://x.test/a.jpg'});books.push(x);await V476.run();reviewCache18=new Map();const r=reviewReasons18(x).join();books.pop();return r+'|'+x.isbn;});check(/isbn83/.test(d)&&d.endsWith(DUNE),'deux codes-barres au même ISBN : la question reste posée',d);
 /* 5. nouvelle recherche : une fiche photo ne prend rien d'un ISBN d'un autre titre ; code-barres : ISBN conservé */
 const e=await page.evaluate(async({IS,SER,AU})=>{const f=async x=>{const b=newBook({title:'Rivière noire',series:SER,volume:2,author:AU,isbn:IS[2],...x});await enrich(b);return b.isbn+' '+(b.description||'');};return [await f({importId:'i'}),await f({par476:'isbn'})];},{IS,SER,AU});
 check(e[0]===IS[1]+' Résumé de Rivière noire','photo : ISBN d’un autre titre refusé dès la recherche',e[0]);check(e[1].startsWith(IS[2]),'code-barres : ISBN jamais remplacé',e[1]);
 /* 6. ISBN tapé au clavier dans la fiche */
 await page.evaluate(()=>openBook('vis'));await page.waitForSelector('#dBody #eIsbn',{state:'attached'});
 const m=await page.evaluate(async()=>{const el=$('#eIsbn');el.dataset.main476='1';el.value='9782070360024';return 1;});await page.evaluate(()=>{const s=[...document.querySelectorAll('#drawer button')].find(b=>/^\s*Enregistrer/.test(b.textContent)&&b.offsetParent)||document.querySelector('#bSave');s.click();});await wait(900);
 const v=await page.evaluate(()=>{const b=books.find(x=>x.id==='vis');return b.isbn+autorite476(b);});check(v==='9782070360024isbn','ISBN tapé par l’utilisateur : il fait foi',v);
 /* 7. écran */
 await page.evaluate(()=>{closeDrawer?.();setView('review');renderReviewQueue18();});await wait(400);
 const z=await page.evaluate(()=>{const D=document.querySelector('#ver476 details');if(D)D.open=true;return {t:document.querySelector('#ver476')?.innerText||'',w:document.documentElement.scrollWidth-innerWidth};});check(/Livres corrigés par LibraID : \d/.test(z.t)&&/Rivière noire/.test(z.t)&&z.w<=0,'liste des livres corrigés, rien ne dépasse sur iPhone',JSON.stringify(z));
 if(DIR){await page.screenshot({path:DIR+'/averifier.png'});}
 const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length&&await page.evaluate(()=>+VERSION>=4.76),'aide à jour',h.join());
 global.window={};require(path.resolve(APP,'i18n_extra.js'));const D=window.SCANLY_I18N_EXTRA,src=require('fs').readFileSync(path.join(APP,'js/168_v476.js'),'utf8'),K=[...src.matchAll(/t476\('([^']+)'|\b(?:x|t|s): '([^']+)'/g)].map(m=>m[1]||m[2]).filter(x=>!D[x]||D[x].length!==4);check(!K.length,'traductions',K.join(' | '));
 check(!S.errors.length,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
