// V3.24 : genre appliqué à toute la série (+ rangé / hérité automatiquement), résumés sans IA (numériques), dos vérifiés par l'IA en fond, étiquettes propres au livre.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
const CORS={'access-control-allow-origin':'*'};const J=(r,o)=>r.fulfill({status:200,headers:CORS,contentType:'application/json',body:JSON.stringify(o)});
const SANS=fs.readFileSync(path.join(__dirname,'fixtures_v300','dos_sans_code.png'));
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);await T.ctx.addInitScript(()=>{try{localStorage.setItem('scanly_shop325','1');}catch(e){}}); /* V3.25 : sites marchands activés pour ce test */const {page}=T;let ai=0;
 T.st.mock={
  'www.googleapis.com':(r,u)=>{const q=u.searchParams.get('q')||'';if(/intitle:Le r[ée]veil/i.test(q))return J(r,{totalItems:2,items:[{volumeInfo:{title:'Autre livre',authors:['X'],description:'Ce résumé appartient à un autre livre et ne doit jamais être pris.'}},{volumeInfo:{title:'Le réveil',authors:['Guy-Roger Duvert'],language:'fr',description:'<p>Un homme se réveille seul dans une station spatiale abandonnée et doit comprendre ce qui est arrivé.</p>'}}]});return J(r,{totalItems:0});},
  'openlibrary.org':(r,u)=>/search/.test(u.pathname)?J(r,{docs:[{key:'/works/OL1W',title:'Outsphere',author_name:['Guy-Roger Duvert']}]}):J(r,{description:{value:'Une sphère mystérieuse apparaît au-dessus de la Terre et change le destin de l’humanité.'}}),
  'example.test':r=>r.fulfill({status:200,headers:CORS,contentType:'image/png',body:SANS}),
  'generativelanguage.googleapis.com':r=>{ai++;return J(r,{candidates:[{content:{parts:[{text:'{"dos":true,"meme_livre":true}'}]}}]});},
 };
 await T.open(APP,300);
 const ids=await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_back301','0');localStorage.setItem('scanly_back300','0');localStorage.setItem('scanly_isbn319on','0');localStorage.setItem('scanly_spine321','0');
   localStorage.setItem('scanly_fiche312','full');if(typeof F312!=='undefined')F312.simple=false;apply312();
   const c=await newCase('Salon',3);curCase=c.id;const L=[
    newBook({id:'S1',title:'Spes-Nova',author:'Elie Barbati',series:'Spes-Nova',volume:1,genre:'Aventure',caseId:c.id,row:1,position:1}),
    newBook({id:'S2',title:'Spes-Nova T2',author:'Elie Barbati',series:'Spes Nova',volume:2,format323:'numerique',caseId:c.id,row:1,position:2}),
    newBook({id:'S3',title:'Spes-Nova T3',author:'Elie Barbati',series:'Spes-Nova',volume:3,genre:'Policier',caseId:c.id,row:1,position:3}),
    newBook({id:'O1',title:'Olympus',author:'Gabriel Katz',series:'Olympus',volume:1,genre:'Thriller',caseId:c.id,row:1,position:4}),
    newBook({id:'L1',title:'Léonard de Vinci',author:'X',tags:['Édition spéciale achetée au château de «'],caseId:c.id,row:2,position:1}),
    newBook({id:'D1',title:'Dédicacé 1',author:'Y',tags:['Dédicacé'],caseId:c.id,row:2,position:2}),
    newBook({id:'D2',title:'Dédicacé 2',author:'Y',tags:['Dédicacé'],caseId:c.id,row:2,position:3})];
   books.push(...L);await DB.putMany('books',L);renderAll();return c.id;});
 const g=id=>page.evaluate(id=>books.find(x=>x.id===id),id);
 // 1. genre auto : tome sans genre prend celui de la série au moment de l'enregistrement
 check((await g('S2')).genre==='Aventure'||(await g('S2')).genre==='Policier','tome sans genre : prend le genre de sa série (papier ou numérique)',(await g('S2')).genre);
 const A=await page.evaluate(async()=>{const a=newBook({id:'G1',title:'Livre GB',genre:'Fiction / General'}),b=newBook({id:'G2',title:'Livre IA',genre:'Dark fantasy'}),c=newBook({id:'G3',title:'BD',genre:'Comics & Graphic Novels / Fantasy'});
   books.push(a,b,c);await DB.putMany('books',[a,b,c]);return [a.genre,b.genre,c.genre];});
 check(A[0]==='Roman'&&A[1]==='Dark fantasy'&&A[2]==='Bande dessinée','catégorie anglaise des bases rangée dans la liste ; genre français libre gardé',JSON.stringify(A));
 // 2. genre choisi dans la fiche → toute la série
 await page.evaluate(()=>openBook('S1'));await page.waitForTimeout(700);
 await page.dispatchEvent('#dBody','pointerdown');const u0=await page.evaluate(()=>J70.J.undo.length);
 await page.evaluate(()=>{$('#dBody #eGenre').value='Science-fiction';bookDirty=true;});await page.click('#bSave');await page.waitForTimeout(1200);
 const G=await page.evaluate(()=>['S1','S2','S3','O1'].map(id=>books.find(x=>x.id===id).genre));
 check(G[0]==='Science-fiction'&&G[1]==='Science-fiction'&&G[2]==='Science-fiction'&&G[3]==='Thriller','genre d’un tome appliqué à toute la série (pas aux autres séries)',JSON.stringify(G));
 const st=await page.evaluate(async()=>{const r=await DB.all('books');return r.filter(b=>/^S/.test(b.id)).map(b=>b.genre).join(',');});
 check(st==='Science-fiction,Science-fiction,Science-fiction','enregistré dans la base',st);
 {const du=await page.evaluate(u0=>J70.J.undo.length-u0,u0);check(du===1,'une seule étape ↶',du);}
 await page.evaluate(()=>{bookDirty=false;closeDrawer();});await page.waitForTimeout(300);
 // 3. étiquettes : migration de la longue étiquette + affichage
 await page.evaluate(()=>{localStorage.removeItem('scanly_lab324');return migrateTags324();});
 const M=await g('L1');check(!M.tags&&/château de/.test(M.label324||''),'longue étiquette d’un seul livre → « Mention propre à ce livre »',JSON.stringify({t:M.tags,l:M.label324}));
 await page.evaluate(()=>{openBook('O1');document.querySelector('#dBody details.fsec20[data-sec=reading27]').open=true;});await page.waitForTimeout(700);
 const E=await page.evaluate(()=>({on:document.querySelectorAll('#dBody #tags324 .tag27.on').length,none:!!document.querySelector('#dBody #tags324 .own324 .hint'),sugOpen:document.querySelector('#dBody .sug324')?.open,sug:[...document.querySelectorAll('#dBody .sug324 [data-add324]')].map(x=>x.dataset.add324),visible:[...document.querySelectorAll('#dBody .own324 .tag27')].filter(x=>x.offsetParent).map(x=>x.parentElement.className+'|'+x.textContent),old:!!document.querySelector('#dBody .fsec20-body > .tags27')}));
 check(E.on===0&&E.none&&E.sugOpen===false&&!E.visible.length&&!E.old,'livre sans étiquette : aucune puce visible, suggestions repliées',JSON.stringify(E));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_etiquettes.png'});
 await page.evaluate(()=>{const d=document.querySelector('#dBody .sug324');d.open=true;document.querySelector('#dBody [data-add324="Dédicacé"]').click();$('#dBody #eLabel324').value='Exemplaire signé à Angoulême';$('#bSave').click();});await page.waitForTimeout(1000);
 const O=await g('O1');check(JSON.stringify(O.tags)==='["Dédicacé"]'&&O.label324==='Exemplaire signé à Angoulême','réutiliser une étiquette + mention propre enregistrées sur CE livre',JSON.stringify({t:O.tags,l:O.label324}));
 const H=await page.evaluate(()=>({hero:document.querySelector('#dBody .det-top .lab324')?.textContent||'',chip:[...document.querySelectorAll('#dBody #tags324 .tag27.on')].map(x=>x.dataset.rm324)}));
 check(/Angoulême/.test(H.hero)&&H.chip.join()==='Dédicacé','fiche : mention sous le titre, étiquette du livre affichée',JSON.stringify(H));
 const others=await page.evaluate(()=>books.filter(b=>b.label324).map(b=>b.id).sort().join());check(others==='L1,O1','la mention ne va sur aucun autre livre',others);
 await page.evaluate(()=>{bookDirty=false;closeDrawer();});await page.waitForTimeout(300);
 // 4. résumés sans IA (livre numérique sans ISBN), Open Library en secours
 const R=await page.evaluate(async()=>{const a=newBook({id:'R1',title:'Le réveil',author:'Guy-Roger Duvert',format323:'numerique'}),b=newBook({id:'R2',title:'Outsphere',author:'Guy-Roger Duvert',format323:'numerique'});books.push(a,b);await DB.putMany('books',[a,b]);
   const t=DESC324.todo().slice(0,2).map(x=>x.id).sort().join();await desc324(a);await desc324(b);return {t,a:a.description,as:a.descSrc324,b:b.description,bs:b.descSrc324};});
 check(R.t==='R1,R2','livres numériques sans résumé en tête de la file',R.t);
 check(/station spatiale/.test(R.a||'')&&!/<p>/.test(R.a)&&R.as==='Google Books','résumé trouvé par titre + auteur (le bon livre, sans balises)',JSON.stringify(R.a));
 check(/sphère/.test(R.b||'')&&R.bs==='Open Library','Open Library en secours',R.bs);
 // 5. dos : file de fond avec l'IA, « à confirmer » revérifiés, raisons dans Paramètres
 const B=await page.evaluate(async()=>{localStorage.setItem('scanly_key','AIzaTEST123456');cfg.key='AIzaTEST123456';let seen=null;const f0=find300;window.find300=async(b,o)=>{seen=o;return null;};
   const x=newBook({id:'B1',title:'Avec ISBN',isbn:'9782266117920'});books.push(x);await DB.putMany('books',[x]);localStorage.setItem('scanly_back300','1');
   await run300({});window.find300=f0;
   const y=newBook({id:'B2',title:'Le Journal de Bridget Jones',isbn:'9782744121937',backCand300:{url:'https://example.test/dos.png',src:'E.Leclerc'}});books.push(y);await DB.putMany('books',[y]);
   await DOS324.recheck();const h=settingsHTML300();return {ai:seen&&seen.ai,b2:(books.find(b=>b.id==='B2').backCover||'').slice(0,15),cand:!!books.find(b=>b.id==='B2').backCand300,why:/pBackWhy324/.test(h)&&/sans ISBN/.test(h)};});
 check(B.ai===true,'recherche des dos en arrière-plan : vérification par l’IA quand une clé existe',JSON.stringify(B));
 check(B.b2==='data:image/jpeg'&&!B.cand&&ai>0,'dos « à confirmer » revérifié par l’IA puis enregistré',JSON.stringify(B));
 check(B.why,'Paramètres : raisons des livres sans dos');
 // 6. aide
 const K=await page.evaluate(()=>{const all=themes51().flatMap(t=>t.topics||[]);return {t:all.some(p=>p.k324t),g:all.some(p=>p.k323g&&p.steps.some(s=>/tous les tomes/.test(s.x))),r:all.some(p=>(p.v||[]).includes('3.24')&&/Open Library/.test(JSON.stringify(p.steps)))};});
 check(K.t&&K.g&&K.r,'aide : étiquettes, genre de série, résumés',JSON.stringify(K));
 check(await page.evaluate(()=>VERSION)>='3.24','version 3.24 ou plus');
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
}
(async()=>{await run('pc',{});await run('iphone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}});console.log(failures()?`\n${failures()} ÉCHEC(S)`:'\nTOUT OK');process.exit(failures()?1:0);})();
