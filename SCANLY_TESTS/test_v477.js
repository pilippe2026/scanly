// V4.77 : tous les outils cherchent la couverture comme « Identifier avec l'IA » ; fiches validées corrigées ; couvertures choisies à la main intactes ; IA seulement pour le reste.
const {start,check,failures}=require('./harness');const path=require('path');const APP=process.argv[2];const wait=ms=>new Promise(r=>setTimeout(r,ms));
const SER='La Guerre des Clans',AU='Erin Hunter',T=[['Vision',1],['Rivière noire',2],['Exil',3],['Éclipse',4],['Soleil levant',6]];
const c13=s=>{let n=0;for(let i=0;i<12;i++)n+=+s[i]*(i%2?3:1);return s+((10-n%10)%10);},IS=T.map((_,i)=>c13('97822660010'+i)),WEB=c13('978226600300');
(async()=>{
 const S=await start({viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});const {page,st}=S;st.mock={};const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 const js=(r,o)=>r.fulfill({status:200,contentType:'application/json',headers:H,body:JSON.stringify(o)}).catch(()=>{});
 for(const h of ['www.wikidata.org','query.wikidata.org','data.bnf.fr','www.sudoc.fr','www.loc.gov','archive.org','api.crossref.org','api.europeana.eu','openlibrary.org'])st.mock[h]=r=>js(r,{});
 st.mock['catalogue.bnf.fr']=r=>r.fulfill({status:200,contentType:'text/xml',headers:H,body:'<r/>'});
 const it=i=>({id:'idgoogle'+i,volumeInfo:{title:`${SER} : ${T[i][0]}`,authors:[AU],publisher:'Pocket Jeunesse',language:'fr',description:'Résumé',industryIdentifiers:[{type:'ISBN_13',identifier:IS[i]}],imageLinks:{thumbnail:`https://books.google.com/books/content?id=idgoogle${i}&printsec=frontcover&zoom=1`}}});
 st.mock['www.googleapis.com']=(r,u)=>{const v=/volumes\/idgoogle(\d)/.exec(u.pathname);if(v)return js(r,it(+v[1]));const m=/isbn:(\d{13})/.exec(u.searchParams.get('q')||'');const L=T.map((_,i)=>i).filter(i=>!m||IS[i]===m[1]).map(it);return js(r,{totalItems:L.length,items:L});};
 const img=r=>r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="#246"/></svg>'});
 st.mock['books.google.com']=img;st.mock['covers.openlibrary.org']=(r,u)=>u.pathname.includes(IS[2])?img(r):r.fulfill({status:404,body:''});st.mock['m.media-amazon.com']=st.mock['images-na.ssl-images-amazon.com']=r=>r.fulfill({status:404,body:''});
 await S.open(APP,300);page.on('dialog',()=>{});
 const poser=()=>page.evaluate(async({T,IS,SER,AU})=>{
  localStorage.setItem('scanly_auto84','0');localStorage.setItem('scanly_isbn319on','0');for(const b of [...books])await DB.del('books',b.id);books.length=0;V476.pris.clear();window.confirm=()=>true;
  const cid=cases[0]?.id||null,cv=i=>`https://books.google.com/books/content?id=idgoogle${i}&printsec=frontcover&zoom=1`;
  const p=(id,i,isbn,cov,x={})=>newBook({id,title:T[i][0],series:SER,volume:T[i][1],author:AU,isbn,cover:cov,importId:'imp1',scanConfidence:.9,caseId:cid,row:1,position:books.length+1,...x});
  const L=[p('val',1,IS[1],cv(2)),p('cho',3,IS[3],cv(0),{coverPick87:1}),p('pho',3,IS[3],cv(0),{coverManual:true}),p('abs',0,IS[2],null),p('exi',2,IS[2],cv(2))];
  await DB.putMany('books',L);books.push(...L);reviewCache18=new Map();const v=L[0];v.reviewValidated=reviewFingerprint18(v);await DB.put('books',v);renderAll();},{T,IS,SER,AU});
 const lire=()=>page.evaluate(()=>Object.fromEntries(books.map(b=>[b.id,{t:b.title,i:b.isbn,c:(/idgoogle\d|isbn\/\d+/.exec(b.coverUrl75||b.cover||'')||[''])[0],v:validated360(b)}])));
 /* 1. une seule façon de chercher */
 await poser();
 const a=await page.evaluate(async({IS,SER,AU})=>{const b=newBook({title:'Vision',series:SER,volume:1,author:AU,isbn:IS[2],importId:'i'}),k=JSON.stringify(b),u=await coverFor(b,null),w=await coverWeb86(newBook({title:'Vision',series:SER,volume:1,author:AU,isbn:IS[2],importId:'i'}),{web:false});return {u,w:w&&w.url,i:b.isbn,brut:await coverByIsbn80(IS[2])};},{IS,SER,AU});
 check(/idgoogle0/.test(a.u||''),'ISBN d’un autre tome : la couverture vient quand même du titre',JSON.stringify(a));check(/idgoogle0/.test(a.w||''),'recherche sur le web : pas la couverture de l’ISBN faux',a.w);check(/isbn\//.test(a.brut||'')&&a.i===IS[2],'le piège existe bien, et chercher ne modifie pas la fiche');
 /* 2. Paramètres › Corriger les couvertures */
 const r=await page.evaluate(()=>{SCANLY_SOURCES.clear();return fixCovers(null);});let B=await lire();
 check(B.val.c==='idgoogle1'&&B.val.v,'fiche validée avec « C’est bon » : couverture d’un autre tome remplacée, fiche toujours validée',JSON.stringify(B.val));check(B.cho.c==='idgoogle0'&&B.pho.c==='idgoogle0','couverture choisie ou photographiée : intacte',JSON.stringify([B.cho,B.pho]));
 check(B.abs.c==='idgoogle0'&&B.abs.i===IS[0]&&B.exi.c==='idgoogle2','couverture absente trouvée, ISBN corrigé ; Exil garde la sienne',JSON.stringify([B.abs,B.exi]));check(r&&r.reste===0&&r.n===2,'bilan juste',JSON.stringify(r));
 const r2=await page.evaluate(()=>fixCovers(null));check(r2.n===0,'deuxième passage : rien à corriger',JSON.stringify(r2));
 /* 3. l'IA : seulement les tranches incertaines, par 4, et après accord */
 const ia=await page.evaluate(async({IS,SER,AU})=>{localStorage.setItem('scanly_key','k');const m0=identifyMany49,w0=coverWeb86,a0=ask312,g=[];let q='',web=0,oui=false;
  const cv=i=>`https://books.google.com/books/content?id=idgoogle${i}&printsec=frontcover&zoom=1`,S='data:image/gif;base64,R0lGODlhAQABAAAAACw=';
  const L=['dou','inc'].map((id,i)=>newBook({id,title:i?'':'Soleil le vent',unknown:!!i,author:i?'':AU,isbn:i?'':IS[2],cover:i?null:cv(2),spineImg:S,importId:'imp1',scanConfidence:.4}));L.push(newBook({id:'web',title:'Discordances',author:'Lise Barrow',importId:'imp1',scanConfidence:.9}));books.push(...L);
  identifyMany49=async l=>{g.push(l.map(b=>b.id));return new Map(l.map(b=>[b.id,b.id==='dou'?judge49({lu:'SOLEIL LEVANT ERIN HUNTER',titre:'Soleil levant',auteur:AU,serie:SER,tome:6,confiance:.95},null,{}):judge49({lu:'ECLIPSE ERIN HUNTER',titre:'Éclipse',auteur:AU,serie:SER,tome:4,confiance:.95},null,{})]));};
  coverWeb86=async()=>{web++;return null;};ask312=async m=>{if(/IA/.test(m)){q=m;return oui;}return true;};
  await fixCovers(null);const non=g.length+web;oui=true;await fixCovers(null);const n1=[g.length,web];await fixCovers(null);const o={non,q,g,n1,n2:[g.length,web],d:[books.find(b=>b.id==='dou'),books.find(b=>b.id==='inc')].map(b=>[b.title,b.isbn,(/idgoogle\d/.exec(b.cover)||[''])[0]].join())};
  identifyMany49=m0;coverWeb86=w0;ask312=a0;localStorage.removeItem('scanly_key');return o;},{IS,SER,AU});
 check(ia.non===0&&/environ 3 demande/.test(ia.q),'sans accord : aucun appel à l’IA, et le nombre est annoncé',JSON.stringify([ia.non,ia.q]));check(ia.g.length===1&&ia.g[0].join()==='dou,inc'&&ia.n1[1]===1,'une demande pour les tranches incertaines, une recherche web pour le livre restant',JSON.stringify(ia));
 check(ia.n2.join()===ia.n1.join(),'relancé : rien n’est redemandé à l’IA',ia.n2.join());check(ia.d[0]===`Soleil levant,${IS[4]},idgoogle4`,'titre mal lu : titre, ISBN et couverture corrigés',ia.d[0]);check(ia.d[1].startsWith(`Éclipse,${IS[3]}`),'livre inconnu reconnu',ia.d[1]);
 /* 4. « Identifier avec l'IA » : la couverture montrée est gardée à l'enregistrement */
 const p=await page.evaluate(async({IS,SER,AU})=>{const f=async x=>{const b=newBook({title:'Soleil levant',series:SER,volume:6,author:AU,isbn:IS[4],importId:'i',cover:'https://books.google.com/books/content?id=idgoogle2&zoom=1',...x});books.push(b);await give365(b,{end:true,conf:.9,t:{title:b.title,series:SER,volume:6,cover:'https://books.google.com/books/content?id=idgoogle4&zoom=1',bib84:{n:1,src:[]}}});books.splice(books.indexOf(b),1);return b.cover.match(/idgoogle\d/)[0];};
  books.splice(books.findIndex(b=>b.id==='dou'),1);return [await f({}),await f({coverPick87:1}),await f({coverManual:true})].join();},{IS,SER,AU});
 check(p==='idgoogle4,idgoogle2,idgoogle2','la bonne couverture remplace la fausse, jamais celle choisie à la main',p);
 /* 5. écran, aide, traductions */
 const z=await page.evaluate(async()=>{openSettings();await sleep(500);const e=$('#pCov');let on=false;const M=new MutationObserver(()=>{on=on||!!e.querySelector('.spin')&&e.disabled;});M.observe(e,{childList:true,subtree:true});e.click();await sleep(60);while(C477.on)await sleep(100);return {on,t:e.textContent,d:e.disabled,w:document.documentElement.scrollWidth-innerWidth};});check(z.on&&!z.d&&/Corriger les couvertures/.test(z.t)&&z.w<=0,'bouton de Paramètres : avancement puis retour à la normale',JSON.stringify(z));
 const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length&&await page.evaluate(()=>+VERSION>=4.77),'aide à jour',h.join());
 global.window={};require(path.resolve(APP,'i18n_extra.js'));const D=window.SCANLY_I18N_EXTRA,src=require('fs').readFileSync(path.join(APP,'js/169_v477.js'),'utf8'),K=[...src.matchAll(/t477\('([^']+)'|\b(?:x|t|s): '([^']+)'/g)].map(m=>m[1]||m[2]).filter(x=>!D[x]||D[x].length!==4);check(!K.length,'traductions',K.join(' | '));
 check(!S.errors.length,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
