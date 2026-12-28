// V3.71 : couverture donnée au livre dès qu'elle est trouvée, recherche web de durée limitée, couverture d'un autre titre de la série refusée.
const {start,check,failures}=require('./harness');const APP=process.argv[2];const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const S=await start();const {page,st}=S;st.mock={};let img='';const hits=[];
 const js=(r,o)=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)}).catch(()=>{});
 st.mock['www.googleapis.com']=r=>js(r,{totalItems:0,items:[]});
 st.mock['openlibrary.org']=(r,u)=>{hits.push(u.pathname);return js(r,{});};
 for(const h of ['www.wikidata.org','query.wikidata.org','data.bnf.fr','www.sudoc.fr','www.loc.gov','archive.org','api.crossref.org','api.europeana.eu'])st.mock[h]=r=>js(r,{});
 st.mock['catalogue.bnf.fr']=r=>r.fulfill({status:200,contentType:'text/xml',headers:{'access-control-allow-origin':'*'},body:'<r/>'});
 st.mock['img.test']=r=>r.fulfill({status:200,contentType:'image/jpeg',headers:{'access-control-allow-origin':'*'},body:Buffer.from(img.split(',')[1],'base64')});
 await S.open(APP,300);
 img=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=400;c.height=600;const x=c.getContext('2d');x.fillStyle='#234';x.fillRect(0,0,400,600);x.fillStyle='#fff';x.fillRect(0,0,400,250);return c.toDataURL('image/jpeg',.9);});
 const until=async(f,ms,a)=>{const t=Date.now();while(Date.now()-t<ms){if(await page.evaluate(f,a))return Date.now()-t;await wait(100);}return -1;};
 /* 1. titres : cas réel et cas voisins */
 const m=await page.evaluate(()=>{const A='Mr Tan',G='Mortelle Adèle et la galaxie des Bizarres',b={title:'La révolte des Bizarres !',author:A};return {
  reel:titleMatch21(b,G,'',A),serie:titleMatch21({title:'Mortelle Adèle : La révolte des Bizarres',author:A,series:'Mortelle Adèle'},G,'',A),
  bon:titleMatch21(b,'La Révolte des Bizarres','',A),bon2:titleMatch21(b,'Mortelle Adèle','La révolte des Bizarres !',A),bon3:titleMatch21(b,'Mortelle Adèle - La révolte des bizarres','',A),
  pluriel:titleMatch21({title:'Gardiens des cités perdues Réminiscences'},'Gardiens des cités perdues - tome 7 Réminiscence'),tome:titleMatch21({title:'Tome 3',series:'Astérix',volume:3},'Astérix tome 3 : Astérix et les Goths'),
  id:match305(b,{titre:G,auteur:A,serie:'Mortelle Adèle'}),idOk:match305(b,{titre:'Mortelle Adèle : La révolte des Bizarres',auteur:A}),
  t3:match305({title:'La Quête du Temps, Tome 3',series:'La Quête du Temps',volume:3,author:'Lise Barrow'},{titre:'Le Sablier brisé',serie:'La Quête du Temps',tome:3,auteur:'Lise Barrow'})};});
 check(!m.reel&&!m.serie&&!m.id,'« La galaxie des Bizarres » refusée pour « La révolte des Bizarres »',JSON.stringify(m));check(m.bon&&m.bon2&&m.bon3&&m.pluriel&&m.tome&&m.idOk&&m.t3,'les bonnes notices restent acceptées');
 /* 2. fiche enregistrée : couverture tout de suite, dos très lent */
 await page.evaluate(()=>{localStorage.setItem('scanly_key','k');cfg.key='k';localStorage.setItem('scanly_auto84','0');localStorage.setItem('scanly_isbn319on','0');window.G=[];TIME365.bases=3000;TIME365.all=9000;window.DOS=6000;
  gemini=async(parts,o={})=>{const p=parts[0].text||'';G.push(o.task);const w=ms=>new Promise(r=>setTimeout(r,ms));
   if(/^tranche/.test(o.task)){await w(300);return {lu:'LA REVOLTE DES BIZARRES EXTRA',titre:'La révolte des Bizarres !',auteur:'Mr Tan',type:'Jeunesse',confiance:.9};}
   if(o.web&&/QUATRIÈME DE COUVERTURE/.test(p)){await w(DOS);return {o:{pages:[{page:'https://img.test/p',site:'Test',dos:'https://img.test/dos.jpg'}]},src:[]};}
   if(o.web){await w(1500);return {o:{pages:[{page:'https://img.test/a',site:'Autre',titre:'Mortelle Adèle et la galaxie des Bizarres',image:'https://img.test/faux.jpg'},{page:'https://img.test/b',site:'Bon',titre:'Mortelle Adèle - La révolte des Bizarres',image:'https://img.test/bon.jpg'}]},src:[]};}
   await w(200);return [];};});
 const add=id=>page.evaluate(async id=>{const c=cases[0]||await newCase('Test',3);const k=document.createElement('canvas');k.width=40;k.height=300;k.getContext('2d').fillRect(0,0,40,300);
  const b=newBook({id,title:'',unknown:true,caseId:c.id,row:1,position:1,spineImg:k.toDataURL('image/jpeg',.9),confidence:0,scanConfidence:0,addedAt:1});books.push(b);await DB.putMany('books',[b]);renderAll();openBook(id);},id);
 const lire=async id=>{await add(id);await wait(400);await page.evaluate(()=>document.querySelector('#dBody #bIdent').click());await until(()=>document.querySelector('#eTitle')?.value!=='',9000);await page.evaluate(()=>document.querySelector('#bSave').click());};
 await lire('a1');const c1=await until(()=>hasImg360(books.find(b=>b.id==='a1'),'cover'),15000);
 const e1=await page.evaluate(()=>{const b=books.find(x=>x.id==='a1');return {u:b.coverUrl75||b.cover,src:b.coverSrc86,dos:!!hasImg360(b,'backCover'),job:[...ACT332.L.values()].some(a=>a.job)};});
 check(c1>=0&&c1<8000&&!e1.dos,'livre enregistré : couverture ajoutée sans attendre le dos',(c1/1000).toFixed(1)+' s');check(e1.src==='Bon','page d’un autre livre écartée',e1.src);check(!e1.job,'bandeau arrêté dès que la fiche et la couverture sont là');
 const d1=await until(()=>hasImg360(books.find(b=>b.id==='a1'),'backCover')&&!PEND365.size,15000);check(d1>=0,'le dos trouvé plus tard est ajouté aussi');
 const w1=await page.evaluate(()=>G.filter(t=>/^web/.test(t)).length);check(w1===2,'deux recherches web au plus : couverture et dos',w1);
 /* 3. rien ne répond : durée limitée */
 await page.evaluate(()=>{localStorage.removeItem('scanly_web328');localStorage.removeItem(WEB328.key);TIME365.all=5000;const g=gemini;gemini=async(p,o={})=>o.web?new Promise(()=>{}):g(p,o);});
 await lire('a2');const t2=await until(()=>![...ACT332.L.values()].some(a=>a.job),12000);check(t2>=0&&t2<=5600,'recherche sans réponse : bandeau arrêté à la limite',(t2/1000).toFixed(1)+' s');
 /* 4. demande IA : durée totale, essais et pauses compris */
 const l=await page.evaluate(async()=>{const t=async f=>{let n=0;gemCall328=async()=>{n++;return f();};const t0=performance.now();let e='';try{await IA.run('web.auto',{parts:[{text:'x'}],web:true,limit:1500});}catch(x){e=x.message;}return {n,ms:performance.now()-t0,e};};
  return {a:await t(async()=>{await sleep(400);return {retry:true,err:'lent'};}),b:await t(async()=>({wait:60000,err:'quota'}))};});
 check(l.a.ms<2300&&l.a.e==='lent'&&l.b.ms<500&&l.b.n===1&&l.b.e==='quota','demande IA arrêtée à sa limite, pas de pause d’une minute',JSON.stringify(l));
 /* 5. Open Library : le livre regardé passe avant la file du fond */
 hits.length=0;await page.evaluate(async()=>{const P=[1,2,3,4].map(i=>SCANLY_SOURCES.request('https://openlibrary.org/fond'+i).catch(()=>{}));await sleep(50);P.push(SCANLY_SOURCES.request('https://openlibrary.org/moi').catch(()=>{}));await Promise.all(P);});
 const o=hits.filter(h=>/fond|moi/.test(h));check(o.length===5&&o.indexOf('/moi')<=1,'demande récente servie d’abord',o.join(' '));
 const a=await page.evaluate(()=>JSON.stringify(themes51()).includes('30 secondes au plus'));global.window={};require(require('path').resolve(APP,'i18n_extra.js'));
 const k=Object.keys(window.SCANLY_I18N_EXTRA).find(x=>/au bout de 30 secondes au plus/.test(x));check(a&&k&&window.SCANLY_I18N_EXTRA[k].every(x=>/30/.test(x)),'aide et traductions');
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
