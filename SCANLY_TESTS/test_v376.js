// V3.76 : Suggestions façon liseuse (idée du moment, filtres par genre, « Tout voir », ♡ sur la couverture, « Annuler » après
// « Pas pour moi ») et résumés dans la langue de l'application (Google Books et Open Library simulés, IA simulée).
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const EN='The young thief of the city is drawn into a plot that will change her life and the fate of the empire. She has to learn who she is, and what it costs to be free.';
const FR='La jeune voleuse des bas-fonds est entraînée dans un complot qui va changer sa vie et le destin de l’empire. Elle doit apprendre qui elle est, et ce que coûte la liberté. ';
const COL=['#7b2d26','#1f4e5f','#c98b2b','#3d5a3c','#5b3a6e','#23395b','#a4532f','#2f6f6b'];
const jac=(t,i)=>`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="${COL[i%8]}"/><circle cx="${60+i*37%90}" cy="190" r="${40+i*13%35}" fill="#f3e3c0" opacity=".8"/><text x="100" y="60" font-size="19" font-family="Georgia" fill="#fff" text-anchor="middle">${t.slice(0,17)}</text></svg>`;
const T0={};let nb=0;const vol=(id,t,a,d,x={})=>{T0[id]=[t,nb++];return {id,volumeInfo:{title:t,authors:[a],language:'fr',publishedDate:'2015-05-06',publisher:'Éd. Test',pageCount:420,description:d,imageLinks:{thumbnail:'https://books.test/'+id+'.svg'},...x}};};
const SAN=[vol('a1','Fils-des-Brumes, Tome 1','Brandon Sanderson',FR.repeat(5),{averageRating:4.5,ratingsCount:812}),vol('a2','Elantris','Brandon Sanderson',FR),vol('a3','Warbreaker','Brandon Sanderson',EN),
  vol('a4','The Way of Kings','Brandon Sanderson',EN,{language:'en'}),vol('a5','Skyward : vers les étoiles','Brandon Sanderson',FR),vol('a6','Cœur d’acier','Brandon Sanderson',FR)];
const FAN=[vol('s1','Le Nom du vent','Patrick Rothfuss',FR),vol('s2','La Passe-miroir','Christelle Dabos',FR),vol('s3','L’Assassin royal','Robin Hobb',FR),vol('s4','La Horde du Contrevent','Alain Damasio',FR)];
const CHR=[vol('c1','Mort sur le Nil','Agatha Christie',FR),vol('c2','Death in the Clouds','Agatha Christie',EN),vol('c3','Le Meurtre de Roger Ackroyd','Agatha Christie',FR)];
const ALL=[...SAN,...FAN,...CHR];
(async()=>{
 const only=process.env.ECRAN;
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  if(only&&only!==name)continue;
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);const tap=s=>page.click(s);
  let quota=false,ia=0;const OL=[],PG=[];
  const json=(r,o,status=200)=>r.fulfill({status,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(o)});
  T.st.mock={'www.googleapis.com':(r,u)=>{if(u.searchParams.get('startIndex'))PG.push(u.searchParams.get('startIndex'));if(quota)return json(r,{error:{message:'quota'}},429);
      const m=/\/volumes\/([^/?]+)$/.exec(u.pathname);if(m)return json(r,ALL.find(x=>x.id===m[1])||{});
      const q=u.searchParams.get('q')||'';let items=/intitle/.test(q)?[]:/Sanderson/.test(q)?SAN:/subject:"fantasy"/.test(q)?FAN:/Christie/.test(q)?CHR:[];
      return json(r,{totalItems:items.length,items});},
    'openlibrary.org':(r,u)=>{OL.push(u.search);if(u.pathname!=='/search.json')return json(r,{description:EN});
      return json(r,{docs:/Christie/.test(u.search)?[{key:'/works/W1',title:'Murder on the Links',author_name:['Agatha Christie'],editions:{docs:[{key:'/books/B1',title:'Le Crime du golf',language:['fre'],isbn:['9782702436332'],cover_i:7}]}},
        {key:'/works/W2',title:'Curtain',author_name:['Agatha Christie'],editions:{docs:[{key:'/books/B2',title:'Curtain',language:['eng']}]}}]:[]});},
    'covers.openlibrary.org':r=>r.fulfill({status:200,contentType:'image/svg+xml',body:jac('Le Crime du golf',3)}),
    'generativelanguage.googleapis.com':(r)=>{ia++;return json(r,{candidates:[{content:{parts:[{text:JSON.stringify({text:'Traduit : '+FR})}]},finishReason:'STOP'}]});},
    'books.test':(r,u)=>{const k=T0[u.pathname.slice(1,-4)]||['?',0];return r.fulfill({status:200,contentType:'image/svg+xml',body:jac(...k)});}};
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');});
  await T.open(APP,800);await w(400);
  check(await page.evaluate(()=>VERSION>='3.76'),'version ≥ 3.76');
  await page.evaluate(async()=>{const c=await newCase('Salon',2);curCase=c.id;let p=1;const L=[['Les Archives de Roshar','Brandon Sanderson','Fantasy'],['Justicière','Brandon Sanderson','Fantasy'],['Le Crime de l’Orient-Express','Agatha Christie','Policier']]
     .map(([title,author,genre])=>newBook({title,author,genre,type:'Roman',status:'Lu',caseId:c.id,row:1,position:p++}));books.push(...L);await DB.putMany('books',L);renderAll();setView('sug');});
  const titres=k=>page.evaluate(k=>[...document.querySelectorAll(`#v-sug .row341[data-row341="${k}"] .op376 b`)].map(b=>b.textContent),k);
  await page.waitForSelector('#hero376.on376',{timeout:8000});
  await page.evaluate(()=>document.querySelector('[data-row341="g:Policier"]').scrollIntoView());await w(1500);await page.evaluate(()=>{document.querySelector('#v-sug').scrollTop=0;});
  // 1. Langue des lignes
  const F=await titres('g:Fantasy');
  check(F.length>=8&&!F.includes('Warbreaker'),'livre au résumé anglais écarté quand la ligne est bien remplie',JSON.stringify(F));
  check(!F.includes('The Way of Kings'),'livre en langue anglaise jamais proposé');
  check((await titres('g:Policier')).join('|')==='Mort sur le Nil|Le Meurtre de Roger Ackroyd|Death in the Clouds','ligne courte : complétée, résumé français d’abord');
  // 2. Idée du moment
  const h=()=>page.textContent('#hero376 h3');const h1=await h();
  check(/voleuse/.test(await page.textContent('#hero376 .ac376')),'idée du moment avec un résumé français',h1);
  if(OUT)await page.screenshot({path:`${OUT}_${name}_accueil.png`});
  await tap('[data-h376="nx"]');check(await h()!==h1,'« Autre idée » change de livre');
  check(await page.evaluate(()=>document.querySelector('#v-sug').scrollWidth<=document.querySelector('#v-sug').clientWidth),'rien ne déborde de l’écran');
  check(await page.evaluate(()=>[...document.querySelectorAll('#v-sug button')].filter(b=>b.getClientRects().length&&b.getBoundingClientRect().height<43.5).length===0),'boutons d’au moins 44 px');
  // 3. Filtre
  await tap('.fl376 [data-f376="g:Policier"]');await w(300);
  check(await page.evaluate(()=>[...document.querySelectorAll('#v-sug .row341')].filter(s=>s.getClientRects().length).map(s=>s.dataset.row341).join()==='g:Policier'&&!document.querySelector('#hero376').getClientRects().length),'filtre : un seul genre, en grille');
  await tap('.fl376 [data-f376=""]');await w(200);
  await tap('[data-row341="g:Fantasy"] .vt376');await w(300);check(await page.evaluate(()=>SUG341.f==='g:Fantasy'),'« Tout voir » ouvre le genre');
  if(OUT)await page.screenshot({path:`${OUT}_${name}_genre.png`});
  await tap('.fl376 [data-f376=""]');await w(200);
  // 4. Fiche
  const ouvre=t=>page.evaluate(t=>[...document.querySelectorAll('#v-sug .cd341')].find(c=>c.textContent.includes(t)).click(),t);
  await ouvre('Fils-des-Brumes');await page.waitForSelector('#sugBody348 .st376',{timeout:8000});await w(500);
  const st=await page.textContent('.st376');check(/420pages/.test(st)&&/≈ 9 hde lecture/.test(st)&&/2015/.test(st),'pages, temps de lecture, parution',st);
  check(await page.evaluate(()=>{const p=document.querySelector('.ds341');return p.scrollHeight>p.clientHeight+20;}),'long résumé replié');
  if(OUT)await page.screenshot({path:`${OUT}_${name}_fiche.png`});
  await tap('[data-ls376]');check(await page.evaluate(()=>{const p=document.querySelector('.ds341');return p.scrollHeight<=p.clientHeight+2;}),'« Lire la suite » le déplie');
  await tap('[data-mm376="0"]');await w(300);check(!/Fils-des-Brumes/.test(await page.textContent('.dc341 h3')),'« Dans le même esprit » ouvre un autre livre');
  await page.evaluate(()=>closeModal());
  // 5. Résumé anglais : sans IA, jamais montré d'office
  await ouvre('Death in the Clouds');await page.waitForSelector('[data-od376]',{timeout:8000});
  check(/seulement en anglais/.test(await page.textContent('#sugBody348'))&&!await page.isVisible('.ds341'),'sans clé IA : le résumé anglais n’est pas affiché d’office');
  await tap('[data-od376]');check(await page.isVisible('.ds341'),'texte d’origine à la demande');await page.evaluate(()=>closeModal());
  // avec IA : traduit, une seule fois
  await page.evaluate(()=>localStorage.setItem('scanly_key','AIzaTEST123456'));ia=0;
  await ouvre('Death in the Clouds');await page.waitForSelector('.tr376',{timeout:8000}).catch(()=>{});
  check(/^Traduit : La jeune/.test(await page.textContent('.ds341')),'avec clé IA : résumé traduit en français');
  await page.evaluate(()=>closeModal());await ouvre('Death in the Clouds');await w(300);check(ia===1,'traduction gardée (un seul appel)',ia);
  // 6. Pas pour moi + Annuler
  await tap('#sugHide341');await w(200);check(!(await titres('g:Policier')).includes('Death in the Clouds'),'« Pas pour moi » masque');
  await tap('#an376 button');await w(200);check((await titres('g:Policier')).includes('Death in the Clouds'),'« Annuler » le remet');
  // 7. ♡ sur la couverture
  await page.evaluate(()=>[...document.querySelectorAll('#v-sug .cd341')].find(c=>/Elantris/.test(c.textContent)).querySelector('[data-sv376]').click());
  await page.waitForFunction(()=>books.some(b=>b.wish&&b.title==='Elantris'),null,{timeout:9000}).catch(()=>{});await w(300);
  check(await page.evaluate(()=>{const b=books.find(b=>b.wish&&b.title==='Elantris');return !!b&&/voleuse/.test(b.description)&&b.pages===420&&!document.querySelector('#modal.on');}),'♡ : souhait complet, sans ouvrir la fiche');
  check(!(await titres('g:Fantasy')).includes('Elantris'),'le livre quitte les suggestions');
  // 8. Google refuse (quota) : Open Library donne l'édition française
  quota=true;await tap('#sugRe341');await w(600);await page.evaluate(()=>document.querySelector('[data-row341="g:Policier"]').scrollIntoView());await page.waitForSelector('[data-row341="g:Policier"].done341',{timeout:20000}).catch(()=>{});
  check((await titres('g:Policier')).join()==='Le Crime du golf','Open Library : titre de l’édition française, livres sans édition française écartés',JSON.stringify(await titres('g:Policier')));
  check(PG.includes('20'),'« Renouveler » demande la suite des résultats');
  check(OL.some(q=>/language%3Afre/.test(q)&&/lang=fr/.test(q)),'Open Library interrogé en français');
  await page.evaluate(()=>document.documentElement.setAttribute('data-mode29','dark'));quota=false;
  await page.evaluate(()=>{GB69.down=false;renderSug341(true);});await w(1800);if(OUT){await page.evaluate(()=>{document.documentElement.classList.remove('eco52');document.querySelector('#v-sug').scrollTop=0;});await w(300);await page.screenshot({path:`${OUT}_${name}_sombre.png`});}
  check(await page.evaluate(()=>themes51().flatMap(t=>t.topics||[]).some(p=>p.k341&&(p.v||[]).includes('3.76'))),'aide mise à jour (3.76)');
  check(T.errors.length===0,'aucune erreur JS',T.errors.join(' | '));
  await T.close();
 }
 console.log(failures()?`ÉCHECS : ${failures()}`:'TOUT VERT');process.exit(failures()?1:0);
})();
