// V3.47 « Couverture d'une autre édition » : l'ISBN exact n'a pas d'image → couverture d'une autre édition
// du même livre (Open Library : œuvre → éditions ; BnF : même titre + auteur, autre ISBN), marquée dans la fiche.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
const COV=fs.readFileSync(path.join(__dirname,'fixtures_v286/couverture.png'));
const CORS={'access-control-allow-origin':'*'},J=(r,o,st=200)=>r.fulfill({status:st,headers:CORS,contentType:'application/json',body:JSON.stringify(o)});
const sf=(c,v)=>`<mxc:subfield code="${c}">${v}</mxc:subfield>`,df=(t,...s)=>`<mxc:datafield tag="${t}" ind1=" " ind2=" ">${s.join('')}</mxc:datafield>`;
const rec=(ark,fields)=>`<srw:record><srw:recordSchema>unimarcXchange</srw:recordSchema><srw:recordData><mxc:record format="Unimarc" type="Bibliographic" id="${ark}"><mxc:controlfield tag="003">http://catalogue.bnf.fr/${ark}</mxc:controlfield>${fields.join('')}</mxc:record></srw:recordData></srw:record>`;
const SRU=recs=>`<?xml version="1.0" encoding="UTF-8"?><srw:searchRetrieveResponse xmlns:srw="http://www.loc.gov/zing/srw/" xmlns:mxc="info:lc/xmlns/marcxchange-v2"><srw:numberOfRecords>${recs.length}</srw:numberOfRecords><srw:records>${recs.join('')}</srw:records></srw:searchRetrieveResponse>`;
// « Les Étoiles froides » (Ana Martin) : grand format 9782266160728 sans image ; poche 9782070612758 connu de Google Books
const BNF=[rec('ark:/12148/cb1',[df('010',sf('a','978-2-07-061275-8')),df('200',sf('a','Les Étoiles froides')),df('210',sf('c','Folio'),sf('d','2010')),df('700',sf('a','Martin'),sf('b','Ana'))])];
const GBPOCHE={items:[{volumeInfo:{title:'Les Étoiles froides',authors:['Ana Martin'],industryIdentifiers:[{type:'ISBN_13',identifier:'9782070612758'}],imageLinks:{thumbnail:'https://books.google.com/poche.jpg'}}}]};
const GBEXACT={items:[{volumeInfo:{title:'Le Jardin',authors:['Léo Petit'],industryIdentifiers:[{type:'ISBN_13',identifier:'9782253000006'}],imageLinks:{thumbnail:'https://books.google.com/jardin.jpg'}}}]};
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);
 T.st.mock={
  'www.googleapis.com':(r,u)=>{const q=u.searchParams.get('q')||'';if(/isbn:9782070612758/.test(q))return J(r,GBPOCHE);if(/isbn:9782253000006/.test(q))return J(r,GBEXACT);return J(r,{totalItems:0});},
  'openlibrary.org':(r,u)=>{const p=u.pathname;
   if(p==='/isbn/9782000000001.json')return J(r,{title:'Le Voyage',works:[{key:'/works/OL7W'}]});
   if(p==='/isbn/9782000000002.json')return J(r,{title:'Mission, tome 2',works:[{key:'/works/OL8W'}]});
   if(p==='/works/OL7W/editions.json')return J(r,{entries:[{title:'The Journey',covers:[55],isbn_13:['9780000000055'],languages:[{key:'/languages/eng'}]},{title:'Le Voyage',covers:[-1]},{title:'Le Voyage',covers:[123],isbn_13:['9782070409211'],languages:[{key:'/languages/fre'}]}]});
   if(p==='/works/OL8W/editions.json')return J(r,{entries:[{title:'Mission, tome 3',covers:[77],isbn_13:['9782000000003']}]});
   if(/search/.test(p))return J(r,{docs:[]});if(/^\/isbn\//.test(p))return r.fulfill({status:404,headers:CORS,body:''});return J(r,{});},
  'covers.openlibrary.org':r=>r.fulfill({status:200,headers:CORS,contentType:'image/png',body:COV}),
  'books.google.com':r=>r.fulfill({status:200,headers:CORS,contentType:'image/png',body:COV}),
  'catalogue.bnf.fr':(r,u)=>{const q=u.searchParams.get('query')||'';return r.fulfill({status:200,headers:CORS,contentType:'application/xml',body:SRU(/martin/i.test(q)&&!/9782070612758/.test(q)?BNF:[])});}};
 await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');});
 await T.open(APP,600);
 check(await page.evaluate(()=>VERSION>='3.47'),'version ≥ 3.47');
 const R=await page.evaluate(async()=>{const out={};
  const mk=o=>({id:'t'+Math.random(),...o});
  const a=mk({title:'Le Voyage',author:'Paul Durand',isbn:'978-2-00-000000-1'});out.a=await coverFor21(a,new Set());out.aAlt=a.coverAlt347;
  const b=mk({title:'Les Étoiles froides',author:'Ana Martin',isbn:'9782266160728'});out.b=await coverFor21(b,new Set());out.bAlt=b.coverAlt347;
  const c=mk({title:'Le Jardin',author:'Léo Petit',isbn:'9782253000006',coverAlt347:{k:'x'}});out.c=await coverFor21(c,new Set());out.cAlt=c.coverAlt347;
  const d=mk({title:'Mission',series:'Mission',volume:2,author:'Zoé Roy',isbn:'9782000000002'});out.d=await coverFor21(d,new Set());
  const e=mk({title:'Le Voyage',author:'Paul Durand',isbn:'9782000000001'});out.e=await coverFor21(e,new Set(['https://covers.openlibrary.org/b/id/123-M.jpg']));
  return out;});
 check(/\/b\/id\/123-M\.jpg$/.test(R.a||'')&&R.aAlt&&R.aAlt.isbn==='9782070409211','Open Library : édition française d’abord, ISBN exact sans image → autre édition marquée',JSON.stringify([R.a,R.aAlt]));
 check(/poche\.jpg/.test(R.b||'')&&R.bAlt&&R.bAlt.isbn==='9782070612758','BnF : même titre + auteur, autre ISBN → couverture du poche marquée',JSON.stringify([R.b,R.bAlt]));
 check(/jardin\.jpg/.test(R.c||'')&&!R.cAlt,'ISBN exact avec image : pas de mention « autre édition »',JSON.stringify([R.c,R.cAlt]));
 check(!R.d,'série : l’édition d’un autre tome est refusée',R.d);
 check(/\/b\/id\/55-M\.jpg$/.test(R.e||''),'couverture déjà prise par un autre livre : édition suivante',R.e);
 // fiche
 const id=await page.evaluate(async()=>{const c=await newCase('Salon',2);const b=newBook({title:'Le Voyage',author:'Paul Durand',isbn:'9782000000001',caseId:c.id,row:1,position:1});
  b.cover='https://covers.openlibrary.org/b/id/123-M.jpg';b.coverAlt347={k:ckey(b.cover),isbn:'9782070409211'};books.push(b);await DB.putMany('books',[b]);curCase=c.id;renderAll();return b.id;});
 await page.evaluate(id=>openBook(id),id);await w(900);
 const f=await page.evaluate(()=>{const e=document.querySelector('#dBody .alt347');return e?{t:e.textContent,vis:e.getClientRects().length>0,ti:e.title}:null;});
 check(f&&f.vis&&/autre édition/.test(f.t)&&/9782070409211/.test(f.ti),'fiche : « 📚 Couverture d’une autre édition » (ISBN au survol)',JSON.stringify(f));
 if(OUT)await page.screenshot({path:OUT+'_'+name+'_fiche.png'});
 await page.evaluate(()=>closeDrawer());await w(300);
 await page.evaluate(async id=>{const b=books.find(x=>x.id===id);b.cover='https://exemple.test/autre.jpg';await DB.put('books',b);openBook(id);},id);await w(900);
 check(await page.evaluate(()=>!document.querySelector('#dBody .alt347')),'couverture changée : la mention disparaît');
 await page.evaluate(()=>closeDrawer());await w(200);
 const h=await page.evaluate(()=>themes51().flatMap(t=>t.topics||[]).some(p=>p.k347&&(p.v||[]).includes('3.47')));
 check(h,'aide : sujet « Couverture d’une autre édition » (v 3.47)');
 check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();
}
(async()=>{await run('iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}});await run('PC',{viewport:{width:1440,height:900}});
 console.log(failures()?`ÉCHEC : ${failures()}`:'OK');process.exit(failures()?1:0);})();
