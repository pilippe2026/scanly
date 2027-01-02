// V5.00 : « Livre cinq » n'est plus cherché comme un mot du titre ; notice au titre exact sans numéro acceptée ; roman et BD du même titre non confondus. Notices BnF recopiées des vraies.
const {start,check,failures}=require('./harness');const APP=process.argv[2],H={'access-control-allow-origin':'*'};
const sf=(c,v)=>`<mxc:subfield code="${c}">${v}</mxc:subfield>`,df=(t,...s)=>`<mxc:datafield tag="${t}" ind1=" " ind2=" ">${s.join('')}</mxc:datafield>`;
const rec=(ark,isbn,g,v225)=>`<srw:record><srw:recordData><mxc:record format="Unimarc" type="Bibliographic" id="${ark}"><mxc:controlfield tag="003">http://catalogue.bnf.fr/${ark}</mxc:controlfield>${df('010',sf('a',isbn))}${df('200',sf('a','La nuit la plus claire'),sf('f','Tui T. Sutherland'),sf('g',g))}${df('210',sf('c','Gallimard jeunesse'),sf('d','2016'))}${df('225',sf('a','Les royaumes de feu'),sf('v',v225))}${df('461',sf('t','Les royaumes de feu'),sf('v','5'))}${df('700',sf('a','Sutherland'),sf('b','Tui'))}</mxc:record></srw:recordData></srw:record>`;
const SRU=R=>`<?xml version="1.0"?><srw:searchRetrieveResponse xmlns:srw="http://www.loc.gov/zing/srw/" xmlns:mxc="info:lc/xmlns/marcxchange-v2"><srw:numberOfRecords>${R.length}</srw:numberOfRecords><srw:records>${R.join('')}</srw:records></srw:searchRetrieveResponse>`;
const ROMAN='9782070661879',BD='9782075165808',L2=[rec('ark:/12148/cb475683307','978-2-07-516580-8','dessin, Mike Holmes','5'),rec('ark:/12148/cb451137993','978-2-07066187-9','traduit de l’anglais par Vanessa Rubio-Barreau','livre 5')];
const IMG={status:200,contentType:'image/svg+xml',headers:H,body:'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="#246"/></svg>'};
(async()=>{const T=await start({viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}}),P=T.page,M=T.st.mock={},q=[];
 for(const h of ['www.wikidata.org','query.wikidata.org','data.bnf.fr','www.sudoc.fr','www.loc.gov','archive.org','api.crossref.org','api.europeana.eu','services.dnb.de'])M[h]=r=>r.fulfill({status:200,contentType:'application/json',headers:H,body:'{}'});
 let gb=[];M['www.googleapis.com']=(r,u)=>r.fulfill({status:200,contentType:'application/json',headers:H,body:JSON.stringify({items:/isbn:/.test(u.searchParams.get('q')||'')?[]:gb})});
 M['openlibrary.org']=r=>r.fulfill({status:200,contentType:'application/json',headers:H,body:'{"docs":[]}'});
 M['covers.openlibrary.org']=(r,u)=>r.fulfill(u.pathname.includes(ROMAN)||u.pathname.includes(BD)?IMG:{status:404,body:''}).catch(()=>{});M['books.google.com']=r=>r.fulfill(IMG).catch(()=>{});
 /* comme la vraie BnF : tous les mots du titre doivent être dans la notice */
 M['catalogue.bnf.fr']=(r,u)=>{const s=u.searchParams.get('query')||'';q.push(s);const t=(/bib\.title all "([^"]*)"/.exec(s)||[])[1],w=t&&t.toLowerCase().split(/[^a-zà-ÿ0-9]+/).filter(Boolean),ok=w?w.every(x=>'la nuit la plus claire les royaumes de feu'.split(' ').includes(x)):false,
   R=t?ok?L2:[]:L2.filter(x=>s.replace(/-/g,'').includes(x.includes('516580')?BD:ROMAN));return r.fulfill({status:200,contentType:'text/xml',headers:H,body:SRU(R)}).catch(()=>{});};
 await T.open(APP,300);
 const c=await P.evaluate(()=>{const S='Les Royaumes de Feu',f=(title,series)=>cherche500({title,series});books.push(newBook({title:'X',series:'La Guerre des Clans'}));return {
  a:f('Livre cinq La Nuit-la-plus-claire',S),b:f('Les Royaumes de Feu, tome 5 : La Nuit-la-plus-claire',S),c:f('LIVRE CINQ - LA NUIT',''),d:f('Tome 2. Exil',''),
  n:[['Livre cinq Les Royaumes de Feu',S],['Livre cinq',S],['La Quête du Temps, Tome 3',''],['Le Livre deux fois perdu',''],['Livre un jour ton héros',''],['Le Livre de la jungle',''],['Tome 3 La Guerre des Clans',''],['Les Trois Mousquetaires',''],['Vingt mille lieues sous les mers','']].filter(([t,s])=>f(t,s)!==t).map(x=>x[0])};});
 check(c.a==='La Nuit-la-plus-claire'&&c.b===c.a&&c.c==='LA NUIT'&&c.d==='Exil','titre cherché : sans « Livre cinq » ni « tome 5 »',JSON.stringify(c));check(!c.n.length,'titres qui ne doivent pas changer',c.n.join(' | '));
 const v=await P.evaluate(()=>{const b={title:'Livre cinq La Nuit-la-plus-claire',series:'Les Royaumes de Feu',volume:5,author:'Tui T. Sutherland'},A='Tui Sutherland',o=(...x)=>volOk500(b,...x);
  return [o('La nuit-la-plus-claire','',A),o('La nuit la plus claire','',A,5),o('Les royaumes de feu (Tome 5)','',A),!o('La nuit-la-plus-claire','',A,4),!o('La nuit-la-plus-claire, tome 4','',A),!o('La montagne de jade','',A),!o('Les royaumes de feu','',A),!o('La nuit-la-plus-claire','','Autre Auteur'),!volOk500({...b,title:'Les Royaumes de Feu'},'Les royaumes de feu','',A)];});
 check(v.every(Boolean),'tome : titre exact sans numéro accepté ; autre tome, autre auteur, série seule refusés',JSON.stringify(v));
 const go=(type,extra={})=>P.evaluate(async([type,extra])=>{SCANLY_SOURCES.clear();const b=newBook({title:'Livre cinq La Nuit-la-plus-claire',series:'Les Royaumes de Feu',volume:5,author:'Tui T. Sutherland',type,...extra}),u=await coverFor(b,null);return {u,isbn:b.isbn,t:b.title};},[type,extra]);
 for(const [src,nom] of [['1','sources autorisées'],['0','bêta']]){await P.evaluate(s=>{localStorage.setItem('scanly_sources379',s);},src);
  const r=await go('Roman'),d=await go('BD'),x=await go('Autre');
  check(r.isbn===ROMAN&&(r.u||'').includes(ROMAN)&&/^Livre cinq/.test(r.t),nom+' : roman, bon ISBN et bonne couverture, titre de la fiche gardé',JSON.stringify(r));
  check(d.isbn===BD&&(d.u||'').includes(BD),nom+' : bande dessinée, son ISBN et sa couverture',JSON.stringify(d));check(!x.isbn&&!x.u,nom+' : type inconnu, rien plutôt que le mauvais',JSON.stringify(x));}
 const g=(id,authors)=>({id,volumeInfo:{title:'La nuit-la-plus-claire',authors,imageLinks:{thumbnail:'https://books.google.com/books/content?id='+id+'&zoom=1'}}});
 gb=[g('bd',['Barry Deutsch','Tui Sutherland','Rachel Swirsky']),g('roman',['Tui Sutherland'])];
 const r=await go('Roman',{title:'Livre cinq La Nuit-la-plus-claire ',isbn:'9782000000006'});
 check(/id=roman/.test(r.u||''),'Google Books : notice au titre exact, sans numéro, du roman',JSON.stringify(r));
 check(!q.some(s=>/cinq/i.test(s)),'« cinq » n’est jamais envoyé à la BnF',q.filter(s=>/cinq/i.test(s))[0]);
 const n=await P.evaluate(()=>{const b=newBook({title:'Livre cinq La Nuit',series:'S',volume:5});books.push(b);localStorage.removeItem('scanly_relance500');ecrire461(C494.FAIL,{[b.id]:Date.now(),autre:5});const a=relance500();return [a,relance500(),Object.keys(lire461(C494.FAIL,{})).join()];});
 check(n[0]===1&&n[1]===0&&n[2]==='autre','anciens échecs : cherchés de nouveau, une seule fois',JSON.stringify(n));
 check(await P.evaluate(()=>helpCoverage61().every(x=>x.ok)&&+VERSION>=5),'version et aide');check(!T.errors.length,'aucune erreur',T.errors.slice(0,3).join(' | '));await T.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})().catch(e=>{console.error(e);process.exit(1);});
