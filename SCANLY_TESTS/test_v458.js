// V4.58 : suggestions cohérentes. Le tome suivant est celui de LA série (nom, numéro, auteur, famille), chaque ligne garde son genre et
// sa famille (roman, BD, manga, comics), nouvelles lignes (à lire chez vous, parutions récentes, auteurs à découvrir, premiers tomes), goûts.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const AN=new Date().getFullYear(),D='Une histoire racontée en français, avec des personnages attachants et un grand voyage à travers le monde.';
const COL=['#7b2d26','#1f4e5f','#c98b2b','#3d5a3c','#5b3a6e','#23395b','#a4532f','#2f6f6b'];const T0={};let nb=0;
const V=(t,a,cat,x={})=>{const id='v'+(++nb);T0[id]=[t,nb];const {sansCouv,...r}=x;return {id,volumeInfo:{title:t,authors:a?[a]:undefined,language:'fr',publishedDate:'2015-05-06',pageCount:200,description:D,...(cat?{categories:[cat]}:{}),...(sansCouv?{}:{imageLinks:{thumbnail:'https://books.test/'+id+'.svg'}}),...r}};};
const CG='Comics & Graphic Novels';
const SERIE={ // réponses à intitle:"série" : le mauvais livre arrive toujours en premier
 'Cobra':[V('Cobra - Tome 3','Caroline Lor','Fiction'),V('Cobra Kai tome 3','Un Autre',CG),V('Cobra - Tome 3','Buichi Terasawa',CG)],
 'La caste des Méta-Barons':[V("La caste des Méta-Barons Coffret 4 volumes : Tome 5, Tête-d'Acier l'Aïeul.",'Alexandro Jodorowsky',CG)],
 'Mutafukaz':[V('Mutafukaz 1886 Tome 4','Run',CG)],
 'Gardiens des Cités perdues':[V('Gardiens des Cités Perdues – Tome 10.5','Shannon Messenger','Juvenile Fiction'),V('Gardiens des cités perdues - Le roman graphique - tome 10','Shannon Messenger',CG),V('Gardiens des Cités perdues - tome 10 - Les Ombres','Shannon Messenger','Juvenile Fiction')],
 'Vigie':[V('Vigie tome 3','Quelqu’un d’Autre','Fiction')]};
const AUT={'Brandon Sanderson':[V('Elantris','Brandon Sanderson','Fiction / Fantasy / Epic'),V('Écrire de la fantasy','Brandon Sanderson','Language Arts / Reference / Essays'),V('White Sand','Brandon Sanderson',CG),V('Warbreaker tome 2','Brandon Sanderson','Fiction / Fantasy'),V('Warbreaker tome 1','Brandon Sanderson','Fiction / Fantasy'),
   V('Résumé et analyse : Elantris','Brandon Sanderson','Study Aids')],
 'Jean Navet':[V('Encore un Navet','Jean Navet','Fiction / Fantasy')]};
const NEUF=[V('Le Dernier Empire','Brandon Sanderson','Fiction / Fantasy',{publishedDate:AN+'-02-03'}),V('Vieille parution','Brandon Sanderson','Fiction / Fantasy',{publishedDate:'2009'})];
const SUJ=[V('Le Nom du vent','Patrick Rothfuss','Fiction / Fantasy'),V('Alix Senator','Valérie Mangin',CG),V('Skyward','Brandon Sanderson','Fiction / Fantasy'),V('La Passe-miroir','Christelle Dabos','Fiction / Fantasy'),V('Crime au manoir','Autre Plume','Fiction / Mystery & Detective')];
const SUJ2=[V('L’Assassin royal','Robin Hobb','Fiction / Fantasy'),V('Meurtre au phare','Encore Une','Fiction / Mystery & Detective'),V('Elantris intégral','Brandon Sanderson','Fiction / Fantasy')],BD2=[V('Thorgal','Jean Van Hamme',CG,{publisher:'Le Lombard'})];
const BD=[V('Blacksad','Juan Díaz Canales',CG,{publisher:'Dargaud'}),V('One Piece','Eiichirô Oda',CG+' / Manga',{publisher:'Glénat Manga'}),V('Un roman égaré','Plume Perdue','Fiction'),V('Watchmen','Alan Moore',CG,{publisher:'Urban Comics'})];
const T1=[V('Lastman - Tome 1','Balak',CG),V('Lanfeust - Tome 2','Arleston',CG),V('Le Clan - tome 1','Romancière Inconnue','Fiction')];
const ALL=[...Object.values(SERIE).flat(),...Object.values(AUT).flat(),...NEUF,...SUJ,...BD,...SUJ2,...BD2,...T1];
(async()=>{const only=process.env.ECRAN;
 for(const [name,opt] of [['iPhone couché',{viewport:{width:852,height:393},ctxOpts:{isMobile:true,hasTouch:true}}],['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}],['PC',{viewport:{width:1440,height:900}}]]){
  if(only&&only!==name)continue;console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);const Q=[];let ia=0;
  const json=(r,o)=>r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(o)});
  T.st.mock={'www.googleapis.com':(r,u)=>{const m=/\/volumes\/([^/?]+)$/.exec(u.pathname);if(m)return json(r,ALL.find(x=>x.id===m[1])||{});
    const q=u.searchParams.get('q')||'';Q.push(q);let L=[];const s=/^intitle:"([^"]+)"/.exec(q),a=/inauthor:"([^"]+)"/.exec(q);
    if(s&&s[1]==='tome 1')L=T1;else if(s)L=(SERIE[s[1]]||[]).filter(v=>!a||!v.volumeInfo.authors||v.volumeInfo.authors[0]===a[1]||s[1]!=='Cobra');
    else if(a)L=u.searchParams.get('orderBy')==='newest'?(a[1]==='Brandon Sanderson'?NEUF:[]):AUT[a[1]]||[];else if(/subject:"(comics|bandes dess|manga|superheroes)/.test(q))L=+u.searchParams.get('startIndex')?BD2:BD;else if(/subject:"fantasy"/.test(q))L=+u.searchParams.get('startIndex')?SUJ2:SUJ;
    return json(r,{items:L});},
   'generativelanguage.googleapis.com':r=>{ia++;return json(r,{});},
   'books.test':(r,u)=>{const k=T0[u.pathname.slice(1,-4)]||['?',0];return r.fulfill({status:200,contentType:'image/svg+xml',body:`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="${COL[k[1]%8]}"/><text x="100" y="80" font-size="18" fill="#fff" text-anchor="middle">${k[0].slice(0,18).replace(/&/g,'')}</text></svg>`});}};
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');});
  await T.open(APP,800);await w(400);check(await page.evaluate(()=>+VERSION>=4.58),'version ≥ 4.58');
  await page.evaluate(async()=>{const c=await newCase('Salon',3);curCase=c.id;const L=[];let p=1;const add=(title,author,type,genre,o={})=>L.push(newBook({title,author,type,genre,caseId:c.id,row:1,position:p++,description:'Un résumé.',...o}));
   const serie=(n,a,ty,g,vs,o={})=>vs.forEach(v=>add(n+' T'+v,a,ty,g,{series:n,volume:v,...o}));
   serie('Cobra','Buichi Terasawa','Comics','Science-fiction',[1,2]);serie('La caste des Méta-Barons','Alexandro Jodorowsky, Juan Gimenez','BD','Science-fiction',[1,2,3,4]);
   serie('Mutafukaz','Run','BD','',[1,2,3],{status:'Lu'});serie('Gardiens des Cités perdues','Shannon Messenger','Roman','Fantasy',[1,2,3,4,5,6,7,8,9,9.5]);serie('Vigie','Paul Phare','Roman','Policier',[1,2]);
   add('Fils-des-Brumes','Brandon Sanderson','Roman','Fantasy',{status:'Lu',rating:5});add('Justicière','Brandon Sanderson','Roman','Fantasy',{status:'Lu'});
   add('Nul et long','Jean Navet','Roman','Fantasy',{status:'Lu',rating:1});add('Autre nul','Jean Navet','Roman','Fantasy',{status:'Lu',rating:2});
   books.push(...L);await DB.putMany('books',L);renderAll();setView('sug');});
  const tout=async()=>{await page.waitForFunction(()=>SUG341.rows.length,null,{timeout:8000});for(const k of await page.evaluate(()=>SUG341.rows.map(r=>r.k))){await page.evaluate(k=>document.querySelector(`[data-row341="${CSS.escape(k)}"]`).scrollIntoView(),k);await w(80);}await page.waitForFunction(()=>SUG341.rows.every(r=>r.items)&&!SUG341.running,null,{timeout:30000});await w(200);};
  await tout();
  const R=await page.evaluate(()=>Object.fromEntries(SUG341.rows.map(r=>[r.k,(r.shown||[]).map(it=>it.t+' | '+it.a+(it.sv?' | '+it.sv:''))])));const has=(k,re)=>(R[k]||[]).some(t=>re.test(t)),J=k=>JSON.stringify(R[k]);
  // 1. Séries
  check(has('ser',/^Cobra - Tome 3 \| Buichi Terasawa/)&&!has('ser',/Caroline|Kai/),'Cobra : le tome 3 du comics, pas le roman du même nom',J('ser'));
  check(!has('ser',/Coffret/),'Méta-Barons : le coffret n’est pas un tome');check(!has('ser',/1886/),'« Mutafukaz 1886 » n’est pas la série « Mutafukaz »');
  check(has('ser',/^Gardiens.*tome 10 - Les Ombres.*\| 10$/)&&!has('ser',/10\.5|graphique/),'Gardiens : tome 10 (ni 10.5, ni roman graphique)');check(!has('ser',/Vigie/),'nom d’un seul mot et autre auteur : rien plutôt qu’un faux');
  // 2. Genres et familles
  check(has('g:Fantasy',/^Elantris/)&&!has('g:Fantasy',/Écrire|White Sand|analyse|Alix|Crime|Navet/),'ligne Fantasy : ni essai, ni BD, ni policier, ni auteur mal noté',J('g:Fantasy'));
  check(!has('g:Fantasy',/tome 2/)&&has('g:Fantasy',/Warbreaker tome 1/),'une nouvelle série se propose par son tome 1');
  check(has('g:BD',/^Blacksad/)&&!has('g:BD',/One Piece|Watchmen|égaré/),'ligne BD : ni manga, ni comics, ni roman',J('g:BD'));
  // 3. Nouvelles lignes
  check((R.pile||[]).length>=3&&has('pile',/^Cobra T1/)&&!has('pile',/Cobra T2|Méta-Barons T2/),'« Déjà chez vous » : premier tome non lu de chaque série',J('pile'));
  check(has('new',/Le Dernier Empire/)&&!has('new',/Vieille/),'parutions récentes de vos auteurs',J('new'));
  check(has('dec',/Robin Hobb/)&&has('dec',/Thorgal/)&&!has('dec',/Sanderson|Crime|égaré|Meurtre/),'auteurs à découvrir : absents de la bibliothèque, dans le bon genre',J('dec'));
  check(has('t1',/^Lastman/)&&!has('t1',/Lanfeust|Le Clan/),'séries à commencer : tomes 1 dessinés seulement',J('t1'));
  const tous=Object.entries(R).filter(([k])=>k!=='ser'&&k!=='pile').flatMap(x=>x[1]);check(new Set(tous).size===tous.length,'un livre n’est montré que dans une ligne');check(ia===0,'aucun appel IA');
  check(await page.evaluate(()=>/5 étoiles/.test(SUG341.rows.find(r=>r.k==='g:Fantasy').shown.find(x=>x.t==='Elantris').why)),'raison : le livre que vous avez aimé');
  check(await page.evaluate(()=>{const v=document.querySelector('#v-sug');return v.scrollWidth<=v.clientWidth;}),'rien ne déborde');
  if(OUT)for(const k of ['','pile','g:Fantasy','dec','t1']){await page.evaluate(k=>{const v=document.querySelector('#v-sug');v.scrollTop=0;if(k)document.querySelector(`[data-row341="${CSS.escape(k)}"]`).scrollIntoView();},k);await w(300);await page.screenshot({path:`${OUT}_${name}_${k.replace(/\W/g,'')||'haut'}.png`});}
  // 4. Souhait d'un tome : bon type, et le tome suivant n'est plus proposé
  const clic=(k,t,sel)=>page.evaluate(([k,t,sel])=>{const c=[...document.querySelectorAll(`[data-row341="${CSS.escape(k)}"] .cd341`)].find(c=>c.textContent.includes(t));c.querySelector(sel).click();},[k,t,sel]);
  await clic('ser','Cobra','[data-sv376]');await page.waitForFunction(()=>books.some(b=>b.wish),null,{timeout:12000});await w(300);
  check(await page.evaluate(()=>{const b=books.find(b=>b.wish);return b.series==='Cobra'&&b.volume===3&&b.type==='Comics'&&!SUG341.rows[0].shown.some(x=>/Cobra/.test(x.t));}),'♡ : souhait « Comics », puis il quitte la ligne');
  check(await page.evaluate(()=>!(plan341()[0].ser||[]).some(o=>o.s.name==='Cobra'&&o.v===3)),'tome souhaité : plus jamais reproposé');
  // 5. « Pas pour moi » deux fois : l'auteur disparaît, « Annuler » le rend
  await page.evaluate(()=>{const r=SUG341.rows.find(r=>r.k==='g:Fantasy');cache376(r.shown.find(x=>/Elantris/.test(x.t)));cache376(r.shown.find(x=>/Warbreaker/.test(x.t)));});await w(200);
  check(await page.evaluate(()=>refus458('Brandon Sanderson')&&!SUG341.rows.some(r=>r.k!=='pile'&&(r.shown||[]).some(x=>/Sanderson/.test(x.a)))),'deux refus : auteur écarté');
  await page.click('#an376 button');check(await page.evaluate(()=>!refus458('Brandon Sanderson')),'« Annuler » le rend');
  // 6. Un livre de chez vous ouvre sa fiche
  await clic('pile','Cobra T1','.op376');await w(500);check(await page.evaluate(()=>!!document.querySelector('#drawer.on')&&/Cobra/.test(document.querySelector('#drawer').textContent)),'toucher un livre de chez vous ouvre sa fiche');
  check(await page.evaluate(()=>!helpCoverage61().filter(x=>!x.ok).length),'aide à jour');check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 }
 console.log(failures()?`ÉCHECS : ${failures()}`:'TOUT VERT');process.exit(failures()?1:0);
})();
