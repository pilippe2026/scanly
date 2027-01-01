// V4.14 : l'IA coupée par l'âge dit pourquoi (plus « Clé API manquante »), âge demandé au passage vers un profil sans âge, clés « AQ. ».
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const M={isMobile:true,hasTouch:true,deviceScaleFactor:2},AQ='AQ.Ab8RN6'+'x'.repeat(20)+'.y_-'+'z'.repeat(20);
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:390,height:844},ctxOpts:M}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;page.setDefaultTimeout(6000);const w=ms=>page.waitForTimeout(ms);let calls=0,key='';
  T.st.mock={'generativelanguage.googleapis.com':(r,u)=>{const h={'access-control-allow-origin':'*','access-control-allow-headers':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:200,headers:h});
   if(/generateContent/.test(u.pathname)){calls++;key=r.request().headers()['x-goog-api-key'];}return r.fulfill({status:200,headers:h,contentType:'application/json',body:JSON.stringify(/generateContent/.test(u.pathname)?{candidates:[{content:{parts:[{text:'OK'}]}}]}:{models:[]})});}};
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');});
  await T.open(APP,800);
  const test=async()=>{await page.evaluate(()=>{openSettings();});await w(400);await page.evaluate(()=>{$('#pTest').closest('details').open=true;});await w(400);await page.click('#pTest');await w(1200);return page.textContent('#pMsg');};
  await page.evaluate(k=>{localStorage.setItem('scanly_key',k);V27.readers=['Moi','Léo','Ana'];FAM339.prof={'Léo':{age:'teen'},'Ana':{age:'adult'}};},AQ);
  check(/réussie/.test(await test())&&key===AQ,'adulte, clé « AQ. » : connexion réussie');
  await page.evaluate(()=>closeModal());calls=0;
  await page.evaluate(()=>setWho339('Léo'));await w(300);
  let m=await test();if(OUT)await page.screenshot({path:`${OUT}_${name}_msg.png`});
  check(/réservée aux 18 ans/.test(m)&&/Famille et âge/.test(m)&&!/manquante/.test(m),'lecteur de 15-17 ans : le vrai motif',m);
  check(calls===0,'… et aucun appel à l’IA');
  check(await page.evaluate(()=>/18 ans/.test(IA.why('x'))&&/18 ans/.test(IA.noKey().message)),'même motif pour les autres boutons IA');
  await page.evaluate(()=>closeModal());
  await page.evaluate(()=>setWho339('Moi'));await w(400);
  check(await page.evaluate(()=>!!$('#age340')&&IA.kid()),'profil sans âge après un mineur : âge demandé, rien de débloqué');
  if(OUT)await page.screenshot({path:`${OUT}_${name}_age.png`});
  await page.click('#age340 [data-age340="x"]');await w(200);check(await page.evaluate(()=>IA.kid()&&!FAM339.prof.Moi?.age),'annuler : l’IA reste coupée');
  await page.evaluate(async()=>{window.ASK312_FORCE=true;await setWho339('Léo');await setWho339('Moi');});await w(400);
  await page.click('#age340 [data-age340="adult"]');await w(400);check(await page.evaluate(()=>!!$('#ask312')&&IA.kid()),'18 ans ou plus : confirmation demandée');
  await page.click('#ask312 [data-a="1"]');await w(500);
  check(await page.evaluate(()=>!IA.kid()&&FAM339.prof.Moi.age==='adult'&&FAM339.prof['Léo'].age==='teen'),'IA rétablie, Léo reste mineur');
  await page.evaluate(()=>setWho339('Léo'));await w(200);await page.evaluate(()=>setWho339('Ana'));await w(400);
  check(await page.evaluate(()=>!$('#age340')&&!IA.kid()),'profil adulte déjà renseigné : aucune question');
  await page.evaluate(()=>{setWho339('Léo');return setPin337('1234');});await w(300);await page.evaluate(()=>{const P=FAM339.prof;delete P.Moi.age;FAM339.prof=P;MODE337.until=Date.now()+60000;/* V4.91 : code parent pour quitter un profil mineur */return setWho339('Moi');});await w(400);
  await page.click('#age340 [data-age340="adult"]');await w(300);check(await page.evaluate(()=>!!$('#pinAsk340')&&IA.kid()),'avec un code parent : code exigé');
  await page.fill('#pinAIn340','1234');await page.click('[data-pa340="1"]');await w(500);check(await page.evaluate(()=>!IA.kid()),'bon code : IA rétablie');
  await page.evaluate(()=>{localStorage.setItem('scanly_mode337','kid');});check(await page.evaluate(()=>/mode enfant/.test(IA.noKey().message)),'mode enfant : motif du mode enfant');
  await page.evaluate(()=>{localStorage.removeItem('scanly_mode337');localStorage.removeItem('scanly_key');});
  check(await page.evaluate(()=>/Clé API Gemini manquante/.test(IA.noKey().message)),'adulte sans clé : « clé manquante »');
  check(await page.evaluate(k=>[k,'AIza'+'a'.repeat(35),'sk-ant-abc','bonjour','AQ.court'].map(KEY344.kind).join()==='gemini,gemini,claude,,',AQ),'types de clés reconnus');
  await page.evaluate(()=>askKey344());await w(300);await page.fill('#k344',AQ);check(await page.evaluate(()=>!$('#k344ok').disabled&&/Gemini reconnue/.test($('#k344m').textContent)),'fenêtre de la photo d’étagère : clé « AQ. » acceptée');
  check(await page.evaluate(k=>!LOG361.clean('erreur '+k+' fin').includes('Ab8RN6'),AQ),'clé masquée dans le journal');
  check(await page.evaluate(()=>themes51().flatMap(t=>t.topics||[]).some(p=>p.k414&&p.steps.length===2)),'aide à jour');
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 }
 console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
