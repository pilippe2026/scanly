// V3.20 : un tome qui a son propre titre doit correspondre au titre de la notice BnF.
// Cas réel : « Pour Maria — El Cascador » (XIII, tome 6 dans la fiche) ne doit pas prendre « Le dossier Jason Fly » (XIII ; 6).
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
const COV=fs.readFileSync(path.join(__dirname,'fixtures_v286/couverture.png'));
const CORS={'access-control-allow-origin':'*'},J=(r,o,st=200)=>r.fulfill({status:st,headers:CORS,contentType:'application/json',body:JSON.stringify(o)});
const IMG=(r,b)=>r.fulfill({status:200,headers:CORS,contentType:'image/png',body:b});
const sf=(c,v)=>`<mxc:subfield code="${c}">${v}</mxc:subfield>`,df=(t,...s)=>`<mxc:datafield tag="${t}" ind1=" " ind2=" ">${s.join('')}</mxc:datafield>`;
const rec=(ark,fields)=>`<srw:record><srw:recordSchema>unimarcXchange</srw:recordSchema><srw:recordData><mxc:record format="Unimarc" type="Bibliographic" id="${ark}"><mxc:controlfield tag="003">http://catalogue.bnf.fr/${ark}</mxc:controlfield>${fields.join('')}</mxc:record></srw:recordData></srw:record>`;
const SRU=recs=>`<?xml version="1.0" encoding="UTF-8"?><srw:searchRetrieveResponse xmlns:srw="http://www.loc.gov/zing/srw/" xmlns:mxc="info:lc/xmlns/marcxchange-v2"><srw:numberOfRecords>${recs.length}</srw:numberOfRecords><srw:records>${recs.join('')}</srw:records></srw:searchRetrieveResponse>`;
const X=(ark,isbn,t,v)=>rec(ark,[df('010',sf('a',isbn)),df('200',sf('a',t)),df('210',sf('c','Dargaud'),sf('d','2010')),df('225',sf('a','XIII'),sf('v',String(v))),df('700',sf('a','Vance'),sf('b','William')),df('701',sf('a','Van Hamme'),sf('b','Jean'))]);
const XIII=[X('ark:/12148/cb6','978-2-8105-0246-2','Le dossier Jason Fly',6),X('ark:/12148/cb8','978-2-8105-0248-6','Treize contre un',8),X('ark:/12148/cb9','978-2-8105-0249-3','Pour Maria',9),X('ark:/12148/cb10','978-2-8105-0250-9','El cascador',10),
 X('ark:/12148/cb12','978-2-8105-0299-8','Le jour du soleil noir ; Là où va l\'Indien',1)];
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);const {page}=T;const bnfQ=[];
 T.st.mock={
  'www.googleapis.com':r=>J(r,{totalItems:0}),'openlibrary.org':(r,u)=>J(r,/search/.test(u.pathname)?{docs:[]}:{}),'covers.openlibrary.org':r=>r.fulfill({status:404,body:''}),
  'catalogue.bnf.fr':(r,u)=>{const q=u.searchParams.get('query')||'';bnfQ.push(q);const L=/vance|hamme/i.test(q)?XIII:[];return r.fulfill({status:200,headers:CORS,contentType:'application/xml',body:SRU(L)});},
  'm.media-amazon.com':r=>r.fulfill({status:404,body:''}),'images-na.ssl-images-amazon.com':r=>r.fulfill({status:404,body:''}),'media.e.leclerc':r=>r.fulfill({status:404,body:''}),
  'generativelanguage.googleapis.com':r=>J(r,{error:{message:'Quota exceeded per day'}},429)};
 await T.open(APP,300);
 const ids=await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_back301','0');localStorage.setItem('scanly_back300','0');
   const c=await newCase('Salon',3);const A='W. Vance - J. Van Hamme',L=[
    newBook({title:'Pour Maria — El Cascador',author:A,series:'XIII',volume:6,publisher:'Dargaud',type:'BD',caseId:c.id,row:1,position:1}),
    newBook({title:'Treize contre un',author:A,series:'XIII',volume:4,type:'BD',caseId:c.id,row:1,position:2}),
    newBook({title:'Le Jour du soleil noir / Là où va l\'Indien...',author:A,series:'XIII',volume:1,type:'BD',caseId:c.id,row:1,position:3}),
    newBook({title:'XIII, tome 10',author:A,series:'XIII',volume:10,type:'BD',caseId:c.id,row:1,position:4})];
   await DB.putMany('books',L);books.push(...L);curCase=c.id;renderAll();return L.map(b=>b.id);});
 const O=await page.evaluate(()=>[own320({title:'Pour Maria — El Cascador',series:'XIII'}),own320({title:'La Quête du Temps, Tome 3',series:'La Quête du Temps'}),own320({title:'La Quête du Temps, Tome 3'}),own320({title:'XIII, tome 10',series:'XIII'})]);
 check(JSON.stringify(O)===JSON.stringify([['Pour Maria','El Cascador'],[],[],[]]),'titre propre : 2 parties pour un album double, rien si le titre = série + tome',JSON.stringify(O));
 await page.evaluate(async()=>{localStorage.removeItem('scanly_isbn319fail');await ISBN319.run();});
 const B=await page.evaluate(ids=>ids.map(id=>{const b=books.find(x=>x.id===id);return {isbn:b.isbn||'',cover:b.cover||''};}),ids);
 check(!B[0].isbn,'« Pour Maria — El Cascador » tome 6 : ni « Le dossier Jason Fly » (tome 6) ni un seul des deux albums',JSON.stringify(B[0]));
 check(B[1].isbn==='9782810502486','« Treize contre un » noté tome 4 : trouvé par son titre (tome 8 à la BnF)',JSON.stringify(B[1]));
 check(B[2].isbn==='9782810502998','album double connu de la BnF (« Le jour du soleil noir ; Là où va l’Indien ») : retenu',JSON.stringify(B[2]));
 check(B[3].isbn==='9782810502509','titre = série + tome : recherche par tome comme en V3.19',JSON.stringify(B[3]));
 check(bnfQ.some(q=>/bib\.title all "Pour Maria"/.test(q)),'requête BnF par le titre propre',bnfQ.join(' | '));
 const h=await page.evaluate(()=>themes51().flatMap(x=>x.topics||[]).filter(p=>(p.v||[]).includes('3.20')).map(p=>p.t));check(h.length>=1,'aide mise à jour (V3.20)',h.join(' | '));
 const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(await page.evaluate(()=>parseFloat(VERSION))>=3.20,'version >= 3.20');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});
 await run('Mac/PC',{viewport:{width:1440,height:900}});
 console.log(failures()?`${failures()} échec(s)`:'Tous les tests V3.20 passent');process.exit(failures()?1:0);
})();
