// Calculs sensibles, exécutés dans l'application : ISBN, notices BnF, correspondance des couvertures, taille après recadrage, images.
const {start,check,failures}=require('./harness');
(async()=>{const T=await start();const {page}=T;await T.open(process.argv[2],1500);
 const r=await page.evaluate(async()=>{const S=SCANLY_SOURCES,o={};
  o.isbnOk=[S.validISBN('9782070612758'),S.validISBN('978-2-07-061275-8'),S.validISBN('2070612759'),S.validISBN('080442957X')];
  o.isbnBad=[S.validISBN('9782070612759'),S.validISBN('2070612758'),S.validISBN('123'),S.validISBN('')];
  o.isbn13=S.isbn13('2070612759');
  const xml=`<srw:searchRetrieveResponse xmlns:srw="http://www.loc.gov/zing/srw/"><srw:records><srw:record><srw:recordData><mxc:record xmlns:mxc="info:lc/xmlns/marcxchange-v2" format="Unimarc" id="ark:/12148/cb123456789"><mxc:datafield tag="010"><mxc:subfield code="a">978-2-07-061275-8</mxc:subfield></mxc:datafield><mxc:datafield tag="200"><mxc:subfield code="a">Le petit prince</mxc:subfield></mxc:datafield><mxc:datafield tag="210"><mxc:subfield code="c">Gallimard</mxc:subfield><mxc:subfield code="d">2007</mxc:subfield></mxc:datafield><mxc:datafield tag="215"><mxc:subfield code="a">97 p.</mxc:subfield></mxc:datafield><mxc:datafield tag="700"><mxc:subfield code="a">Saint-Exupéry</mxc:subfield><mxc:subfield code="b">Antoine de</mxc:subfield></mxc:datafield></mxc:record></srw:recordData></srw:record></srw:records></srw:searchRetrieveResponse>`;
  o.bnf=S.parseXML(xml)[0];
  o.match={bach:titleMatch21({title:'Aide-mémoire des Fleurs du Dr Bach'},'Peggy Sue et les fantômes'),same:titleMatch21({title:'Aide-mémoire des Fleurs du Dr Bach'},'Aide-memoire des fleurs du Dr Bach'),
   shortOk:titleMatch21({title:'Sam'},'Sam'),shortBad:titleMatch21({title:'Sam'},'Samouraï'),serie:titleMatch21({title:'Tome 3',series:'Astérix',volume:3},'Astérix tome 3 : Astérix et les Goths'),
   author:titleMatch21({title:'Le Rouge et le Noir',author:'Stendhal'},'Le Rouge et le Noir','','Jean Dupont')};
  o.esc=esc('<img src=x onerror="a">&\'');
  // taille après recadrage (V2.24) : série de 5 BD de 200 x 14
  const saved=books;books=[];for(let i=1;i<=5;i++)books.push({id:'s'+i,title:'BD '+i,series:'Série T',volume:i,type:'BD',hU:200,wU:14});
  const b=books[2];b.hU=120;b.wU=30; // tome déformé
  applySpine(b,{crop:'',color:'#123456',wpx:70,hpx:1000},null);o.recadrage=[b.hU,b.wU];
  applySpine(b,{crop:'',color:'#123456',wpx:900,hpx:1000},null);o.aberrant=[b.hU,b.wU];
  books=saved;
  // images : conversion Blob aller-retour sans perte
  const c=document.createElement('canvas');c.width=64;c.height=200;const x=c.getContext('2d');for(let i=0;i<300;i++){x.fillStyle=`hsl(${i},70%,50%)`;x.fillRect(i%64,i%200,3,3);}
  o.img=[];for(const u of [c.toDataURL('image/jpeg',.9),c.toDataURL('image/png')]){const b=dataURLToBlob(u);o.img.push((await blobToDataURL({head:b.head,blob:b.blob}))===u);}
  return o;});
 check(r.isbnOk.every(Boolean),'ISBN valides reconnus (avec tirets, ISBN-10, clé X)',JSON.stringify(r.isbnOk));
 check(!r.isbnBad.some(Boolean),'ISBN faux refusés',JSON.stringify(r.isbnBad));
 check(r.isbn13==='9782070612758','conversion ISBN-10 → ISBN-13',r.isbn13);
 check(r.bnf&&r.bnf.title==='Le petit prince'&&r.bnf.author==='Antoine de Saint-Exupéry'&&r.bnf.year===2007&&r.bnf.pages===97&&r.bnf.isbn==='9782070612758'&&r.bnf.publisher==='Gallimard','notice BnF lue correctement',JSON.stringify(r.bnf));
 check(!r.match.bach,'couverture « Peggy Sue » refusée pour le Dr Bach');check(r.match.same,'même titre sans accents accepté');
 check(r.match.shortOk&&!r.match.shortBad,'titre court : « Sam » ≠ « Samouraï »');check(r.match.serie,'série + tome reconnus');check(!r.match.author,'auteur différent refusé');
 check(r.esc==='&lt;img src=x onerror=&quot;a&quot;&gt;&amp;&#39;','texte utilisateur échappé avant affichage',r.esc);
 check(r.recadrage[0]===200&&r.recadrage[1]===14,'recadrage : hauteur de la série gardée, épaisseur déduite',JSON.stringify(r.recadrage));
 check(r.aberrant[0]===200&&r.aberrant[1]===44,'découpe aberrante : épaisseur limitée à 22 % pour une BD',JSON.stringify(r.aberrant));
 check(r.img.every(Boolean),'image JPEG et PNG identiques après passage en Blob');
 const ps=await page.evaluate(async()=>{openSettings();await new Promise(r=>setTimeout(r,700));const st=document.querySelector('#pStore25')?.textContent||'';
  localStorage.setItem('scanly_gh_owner','moi');localStorage.setItem('scanly_gh_token','ghp_exemple');renderSyncInfo();const w1=document.querySelector('#syInfo')?.textContent||'';
  localStorage.setItem('scanly_gh_token','github_pat_exemple');renderSyncInfo();const w2=document.querySelector('#syInfo')?.textContent||'';
  ['scanly_gh_owner','scanly_gh_token'].forEach(k=>localStorage.removeItem(k));closeModal();return {st,w1,w2};});
 check(/Stockage (protégé|non protégé)/.test(ps.st),'Paramètres : état du stockage affiché',ps.st.slice(0,60));
 check(/Jeton « classique »/.test(ps.w1)&&!/Jeton « classique »/.test(ps.w2),'Paramètres : jeton GitHub classique signalé, jeton fine-grained accepté');
 const orphan=await page.evaluate(async()=>{const c=document.createElement('canvas');c.width=80;c.height=300;c.getContext('2d').fillRect(0,0,40,40);const u=c.toDataURL('image/jpeg',.9);
  const b=newBook({title:'Temp',spineImg:u});await DB.put('books',b);await DB.del('books',b.id);const h=await imgHash(u);
  const before=!!(await DB.run('imgs','readonly',s=>s.get(h)));await gcImgs26();const after=!!(await DB.run('imgs','readonly',s=>s.get(h)));return {before,after};});
 check(orphan.before&&!orphan.after,'ménage : une image qui ne sert plus est effacée',JSON.stringify(orphan));
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();console.log(failures()?`ÉCHEC : ${failures()} vérification(s)`:'TOUT EST OK');process.exit(failures()?1:0);})();
