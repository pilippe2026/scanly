// V4.47 : bibliothèque d'exemple. Ouverte en un appui, effacée en un appui, jamais mélangée à la vraie bibliothèque, à la synchronisation ni aux sauvegardes.
const {start,check:_check,failures}=require('./harness');const APP=process.argv[2],SHOT=process.env.SHOT;
const UA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const ENV={iPhone:{viewport:{width:390,height:760},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:3,userAgent:UA}},couché:{viewport:{width:844,height:390},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2,userAgent:UA}},iPad:{viewport:{width:820,height:1100},ctxOpts:{hasTouch:true,deviceScaleFactor:2}},PC:{viewport:{width:1366,height:768},ctxOpts:{}}};
// photographie des vrais rangements, lus sans passer par l'application (iframe neuve : prototypes d'origine)
const vrais=page=>page.evaluate(async()=>{const f=document.createElement('iframe');document.body.appendChild(f);const w=f.contentWindow,ls={};
 for(let i=0;i<w.localStorage.length;i++){const k=w.localStorage.key(i);ls[k]=w.localStorage.getItem(k);}
 const noms=(await w.indexedDB.databases()).map(d=>d.name).sort(),db={};
 if(noms.includes('scanly'))await new Promise(res=>{const r=w.indexedDB.open('scanly');r.onsuccess=()=>{const d=r.result,t=d.transaction([...d.objectStoreNames]);[...d.objectStoreNames].forEach(s=>{t.objectStore(s).getAll().onsuccess=e=>{db[s]=JSON.stringify(e.target.result.map(x=>({...x,blob:x.blob?x.blob.size:undefined})));};});t.oncomplete=()=>{d.close();res();};};});
 f.remove();return {ls,noms,db};});
(async()=>{
 const seul=process.env.ENVS,choix=Object.entries(ENV).filter(([n])=>!seul||seul.split(',').includes(n));
 await Promise.all(choix.map(async([nom,env])=>{const check=(ok,l,x)=>_check(ok,nom+' : '+l,x);
  const T=await start({...env,age:nom==='iPhone'});const {page}=T,w=ms=>page.waitForTimeout(ms),dehors=[];page.on('request',r=>{const u=r.url();if(/^https?:/.test(u)&&!u.startsWith('https://scanly.test/'))dehors.push(u);});
  const charge=()=>page.waitForFunction(()=>typeof books!=='undefined'&&EXEMPLE444.on&&document.querySelectorAll('#unit .book').length>=40,null,{timeout:20000});
  await T.open(APP,1200);
  if(nom==='iPhone'){check(await page.isVisible('#who342 [data-ouvrir444]'),'premier écran : l’exemple est proposé avant toute question');if(SHOT)await page.screenshot({path:SHOT+'_assistant.png'});
   await page.click('#who342 [data-ouvrir444]');}
  else{const r=await page.evaluate(()=>{const e=document.querySelector('#ess444'),p=document.querySelector('#welcome');e.scrollIntoView({block:'nearest'});const b=e.getBoundingClientRect(),q=p.getBoundingClientRect();return {h:b.height,ok:b.top>=q.top-1&&b.bottom<=q.bottom+1&&p.scrollWidth<=p.clientWidth+1};});
   check(r.ok&&r.h>=44,'accueil : bouton de l’exemple visible, 44 px au moins',JSON.stringify(r));if(SHOT)await page.screenshot({path:SHOT+'_accueil_'+nom+'.png'});await page.click('#ess444');}
  await charge();await w(1800);if(SHOT)await page.screenshot({path:SHOT+'_piece_'+nom+'.png'});
  const e=await page.evaluate(()=>({n:books.length,souhaits:books.filter(b=>b.wish).length,rev:books.filter(b=>reviewReasons18(b).length).length,who:!!document.querySelector('#who342'),bar:(()=>{const r=document.querySelector('#fin444').getBoundingClientRect();return r.width>0&&r.right<=innerWidth+1&&r.height>=40;})(),large:document.documentElement.scrollWidth<=innerWidth+1,h:document.querySelector('header').scrollWidth<=innerWidth+1}));
  check(e.n===48&&e.souhaits===3&&!e.who,'pièce remplie sans rien saisir',JSON.stringify(e));check(e.rev===0,'rien « à vérifier » dans l’exemple');check(e.bar&&e.large&&e.h,'« Commencer la mienne » entier dans l’en-tête');
  // ouvrir un livre, changer d'ambiance
  await page.evaluate(()=>openBook('ex-5'));await w(900);const fi=await page.evaluate(()=>document.querySelector('#dBody').textContent);check(/marées/.test(fi)&&/mer rapporte/.test(fi)&&/Elle choisit/.test(fi),'la fiche d’un livre est complète (résumé, citation)');
  if(SHOT)await page.screenshot({path:SHOT+'_fiche_'+nom+'.png'});await page.evaluate(()=>closeDrawer());await w(500);
  check(await page.evaluate(async()=>{const a=activeTheme(),k=Object.keys(THEMES).find(x=>x!==a);const c=cases[0];c.theme=k;await DB.put('cases',c);renderRoom();return activeTheme()===k;}),'l’ambiance change');
  if(SHOT)for(const v of ['cat','reads','dash']){await page.evaluate(v=>setView(v),v);await w(700);await page.screenshot({path:SHOT+`_${v}_${nom}.png`});}
  await page.evaluate(()=>setView('lib'));
  // ajouter / régler / sauvegarder : on propose la sienne
  for(const f of ['openAdd29','addManual','openSettings','backupNow','openScan','openAI','openBarcode','openRafale27','join346','openBackup']){await page.evaluate(f=>window.eval(f+'()'),f);const ok=await page.evaluate(()=>!!document.querySelector('#ask444')&&!document.querySelector('#modal.on')&&!document.querySelector('#drawer.on'));if(!ok)check(false,f+' arrêté dans l’exemple');if(SHOT&&f==='openAdd29')await page.screenshot({path:SHOT+'_ajout_'+nom+'.png'});await page.click('#ask444 [data-suite444]');}
  check(!await page.$('#ask444'),'ajout, réglages, sauvegarde et IA arrêtés ; « Continuer la visite » referme');
  const v=await vrais(page);check(!Object.keys(v.db).some(s=>v.db[s]!=='[]')&&!Object.values(v.ls).some(x=>/Orsène|ex-meuble/.test(x))&&!v.ls.scanly_case,'vrais rangements vides pendant l’exemple',v.noms.join());
  await page.click('#fin444');await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db&&!EXEMPLE444.on,null,{timeout:20000});await w(1500);
  const a=await vrais(page);check(!a.noms.some(n=>/exemple/.test(n))&&!('scanly_exemple444' in a.ls)&&await page.evaluate(()=>books.length===0&&!cases.length&&!Object.keys(sessionStorage).some(k=>/ex444|exemple/.test(k))),'effacé en un appui : plus aucune trace',a.noms.join());
  check(await page.isVisible(nom==='iPhone'?'#who342':'#welcome.on'),'puis on commence la sienne');
  check(dehors.length===0,'aucune demande hors du site',dehors.slice(0,3).join());check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}));

 if(!seul||seul.includes('vraie')){const check=_check;console.log('Bibliothèque existante, synchronisation active, adresse ?exemple');
 const T=await start(ENV.PC);const {page}=T,w=ms=>page.waitForTimeout(ms);let git=0;T.st.github=r=>{git++;return r.fulfill({status:404,contentType:'application/json',body:'{"message":"Not Found"}'});};await T.open(APP,500);
  await page.evaluate(async()=>{const c=await newCase('Vrai meuble',3);const g=document.createElement('canvas');g.width=20;g.height=30;await DB.putMany('books',[1,2,3].map(i=>newBook({id:'vrai'+i,title:'Vrai livre '+i,caseId:c.id,position:i,cover:g.toDataURL('image/png')})));
   localStorage.setItem('scanly_case',c.id);});await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length===3);await w(3500);
  await page.evaluate(()=>{for(const [k,v] of Object.entries({scanly_gh_owner:'moi',scanly_gh_repo:'scanly-data',scanly_gh_token:'ghp_secret',scanly_sync_auto:'1',scanly_sync_dirty:'0',scanly_txt336:'1',scanly_theme:'palais'}))localStorage.setItem(k,v);});
  const avant=await vrais(page);git=0;
  await page.goto('https://scanly.test/?exemple');await page.waitForFunction(()=>typeof books!=='undefined'&&EXEMPLE444.on&&books.length===48,null,{timeout:20000});await w(3000);
  const st=await page.evaluate(()=>({tok:SY.token||'',on:syncOn(),url:location.search,b:document.querySelector('#fin444').textContent,g:document.documentElement.className.includes('ts336-1')}));
  check(!st.tok&&!st.on&&git===0,'synchronisation coupée, clé invisible, GitHub jamais appelé',JSON.stringify(st)+' '+git);check(st.g&&st.b==='Quitter l’exemple'&&!st.url,'taille du texte reprise, bouton « Quitter l’exemple »');
  await page.evaluate(async()=>{await deleteBooks(['ex-1'],'x');const b=books.find(x=>x.id==='ex-2');b.title='Modifié';await saveBook(b);localStorage.setItem('scanly_theme','noel');localStorage.removeItem('scanly_gh_token');localStorage.clear();});await w(600);
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length===47,null,{timeout:20000});check(true,'recharger garde l’exemple');
  const net=await page.evaluate(()=>fetch('https://api.github.com/user').then(()=>'passé',()=>'bloqué'));check(net==='bloqué'&&git===0,'réseau extérieur bloqué',net);
  // « Tout effacer » demandé depuis l'exemple ne touche que l'exemple
  await page.evaluate(()=>localStorage.setItem('scanly_effacer377','1'));await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length===48,null,{timeout:20000});
  const pend=await vrais(page);const net1=o=>{const l={...o.ls};delete l.scanly_exemple444;delete l.scanly_run435;/* témoin que la vraie page retire en se fermant */return JSON.stringify([Object.keys(l).sort().map(k=>[k,l[k]]),o.db]);/* l’ordre des clés de localStorage n’est pas garanti par le navigateur : on compare toutes les clés et valeurs */};
  check(avant&&/Vrai livre 2/.test(avant.db.books)&&net1(avant)===net1(pend),'vraie bibliothèque identique, octet pour octet, pendant l’exemple');
  git=0;await page.evaluate(()=>{SY.auto=false;});await page.click('#fin444');await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db&&!EXEMPLE444.on&&books.length===3,null,{timeout:20000});await w(800);
  const ap=await vrais(page);check(ap.db.books===avant.db.books&&ap.ls.scanly_gh_token==='ghp_secret'&&ap.ls.scanly_theme==='palais'&&!ap.noms.some(n=>/exemple/.test(n)),'retour : mes livres, ma clé et mon ambiance sont là');
  // onglet fermé pendant l'exemple : ménage à une ouverture suivante, une fois passé 24 h
  await page.evaluate(()=>{localStorage.setItem('scanly_exemple444','1');return new Promise(r=>{const q=indexedDB.open('scanly__exemple',4);q.onsuccess=()=>{q.result.close();r();};});});await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length===3);await w(500);const m=await vrais(page);
  check(!m.noms.some(n=>/exemple/.test(n))&&!('scanly_exemple444' in m.ls),'exemple abandonné : ménage fait');
  // hors ligne : on reste où l'on est
  await T.ctx.route('**/livres-1.json',r=>r.abort());await page.evaluate(async()=>{for(const k of await caches.keys()){const c=await caches.open(k);for(const q of await c.keys())if(/livres-1/.test(q.url))await c.delete(q);}});await page.evaluate(()=>{toast=m=>{window._t=m;};ouvrir444();});await page.waitForFunction(()=>window._t,null,{timeout:15000}).catch(()=>{});check(await page.evaluate(()=>!EXEMPLE444.on&&/connexion/.test(window._t||'')),'sans réseau : message, rien ne change',await page.evaluate(()=>window._t||'aucun message'));
  await page.goto('https://scanly.test/?exemple');await page.waitForFunction(()=>typeof books!=='undefined'&&!EXEMPLE444.on&&books.length===3,null,{timeout:20000});check(true,'adresse ?exemple sans réseau : retour à ma bibliothèque');
  const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length,'aide à jour',h.join());check(await page.evaluate(()=>+VERSION>=4.47),'version ≥ 4.47');
  const err=T.errors;check(!err.length,'aucune erreur JavaScript',err.join(' | '));await T.close();}
 console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
