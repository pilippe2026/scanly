// V3.42 : « Qui utilise cet appareil ? » — un seul assistant au premier lancement (profils + âge + accord parental +
// code parent + code de secours + mode), âge par profil (un profil enfant coupe toujours l'IA), mode simple
// proposé aux 11–14 ans, code de secours à 8 caractères, thème « Famille et âge » dans Paramètres.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const IPH={viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}},PC={viewport:{width:1440,height:900}};
const pre=()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');};
(async()=>{
 // ---------- A. Famille (iPhone puis PC) ----------
 for(const [name,opt] of [['iPhone',IPH],['PC',PC]]){
  console.log('— Famille '+name);const T=await start({...opt,age:true});const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(pre);await T.open(APP,800);await w(700);
  const vis=sel=>page.evaluate(s=>{const e=document.querySelector(s);return !!e&&getComputedStyle(e).display!=='none'&&e.getClientRects().length>0;},sel);
  check(await page.evaluate(()=>VERSION>='3.42'),'version ≥ 3.42');
  check(await vis('#who342')&&!(await page.evaluate(()=>!!document.querySelector('#age340'))),'premier lancement : l’assistant remplace la question d’âge');
  check(await page.evaluate(()=>$$('#who342 [data-wk342]').length===3&&busy326()),'3 choix (moi, plusieurs, enfant), les astuces attendent');
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_qui.png'});
  await page.click('#who342 [data-wk342=family]');await w(200);
  check(await page.evaluate(()=>$$('#who342 .row342').length===2),'famille : deux lignes prénom + âge');
  await page.click('#who342 [data-wn342]');await w(200);
  check(/prénom/.test(await page.textContent('#who342 .msg340')),'prénom obligatoire');
  await page.fill('#who342 [data-wnm342="0"]','Paul');await page.selectOption('#who342 [data-wage342="0"]','adult');
  await page.fill('#who342 [data-wnm342="1"]','Léa');await page.selectOption('#who342 [data-wage342="1"]','child');
  await page.click('#who342 [data-wadd342]');await w(150);
  await page.fill('#who342 [data-wnm342="2"]','Tom');await page.selectOption('#who342 [data-wage342="2"]','preteen');
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_famille.png'});
  await page.click('#who342 [data-wn342]');await w(250);
  check(await vis('#who342 #wOk342')&&/Léa/.test(await page.textContent('#who342 .kids342')),'moins de 15 ans : accord parental + code');
  await page.click('#who342 [data-wn342]');await w(150);
  check(/Cochez/.test(await page.textContent('#who342 .msg340')),'la case d’accord est obligatoire');
  await page.check('#wOk342');await page.fill('#pnA342','12');await page.fill('#pnB342','12');await page.click('#who342 [data-wn342]');await w(150);
  check(/4 à 6 chiffres/.test(await page.textContent('#who342 .msg340')),'code trop court refusé');
  await page.fill('#pnA342','2468');await page.fill('#pnB342','2468');await page.click('#who342 [data-wn342]');await w(400);
  const rec=(await page.textContent('#who342 .rec342')||'').trim();
  check(/^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/.test(rec)&&await page.evaluate(()=>!!localStorage.getItem('scanly_rec342')&&!!localStorage.getItem('scanly_pin337')),'code de secours de 8 caractères affiché, code parent haché',rec);
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_secours.png'});
  await page.click('#who342 [data-wn342]');await w(250);
  check(await page.evaluate(()=>{const c=document.querySelector('#who342 [data-wsimple342="2"]');return !!c&&c.checked;}),'11–14 ans : mode simple coché d’office');
  check(await page.evaluate(()=>$$('#who342 [data-wwho342]').length===3),'qui utilise l’appareil maintenant : 3 profils');
  await page.click('#who342 [data-wwho342="Paul"]');await page.click('#who342 [data-wn342]');await w(800);
  const A=await page.evaluate(()=>({r:V27.readers.join(),p:FAM339.prof,who:who339(),box:!!document.querySelector('#who342'),kid:document.documentElement.classList.contains('kid337'),ia:IA.kid(),age:localStorage.getItem('scanly_age340')}));
  check(A.r==='Paul,Léa,Tom'&&A.who==='Paul'&&!A.box,'profils créés, « Moi » renommé Paul, Paul actif',JSON.stringify({r:A.r,who:A.who}));
  check(A.p.Paul.age==='adult'&&A.p['Léa'].age==='child'&&A.p['Léa'].kid&&A.p.Tom.age==='preteen'&&A.p.Tom.mode==='simple'&&/^\d{4}-/.test(A.p.Tom.consent||'')&&!!A.p.Paul.av,'âge, mode enfant, mode simple et accord dans les profils',JSON.stringify(A.p));
  check(!A.kid&&!A.ia&&A.age==='adult','Paul (adulte) : IA permise, mode complet',JSON.stringify(A));
  // Tom (11–14 ans) : simple, sans IA, accord repris
  await page.evaluate(()=>setWho339('Tom',true));await w(500);
  const B=await page.evaluate(()=>({s:document.documentElement.classList.contains('simple337'),k:document.documentElement.classList.contains('kid337'),ia:IA.kid(),age:localStorage.getItem('scanly_age340'),c:!!localStorage.getItem('scanly_consent340'),noc:document.documentElement.classList.contains('noc340')}));
  check(B.s&&!B.k&&B.ia&&B.age==='child'&&B.c&&!B.noc,'Tom : mode simple, pas d’IA, accord parental repris du profil',JSON.stringify(B));
  // Léa (moins de 11 ans) : mode enfant
  await page.evaluate(()=>setWho339('Léa',true));await w(500);
  check(await page.evaluate(()=>document.documentElement.classList.contains('kid337')&&IA.kid()),'Léa : mode enfant');
  // Code oublié : code de secours
  await page.evaluate(()=>{MODE337.until=0;window.__p=undefined;parent337('test').then(v=>window.__p=v);});await w(200);
  await page.click('#pin337 [data-p337=forgot]');await w(150);
  check(/secours/i.test(await page.textContent('#pin337 #pinT337')),'« Code oublié ? » demande le code de secours');
  await page.fill('#pinIn337','ABCD-EFGH');await page.click('#pin337 [data-p337="1"]');await w(200);
  check(/incorrect/i.test(await page.textContent('#pin337 .pinM337')),'mauvais code de secours refusé');
  await page.fill('#pinIn337',rec.toLowerCase().replace('-',' '));await page.click('#pin337 [data-p337="1"]');await w(300);
  check(await page.evaluate(()=>window.__p===true),'bon code de secours (minuscules, espace) accepté');
  // retour à Paul : mode complet
  await page.evaluate(()=>setWho339('Paul',true));await w(500);
  check(await page.evaluate(()=>!document.documentElement.classList.contains('kid337')&&!document.documentElement.classList.contains('simple337')&&!IA.kid()),'retour à Paul : mode complet, IA permise');
  // Paramètres › Famille et âge
  await page.evaluate(()=>openSettings());await w(500);
  await page.evaluate(()=>{const d=document.querySelector('#mbox details[data-k=v97mode]');if(d)d.open=true;});await w(200);
  const S=await page.evaluate(()=>{const d=document.querySelector('#mbox details[data-k=v97mode]');return {t:d&&d.querySelector('summary').textContent,ids:['#pWiz342','#pFam339','#pAge340','#pMode337','#pCode342'].filter(s=>document.querySelector(s)?.closest('.fam97')),lib:!!document.querySelector('#mbox details[data-k=v97lib] #pFam339'),priv:!!document.querySelector('#mbox details[data-k=v97priv] #pAge340'),ages:$$('#pFam339 select.age342').length};});
  check(/Lecteurs et âges/.test(S.t)&&S.ids.length===5&&!S.lib&&!S.priv,'« Ma famille » réunit assistant, profils, âge, mode et code',JSON.stringify(S));
  check(S.ages===3,'un âge par profil dans la liste Famille');
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_parametres.png'});
  // monter l'âge de Tom demande le code parent
  await page.selectOption('#pFam339 select[data-age342="Tom"]','teen');await w(300);
  check(await vis('#pinAsk340'),'monter l’âge d’un profil : code parent demandé');
  await page.fill('#pinAIn340','2468');await page.click('#pinAsk340 [data-pa340="1"]');await w(400);
  check(await page.evaluate(()=>FAM339.prof.Tom.age==='teen'&&!FAM339.prof.Tom.consent),'Tom passe à 15–17 ans');
  await page.evaluate(()=>closeModal());await w(200);
  if(name==='PC'){
   check(await page.evaluate(()=>themes51().some(t=>(t.topics||[]).some(p=>p.k342&&p.v.includes('3.42')))),'aide « ? » : sujet « Qui utilise cet appareil ? »');
   const V=await page.evaluate(()=>{const S=steps41();return {a:S.some(x=>x&&x.s342),b:S.some(x=>x&&(x.s337||x.s339))};});
   check(V.a&&!V.b,'visite guidée : une seule étape « Ma famille »',JSON.stringify(V));}
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}

 // ---------- B. Un enfant (PC) ----------
 {console.log('— Un enfant');const T=await start({...PC,age:true});const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(pre);await T.open(APP,800);await w(700);
  await page.click('#who342 [data-wk342=kid]');await w(200);
  check(await page.evaluate(()=>$$('#who342 [data-wa342]').length===3),'un enfant : 3 tranches (moins de 11, 11–14, 15–17)');
  await page.click('#who342 [data-wa342=child]');await w(200);
  check(/prénom/.test(await page.textContent('#who342 .msg340')),'prénom de l’enfant obligatoire');
  await page.fill('#wName342','Léo');await page.click('#who342 [data-wa342=child]');await w(250);
  await page.check('#wOk342');await page.fill('#pnA342','1357');await page.fill('#pnB342','1357');await page.click('#who342 [data-wn342]');await w(400);
  await page.click('#who342 [data-wn342]');await w(250);await page.click('#who342 [data-wn342]');await w(800);
  const C=await page.evaluate(()=>({r:V27.readers.join(),who:who339(),kid:document.documentElement.classList.contains('kid337'),ia:IA.kid(),c:!!localStorage.getItem('scanly_consent340')}));
  check(C.r==='Léo'&&C.who==='Léo'&&C.kid&&C.ia&&C.c,'appareil d’un enfant : profil Léo, mode enfant, accord enregistré',JSON.stringify(C));
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}

 // ---------- C. Moi seulement, adulte (iPhone) ----------
 {console.log('— Moi seulement');const T=await start({...IPH,age:true});const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(pre);await T.open(APP,800);await w(700);
  await page.click('#who342 [data-wk342=me]');await w(200);await page.click('#who342 [data-wa342=adult]');await w(700);
  const D=await page.evaluate(()=>({box:!!document.querySelector('#who342'),age:localStorage.getItem('scanly_age340'),r:V27.readers.join(),p:FAM339.prof.Moi,ia:IA.kid()}));
  check(!D.box&&D.age==='adult'&&D.r==='Moi'&&D.p&&D.p.age==='adult'&&!D.ia,'adulte seul : deux touchers, profil « Moi » 18 ans ou plus',JSON.stringify(D));
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}

 // ---------- D. Profil enfant sans code parent : IA coupée quand même (PC) ----------
 {console.log('— Profil enfant sans code');const T=await start(PC);const {page}=T;const w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(pre);await T.open(APP,800);await w(500);
  await page.evaluate(()=>{V27.readers=['Moi','Zoé'];FAM339.prof={Zoé:{kid:true}};});
  await page.evaluate(()=>{setWho339('Zoé',true);});await w(400);
  check(await page.evaluate(()=>IA.kid()&&!IA.ready()&&document.documentElement.classList.contains('min340')),'profil enfant sans code : IA coupée et boutons IA cachés');
  check(await page.evaluate(()=>!!document.querySelector('#pinNew342')),'proposition de créer un code parent');
  await page.click('#pinNew342 [data-pn342="0"]');await w(300);
  check(await page.evaluate(()=>!document.documentElement.classList.contains('kid337')&&IA.kid()),'sans code : pas de mode enfant, mais toujours pas d’IA');
  await page.evaluate(()=>setWho339('Moi',true));await w(400);
  check(await page.evaluate(()=>!IA.kid()&&!document.documentElement.classList.contains('min340')),'retour à l’adulte : IA de nouveau permise');
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 process.exit(failures()?1:0);})();
