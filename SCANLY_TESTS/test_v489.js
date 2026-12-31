// V4.89 : onglet Séries : collections et ouvrages de référence écartés, nombre de tomes vérifié, corrections de l'utilisateur gardées.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
async function run(nom,opt){console.log('— '+nom);const T=await start(opt),{page}=T,ev=(f,a)=>page.evaluate(f,a);await T.open(APP,300);
 await ev(async()=>{const c=await newCase('Salon',4);localStorage.setItem('scanly_case',c.id);let p=0;
  const b=(series,title,volume,author='A',x={})=>newBook({series,title,volume,author,type:'Roman',caseId:c.id,row:1,position:++p,...x}),
  HP=['à l’école des sorciers','et la Chambre des secrets','et le Prisonnier d’Azkaban','et la Coupe de feu','et l’Ordre du phénix','et le Prince de sang-mêlé','et les Reliques de la mort'];
  await DB.putMany('books',[...HP.map((t,i)=>b('Harry Potter','Harry Potter '+t,i+1,'J. K. Rowling')),
   ...[1,2,3].map(v=>b('Dictionnaire historique de la langue française','Dictionnaire historique de la langue française',v,'Alain Rey')),
   b('Classico Collège','Le Cid',12,'Corneille'),b('Classico Collège','Antigone',58,'Anouilh'),b('Classico Collège','Le Horla',31,'Maupassant'),
   b('Bescherelle','La conjugaison',null),b('Bescherelle','La grammaire',null),
   b('Le Dictionnaire du mage','Le Réveil',1,'Z',{type:'Manga'}),b('Le Dictionnaire du mage','La Chute',3,'Z',{type:'Manga'}),
   b('Petits Plaisirs','Un',4,'B1'),b('Petits Plaisirs','Deux',40,'B2'),b('Petits Plaisirs','Trois',22,'B3'),
   b('Hercule Poirot','Le Crime',null,'Christie'),b('Hercule Poirot','Mort sur le Nil',null,'Christie')]);
  localStorage.setItem('scanly_series',JSON.stringify({'harry potter':{total:8,status:'terminée'}}));localStorage.setItem('scanly_key','x');});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>20);await page.waitForTimeout(700);
 await ev(()=>{window.G=n=>{const s=seriesGroups().find(x=>x.name===n);return s&&{n:s.n,miss:s.miss.join(),ok:complete378(s),tot:s.tot,sans:s.sans.length};};window.R489=[];
  gemini=async p=>{const L=JSON.parse(p[0].text.split('Séries : ')[1]);R489.push(L.map(x=>x.serie));return L.map(s=>({i:s.i,...(window.REP[s.serie]||{nature:'serie',total:null})}));};window.REP={};setView('series');});
 const carte=n=>`#v-series .scard:has(.sh b:text-is("${n}"))`,txt=s=>page.locator(s).innerText();
 let r=await ev(()=>({c:seriesGroups().map(s=>s.name),h:SER302.hidden.map(s=>s.name+':'+s.why)}));
 check(r.c.join('|')==='Harry Potter|Hercule Poirot|Le Dictionnaire du mage|Petits Plaisirs','sans IA : dictionnaire, Classico Collège et Bescherelle écartés, vraies séries gardées',JSON.stringify(r));
 r=await ev(()=>[G('Hercule Poirot'),G('Petits Plaisirs'),G('Le Dictionnaire du mage')]);
 check(r[0].miss===''&&r[0].sans===2&&r[1].miss===''&&r[2].miss==='2','livres sans numéro et cas douteux ne réclament rien ; un vrai trou reste signalé',JSON.stringify(r));
 check(/2 livres/.test(await txt(carte('Hercule Poirot'))),'« 2 livres », plus « 0 tome »');
 check(await page.isVisible(carte('Harry Potter')+' .tot378'),'un nombre donné par l’IA est corrigeable');
 // l'IA annonce encore 8, avec un hors-série pour dernier tome
 await ev(async()=>{REP={'Harry Potter':{nature:'serie',total:8,dernier:'Harry Potter et l’Enfant maudit',hors_serie:['Harry Potter et l’Enfant maudit (pièce de théâtre)'],statut:'terminée'},'Petits Plaisirs':{nature:'collection'}};await seriesAI();});
 r=await ev(()=>[G('Harry Potter'),G('Petits Plaisirs')||null]);check(r[0].miss===''&&r[1]===null,'hors-série non compté : plus de tome 8 ; l’IA écarte la collection inconnue',JSON.stringify(r));
 // série déjà classée et terminée : pas redemandée ; total correct, puis saisie gardée
 r=await ev(async()=>{const vide=()=>{localStorage.removeItem('scanly_tomes328');R489.length=0;};vide();REP={'Harry Potter':{nature:'serie',total:7,dernier:'Les Reliques de la mort',hors_serie:['Harry Potter et l’Enfant maudit'],statut:'en cours'}};await seriesAI();const a=G('Harry Potter');
  const b=newBook({series:'Harry Potter',title:'Harry Potter et l’Enfant maudit',volume:8,author:'Thorne',type:'Roman'});books.push(b);const h=G('Harry Potter');books.pop();
  garder489('harry potter',{total:7,m378:1});vide();REP={'Harry Potter':{nature:'serie',total:8,dernier:'Un huitième tome',statut:'en cours'}};await seriesAI();const c=G('Harry Potter');vide();const n=await checkReleases27(true);return {a,h,c,d:G('Harry Potter'),n,ia:SMETA['harry potter'].ia};});
 check(r.a.ok&&r.a.tot===7,'7 sur 7 : série complète',JSON.stringify(r.a));check(r.h.ok&&r.h.n===7&&r.h.sans===1,'L’Enfant maudit rangé sous le n° 8 : hors série, la série reste complète',JSON.stringify(r.h));
 check(r.c.tot===7&&r.d.tot===7&&r.ia===8,'saisie à la main gardée après l’IA et après la vérification hebdomadaire',JSON.stringify(r));
 r=await ev(async()=>{SMETA['harry potter']={total:9,ia:9,dernier:'x',nat:'serie',status:'en cours'};localStorage.removeItem('scanly_tomes328');REP={'Harry Potter':{nature:'serie',total:7,dernier:'Les Reliques de la mort'}};await checkReleases27(true);return G('Harry Potter').tot;});check(r===7,'un nombre trop grand redescend',r);
 // corrections à la main, par l'écran
 await ev(()=>{SMETA['harry potter']={total:8,status:'terminée'};renderSeries();});await page.click(carte('Harry Potter')+' .cor489');await page.click('[data-n489="8"]');
 if(OUT)await page.screenshot({path:`${OUT}_${nom}_corriger.png`});await page.click('[data-ok489]');await page.waitForTimeout(300);
 r=await ev(()=>({g:G('Harry Potter'),shop:shopData366().S.map(s=>s.name),sug:(plan341().find(x=>x.k==='ser')||{ser:[]}).ser.map(x=>x.s.name+' '+x.v)}));
 check(r.g.ok&&r.g.miss===''&&/7\/7/.test(await txt(carte('Harry Potter'))),'« ce tome n’existe pas » : 7/7, complète',JSON.stringify(r.g));
 check(r.shop.join()==='Le Dictionnaire du mage'&&r.sug.join()==='Le Dictionnaire du mage 2','En librairie et Suggestions suivent',JSON.stringify(r));
 await page.click(carte('Hercule Poirot')+' .cor489');await page.click('[data-non489]');await page.waitForTimeout(300);check(await ev(()=>!G('Hercule Poirot')),'« Ce n’est pas une série »');
 await page.click('#v-series .hid302 summary');if(OUT){await page.waitForTimeout(200);await page.screenshot({path:`${OUT}_${nom}.png`,fullPage:true});}
 const li=n=>`#v-series .hid302 li:has-text("${n}") .re489`;await page.click(li('Hercule Poirot'));await page.waitForTimeout(300);await page.click('#v-series .hid302 summary');await page.click(li('Bescherelle'));await page.waitForTimeout(300);
 check(await ev(()=>!!G('Hercule Poirot')&&!!G('Bescherelle')&&books.length===22&&books.filter(b=>b.series==='Bescherelle').length===2),'« Remettre » : revenues, fiches inchangées',await ev(()=>books.length));
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>20);await page.waitForTimeout(500);check(await ev(()=>seriesGroups().some(s=>s.name==='Bescherelle')&&SMETA['harry potter'].non.join()==='8'),'choix gardés après rechargement');
 check(await ev(()=>document.documentElement.scrollWidth<=innerWidth+1&&helpCoverage61().every(x=>x.ok)&&VERSION>='4.89'),'rien ne dépasse, version et aide');
 check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
(async()=>{await run('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}});await run('pc',{viewport:{width:1280,height:900}});console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
