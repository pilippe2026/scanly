// V4.67 : un prix pour chaque livre. Prix des notices BnF (fausse BnF, notices recopiées des vraies), anciens ISBN, francs, coffret, estimation, valeur totale.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.env.PHOTO||'';
const F=(t,o)=>`<mxc:datafield tag="${t}" ind1=" " ind2=" ">${o.map(([c,v])=>`<mxc:subfield code="${c}">${v}</mxc:subfield>`).join('')}</mxc:datafield>`;
const N=[ // [ark, 010…, titre, année]
 ['a1',[[['a','2-205-05564-X'],['b','Cart.'],['d','13.00 EUR']]],'Blacksad','2005'],
 ['a2',[[['a','978-2-205-07180-1'],['b','rel.'],['d','13,99 EUR']]],'Amarillo','DL 2013'],
 ['a3',[[['a','2-205-04965-8'],['b','rel.'],['d','79 F']]],'Quelque part entre les ombres','2000'],
 ['a4',[[['a','2-07-036002-4'],['b','br'],['d','4 F']]],"L'Étranger",'1971'],
 ['a5',[[['a','2-85036-532-7'],['b','éd. complète']],[['a','2-85036-563-7'],['b','vol. 1']],[['a','2-85036-564-5'],['b','vol. 2']],[['a','2-85036-565-3'],['b','vol. 3'],['b','sous coffret'],['d','480 F']]],'Dictionnaire historique','1998']];
const rec=n=>`<srw:record><srw:recordData><mxc:record id="ark:/12148/cb${n[0]}" format="Unimarc" type="Bibliographic">${n[1].map(o=>F('010',o)).join('')}${F('200',[['a',n[2]]])}${F('210',[['c','Éditeur BnF'],['d',n[3]]])}</mxc:record></srw:recordData></srw:record>`;
const xml=L=>`<?xml version="1.0" encoding="UTF-8"?><srw:searchRetrieveResponse xmlns:srw="http://www.loc.gov/zing/srw/" xmlns:mxc="info:lc/xmlns/marcxchange-v2"><srw:numberOfRecords>${L.length}</srw:numberOfRecords><srw:records>${L.map(rec).join('')}</srw:records></srw:searchRetrieveResponse>`;
(async()=>{for(const [nom,o] of [['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:3}}],['PC',{viewport:{width:1440,height:900}}]]){
 console.log(nom);const T=await start(o),{page}=T,ask=[];let panne=true;
 // comme la vraie BnF : un livre ancien ne répond QU'À son ISBN à 10 chiffres
 T.st.mock={'catalogue.bnf.fr':(r,u)=>{const q=u.searchParams.get('query')||'';ask.push(q);if(panne)return r.fulfill({status:503,body:''});const w=(q.match(/"([^"]+)"/)||[])[1]?.split(' ')||[];
  return r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'text/xml',body:xml(N.filter(n=>n[1].some(c=>w.includes(c[0][1].replace(/-/g,'')))))});}};
 await T.open(APP,500);
 await page.evaluate(async()=>{document.querySelectorAll('#welcome.on').forEach(e=>e.classList.remove('on'));const c=await newCase('Salon',4);localStorage.setItem('scanly_case',c.id);curCase=c.id;let p=1;
  const n=(id,o)=>newBook({id,title:id,author:'Auteur',type:'BD',caseId:c.id,row:1,position:p++,...o});
  await DB.putMany('books',[n('b2005',{isbn:'9782205055641',series:'Blacksad',volume:3}),n('b2013',{isbn:'9782205071801',series:'Blacksad',volume:5}),n('francs',{isbn:'9782205049657',series:'Blacksad',volume:1}),
   n('vieux',{isbn:'9782070360024',type:'Roman',publisher:'Gallimard, Folio'}),n('robert',{isbn:'9782850365638',type:'Autre'}),
   n('serie',{series:'Blacksad',volume:4}),n('roman',{type:'Roman'}),n('inconnu',{title:'',unknown:true,type:'Autre'}),
   n('manuel',{isbn:'9782723488525',price:5,priceSource:'Manuel'}),n('gratuit',{price:0,priceSource:'Manuel'}),n('ia',{isbn:'9782205059250',price:33,priceSource:'Estimation IA'}),
   n('paye',{paid366:9}),n('num',{type:'Roman',format323:'numerique'}),n('mediatheque',{lib338:{n:'M',d:'2026-12-01',due:'2027-01-01'}})]);await load();renderAll();COV75.lastInput=0;});
 const V=()=>page.evaluate(()=>Object.fromEntries(books.map(b=>[b.id,[prix467(b).v,prix467(b).s,b.price??null]])));
 let v=await V();
 check(Object.entries(v).filter(([k])=>k!=='mediatheque').every(([,x])=>x[0]!=null),'avant toute recherche : chaque livre a déjà un prix',JSON.stringify(v));
 check(v.roman[2]===null&&/^Estimation/.test(v.roman[1])&&v.mediatheque[0]===null,'estimation calculée, jamais enregistrée ; aucun prix pour un emprunt');
 await page.evaluate(()=>run467());check(await page.evaluate(()=>!Object.keys(lire461(PRIX467.FAIL,{})).length),'BnF en panne : rien n’est noté comme introuvable');
 panne=false;ask.length=0;await page.evaluate(()=>{COV75.lastInput=0;return run467();});v=await V();
 check(ask.length===1&&/^bib\.isbn any "/.test(ask[0]),'une seule demande pour tous les livres',ask.length+' '+ask[0]);
 check(v.b2005[2]===13&&v.b2013[2]===13.99,'prix BnF en euros, ancien ISBN à 10 chiffres compris',JSON.stringify([v.b2005,v.b2013]));
 check(v.francs[2]===12.04,'79 F → 12,04 €',v.francs[2]);check(v.vieux[2]===null&&v.vieux[0]===8.5,'4 F en 1971 : ignoré, estimé au prix d’un poche',JSON.stringify(v.vieux));
 check(v.robert[2]===24.39,'coffret de 3 volumes à 480 F : 24,39 € par volume',v.robert[2]);
 check(v.serie[0]===13&&v.serie[1]==='Estimation (même série)','même série : prix médian',JSON.stringify(v.serie));
 check(v.manuel[0]===5&&v.gratuit[0]===0&&v.ia[0]===33,'prix saisi (même 0) gardé ; estimation de l’IA gardée si la BnF n’a rien',JSON.stringify([v.manuel,v.gratuit,v.ia]));
 ask.length=0;await page.evaluate(()=>{COV75.lastInput=0;return run467();});check(!ask.length,'pas de deuxième recherche pour rien');
 check(await page.evaluate(()=>{const p=partage461().prix;return !!p.vieux&&!!p.ia&&!p.b2005;}),'échecs partagés avec la famille');
 const t=await page.evaluate(()=>{const r=value366();return {none:r.none,n:r.nPaid+r.nPub+r.nEst,L:r.L.length,tot:Math.round(r.total*100)/100,sum:Math.round((r.paid+r.pub+r.est)*100)/100,est:r.nEst,csv:insBooks366().filter(b=>!valOf366(b)).map(b=>b.id)};});
 check(t.none===1&&t.csv.join()==='gratuit'&&t.tot===t.sum&&t.est===5,'valeur : seul le livre saisi à 0 € reste sans valeur, estimations comptées à part',JSON.stringify(t));
 // fiche
 const fi=await page.evaluate(async()=>{openBook('serie');await sleep(700);const q=()=>{const p=document.querySelector('#dBody .det-top .price');return p&&p.parentElement.style.display!=='none'?p.textContent.replace(/\s/g,' ')+'|'+p.nextElementSibling.textContent:null;};const a=q(),i=document.querySelector('#ePrice'),vide=i.value;i.value='20';i.dispatchEvent(new Event('input',{bubbles:true}));const b=q();i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));return {a,vide,b,c:q()};});
 check(/^≈ 13,00 €\|Estimation \(même série\)$/.test(fi.a)&&fi.vide===''&&/^20,00/.test(fi.b)&&fi.c===fi.a,'fiche : estimation affichée, champ Prix laissé vide, prix saisi prioritaire',JSON.stringify(fi));
 if(OUT)await page.screenshot({path:OUT+nom+'_fiche.png'});
 await page.evaluate(async()=>{document.querySelector('#dBody #bSave')?.click();await sleep(900);});check((await V()).serie[2]===null,'enregistrer la fiche ne fige pas l’estimation');
 await page.evaluate(async()=>{closeDrawer();setView('list');await sleep(400);});if(nom==='PC'){const li=await page.evaluate(()=>[...document.querySelectorAll('#tlist tr[data-id]')].filter(r=>!r.children[8].textContent.trim()).map(r=>r.dataset.id));
 check(li.join()==='mediatheque','Liste : un prix sur chaque ligne',li.join());}if(OUT)await page.screenshot({path:OUT+nom+'_liste.png'});
 await page.evaluate(async()=>{setView('dash');await sleep(500);document.querySelector('#dVal366').scrollIntoView({block:'center'});await sleep(300);});if(OUT)await page.screenshot({path:OUT+nom+'_valeur.png'});
 // fiche complète d'un livre ancien : la BnF le retrouve
 const lk=await page.evaluate(async()=>{const L=await SCANLY_SOURCES.lookup({isbn:'9782205055641'});return [L.length,L[0]&&SCANLY_SOURCES.exact({isbn:'9782205055641'},L[0]),SCANLY_SOURCES.formes('9782205055641').join(),SCANLY_SOURCES.formes('2205049658').join(),SCANLY_SOURCES.formes('9791032702284').join()];});
 check(lk[0]===1&&lk[1]&&lk[2]==='9782205055641,220505564X'&&lk[3]==='9782205049657,2205049658'&&lk[4]==='9791032702284','recherche BnF par ISBN : les deux formes',JSON.stringify(lk));
 const tps=await page.evaluate(()=>{const b0=books;books=[...Array(3000)].map((_,i)=>newBook({title:'x'+i,series:i%3?'S'+i%200:'',type:'BD',publisher:'E'+i%20,price:i%4?null:12}));const t=performance.now();value366();[...books].sort((a,b)=>(prix467(b).v||0)-(prix467(a).v||0));const d=performance.now()-t;books=b0;IX467=null;return Math.round(d);});check(tps<600,'3 000 livres : calcul rapide',tps+' ms');
 check(await page.evaluate(()=>themes51().flatMap(t=>t.topics||[]).some(p=>p.k467&&p.steps.length===3)&&steps41().some(s=>s&&s.s467)),'aide et visite guidée');
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));await T.close();
}process.exit(failures()?1:0);})();
