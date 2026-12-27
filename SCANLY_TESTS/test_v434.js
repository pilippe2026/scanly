// V4.34 : ouvrir une fiche ne relance pas de recherche inutile, et n'affiche pas les travaux de fond comme si on les avait demandés.
const {start,check,failures}=require('./harness');const APP=process.argv[2];const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const S=await start({ctxOpts:{}});const {page,st}=S;st.mock={};const hits=[];
 await S.ctx.addInitScript(()=>Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false}));   // comme chez l'utilisateur
 const js=(h,o)=>async(r,u)=>{hits.push(h+u.pathname+u.search);await wait(900);return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)}).catch(()=>{});};
 for(const [h,o] of [['www.googleapis.com',{totalItems:0,items:[]}],['openlibrary.org',{docs:[]}],['www.wikidata.org',{}],['www.sudoc.fr',{}],['www.loc.gov',{}],['archive.org',{}],['api.crossref.org',{}]])st.mock[h]=js(h,o);
 for(const h of ['catalogue.bnf.fr','data.bnf.fr'])st.mock[h]=async r=>{hits.push(h);await wait(900);return r.fulfill({status:200,contentType:'text/xml',headers:{'access-control-allow-origin':'*'},body:'<r/>'}).catch(()=>{});};
 const prep=()=>page.evaluate(()=>{localStorage.setItem('scanly_key','k');cfg.key='k';localStorage.setItem('scanly_auto84','0');localStorage.setItem('scanly_isbn319on','0');localStorage.setItem('scanly_read327','1');localStorage.setItem('scanly_cov69_offer','1');
  window.G=[];gemini=async(p,o={})=>{G.push(o.task||'?');await new Promise(r=>setTimeout(r,900));return o.web?{o:{titre:null},src:[]}:o.task==='traduction'?{lang:'fr',text:'x'}:{};};});
 await S.open(APP,1500);await prep();
 await page.evaluate(async()=>{const c=cases[0]||await newCase('Test',3),cv=document.createElement('canvas');cv.width=40;cv.height=60;cv.getContext('2d').fillRect(0,0,40,60);const img=cv.toDataURL('image/jpeg',.9);
  const full={author:'Albert Camus',publisher:'Gallimard',year:1942,pages:186,genre:'Classique',type:'Roman',price:7,priceSource:'Manuel',cover:img,backCover:img.replace('data:','data:'),isbn:'9782070360024',caseId:c.id,row:1,addedAt:1,descLang99:null};
  const L=[{id:'plein',title:'L’Étranger',description:'Meursault apprend la mort de sa mère. Il est condamné pour un meurtre commis sur la plage, et le procès parle surtout de son silence.'},
   {id:'court',title:'La Chute',isbn:'9782070360109',description:'Confession troublante, Amsterdam, années cinquante.'},
   {id:'anglais',title:'Exile',isbn:'9782070360147',description:'The story of a man who is not at home in the city and of the woman that he meets on his way to the sea.'},
   {id:'cherche',title:'La Peste',isbn:'9782070360420',desc324:Date.now()-864e5,web80:Date.now()-864e5},
   {id:'jamais',title:'Noces',isbn:'9782070363643'},
   {id:'sansauteur',title:'Recueil anonyme',author:'',isbn:'9782070368228',description:'Un recueil de textes anciens dans une édition pour les écoles, avec des notes et une préface.'}
  ].map((x,i)=>newBook({...full,position:i+1,...x}));books.push(...L);await DB.putMany('books',L);renderAll();});
 await wait(1200);
 const calme=async()=>{for(let i=0;i<60;i++){if(await page.evaluate(()=>!ACT332.L.size))return;await wait(200);}};
 const clic=async()=>{await page.mouse.click(5,5);};
 const ouvre=async(id,ms=2600)=>{await calme();await page.evaluate(()=>{closeDrawer();G.length=0;});hits.length=0;await wait(300);await clic();await page.evaluate(id=>openBook(id),id);
  let vu=0;for(const t0=Date.now();Date.now()-t0<ms;){vu+=await page.evaluate(()=>{const e=document.getElementById('act332');return e&&!e.hidden?1:0;});await wait(150);}
  return {vu,hits:hits.length,ia:await page.evaluate(()=>G.slice())};};
 const rien=r=>!r.vu&&!r.hits&&!r.ia.length;
 let r=await ouvre('plein');check(rien(r),'fiche complète : aucune recherche, aucune IA, aucun bandeau',JSON.stringify(r));
 r=await ouvre('court');check(rien(r),'résumé court sans autre langue reconnue : pas de traduction par l’IA',JSON.stringify(r));
 r=await ouvre('anglais');check(r.ia.join()==='traduction','résumé anglais : toujours traduit',JSON.stringify(r));
 r=await ouvre('cherche');check(rien(r),'résumé déjà cherché sans succès : pas relancé',JSON.stringify(r));
 r=await ouvre('jamais',6000);check(r.ia.length===1&&!r.vu,'résumé jamais cherché : cherché une fois, sans bandeau',JSON.stringify(r));
 r=await ouvre('sansauteur',5000);await calme();check(r.hits>0,'auteur manquant : recherche par ISBN la première fois',JSON.stringify(r));
 // travaux de fond en cours pendant qu'on ouvre une fiche complète
 await calme();await page.evaluate(()=>{window.FOND=true;IA.inBg(async()=>{while(window.FOND){await fetchT('https://openlibrary.org/fond').catch(()=>{});await sleep(1000);}});});
 r=await ouvre('plein',8000).catch(e=>({e:e.message}));check(!r.vu&&!r.ia.length&&r.hits>1,'travaux de fond pendant la lecture : pas de bandeau dans la fiche',JSON.stringify(r));
 await page.evaluate(()=>document.querySelector('#bEdit327')?.click());let v=0;for(let i=0;i<25;i++){v+=await page.evaluate(()=>document.getElementById('act332')?1:0);await wait(150);}check(!v,'toucher « Modifier » pendant ces travaux : pas de bandeau non plus',v);
 await page.evaluate(()=>{window.FOND=false;});await calme();
 // une recherche demandée reste visible
 await page.evaluate(()=>{const b=document.createElement('button');b.id='essai434';b.textContent='Chercher';b.style.cssText='position:fixed;left:40%;top:40%;z-index:99999';b.onclick=()=>{for(let i=0;i<3;i++)fetchT('https://openlibrary.org/demande'+i).catch(()=>{});};const w=document.createElement('div');w.className='fsub20';w.append(b);document.querySelector('#dBody').append(w);window.FOND=true;IA.inBg(async()=>{while(window.FOND)await sleep(300);});});await page.click('#essai434');await wait(850);
 check(await page.evaluate(()=>busy332()),'recherche demandée par l’utilisateur : recherche toujours visible, même pendant un travail de fond');await page.evaluate(()=>{window.FOND=false;});await calme();
 // nouvelle session
 await page.evaluate(()=>{closeDrawer();});await wait(500);await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db&&books.length);await wait(1500);await prep();
 for(const id of ['jamais','sansauteur','plein','court']){r=await ouvre(id,3000);check(rien(r),'nouvelle session, « '+id+' » : rien n’est relancé',JSON.stringify(r));}
 const h=await page.evaluate(()=>themes51().flatMap(t=>t.topics||[]).some(p=>(p.v||[]).includes('4.34')));check(h,'aide à jour');
 check(!S.errors.length,'aucune erreur JavaScript',S.errors.join(' | '));
 await S.close();console.log(failures()?failures()+' échec(s)':'OK');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
