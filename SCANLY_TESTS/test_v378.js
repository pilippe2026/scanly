// V3.78 : finitions par âge — tutoiement avant 18 ans (écrans des parents au « vous », titres de livres intacts), micro au « vous »,
// Suggestions selon l'âge du lecteur, série « complète » seulement si le nombre de tomes parus est connu, flèches des Suggestions sur PC.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const D='Une petite fille découvre un monde étrange et y trouve des amis pour la vie, au fil de mille aventures avec son chat.';
const vol=(id,t,a,cat,x={})=>({id,volumeInfo:{title:t,authors:[a],language:'fr',publishedDate:'2015',description:D,...(cat?{categories:[cat]}:{}),...x}});
const PAR={'Mr Tan':[vol('m1','Ajax le chat','Mr Tan','Comics & Graphic Novels'),vol('m2','Contes à tuer','Mr Tan','Fiction')],
 Rowling:[vol('r1','Le Quidditch à travers les âges','J.K. Rowling','Juvenile Fiction'),vol('r2','Une place à prendre','J.K. Rowling','Fiction'),vol('r3','L’Ickabog','J.K. Rowling','')],
 Thilliez:[vol('t1','Pandemia','Franck Thilliez','Fiction')]};
const GEN=[vol('g1','La Cabane magique','Mary Pope Osborne','Juvenile Fiction'),vol('g2','Nuit torride','X. Auteur','Fiction',{description:'Roman érotique réservé aux adultes, pour un public averti.'}),vol('g3','Hunger Games','Suzanne Collins','Young Adult Fiction'),
 vol('g4','Bilbo le Hobbit','J.R.R. Tolkien','Fiction'),vol('g5','Interdit','Y. Auteur','Juvenile Fiction',{maturityRating:'MATURE'})];
const RV=/(?<!\p{L})(vous|votre|vos|(?!chez|assez|nez|thilliez)\p{L}{2,}ez|êtes)(?!\p{L})/iu;
(async()=>{
 const only=process.env.ECRAN;
 await Promise.all([['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]].filter(x=>!only||x[0]===only).map(async([name,opt])=>{
  const ok=(c,l,x)=>check(c,name+' : '+l,x);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);const Q=[];
  const json=(r,o)=>r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(o)});
  T.st.mock={'www.googleapis.com':(r,u)=>{const m=/\/volumes\/([^/?]+)$/.exec(u.pathname);if(m)return json(r,[...Object.values(PAR).flat(),...GEN].find(v=>v.id===m[1])||{});
    const q=u.searchParams.get('q')||'';Q.push(q);const k=Object.keys(PAR).find(k=>q.startsWith('inauthor')&&q.includes(k));return json(r,{items:k?PAR[k]:q.startsWith('subject')?GEN:[]});}};
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_read327','1');localStorage.setItem('scanly_consent340','2026-12-24');});
  await T.open(APP,800);await w(400);
  await page.evaluate(async()=>{const c=await newCase('Salon',2);curCase=c.id;let p=1;
    const L=[['Mortelle Adèle 1','Mr Tan','BD','Jeunesse','Mortelle Adèle',1],['Mortelle Adèle 2','Mr Tan','BD','Jeunesse','Mortelle Adèle',2],['Harry Potter','J.K. Rowling','Jeunesse','Jeunesse','',null],
     ['Aimez-vous Brahms…','Françoise Sagan','Roman','Roman','',null],['Syndrome E','Franck Thilliez','Roman','Thriller','Sharko',1],['Gataca','Franck Thilliez','Roman','Thriller','Sharko',2]]
     .map(([title,author,type,genre,series,volume])=>newBook({title,author,type,genre,series,volume,caseId:c.id,row:1,position:p++,description:'Un résumé.'}));books.push(...L);await DB.putMany('books',L);renderAll();});
  const txt=s=>page.evaluate(s=>(document.querySelector(s)||{}).innerText||'',s);
  const titres=()=>page.evaluate(()=>[...document.querySelectorAll('#v-sug .op376 b')].map(b=>b.textContent));
  const attend=()=>page.waitForFunction(()=>SUG341.rows.length&&!SUG341.running&&SUG341.rows.some(r=>r.items),null,{timeout:8000}).then(async()=>{for(const k of await page.evaluate(()=>SUG341.rows.map(r=>r.k))){await page.evaluate(k=>document.querySelector(`[data-row341="${CSS.escape(k)}"]`).scrollIntoView(),k);await w(80);}await page.waitForFunction(()=>SUG341.rows.every(r=>r.items),null,{timeout:8000});await w(150);});
  // 1. Adulte : vouvoiement, micro compris ; suggestions comme avant
  await page.evaluate(()=>setView('sug'));await attend();let L=await titres();
  ok(/Pour vous/.test(await txt('#v-sug .fl376'))&&!L.includes('Une place à prendre')&&L.includes('Bilbo le Hobbit')&&L.includes('Pandemia'),'adulte : vouvoiement, sans tri par âge ; un roman pour adultes n’entre pas dans la ligne Jeunesse (V4.58)',L.join(' | '));
  ok(!Q.some(q=>/juvenile fiction"\s|young adult/.test(q)),'adulte : recherches inchangées');
  if(name==='PC'){const F=await page.evaluate(()=>{const a=[...document.querySelectorAll('#v-sug .row341')].map(s=>{const t=s.querySelector('.trk341'),n=[...s.querySelectorAll('.ar341')].filter(b=>b.getClientRects().length);return {def:t.scrollWidth>t.clientWidth+8,n:n.length};});return a;});
    ok(F.every(x=>x.def||x.n===0),'PC : pas de flèche sans livres à faire défiler',JSON.stringify(F));
    ok(await page.evaluate(async()=>{const s=document.querySelector('#v-sug .row341'),r=SUG341.rows[0],k=r.items;r.items=[...Array(30)].map((_,i)=>({id:'z'+i,t:'Livre '+i,a:'A',c:'data:,'}));drawRow341(s,r);
      const f=s.querySelector('.ar341.r'),vu=f.getClientRects().length>0;r.items=[];drawRow341(s,r);const cache=!f.getClientRects().length;r.items=k;drawRow341(s,r);return vu&&cache;}),'PC : flèche présente quand la ligne défile, absente d’une ligne vide');}
  ok(await page.evaluate(()=>{let m='';const t=toast;try{toast=x=>{m=x;};if(SR)listen(document.createElement('button'),()=>{});}finally{toast=t;}return !SR||/Je vous écoute/.test(m)||m;})===true,'micro : « Je vous écoute… »');
  // 2. Séries
  await page.evaluate(()=>setView('series'));await w(300);
  const st=()=>page.evaluate(()=>[...document.querySelectorAll('#v-series .stat')].find(s=>/complètes/.test(s.textContent)).textContent.trim());
  ok(/^0\s*complètes$/.test(await st())&&!/Série complète/.test(await txt('#v-series')),'nombre de tomes inconnu : aucune série « complète »',await st());
  ok(/jusqu’au tome 2/.test(await txt('#v-series')),'« Aucun tome ne manque jusqu’au tome 2 »');
  if(OUT)await page.screenshot({path:`${OUT}_${name}_series.png`});
  await page.click('[data-tot378="mortelle adele"]');await page.fill('.f378 input','1');await page.click('.f378 .btn');await w(150);ok(await page.isVisible('.f378'),'un total plus petit que le dernier tome est refusé');
  await page.fill('.f378 input','2');await page.click('.f378 .btn');await w(250);
  ok(/^1\s*complètes$/.test(await st())&&/Série complète/.test(await txt('#v-series')),'nombre saisi à la main : « Série complète »');
  ok(await page.evaluate(()=>{const o=toast;toast=()=>{};const f=seriesTotals328;return !!SMETA['mortelle adele'].m378&&(toast=o,true);}),'saisie gardée');
  await page.click('[data-tot378="mortelle adele"]');await page.fill('.f378 input','4');await page.click('.f378 .btn');await w(250);ok(/Manquants : 3, 4/.test(await txt('#v-series')),'total corrigé : tomes manquants affichés');
  // 3. Enfant dans une famille : tutoiement et suggestions à partir de SES livres
  await page.evaluate(async()=>{V27.readers=['Moi','Léa'];FAM339.prof={Moi:{age:'adult'},'Léa':{age:'child',kid:true,consent:'2026-12-24'}};localStorage.setItem('scanly_pin337',await hash337('1234'));
    books.filter(b=>/Tan|Rowling|Brahms/.test(b.author+b.title)).forEach(b=>b.own339='Léa');await setWho339('Léa',true);});await w(300);
  ok(await page.evaluate(()=>set345()==='kid'&&tr378()==='child'),'profil enfant actif');
  Q.length=0;await page.evaluate(()=>setView('sug'));await attend();L=await titres();
  ok(L.includes('Ajax le chat')&&L.includes('Le Quidditch à travers les âges')&&L.includes('La Cabane magique')&&L.includes('L’Ickabog'),'enfant : rayon jeunesse et ses auteurs',L.join(' | '));
  ok(!L.some(t=>/Contes à tuer|Une place|Pandemia|torride|Hunger|Interdit|Sharko|Bilbo/.test(t)),'enfant : rayon adulte, thrillers et livres des parents écartés');
  ok(!Q.some(q=>/Thilliez|Sharko/.test(q))&&Q.filter(q=>q.startsWith('subject')).every(q=>/juvenile fiction/.test(q)),'enfant : recherches au rayon jeunesse');
  if(OUT)await page.screenshot({path:`${OUT}_${name}_enfant.png`});
  const vues=['lib','cat','list','series','wish','reads','loans','dash','sug'],reste=[];
  for(const v of vues){await page.evaluate(v=>{try{setView(v);}catch(e){}},v);await w(250);reste.push(...await page.evaluate(([s,v])=>{const re=new RegExp(s,'iu'),o=[],W=document.createTreeWalker(document.body,4);let t;while((t=W.nextNode())){const e=t.parentElement;if(e&&!/SCRIPT|STYLE/.test(e.tagName)&&e.getClientRects().length&&re.test(t.data))o.push(v+' : '+t.data.trim().slice(0,90));}return o;},[RV.source,v]));}
  ok(reste.length>0&&reste.every(x=>/Aimez-vous Brahms/.test(x)),'enfant : plus un « vous » dans neuf vues ; « Aimez-vous Brahms… » intact',[...new Set(reste)].filter(x=>!/Brahms/.test(x)).join(' | '));
  await page.evaluate(()=>{setView('lib');openBook(books[0].id);});await w(700);ok(!RV.test(await txt('#drawer')),'fiche au tutoiement',(RV.exec(await txt('#drawer'))||[''])[0]);
  await page.evaluate(()=>{closeDrawer();parent337('Changer de lecteur').then(()=>{});});await w(200);await page.click('#pin337 [data-p337="1"]');await page.evaluate(()=>{document.querySelector('#pin337 .pinM337').textContent='Trop d’essais : attendez 30 secondes.';});await w(150);
  ok(/attendez 30 secondes/.test(await txt('#pin337')),'écran des parents au « vous »');await page.click('#pin337 [data-p337="0"]');
  // 4. 15–17 ans, puis retour à l'adulte
  await page.evaluate(async()=>{MODE337.until=Date.now()+60000;FAM339.prof={...FAM339.prof,'Léa':{age:'teen'}};await setWho339('Moi',true);await setWho339('Léa',true);MODE337.set('full');});Q.length=0;
  await page.evaluate(()=>setView('sug'));await attend();L=await titres();
  ok(L.includes('Hunger Games')&&!L.some(t=>/torride|Interdit/.test(t))&&Q.some(q=>/young adult fiction/.test(q)),'15–17 ans : rayon « young adult », contenu érotique écarté',L.join(' | '));
  ok(/Pour toi/.test(await txt('#v-sug .fl376')),'15–17 ans : tutoiement');
  await page.evaluate(()=>{MODE337.until=Date.now()+60000;return setWho339('Moi',true);});await w(300);await page.evaluate(()=>setView('sug'));await w(200);ok(/Pour vous/.test(await txt('#v-sug .fl376')),'retour à l’adulte : vouvoiement');
  ok(await page.evaluate(()=>{setView('series');const a=T28('Ajoutez votre photo');SCANLY_I18N.set('en');const e=/Pour toi|Touche /.test(document.body.innerText);SCANLY_I18N.set('fr');return !e&&a==='Ajoutez votre photo';}),'autres langues et T28 inchangés');
  // 5. Moteur de tutoiement
  const M=await page.evaluate(()=>[['Vous pouvez l’ajouter plus tard : touchez-en un.'],['Êtes-vous sûr ? Vous n’avez rien enregistré dans votre bibliothèque.'],['Créez-en un, puis placez-vous devant l’étagère que vous voulez.'],['LibraID vous rappelle vos prêts ; glissez pour vous déplacer.'],['Aimerez-vous ce livre ? Touchez-le.'],['Rendez-vous sur le site']].map(([s])=>tuTexte378(s)));
  ok(JSON.stringify(M)===JSON.stringify(['Tu peux l’ajouter plus tard : touches-en un.','Es-tu sûr ? Tu n’as rien enregistré dans ta bibliothèque.','Crées-en un, puis place-toi devant l’étagère que tu veux.','LibraID te rappelle tes prêts ; glisse pour te déplacer.','Aimerez-vous ce livre ? Touchez-le.','Rendez-vous sur le site']),'conversions justes, phrase inconnue laissée entière',M.join(' / '));
  const aide=await page.evaluate(()=>{const o=[];themes51().forEach(t=>(t.topics||[]).forEach(p=>[p.t,p.s,...(p.steps||[]).map(s=>s.x)].forEach(x=>{const y=tuTexte378(x||'');if(/(?<!\p{L})(vous|votre|vos)(?!\p{L})/iu.test(y))o.push(y.slice(0,80));})));return o;});
  ok(aide.length<=1,'aide « ? » convertible au tutoiement',aide.join(' | '));
  ok(await page.evaluate(()=>themes51().flatMap(t=>t.topics||[]).some(p=>p.k378&&p.v.includes('3.78'))),'aide « ? » : sujet V3.78');
  ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'rien ne déborde');
  ok(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}));
 process.exit(failures()?1:0);})().catch(e=>{console.error(e);process.exit(1);});
