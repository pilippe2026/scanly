// V4.80 : « ai-je déjà ce livre ? », une seule règle avant chaque ajout.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{
 const S=await start({viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=S;await S.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_auto84','0');localStorage.setItem('scanly_isbn319on','0');safetyPoint18=async()=>true;window.T0=toast;window.TT=[];toast=m=>{TT.push(m);};window.Q=[];ask312=async m=>{Q.push(m);return window.OUI;};isbnLookup=async i=>({found:false,isbn:i,sources:[],errors:[]});enrich=async b=>b;bgComplete=()=>{};covers27=()=>{};
  const c=await newCase('Salon',3),L=[{title:'Dune',author:'Frank Herbert',isbn:'9782266320481'},{title:'Le cycle de l’air I',series:'Okko',volume:7,author:'Hub'},{title:'One Piece – Tome 5',author:'Eiichiro Oda'},{title:'Astérix le Gaulois',series:'Astérix',volume:1,author:'René Goscinny, Albert Uderzo'},{title:'Emprunté',author:'X',lib338:{n:'Médiathèque'}},{title:'Souhait',author:'Y',wish:true},{title:'L’Étranger',author:'Albert Camus',isbn:'2070360024'},{title:'Le Waltras (1)',author:'Z'}]
   .map((o,i)=>newBook({caseId:o.wish?null:c.id,position:i+1,...o}));await DB.putMany('books',L);books.push(...L);renderAll();});
 const cas=await page.evaluate(()=>{const d=o=>{const b=deja480({title:'',author:'',series:'',...o});return b?b.title:'';};return {
  sansIsbn:d({title:'Dune',author:'Frank Herbert'}),autreEcriture:d({title:'Dune',author:'Herbert, Frank'}),avecIsbn:d({title:'Le cycle de l’air I',series:'Okko',volume:7,author:'Hub',isbn:'9782756001234'}),
  i10:d({isbn:'9782070360024'}),tomeTitre:d({title:'One Piece',series:'One Piece',volume:5,author:'Oda'}),auteurs:d({title:'Astérix le Gaulois',author:'Goscinny'}),isbnSeul:d({isbn:'978-2-266-32048-1'}),
  non_tome6:d({title:'One Piece',series:'One Piece',volume:6,author:'Oda'}),non_auteur:d({title:'Dune',author:'Jean Martin'}),non_serie:d({title:'One Piece',author:'Eiichiro Oda'}),non_souhait:d({title:'Souhait',author:'Y'}),non_emprunt:d({title:'Emprunté',author:'X'}),
  non_partie:d({title:'Le Waltras (2)',author:'Z'}),non_okko8:d({title:'Le cycle de l’air II',series:'Okko',volume:8,author:'Hub'}),non_vide:d({})};});
 for(const [k,v] of Object.entries(cas))check(k.startsWith('non_')?!v:!!v,(k.startsWith('non_')?'pas un doublon : ':'reconnu : ')+k,v);
 /* liste */
 const li=await page.evaluate(()=>{openListImport33();showList33([{title:'Dune',author:'Frank Herbert'},{title:'Le cycle de l’air I',series:'Okko',volume:7,author:'Hub',isbn:'9782756001234'},{title:'Neuf',author:'N'},{title:'Neuf',author:'N',isbn:'9782070360017'},{title:'Souhait',author:'Y'}],[],'Liste',0);return $$('#li33Prev [data-li33]').map(c=>c.checked);});
 check(li.join()==='false,false,true,true','liste : livres possédés décochés, avec ou sans ISBN ; ligne répétée une seule fois',li.join());
 const t=await page.evaluate(()=>{const n0=books.length,A=Array.from({length:3000},(_,i)=>newBook({title:'Livre numéro '+i,author:'Auteur '+i%90,isbn:''}));books.push(...A);const L=A.map(b=>({title:b.title,author:b.author}));const t0=performance.now();showList33(L,[],'Liste',0);const ms=performance.now()-t0,ok=$$('#li33Prev [data-li33]:checked').length;books.length=n0;reviewCache18=new Map();closeModal();return [Math.round(ms),ok];});
 check(t[0]<4000&&t[1]===0,'3 000 lignes contre 3 000 livres : rapide',t.join(' ms, '));
 /* code-barres, plusieurs codes */
 const rf=await page.evaluate(async()=>{openRafale27();await sleep(200);$('#rfIn').value='9782070360024';$('#rfAdd').click();await sleep(100);isbnLookup=async i=>({found:true,isbn:i,title:'Astérix le Gaulois',author:'Goscinny',series:'Astérix',volume:1,sources:[],errors:[]});$('#rfIn').value='9782012101333';$('#rfAdd').click();await sleep(400);const r=$$('#rfList .rf27-item').map(x=>/déjà/.test(x.textContent));modalLeaveGuard=null;closeModal();return r;});
 check(rf.join()==='true,true','plusieurs codes : ISBN 10 ou 13, puis titre trouvé pour un livre sans ISBN',rf.join());
 /* un seul livre : question à l'enregistrement, quel que soit le chemin */
 const un=await page.evaluate(async()=>{const out=[];isbnLookup=async i=>({found:false,isbn:i,sources:[],errors:[]});TT.length=0;await newFromIsbn('9782070360024');await sleep(200);out.push(TT.length);closeDrawer();
  const essai=async(o,oui)=>{OUI=oui;Q.length=0;const n=books.length;bookDirty=false;openBook(newBook({caseId:null}),true);await sleep(150);for(const [k,v] of Object.entries(o)){$(k).value=v;$(k).dispatchEvent(new Event('input',{bubbles:true}));}await $('#bSave').onclick();await sleep(200);const b=books[books.length-1];const r=[Q.length,books.length-n,(b.dupOK72||[]).length];bookDirty=false;closeDrawer();await sleep(100);return r;};
  out.push(await essai({'#eTitle':'Dune','#eAuthor':'Frank Herbert'},false),await essai({'#eTitle':'Dune','#eAuthor':'Frank Herbert'},true),await essai({'#eTitle':'Fondation','#eAuthor':'Isaac Asimov'},false));return out;});
 check(un[0]>0,'ISBN déjà présent : dit tout de suite');check(un[1].join()==='1,0,0','saisie à la main d’un livre possédé : question, refusé = rien d’ajouté',un[1].join());check(un[2].join()==='1,1,1','accepté : deuxième exemplaire, pas signalé comme doublon',un[2].join());check(un[3].join()==='0,1,0','livre nouveau : aucune question',un[3].join());
 check(await page.evaluate(()=>helpCoverage61().every(x=>x.ok)&&VERSION>='4.80'),'version et aide');
 check(!S.errors.length,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
