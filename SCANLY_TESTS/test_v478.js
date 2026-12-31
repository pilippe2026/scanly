// V4.78 : ce que l'utilisateur enregistre reste enregistré : couverture montrée = couverture gardée ; un autre tome n'est jamais changé, même avec des recherches de fond en cours.
const {start,check,failures}=require('./harness');const APP=process.argv[2];const wait=ms=>new Promise(r=>setTimeout(r,ms));
const N=[{id:'okko00007',t:'Okko T07 : Le Cycle du feu I',i:'9782756024370',v:7},{id:'okko00008',t:'Okko T08 : Le Cycle du feu II',i:'9782756040134',v:8},{id:'marly0007',t:'Marlysa T07 : Le Waltras (1)',i:'9782849462836',v:7},{id:'marly0008',t:'Marlysa T08 : Le Waltras (2)',i:'9782849465929',v:8}];
(async()=>{const S=await start({viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});const {page,st}=S;st.mock={};
 await S.ctx.addInitScript(()=>Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false}));
 const H={'access-control-allow-origin':'*'},js=(r,o)=>r.fulfill({status:200,contentType:'application/json',headers:H,body:JSON.stringify(o)}).catch(()=>{});
 for(const h of ['www.wikidata.org','query.wikidata.org','data.bnf.fr','www.sudoc.fr','www.loc.gov','archive.org','api.crossref.org','api.europeana.eu','openlibrary.org'])st.mock[h]=r=>js(r,{});
 st.mock['catalogue.bnf.fr']=r=>r.fulfill({status:200,contentType:'text/xml',headers:H,body:'<r/>'});
 const it=n=>({id:n.id,volumeInfo:{title:n.t,authors:[/Okko/.test(n.t)?'Hub':'Gaudin'],publisher:'Delcourt',language:'fr',publishedDate:'2011',pageCount:63,description:'x',industryIdentifiers:[{type:'ISBN_13',identifier:n.i}],imageLinks:{thumbnail:`https://books.google.com/books/content?id=${n.id}&printsec=frontcover&zoom=1`}}});
 st.mock['www.googleapis.com']=(r,u)=>{const v=/volumes\/(\w+)/.exec(u.pathname);if(v)return js(r,it(N.find(n=>n.id===v[1])));const q=u.searchParams.get('q')||'',m=/isbn:(\d{13})/.exec(q);const L=N.filter(n=>m?n.i===m[1]:/okko|feu/i.test(q)===/Okko/.test(n.t)).map(it);return js(r,{totalItems:L.length,items:L});};
 const img=r=>r.fulfill({status:200,headers:H,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="#246"/></svg>'});st.mock['books.google.com']=img;
 for(const h of ['covers.openlibrary.org','m.media-amazon.com','images-na.ssl-images-amazon.com'])st.mock[h]=r=>r.fulfill({status:404,body:''});
 page.on('dialog',d=>d.accept());
 await S.open(APP,1500);
 await page.evaluate(async()=>{localStorage.setItem('scanly_key','k');localStorage.setItem('scanly_ia_accord','oui');localStorage.setItem('scanly_auto84','0');localStorage.setItem('scanly_read327','1');
  IA.accord=()=>'oui';
  gemini=async(p,o)=>{const t=p[0].text||'';if(!/tranche/.test(t))return {};const b=window.CUR;await sleep(300);return {lu:b.lu,titre:b.t,auteur:b.a,serie:b.s,tome:b.v,editeur:'Delcourt',type:'BD',confiance:1};};
  const c=cases[0]||await newCase('T',3),k=document.createElement('canvas');k.width=30;k.height=300;const S=n=>{const x=k.getContext('2d');x.fillStyle=n;x.fillRect(0,0,30,300);return k.toDataURL('image/jpeg');};
  const p=(id,t,s,v,i,a,x)=>newBook({id,title:t,series:s,volume:v,isbn:i,author:a,type:'BD',importId:'imp',scanConfidence:.6,spineImg:S(x),caseId:c.id,row:1,position:books.length+1,publisher:'Delcourt',addedAt:1});
  const cv=i=>`https://books.google.com/books/content?id=${i}&printsec=frontcover&zoom=1`;
  const L=[p('o7','Le Cycle du Feu','Okko',7,'9782756024370','Hub','#040'),p('o8','Le Cycle du Feu','Okko',7,'9782756040134','Hub','#050'),p('m7','Le Waltras (1)','Marlysa',7,'9782849462836','Gaudin - Danard','#400'),p('m8','Le Waltras (2)','Marlysa',8,'','Gaudin - Danard','#500')];
  L[0].cover=L[1].cover=cv('okko00007');L[2].cover=cv('marly0007');books.push(...L);await DB.putMany('books',L);renderAll();
  const id4=b=>[b.title,b.author,b.series,b.volume,b.isbn].join('|');
  window.suivi=(...ids)=>{window.VUS={};window.IDS=ids;const f=()=>{for(const i of ids){const v=id4(books.find(b=>b.id===i)),L=VUS[i]=VUS[i]||[];if(L[L.length-1]!==v)L.push(v);}};f();clearInterval(window.TS);window.TS=setInterval(f,15);};window.confirm=()=>true;});
 const lire=()=>page.evaluate(()=>Object.fromEntries(books.map(b=>[b.id,{t:b.title,v:b.volume,i:b.isbn,s:b.sur478,c:(/id=([^&]+)/.exec(b.coverUrl75||b.cover||'')||[])[1]||''}])));
 const go=async(id,o,fond)=>{await page.evaluate(({id,o})=>{window.CUR=o;setView('review');openReviewBook18(id);},{id,o});await wait(500);
  await page.evaluate(()=>openZoom55());await wait(400);await page.evaluate(()=>$('#dBody #bIdent').click());
  for(let i=0;i<40&&!await page.evaluate(()=>!!document.querySelector('.res365 img')&&!!document.querySelector('#zoom55 [data-z91="save"]'));i++)await wait(250);
  if(fond)await page.evaluate(()=>{window.FOND=corrigeTout477(null).catch(e=>'err '+e);});
  await wait(300);const vu=await page.evaluate(()=>(/id=(\w+)/.exec(document.querySelector('.res365 img')?.src||'')||[])[1]||'');
  await page.evaluate(()=>document.querySelector('#zoom55 [data-z91="save"]').click());await wait(fond?6000:3000);
  const img=await page.evaluate(()=>!!document.querySelector('#zoom55 img, #zoom55 [style*="url("]'));await page.evaluate(()=>{closeZoom55();closeDrawer();});return {vu,img};};
 const W2={lu:'Marlysa 8 Le Waltras (2) Gaudin Danard',t:'Le Waltras (2)',a:'Gaudin, Danard',s:'Marlysa',v:8},O7={lu:'Okko le cycle du feu I hub',t:'Le Cycle du Feu I',a:'Hub',s:'Okko',v:7},O8={lu:'Okko le cycle du feu II hub',t:'Le Cycle du Feu II',a:'Hub',s:'Okko',v:8};
 /* 0. deux parties = deux livres */
 const p=await page.evaluate(()=>{const f=(t,s,v,u,w)=>autre470({title:t,series:s,volume:v},{title:u,series:s,volume:w});return [f('Le Waltras (1)','Marlysa',7,'Le Waltras (2)',8),f('Le Cycle du feu I','Okko',7,'Le Cycle du feu II',8),f('Le Cycle du feu','Okko',8,'Le Cycle du feu II',8),f('Exil 3','Clans',3,'Exil',3),f('Le Retour, première partie','S',1,'Le Retour, 2e partie',2)];});
 check(JSON.stringify(p)==='[true,true,false,false,true]','(1) et (2), I et II : deux livres ; partie inconnue : pas de conflit',JSON.stringify(p));
 /* 1. Marlysa 8 : la couverture montrée est enregistrée, même si un autre tome porte cette image */
 await page.evaluate(()=>{books.find(b=>b.id==='m7').cover=books.find(b=>b.id==='m7').cover.replace('marly0007','marly0008');suivi('m7','o7','o8');});
 const a=await go('m8',W2);let B=await lire();
 check(a.vu==='marly0008'&&B.m8.c==='marly0008'&&B.m8.v===8&&B.m8.i==='9782849465929','Marlysa 8 : la couverture montrée est dans la fiche, bon ISBN',JSON.stringify([a,B.m8]));check(B.m7.c!=='marly0008','l’autre tome ne garde pas la couverture du 8',JSON.stringify(B.m7));
 check((await page.evaluate(()=>VUS)).o7.length===1,'les autres livres n’ont pas changé');
 /* 2. Okko : le premier en 7, puis le « doublon » en 8, recherches de fond en cours */
 await page.evaluate(()=>suivi('o8'));await go('o7',O7);B=await lire();let V=await page.evaluate(()=>VUS);
 check(B.o7.v===7&&/feu I$/i.test(B.o7.t)&&V.o8.length===1,'Okko 7 enregistré : l’autre fiche n’a jamais changé',JSON.stringify([B.o7,V]));
 await page.evaluate(()=>suivi('o7'));await go('o8',O8,true);B=await lire();V=await page.evaluate(()=>VUS);
 check(B.o8.v===8&&/feu II$/i.test(B.o8.t)&&B.o8.c==='okko00008'&&B.o8.i==='9782756040134','Okko 8 : titre, tome, ISBN et couverture du 8',JSON.stringify(B.o8));check(V.o7.length===1&&B.o7.c==='okko00007','… et la fiche 7 est restée la 7 pendant tout ce temps',JSON.stringify([V,B.o7]));
 /* 3. l'autre sens : 8 enregistré d'abord, la fiche jumelle est relue de travers en fond */
 const s=await page.evaluate(async({O8})=>{const x=books.find(b=>b.id==='o7'),y=books.find(b=>b.id==='o8');delete x.sur478;x.title='Le Cycle du Feu';x.scanConfidence=.3;const r={conf:1,trust:true,o:{titre:O8.t,auteur:O8.a,serie:O8.s,tome:8}};await applique477(x,r);const un=[x.title,x.volume];
  y.title='Autre';y.volume=7;y.series='X';await save84(y);const deux=[y.title,y.volume,y.series];y.volume=9;await saveBook(y);y.volume=1;await save84(y);return {un,deux,trois:y.volume};},{O8});
 check(JSON.stringify(s.un)==='["Le Cycle du Feu",7]','lecture de fond égale à un livre confirmé : jamais appliquée à son voisin',JSON.stringify(s));check(s.deux[1]===8&&s.deux[2]==='Okko'&&/II$/.test(s.deux[0]),'une écriture automatique ne change pas un livre confirmé',JSON.stringify(s));check(s.trois===9,'mais l’utilisateur peut toujours le changer',s.trois);
 /* 4. lecture de fond partie avant l'enregistrement et revenue après, avec le tome voisin */
 await page.evaluate(({O8})=>{const c={title:'Le Cycle du Feu',unknown:false,volume:null,scanConfidence:.3,cover:null,isbn:''};for(const i of ['o7','o8']){const b=books.find(x=>x.id===i);Object.assign(b,c);for(const k of ['sur478','lu477','ai84','coverUrl75','reviewValidated'])delete b[k];}
  window.PRETS=0;ask312=async()=>true;const l=(k,o)=>({k,lu:o.lu,titre:o.t,auteur:o.a,serie:o.s,tome:o.v,editeur:'Delcourt',type:'BD',confiance:1});
  gemini=async p=>{const n=+(/Identifie (\d+) livres/.exec(p[0].text||'')||[])[1];if(!n)return {};PRETS=1;await sleep(4000);return {livres:Array.from({length:n},(_,k)=>l(k+1,O8))};};window.FOND=corrigeTout477(null).then(()=>{PRETS=2;});},{O8});
 for(let i=0;i<80&&!await page.evaluate(()=>PRETS===1);i++)await wait(200);
 await page.evaluate(async()=>{openBook('o7');await sleep(300);$('#eTitle').value='Le Cycle du Feu I';$('#eVol').value='7';$('#bSave').click();await sleep(300);closeDrawer();suivi('o7');});
 for(let i=0;i<80&&!await page.evaluate(()=>PRETS===2);i++)await wait(200);
 B=await lire();check(B.o7.v===7&&B.o7.t==='Le Cycle du Feu I','enregistré pendant une lecture de fond : le tome reste celui de l’utilisateur',JSON.stringify([B.o7,B.o8,await page.evaluate(()=>PRETS)]));
 /* 5. l'IA numérote ses réponses à partir de 0 : chacun garde la sienne */
 const n=await page.evaluate(async({O7,O8})=>{const l=(k,o)=>({k,lu:o.lu,titre:o.t,auteur:o.a,serie:o.s,tome:o.v,confiance:1});gemini=async()=>({livres:[l(0,O7),l(1,O8)]});const R=await identifyMany49([books.find(b=>b.id==='o7'),books.find(b=>b.id==='o8')]);return [R.get('o7')?.o.tome,R.get('o8')?.o.tome].map(Number);},{O7,O8});
 check(n[0]===7&&n[1]===8,'réponses de l’IA numérotées à partir de 0 : pas de mélange entre voisins',JSON.stringify(n));
 /* 6. toutes les fonctions automatiques, avec des réponses qui parlent toutes du voisin : le livre confirmé ne bouge pas */
 const hostile=await page.evaluate(async({O7,O8})=>{const pose=async()=>{for(const [i,o] of [['o7',O7],['o8',O8]]){const b=books.find(x=>x.id===i);Object.assign(b,{title:o.t,author:o.a,series:o.s,volume:o.v,isbn:i==='o7'?'9782756024370':'9782756040134',unknown:false,cover:null,par476:'titre'});for(const k of ['lu477','ai84','coverUrl75','vu476','cov476','non476','cov478'])delete b[k];sur478(b);b.scanConfidence=.3;await DB.put('books',b);}};
  const l=(k,o)=>({k,id:k,lu:o.lu,titre:o.t,title:o.t,auteur:o.a,author:o.a,serie:o.s,series:o.s,tome:o.v,volume:o.v,isbn:'9782756040134',confiance:1});window.confirm=()=>true;ask312=async()=>true;
  gemini=async p=>{const n=+(/Identifie (\d+) livres/.exec(p[0].text||'')||[])[1];return n?{livres:Array.from({length:n},(_,k)=>l(k+1,O8))}:l(1,O8);};
  const x=()=>books.find(b=>b.id==='o7'),R={},F={
   fiche:async()=>{await enrich(x());await save84(x());}, lectureDeFond:async()=>{const r=(await identifyMany49([x(),books.find(b=>b.id==='o8')])).get('o7');await take84(x(),r);await save84(x());},
   corriger:()=>corrigeTout477(null), verifier:async()=>{V476.pris.clear();await run476();}, serie:()=>suites477([x()]), apresScan:()=>bgComplete([x()],true,true),
   isbnTardif:async()=>{const b=x();await bgApply332(b,{found:true,title:O8.t,series:'Okko',volume:8,author:'Hub'},{...b},b.isbn,b.cover,b.description);}, brut:async()=>{const b=x();b.volume=8;b.title=O8.t;await DB.putMany('books',[b]);}};
  for(const k in F){await pose();let e='';try{await Promise.race([F[k](),sleep(15000)]);await sleep(150);}catch(er){e=' erreur '+er.message;}const b=x(),c=books.find(z=>z.id==='o8');const v=[b.title,b.series,b.volume,c.title,c.volume].join('|');R[k]=(v==='Le Cycle du Feu I|Okko|7|Le Cycle du Feu II|8'?'ok':v)+e;}
  return {R};},{O7,O8}).catch(e=>({R:{x:String(e).slice(0,300)}}));
 check(Object.keys(hostile.R).length===8&&Object.values(hostile.R).every(v=>v==='ok'),'huit traitements automatiques avec des réponses fausses : aucun ne change un livre confirmé ni son voisin',JSON.stringify(hostile));
 const h=await page.evaluate(()=>JSON.stringify(themes51()).includes('Une fiche enregistrée ne change plus toute seule'));check(h,'aide à jour');
 check(!S.errors.length,'aucune erreur',S.errors.join('|'));await S.close();process.exit(failures()?1:0);})();
