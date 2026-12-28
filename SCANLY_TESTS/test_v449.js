// V4.49 : « Identifier avec l'IA » : attente bornée, second modèle en secours, bouton Arrêter, résultat toujours visible dans la fiche.
// L'IA est simulée au niveau du RÉSEAU (réponses lentes, 503), pour passer par toute la couche js/01_ia.js. BANC=1 : durées seulement (compare deux versions).
const {start,check,failures}=require('./harness');const APP=process.argv[2],BANC=!!process.env.BANC;const wait=ms=>new Promise(r=>setTimeout(r,ms));
const BON={lu:'JEANNE MARTIN LE SECRET RIVAGE',titre:'Le Secret Rivage',auteur:'Jeanne Martin',type:'Roman',confiance:.9},DOUTE={lu:'',titre:'Terre de Fureur',auteur:'X',confiance:.8};
(async()=>{
 const S=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}});const {page,st}=S;st.mock={};
 const js=(r,o,s=200)=>r.fulfill({status:s,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:JSON.stringify(o)}).catch(()=>{});
 for(const h of ['www.googleapis.com','openlibrary.org','www.wikidata.org','query.wikidata.org','data.bnf.fr','www.sudoc.fr','www.loc.gov','archive.org','api.crossref.org','api.europeana.eu'])st.mock[h]=r=>js(r,{});
 st.mock['catalogue.bnf.fr']=r=>r.fulfill({status:200,contentType:'text/xml',headers:{'access-control-allow-origin':'*'},body:'<r/>'});
 let hits=[],reg={};   // reg : {main:[ms, statut, objet], eco:[…]} ; le reste de l'IA (fiche, web) répond vide
 st.mock['generativelanguage.googleapis.com']=async(r,u)=>{const q=r.request();if(q.method()==='OPTIONS')return js(r,{});const m=/models\/([^:]+)/.exec(u.pathname)?.[1],b=q.postData()||'';
  if(!m)return js(r,{models:[]});
  if(!/tranche redressée/.test(b))return js(r,{candidates:[{content:{parts:[{text:'{}'}]}}]});
  hits.push({m,t:Date.now(),ko:Math.round(b.length/1024)});const [ms,s,o]=reg[/lite/.test(m)?'eco':'main'];await wait(ms);
  return s===200?js(r,{candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}],usageMetadata:{promptTokenCount:10,candidatesTokenCount:10}}):js(r,{error:{code:s,message:'The model is overloaded.'}},s);};
 await S.open(APP,300);
 await page.evaluate(()=>{localStorage.setItem('scanly_key','k');cfg.key='k';localStorage.setItem('scanly_auto84','0');localStorage.setItem('scanly_isbn319on','0');});
 const until=async(f,ms,a)=>{const t=Date.now();while(Date.now()-t<ms){if(await page.evaluate(f,a))return Date.now()-t;await wait(50);}return -1;};
 let n=0;const livre=async()=>{const id='l'+(++n);await page.evaluate(async({id,n})=>{if(Z55.open)closeZoom55();const c=cases[0]||await newCase('Test',3);const k=document.createElement('canvas');k.width=60;k.height=600;const x=k.getContext('2d');x.fillStyle='#357';x.fillRect(0,0,60,600);x.fillStyle='#fff';x.fillRect(15,20+n*11,30,200);
  const b=newBook({id,title:'',unknown:true,caseId:c.id,row:1,position:n*9,spineImg:k.toDataURL('image/jpeg',.9),confidence:0,scanConfidence:0,addedAt:1});books.push(b);await DB.putMany('books',[b]);renderAll();openBook(id);},{id,n});await wait(400);hits=[];return id;};
 const clic=()=>page.evaluate(()=>document.querySelector('#dBody #bIdent').click()),titre=()=>document.querySelector('#dBody #eTitle').value!=='';
 const vis=()=>page.evaluate(()=>{const b=document.querySelector('#dBody #ident49');return b&&b.offsetParent&&b.offsetHeight?b.textContent.replace(/\s+/g,' ').trim():'';});
 const sec=x=>x<0?'pas de réponse':(x/1000).toFixed(1)+' s',R={};const max=BANC?90000:26000;
 for(const [k,g] of [['normal',{main:[3000,200,BON],eco:[1500,200,BON]}],['sature',{main:[600,503],eco:[1500,200,BON]}],['lent',{main:[45000,200,BON],eco:[1500,200,BON]}]]){
  reg=g;await livre();await page.evaluate(()=>{IA.lentAt=0;});await clic();R[k]=await until(titre,max);R[k+'N']=hits.length;console.log(`  ${k} : titre en ${sec(R[k])}, ${hits.length} demande(s) ${hits.map(h=>h.m+' '+h.ko+' Ko').join(', ')}`);}
 if(BANC){reg={main:[500,200,DOUTE],eco:[500,200,DOUTE]};await livre();await clic();await wait(2500);console.log('  proposition douteuse visible dans la fiche : '+((await vis())||'NON'));await S.close();process.exit(0);}
 check(R.normal>=0&&R.normal<4500&&R.normalN===1,'IA rapide : une seule demande',sec(R.normal));
 check(R.sature>=0&&R.sature<4000&&R.satureN<=4,'modèle saturé (503) : le second modèle répond tout de suite',sec(R.sature));
 check(R.lent>=0&&R.lent<9000&&R.lentN===2,'modèle lent (45 s) : le second modèle prend le relais',sec(R.lent));
 /* lecture faible du second modèle : le modèle principal garde la main */
 reg={main:[7500,200,BON],eco:[500,200,DOUTE]};await livre();await clic();const f=await until(titre,15000);check(f>=7000&&await page.evaluate(()=>eTitle.value)==='Le Secret Rivage','réponse faible du second modèle : la bonne lecture est attendue',sec(f));
 /* rien ne répond : limite, message et suites possibles */
 reg={main:[60000,200,BON],eco:[60000,200,BON]};await livre();await clic();await wait(1500);const v=await vis();check(/Arrêter/.test(v),'pendant la lecture : message et bouton Arrêter visibles dans la fiche',v);
 const z=await page.evaluate(async()=>{openZoom55();await sleep(700);const m=document.querySelector('#zoom55 .z63-msg'),b=m&&m.querySelector('[data-i49="stop"]');return {t:m?m.textContent.trim():'',b:b?b.offsetHeight:0,s:m?m.querySelectorAll('.spin').length:0};});check(z.b>=44&&z.s===1,'livre 3D : même message, un seul sablier, bouton de 44 px',JSON.stringify(z));
 if(process.env.PHOTO)await page.screenshot({path:process.env.PHOTO+'_3d.png'});
 await page.evaluate(()=>closeZoom55());
 const l=await until(()=>!!document.querySelector('#dBody #ident49 [data-i49="again"]'),24000);check(l>=0&&l<21500,'aucune réponse : arrêt au bout de 20 s',sec(l));
 const a=await page.evaluate(()=>[...document.querySelectorAll('#ident49 [data-i49]')].map(x=>x.dataset.i49+':'+(x.offsetHeight>=44)).join());check(a==='again:true,photo:true,titre:true,code:true','Réessayer, Photographier, Saisir le titre, Scanner le code-barres',a);
 if(process.env.PHOTO)await page.screenshot({path:process.env.PHOTO+'_limite.png'});
 await page.evaluate(()=>document.querySelector('#ident49 [data-i49="titre"]').click());check(await page.evaluate(()=>document.activeElement&&document.activeElement.id==='eTitle'),'Saisir le titre : curseur dans la case');
 /* Arrêter : effet immédiat, la réponse tardive n'écrit rien */
 reg={main:[3000,200,BON],eco:[3000,200,BON]};await livre();await clic();await wait(800);await page.evaluate(()=>document.querySelector('#ident49 [data-i49="stop"]').click());await wait(200);
 const s1=await page.evaluate(()=>({b:!document.querySelector('#ident49'),d:document.querySelector('#bIdent').disabled}));await wait(3500);check(s1.b&&!s1.d&&!await page.evaluate(titre),'Arrêter : tout de suite, rien n’est écrit après');
 /* livre changé pendant la lecture : la réponse ne va pas dans l'autre fiche */
 await livre();await clic();await wait(500);await livre();await wait(3500);check(!await page.evaluate(titre)&&!await vis(),'autre livre ouvert entre-temps : sa fiche n’est pas remplie');
 /* proposition douteuse : visible dans la fiche, sans ouvrir le livre 3D */
 reg={main:[500,200,DOUTE],eco:[500,200,DOUTE]};await livre();await clic();await until(()=>!!document.querySelector('#ident49 [data-i49="ai"]'),5000);const d=await vis();check(/Terre de Fureur/.test(d)&&/Saisir le titre/.test(d),'proposition douteuse visible dans la fiche',d);
 if(process.env.PHOTO)await page.screenshot({path:process.env.PHOTO+'_doute.png'});
 /* le fond laisse passer la lecture demandée */
 reg={main:[2500,200,BON],eco:[2500,200,BON]};await livre();await clic();await wait(300);
 const o=await page.evaluate(async()=>{const t=performance.now();let f=0;await IA.ask('enrichir',{parts:[{text:'fond'}],json:true}).then(()=>{f=performance.now()-t;}).catch(()=>{});return {f,titre:eTitle.value};});check(o.f>1500&&o.titre!=='','travaux de fond en attente pendant la lecture demandée',JSON.stringify(o));
 /* lecture en fond : saturée, elle passe aussi au second modèle */
 reg={main:[300,503],eco:[500,200,BON]};const id=await livre();const bg=await page.evaluate(async id=>{const t=performance.now(),r=await identifySpine49(books.find(b=>b.id===id),'tranche.auto');return {ms:performance.now()-t,t:r.o.titre};},id);check(bg.t==='Le Secret Rivage'&&bg.ms<4000,'lecture en fond : même secours',JSON.stringify(bg));
 /* recherche de la suite : bandeau court */
 check(await page.evaluate(()=>TIME365.all<=30000),'bandeau « Fiche, couverture et dos » : 30 s au plus');
 const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length&&await page.evaluate(()=>+VERSION>=4.49&&JSON.stringify(themes51()).includes('20 secondes')),'aide à jour',h.join());
 global.window={};require(require('path').resolve(APP,'i18n_extra.js'));const D=window.SCANLY_I18N_EXTRA,src=require('fs').readFileSync(require('path').resolve(APP,'js/17_v249.js'),'utf8')+require('fs').readFileSync(require('path').resolve(APP,'js/149_v449.js'),'utf8');
 const K=[...src.matchAll(/t449\('((?:[^'\\]|\\.)*)'\)/g)].map(x=>x[1]).filter(x=>!D[x]||D[x].length!==4);check(!K.length,'traductions',K.join(' | '));
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
