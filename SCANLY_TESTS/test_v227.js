// Nouveautés V2.27 : rafale, prêts, import, suivi de lecture, étiquettes, souhaits partagés, parutions, lecteurs.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path'),os=require('os');
const APP=process.argv[2];
const GB={'9782070612758':{title:'Le Petit Prince',authors:['Antoine de Saint-Exupéry'],publisher:'Gallimard',publishedDate:'2007',pageCount:97},
          '9782266155489':{title:'Les Fourmis',authors:['Bernard Werber'],publisher:'Pocket',publishedDate:'2002',pageCount:308}};
(async()=>{for(const vp of [{width:1280,height:900},{width:390,height:844}]){console.log(`Écran ${vp.width}×${vp.height}`);
 const T=await start({viewport:vp});const {page,ctx}=T;
 T.st.mock={'www.googleapis.com':(r,u)=>{const q=u.searchParams.get('q')||'',isbn=(q.match(/isbn:(\d+)/)||[])[1],v=GB[isbn]&&{...GB[isbn],industryIdentifiers:[{type:'ISBN_13',identifier:isbn}]};return r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(v?{totalItems:1,items:[{volumeInfo:v}]}:{totalItems:0})});},
  'openlibrary.org':r=>r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:'{}'}),'catalogue.bnf.fr':r=>r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'text/xml',body:'<r/>'})};
 await ctx.grantPermissions(['clipboard-read','clipboard-write','notifications'],{origin:'https://scanly.test'});
 await T.open(APP);
 await page.evaluate(async()=>{const c=await newCase('Salon',3);const L=[newBook({title:'Déjà là',author:'X',isbn:'9782266155489',caseId:c.id,position:1}),
   newBook({title:'Prêté',author:'Y',caseId:c.id,position:2,loanTo:'Paul',loanDate:'2026-10-01',loanDue:'2026-11-01',status:'Prêté'}),
   ...[1,2,3].map(v=>newBook({title:'Astro '+v,series:'Astro',volume:v,author:'Z',type:'BD',caseId:c.id,row:2,position:v})),
   newBook({title:'Souhait <b>gras</b>',wish:true,author:'W',wishTarget:12})];await DB.putMany('books',L);await load();renderAll();});
 console.log(' 1. Scan en rafale');
 await page.evaluate(()=>openRafale27());await page.waitForTimeout(800);
 for(const c of ['9782070612758','9782070612759','9782266155489','9782070612758']){await page.fill('#rfIn',c);await page.press('#rfIn','Enter');await page.waitForTimeout(150);}
 await page.waitForFunction(()=>!document.querySelector('#rfSave').disabled&&!document.querySelector('.rf27-item.wait'),null,{timeout:15000}).catch(()=>{}); // V3.32 : « Ranger » actif tout de suite, on attend la fin des recherches
 const rf=await page.evaluate(()=>({items:document.querySelectorAll('.rf27-item').length,txt:document.querySelector('#rfList').innerText,btn:document.querySelector('#rfSave').textContent}));
 check(rf.items===2,'2 livres retenus (ISBN faux et doublon de liste écartés)',rf.items);
 check(/Le Petit Prince/.test(rf.txt)&&/déjà dans (ta|votre) bibliothèque/.test(rf.txt),'titres trouvés, livre déjà possédé signalé',JSON.stringify(rf.txt));
 await page.click('#rfSave');await page.waitForTimeout(800);
 const rfb=await page.evaluate(async()=>{const b=(await DB.all('books')).find(b=>b.title==='Le Petit Prince');return b&&{isbn:b.isbn,caseId:!!b.caseId,pos:b.position,pub:b.publisher};});
 check(rfb&&rfb.isbn==='9782070612758'&&rfb.caseId&&rfb.pub==='Gallimard','livres rangés avec leurs informations',JSON.stringify(rfb));
 console.log(' 2. Prêts');
 await page.evaluate(()=>setView('dash'));await page.waitForTimeout(400);
 check(await page.evaluate(()=>/Prêts à relancer/.test(document.querySelector('#v-dash').innerText)),'carte « Prêts à relancer » au tableau de bord');
 await page.evaluate(()=>document.querySelector('[data-remind27]').click());await page.waitForTimeout(400);
 const lr=await page.evaluate(()=>document.querySelector('#lrTxt')?.value||'');check(/Paul/.test(lr)&&/Prêté/.test(lr)&&/01\/11\/2026/.test(lr),'message de relance prérempli');
 await page.click('#lrCopy');await page.waitForTimeout(400);
 check(await page.evaluate(async()=>(await DB.all('books')).find(b=>b.title==='Prêté').loanReminded===today()),'date de relance enregistrée');
 await page.evaluate(()=>closeModal());
 await page.evaluate(()=>{Object.defineProperty(Notification,'permission',{get:()=>'granted'});}); // Chromium sans écran refuse toujours : on simule l'autorisation
 await page.evaluate(()=>checkLoans27());await page.waitForTimeout(2500);
 check(await page.evaluate(async()=>(await DB.all('books')).find(b=>b.title==='Prêté').loanNotified===today()),'notification de prêt envoyée (une fois par jour)');
 console.log(' 3. Import');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'imp'));
 const gr=path.join(dir,'goodreads_library_export.csv');fs.writeFileSync(gr,'Book Id,Title,Author,Author l-f,Additional Authors,ISBN,ISBN13,My Rating,Average Rating,Publisher,Binding,Number of Pages,Year Published,Original Publication Year,Date Read,Date Added,Bookshelves,Bookshelves with positions,Exclusive Shelf,My Review\n1,"Dune","Frank Herbert","Herbert, Frank",,"=""0441013597""","=""9780441013593""",5,4.2,Ace,Paperback,604,2005,1965,2024/03/15,2024/01/01,"favoris, sf","favoris (#1)",read,"Génial"\n2,"Fondation","Isaac Asimov","Asimov, Isaac",,"=""""","=""""",0,4,Folio,Poche,416,2009,1951,,2024/01/01,,,to-read,\n3,"Les Fourmis","Bernard Werber","Werber, Bernard",,"=""""","=""9782266155489""",4,4,Pocket,Poche,308,2002,1991,2023/05/02,2023/01/01,,,read,\n');
 await page.evaluate(()=>openImport27());await page.setInputFiles('#li33File',gr);await page.waitForTimeout(600);
 const pv=await page.evaluate(()=>document.querySelector('#li33Prev').innerText);
 check(/3 livre\(s\) trouvé\(s\)/.test(pv)&&/2 nouveau/.test(pv)&&/1 déjà/.test(pv),'aperçu : 3 lus, 2 nouveaux, 1 doublon',pv.split('\n')[0]+' / '+(pv.match(/\d+ nouveau[^.]*/)||[''])[0]);
 await page.click('#li33Go');await page.waitForTimeout(800);
 const im=await page.evaluate(async()=>{const L=await DB.all('books');const d=L.find(b=>b.title==='Dune'),f=L.find(b=>b.title==='Fondation');return {d:d&&{s:d.status,r:d.rating,rd:d.readDate,t:d.tags,a:d.author,i:d.isbn,n:d.notes,y:d.year},f:f&&{w:f.wish}};});
 check(im.d&&im.d.s==='Lu'&&im.d.r===5&&im.d.rd==='2024-03-15'&&JSON.stringify(im.d.t)==='["favoris","sf"]'&&im.d.a==='Frank Herbert'&&im.d.i==='9780441013593'&&im.d.y===1965,'Goodreads : statut, note, date, étagères, auteur, ISBN, année',JSON.stringify(im.d));
 check(im.f&&im.f.w===true,'Goodreads : « to-read » → liste de souhaits');
 const bb=path.join(dir,'babelio.csv');fs.writeFileSync(bb,'﻿ISBN;Titre;Auteur;Editeur;Date de publication;Statut;Note;Date de lecture\n9782070368228;L\'Étranger;Albert Camus;Folio;1972;Lu;4;12/02/2025\n');
 await page.evaluate(()=>openImport27());await page.setInputFiles('#li33File',bb);await page.waitForTimeout(500);await page.click('#li33Go');await page.waitForTimeout(700);
 const ba=await page.evaluate(async()=>{const b=(await DB.all('books')).find(b=>b.title==="L'Étranger");return b&&[b.status,b.rating,b.readDate,b.author,b.publisher].join('|');});
 check(ba==='Lu|4|2025-02-12|Albert Camus|Folio','CSV français (séparateur ;) : colonnes reconnues',ba);
 console.log(' 4-5. Suivi de lecture et étiquettes');
 await page.evaluate(()=>openBook(books.find(b=>b.title==='Astro 1').id));await page.waitForTimeout(600);
 await page.evaluate(()=>{const d=document.querySelector('details[data-sec="reading27"]');d.open=true;document.querySelector('#ePages').value='200';});
 await page.fill('#ePage27','50');await page.fill('#eTags27','À offrir, Dédicacé');
 const st=await page.evaluate(()=>[$('#eStatus').value,$('#ePct27').textContent,$('#eStart27').value===today()]);
 check(st[0]==='En cours'&&st[1]==='25 %'&&st[2],'page saisie : statut « En cours », 25 %, date de début',JSON.stringify(st));
 await page.evaluate(()=>$('#bSave').click());await page.waitForTimeout(700);
 const a1=await page.evaluate(async()=>{const b=(await DB.all('books')).find(b=>b.title==='Astro 1');return [b.page,b.status,JSON.stringify(b.tags)];});
 check(a1[0]===50&&a1[1]==='En cours'&&a1[2]==='["À offrir","Dédicacé"]','page, statut et étiquettes enregistrés',JSON.stringify(a1));
 await page.evaluate(()=>{V27.goals={[new Date().getFullYear()+'|Moi']:12};const b=books.find(b=>b.title==='Astro 2');b.status='Lu';b.readDate=today();b.pages=48;b.rating=5;return saveBook(b);});
 await page.evaluate(()=>{setView('dash');renderDash();});await page.waitForTimeout(400);
 const dash=await page.evaluate(()=>document.querySelector('#v-dash').innerText);
 check(/Astro 1[\s\S]*25 %/.test(dash),'tableau de bord : livre en cours avec sa progression');
 check(/1 \/ 12/.test(dash),'objectif annuel affiché (1 / 12)',(dash.match(/\d+ \/ 12[^\n]*/)||[''])[0]);
 check(/Coup de cœur : Astro 2/.test(dash.replace(/\n/g,' ')),'bilan : coup de cœur');
 check(/À offrir/.test(dash)&&/Dédicacé/.test(dash),'listes (étiquettes) au tableau de bord');
 await page.evaluate(()=>document.querySelector('[data-taglist27="Dédicacé"]').click());await page.waitForTimeout(300);
 const tf=await page.evaluate(()=>[F.tag27,books.filter(passF).map(b=>b.title)]);check(tf[0]==='Dédicacé'&&tf[1].length===1&&tf[1][0]==='Astro 1','liste ouverte : seul le livre étiqueté est affiché',JSON.stringify(tf));
 await page.evaluate(()=>openFilters19());await page.waitForTimeout(300);check(await page.evaluate(()=>!!document.querySelector('#filterTag27')),'filtre « Étiquette » dans les filtres');
 await page.evaluate(()=>{$('#filterTag27').value='';$('#filterApply19').click();});check(await page.evaluate(()=>!F.tag27),'filtre retiré');
 console.log(' 6. Liste de souhaits partageable');
 await page.evaluate(()=>setView('wish'));await page.waitForTimeout(300);check(await page.evaluate(()=>!!document.querySelector('#wishShare27')),'bouton « Partager ma liste »');
 const ws=await page.evaluate(()=>({t:wishText27(),h:wishPage27()}));check(/Souhait <b>gras<\/b>/.test(ws.t)&&/Fondation/.test(ws.t)&&/12 €/.test(ws.t),'texte de la liste (titres, prix cible)');
 check(/Souhait &lt;b&gt;gras&lt;\/b&gt;/.test(ws.h)&&!/<b>gras<\/b>/.test(ws.h)&&!/Salon/.test(ws.h),'page web : texte échappé, sans emplacement des livres');
 console.log(' 7. Alertes de parution (IA simulée)');
 const rel=await page.evaluate(async()=>{localStorage.setItem('scanly_key','test');SMETA[norm('Astro')]={total:3,status:'en cours'};gemini=async()=>[{i:0,nature:'serie',total:5,dernier:'Tome 5',statut:'en cours'}];const n=await checkReleases27(true);renderDash();return {n,r:releases27()};});
 check(rel.n===1&&rel.r[0].from===3&&rel.r[0].to===5,'nouveaux tomes 4 et 5 détectés',JSON.stringify(rel.r));
 await page.evaluate(()=>setView('dash'));await page.evaluate(()=>document.querySelector('[data-relwish27]').click());await page.waitForTimeout(600);
 const w=await page.evaluate(()=>books.filter(b=>b.wish&&b.series==='Astro').map(b=>b.volume).sort());check(JSON.stringify(w)==='[4,5]','tomes 4 et 5 ajoutés aux souhaits',JSON.stringify(w));
 check(await page.evaluate(async()=>(await checkReleases27())===0),'pas de nouvelle vérification avant une semaine');
 console.log(' 8. Lecteurs de la famille');
 await page.evaluate(()=>openSettings());await page.waitForTimeout(500);
 await page.evaluate(()=>{const i=$('#pReaders27');i.value='Philippe, Marie';i.dispatchEvent(new Event('change'));closeModal();});
 await page.evaluate(()=>openBook(books.find(b=>b.title==='Astro 3').id));await page.waitForTimeout(500);
 await page.evaluate(()=>{document.querySelector('details[data-sec="reading27"]').open=true;const s=document.querySelector('[data-rd-st="0"]');s.value='Lu';$('#bSave').click();});await page.waitForTimeout(700);
 const rd=await page.evaluate(async()=>{const b=(await DB.all('books')).find(b=>b.title==='Astro 3');return b.readers27;});
 check(rd&&rd.Marie&&rd.Marie.status==='Lu'&&rd.Marie.date===await page.evaluate(()=>today()),'lecture de Marie enregistrée',JSON.stringify(rd));
 await page.evaluate(()=>{F.reader27='Marie';});const lp=await page.evaluate(()=>books.filter(passF).map(b=>b.title));check(lp.length===1&&lp[0]==='Astro 3','filtre « Lu par Marie »',JSON.stringify(lp));
 await page.evaluate(()=>{F.reader27='';setView('dash');renderDash();});const d2=await page.evaluate(()=>document.querySelector('#v-dash').innerText);
 check(/Philippe/.test(d2)&&/Marie/.test(d2),'objectif et bilan par lecteur');
 const sn=await page.evaluate(async()=>(await snapshot()).core.settings.readers27);check(sn==='["Philippe","Marie"]','lecteurs envoyés avec la synchronisation',sn);
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();}
 console.log(failures()?`ÉCHEC : ${failures()} vérification(s)`:'TOUT EST OK');process.exit(failures()?1:0);})();
