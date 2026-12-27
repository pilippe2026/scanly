// V4.41 : boutons en panne ou en double retirés ; les chemins qui restent fonctionnent.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{
 for(const [nom,o] of [['PC',{viewport:{width:1280,height:850}}],['iPhone',{viewport:{width:390,height:700},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}]]){
  const T=await start(o);const {page}=T,w=ms=>page.waitForTimeout(ms);await T.open(APP,300);
  await page.evaluate(async()=>{const c=await newCase('Meuble',4),L=[];for(let i=0;i<20;i++)L.push(newBook({title:'Livre '+i,author:'Auteur',description:'Résumé '+i,caseId:c.id,row:1+i%4,position:i}));
   await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);localStorage.setItem('scanly_key','AIzaTEST');localStorage.setItem('scanly_smart_read','1');});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=20);await w(900);
  const v=await page.evaluate(async()=>{const o={},t=()=>getComputedStyle(document.querySelector('#scene')).transform;for(const c of ['left','right','front']){document.querySelector(`#camBar [data-cam=${c}]`).click();await new Promise(r=>setTimeout(r,900));o[c]=t();}return o;});
  check(/matrix3d/.test(v.left)&&/matrix3d/.test(v.right)&&v.left!==v.right,nom+' : 3D gauche et droite marchent même si « Lecture rapide » était restée activée',JSON.stringify(v));
  await page.evaluate(()=>openBook(books[0].id));await w(700);await page.evaluate(()=>openZoom55());await w(400);await page.evaluate(()=>document.querySelector('#zoom55 .z60-tab[data-grp60=notice]').click());await w(300);
  const it=await page.evaluate(()=>[...document.querySelectorAll('#zoom55 .z60-item')].map(e=>e.dataset.t58));
  check(it.join()==='bScanIsbn,bCodes79,bIsbnUpd,bWeb80,bBib84,bEdition',nom+' : Notice, 6 choix',it.join());
  if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+nom+'.png'});
  const h0=await page.evaluate(()=>{toast('Astuce',9000);const t=document.querySelector('#toast');t.style.bottom='160px';return t.getBoundingClientRect().height;});
  check(h0<90,nom+' : une astuce affichée ne recouvre plus le livre 3D',h0);
  await page.evaluate(()=>document.querySelector('#zoom55 .z60-item[data-t58=bBib84]').click());await w(1500);
  check(await page.evaluate(()=>/bibliographique/.test(document.querySelector('#modal.on h3')?.textContent||'')),nom+' : « Moteur bibliographique » s’ouvre');
  await page.evaluate(()=>{closeModal();closeDrawer();});await w(300);
  await page.evaluate(()=>openBook(books[0].id));await w(700);await page.evaluate(()=>openReco85(books[0],true));await w(400);
  check(await page.evaluate(()=>!!document.querySelector('#mbox #txt85')),nom+' : « Conseiller » (choisir, petit mot) s’ouvre');
  await page.evaluate(()=>{closeModal();closeDrawer();setView('dash');});await w(600);
  check(await page.evaluate(()=>!document.querySelector('#dbAI')&&/Doublons et éditions/.test(document.querySelector('#v-dash').textContent)),nom+' : tableau de bord, doublons sans analyse IA');
  await page.evaluate(()=>openSettings());await w(600);
  const s=await page.evaluate(()=>['pCovMiss69','pCov','pCov75','pWeb80','pBib84','pBackAuto300','pStraight'].map(i=>+!!document.getElementById(i)).join(''));check(s==='0111111',nom+' : Paramètres, un seul bouton de couvertures, les autres réglages présents',s);
  await page.evaluate(()=>closeModal());
  const h=await page.evaluate(()=>({c:helpCoverage61().filter(x=>!x.ok).map(x=>x.v),t:themes51().flatMap(t=>t.topics||[]).flatMap(p=>p.steps||[]).map(s=>s.x).filter(x=>/Compléter avec l’IA »|Vérifier avec la BnF|livre 3D › Notice › « Conseiller|Lecture rapide/.test(x))}));
  check(!h.c.length&&!h.t.length,nom+' : aide à jour, aucun bouton retiré cité',JSON.stringify(h));
  check(T.errors.length===0,nom+' : aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
