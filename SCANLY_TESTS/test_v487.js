// V4.87 : partager une GRANDE bibliothèque (1 600 images) — envoi coupé puis repris sans tout refaire, avancement montré avant le QR code,
// réception coupée puis reprise, échec d'envoi expliqué, QR code encore valable repris.
const {start,check,failures}=require('./harness');const fs=require('fs'),os=require('os'),path=require('path');
const APP=path.resolve(process.argv[2]||'.'),OUT=process.argv[3]||'';const {serveur}=require('./serveur_vente');
(async()=>{
  const DIST=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'v487-')),'dist'),{fabriquer}=require(path.join(APP,'outils','edition_vendue.js'));await fabriquer(DIST);
  const S=await serveur({FAMILLE_OUVERTE:'1'}),tel={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}},A=await start(tel),B=await start(tel);
  const R={A:[],B:[]};let delai=0,panne=false;
  for(const [k,T] of [['A',A],['B',B]])await T.ctx.route('https://scanly.test/ia/**',async r=>{const q=r.request(),h=q.headers(),g={},p=new URL(q.url()).pathname,b=q.postData()||'';for(const x of ['authorization','x-libraid-appareil','x-libraid-base','content-type'])if(h[x])g[x]=h[x];
    if(delai)await new Promise(f=>setTimeout(f,delai));if(panne&&q.method()==='POST'&&/git/.test(p))return r.abort().catch(()=>{});
    const x=await S.brut(p,{method:q.method(),h:g,b:b||undefined}),t=await x.text();R[k].push({m:q.method(),p:p.replace(/.*famille\/[0-9a-f]{32}/,''),s:x.status,n:(b.match(/"content"/g)||[]).length});await r.fulfill({status:x.status,contentType:'application/json',body:t}).catch(()=>{});});
  const pret=T=>T.page.evaluate(()=>{ENV439.ATTENTES=[5,5,5];COV75.paused=true;document.querySelectorAll('#welcome.on').forEach(e=>e.classList.remove('on'));}),shot=async(T,k)=>{if(OUT)await T.page.screenshot({path:`${OUT}_${k}.png`});};
  const images=L=>L.reduce((a,x)=>a+(x.p==='/git/trees'&&x.s<300?x.n:0),0),refus=L=>L.filter(x=>x.s>=400).map(x=>x.m+' '+x.p+' '+x.s).join();
  await A.open(DIST,400);await B.open(DIST,400);await pret(A);await pret(B);
  await A.page.evaluate(async()=>{const c=await newCase('Salon',3);await DB.putMany('books',[1,2].map(i=>newBook({id:'b'+i,title:'T'+i,author:'Z',caseId:c.id,row:1,position:i})));await load();partager484();});
  await A.page.click('#ok464');await A.page.waitForSelector('#qrImg346',{timeout:20000});
  await A.page.evaluate(async()=>{closeModal();const im=(i,k)=>'data:image/jpeg;base64,'+btoa(('x'+i+'-'+k+'-').repeat(120)),c=cases[0];await DB.putMany('books',Array.from({length:800},(_,i)=>newBook({id:'g'+i,title:'Gros '+i,author:'Z',caseId:c.id,row:1+i%3,position:i,spineImg:im(i,'s'),cover:im(i,'c')})));await load();openMore325();});
  // partager pendant que rien n'est encore parti : avancement, pas de QR code
  R.A.length=0;delai=60;await A.page.click('#mo484Fam');await A.page.click('#mbox details[data-k=v97share]:not([open])>summary');await A.page.waitForTimeout(250);await A.page.click('#mbox [data-partager484]');await A.page.waitForFunction(()=>ENV439.fait>=200,null,{timeout:30000});await A.page.waitForTimeout(450);await shot(A,'envoi');
  check(await A.page.evaluate(()=>!document.querySelector('#qrImg346')&&/sur 1.600/.test(document.querySelector('#tx487').textContent)&&document.querySelector('#vis484').hidden),'grande bibliothèque : l’avancement est montré, pas encore le QR code',await A.page.textContent('#tx487'));
  delai=250;const t=Date.now();await A.page.click('#qrVite484');await A.page.waitForSelector('#qrImg346',{timeout:20000});check(await A.page.evaluate(()=>SY.busy),'« sans attendre » : le QR code passe avant les images',Date.now()-t+' ms');
  const l1=await A.page.getAttribute('#qrImg346','src');await A.page.evaluate(()=>{inviter484();});await A.page.click('#qrVite484');await A.page.waitForSelector('#qrImg346');check(l1===await A.page.getAttribute('#qrImg346','src')&&R.A.filter(x=>x.p==='/invitation').length<=4,'QR code encore valable : repris, pas redemandé');
  // coupure après plus de 1 000 images, puis réouverture
  await A.page.waitForFunction(()=>ENV439.fait>=1100,null,{timeout:40000});const avant=images(R.A);R.A.length=0;delai=0;await A.page.reload();await A.page.waitForFunction(()=>typeof DB!=='undefined'&&DB.db&&books.length>800,null,{timeout:20000});await pret(A);
  await A.page.evaluate(()=>{closeModal();inviter484('Vos livres sont prêts à être partagés.');});await A.page.waitForSelector('#qrImg346',{timeout:40000});await A.page.waitForTimeout(200);await shot(A,'pret');
  check(images(R.A)+avant<1600+120&&!refus(R.A),'envoi coupé : repris là où il en était',[avant,images(R.A),refus(R.A)].join());
  check(await A.page.evaluate(()=>!SY.dirty&&!document.querySelector('#deb484').hidden),'le QR code s’affiche tout seul quand tout est en ligne');
  const lien=await A.page.evaluate(async()=>{let L='';navigator.clipboard.writeText=async t=>{L=t;};document.querySelector('#qrCopy346').click();await sleep(100);return L;});
  // réception coupée puis reprise
  delai=15;await B.page.evaluate(l=>join346(l),lien);await B.page.click('#ok484');await B.page.waitForFunction(()=>ENV439.sens==='reception'&&ENV439.fait>=500,null,{timeout:40000});R.B.length=0;delai=0;await B.page.reload();await B.page.waitForFunction(()=>typeof DB!=='undefined'&&DB.db,null,{timeout:20000});await pret(B);
  await B.page.waitForFunction(()=>books.length===802&&!SY.busy,null,{timeout:40000}).catch(()=>{});const lus=R.B.filter(x=>/^\/git\/blobs/.test(x.p)).length;
  check(await B.page.evaluate(()=>books.length)===802&&lus<=1110,'réception coupée : reprise sans tout redemander, les 802 livres sont là',await B.page.evaluate(()=>books.length+' '+SY.err)+' · '+lus+' fichiers lus');
  check(await B.page.evaluate(async()=>{const b=books.find(x=>x.id==='g799'),d=await imgData360(imgKey360(b,'cover'));return /x799-c-/.test(atob(d.split(',')[1]))&&!localStorage.getItem(ENV439.RECU)&&(await DB.run('imgs','readonly',s=>s.count()))===1600;}),'images reçues entières et rangées');
  // panne : expliquée, reprise au toucher
  panne=true;await A.page.evaluate(async()=>{closeModal();const b=books[0];b.title='Changé';await saveBook(b);inviter484();});await A.page.waitForSelector('#re487',{timeout:20000});await shot(A,'panne');check(!await A.page.$('#qrImg346'),'connexion coupée : dit clairement, « Reprendre l’envoi »');
  panne=false;await A.page.click('#re487');await A.page.waitForSelector('#qrImg346',{timeout:20000});check(await A.page.evaluate(()=>!SY.dirty&&!SY.err),'reprise : le QR code revient');
  // copie en ligne supprimée depuis l'autre appareil : dite, remise en ligne d'un toucher, l'autre la retrouve
  await B.page.evaluate(async()=>{closeModal();await joindre464(NU464.v,'','DELETE');});await A.page.evaluate(()=>{INV484.garde=null;closeModal();inviter484();});await A.page.waitForSelector('#mbox [data-remettre487]',{timeout:20000});await shot(A,'perdue');
  await A.page.evaluate(()=>settings51('#pJoin346'));await A.page.waitForTimeout(300);await shot(A,'reglages');check(!!await A.page.$('#pJoin346 [data-remettre487]')&&(await A.page.$$('#pJoin346 .fin464')).length===2,'copie en ligne supprimée : dit dans les Paramètres ; détacher et supprimer sont séparés');
  await A.page.click('#pJoin346 [data-remettre487]');await A.page.waitForSelector('#qrImg346',{timeout:40000});check(await A.page.evaluate(()=>!SY.dirty&&!SY.err&&!NU464.perdue),'remise en ligne avec les livres d’ici');
  await B.page.evaluate(()=>syncNow());await B.page.waitForFunction(()=>!SY.busy&&!SY.dirty,null,{timeout:30000}).catch(()=>{});check(await B.page.evaluate(()=>books.length===802&&!SY.err&&books.some(b=>b.title==='Changé')),'l’autre appareil la retrouve sans rien refaire',await B.page.evaluate(()=>books.length+' '+SY.err));
  // bibliothèque venue de la bêta : couvertures de Google Books, invisibles ici : dites, puis remplacées par une source autorisée
  const H={'access-control-allow-origin':'*'},M=A.st.mock=A.st.mock||{};for(const h of ['www.wikidata.org','query.wikidata.org','data.bnf.fr','www.sudoc.fr','www.loc.gov','archive.org','api.crossref.org','api.europeana.eu','openlibrary.org','catalogue.bnf.fr'])M[h]=r=>r.fulfill({status:200,contentType:'application/json',headers:H,body:'{}'}).catch(()=>{});
  M['covers.openlibrary.org']=(r,u)=>u.pathname.includes('9782070612758')?r.fulfill({status:200,contentType:'image/svg+xml',headers:H,body:'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="#246"/></svg>'}):r.fulfill({status:404,body:''});
  const cv=await A.page.evaluate(async()=>{closeModal();const G='https://books.google.com/books/content?id=x&zoom=1',c=cases[0].id;const L=[newBook({id:'k1',title:'Le Petit Prince',author:'Antoine de Saint-Exupéry',isbn:'9782070612758',cover:G+'1',coverPick87:1,caseId:c,row:1,position:1}),newBook({id:'k2',title:'Introuvable',author:'Q',cover:G+'2',caseId:c,row:1,position:2})];
    for(const b of books.splice(0))await DB.del('books',b.id);await DB.putMany('books',L);books.push(...L);openSettings();await sleep(300);const t=(document.querySelector('#non487')||{}).textContent;window.ask312=async()=>true;closeModal();const r=await fixCovers(null);return {t,r,k:books.map(b=>b.coverUrl75||b.cover||(b.cov494||{}).u)};});
  check(/^2 couverture/.test(cv.t||''),'Paramètres : couvertures que cette version ne peut pas afficher',cv.t);check(/openlibrary/.test(cv.k[0])&&/google/.test(cv.k[1])&&cv.r.n===1&&cv.r.reste===1,'« Corriger les couvertures » les remplace ; introuvable : rien n’est effacé',JSON.stringify(cv));
  const bruit=/Failed to load resource/;check(![A,B].some(T=>T.errors.some(e=>!bruit.test(e))),'aucune erreur JavaScript',[A,B].flatMap(T=>T.errors).slice(0,4).join(' | '));
  for(const T of [A,B])await T.close();console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
