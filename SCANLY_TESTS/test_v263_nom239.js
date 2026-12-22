// V2.39 : SCANLY devient SCANIBOOK (nom affiché seulement ; données, clés et synchro inchangées).
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2];
(async()=>{
 const man=JSON.parse(fs.readFileSync(path.join(APP,'manifest.webmanifest'),'utf8'));
 check(man.name.startsWith('SCANIBOOK')&&man.short_name==='SCANIBOOK','manifeste : nom d\'installation SCANIBOOK',man.short_name);
 const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
 check(/apple-mobile-web-app-title" content="SCANIBOOK"/.test(html),'nom sous l\'icône iPhone / iPad : SCANIBOOK');
 for(const [nom,vp,touch] of [['iPhone',{width:390,height:844},true],['iPhone SE',{width:320,height:568},true],['PC',{width:1280,height:900},false]]){
  console.log(` Écran ${nom} ${vp.width}×${vp.height}`);
  const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{}});const {page}=T;await T.open(APP,800);
  // une bibliothèque existante (créée par SCANLY) est conservée
  await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',3);await DB.putMany('books',[newBook({title:'Mon livre',author:'A',caseId:c.id,row:1,position:1})]);localStorage.setItem('scanly_case',c.id);});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(900);
  const a=await page.evaluate(async()=>{const dbs=indexedDB.databases?(await indexedDB.databases()).map(d=>d.name):['scanly'];
   return {title:document.title,word:$('header .word')?.textContent,n:books.length,dbs,keys:Object.keys(localStorage).every(k=>!/^scanebook/.test(k)),
    vis:document.body.innerText,hw:document.querySelector('header').scrollWidth<=document.querySelector('header').clientWidth+1};});
  check(/^SCANIBOOK/.test(a.title)&&a.word.toUpperCase()==='SCANIBOOK','titre et en-tête : SCANIBOOK',a.title+' / '+a.word);
  check(a.n===1&&a.dbs.includes('scanly')&&!a.dbs.some(d=>/scanebook/i.test(d))&&a.keys,'bibliothèque conservée : même base « scanly », mêmes réglages',JSON.stringify(a.dbs));
  check(!/SCANLY/i.test(a.vis),'plus aucun « SCANLY » affiché');
  check(a.hw,'en-tête sans débordement');
  // textes des fenêtres principales
  const t=await page.evaluate(async()=>{const out=[];for(const f of [()=>openSettings(),()=>openScan()]){try{f();await new Promise(r=>setTimeout(r,500));out.push($('#mbox')?.innerText||'');closeModal();}catch(e){out.push('ERR '+e.message);}}return {txt:out.join(' | '),chat:chatHTML};});
  check(!/SCANLY|ERR /i.test(t.txt)&&/SCANIBOOK/.test(t.chat)&&!/SCANLY/.test(t.chat),'paramètres, scan, assistant : SCANIBOOK',(t.txt.match(/.{0,40}(SCANLY|ERR ).{0,40}/i)||[''])[0]);
  // sauvegarde : nouveau nom de fichier, format inchangé (lisible par les versions précédentes)
  const s=await page.evaluate(async()=>{let got=null;const o=saveFile;saveFile=async(name,data)=>{if(typeof data==='function')data=await data();/* V3.60 : contenu préparé après le choix de l'emplacement */got={name,app:JSON.parse(data).app};return 1;};try{await backupNow();}catch(e){got=got||{err:e.message};}saveFile=o;return got;});
  check(s&&/^scanibook_sauvegarde_/.test(s.name)&&s.app==='SCANLY','sauvegarde scanibook_sauvegarde_….json, format inchangé',JSON.stringify(s));
  if(!touch){await page.evaluate(()=>localStorage.setItem('scanly_language','ko'));await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(900);
   const k=await page.evaluate(async()=>{openSettings();await new Promise(r=>setTimeout(r,300));const x=document.body.innerText;closeModal();return x;});
   check(!/SCANLY/i.test(k)&&/SCANIBOOK/.test(k),'coréen : SCANIBOOK');await page.evaluate(()=>localStorage.setItem('scanly_language','fr'));}
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
  await T.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
