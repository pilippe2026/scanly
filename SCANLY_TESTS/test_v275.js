// V2.75 : couvertures Internet enregistrées sur l'appareil (sites simulés : l'un autorise la copie, l'autre non).
// Usage : node test_v275.js "<dossier SCANIBOOK>"
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{
 for(const [nom,vp,touch] of [['iPhone',{width:390,height:844},true],['Mac',{width:1440,height:900},false]]){
  console.log(` Écran ${nom}`);
  const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{}});const {page,st}=T;
  await T.open(APP,300);
  // images servies par les « sites » simulés
  const imgs=await page.evaluate(()=>{const mk=(w,h,i,noise)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=`hsl(${i*47%360},55%,45%)`;x.fillRect(0,0,w,h);
      if(noise){const d=x.getImageData(0,0,w,h);for(let k=0;k<d.data.length;k+=4){d.data[k]=(k*7+i)%255;d.data[k+1]=(k*13)%255;}x.putImageData(d,0,0);}x.fillStyle='#fff';x.font='20px serif';x.fillText('Couv '+i,10,40);return c.toDataURL('image/jpeg',.9).split(',')[1];};
    const o={};for(let i=0;i<12;i++)o['s'+i]=mk(128,196,i,false);o.big=mk(900,1350,99,true);o.blank=mk(1,1,0,false);return o;});
  const hits={ol:0,gb:0};let blockAll=false;
  st.mock={'covers.openlibrary.org':(r,u)=>{if(blockAll)return r.abort();hits.ol++;const k=u.pathname.split('/').pop().replace('.jpg','');const b=imgs[k];if(!b)return r.fulfill({status:404,body:''});return r.fulfill({status:200,body:Buffer.from(b,'base64'),contentType:'image/jpeg',headers:{'access-control-allow-origin':'*'}});},
           'books.google.com':(r)=>{hits.gb++;return r.abort('accessdenied');}}; // site qui refuse la copie (dans un vrai navigateur : erreur CORS = même échec de fetch)
  await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',4);const L=[];
    for(let i=0;i<12;i++)L.push(newBook({title:'Livre '+i,author:'A',caseId:c.id,row:1+i%4,position:i,cover:`https://covers.openlibrary.org/b/id/s${i}.jpg`}));
    L.push(newBook({title:'Grand',caseId:c.id,row:1,position:20,cover:'https://covers.openlibrary.org/b/id/big.jpg'}));
    L.push(newBook({title:'Vide',caseId:c.id,row:1,position:21,cover:'https://covers.openlibrary.org/b/id/blank.jpg'}));
    for(let i=0;i<3;i++)L.push(newBook({title:'Google '+i,caseId:c.id,row:2,position:30+i,cover:'https://books.google.com/books/content?id=x'+i+'&printsec=frontcover&img=1&zoom=1'}));
    // deux tomes d'une série avec la même image (doublon de couverture à repérer)
    L.push(newBook({title:'Série T1',series:'Série',volume:1,caseId:c.id,row:3,position:40,cover:'https://covers.openlibrary.org/b/id/s3.jpg'}));
    L.push(newBook({title:'Série T2',series:'Série',volume:2,caseId:c.id,row:3,position:41,cover:'https://covers.openlibrary.org/b/id/s3.jpg'}));
    L.push(newBook({title:'Sans couverture',caseId:c.id,row:4,position:50}));
    await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0&&typeof COV75!=='undefined');
  // un livre validé dans « À vérifier » doit le rester
  await page.evaluate(async()=>{const b=books.find(x=>x.title==='Livre 5');b.reviewValidated=reviewFingerprint18(b);await DB.put('books',b);});
  const und0=await page.evaluate(()=>J70.J.undo.length);
  const t0=Date.now();
  await page.evaluate(()=>{window.__lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push(e.duration))).observe({entryTypes:['longtask']});});
  await page.waitForFunction(()=>!COV75.busy&&COV75.todo().length===0&&COV75.done>0,null,{timeout:90000}).catch(()=>{});
  const r=await page.evaluate(async()=>{const loc=books.filter(b=>b.coverUrl75&&isDataImg(b.cover));const web=books.filter(b=>/^https?:/.test(b.cover||''));
    const big=books.find(b=>b.title==='Grand');const bi=await srcToImg(big.cover);const s1=books.find(b=>b.title==='Livre 1');
    const v5=books.find(b=>b.title==='Livre 5');
    return {loc:loc.length,web:web.length,webHosts:[...new Set(web.map(b=>new URL(b.cover).host))],bigH:bi.naturalHeight,bigW:bi.naturalWidth,bigKB:Math.round(big.cover.length*3/4/1024),
      s1:s1.cover.split(',')[1],ck:ckey(s1.cover)===s1.coverUrl75,shared:sharedCovers().has(ckey(books.find(b=>b.title==='Série T1').cover)),
      valid:!reviewReasons18(v5).length&&validated360(v5),undo:J70.J.undo.length,fails:Object.keys(JSON.parse(localStorage.getItem('scanly_cov75fail')||'{}')).length,lt:Math.max(0,...__lt)};});
  console.log('    durée',Date.now()-t0,'ms',JSON.stringify({...r,s1:undefined}));
  check(r.loc===15,'15 couvertures du site autorisé enregistrées sur l’appareil',r.loc);
  check(r.web===4&&r.webHosts.includes('books.google.com'),'site qui refuse la copie et image vide : adresse internet gardée (comme avant)',JSON.stringify(r.webHosts)+' '+r.web);
  check(r.s1===imgs.s1,'couverture légère gardée telle quelle (aucune perte de qualité)');
  check(r.bigH===480&&r.bigW===320&&r.bigKB<200,'grande couverture réduite à 480 px de haut',`${r.bigW}×${r.bigH}, ${r.bigKB} Ko`);
  check(r.ck,'la couverture enregistrée garde son adresse d’origine (comparaisons, revérification)');
  check(r.shared,'même couverture sur 2 tomes : toujours repérée');
  check(r.valid,'livre validé dans « À vérifier » : reste validé');
  check(r.undo===und0,'aucune étape ajoutée à l’historique ↶',`${und0} → ${r.undo}`);
  check(r.fails===4,'échecs notés pour réessayer plus tard (pas à chaque démarrage)',r.fails);
  check(r.lt<250,'aucun blocage pendant l’enregistrement en arrière-plan',Math.round(r.lt)+' ms max');
  // pas de nouvel essai immédiat des échecs
  const before=hits.gb;await page.evaluate(()=>COV75.run());await page.waitForTimeout(1500);check(hits.gb===before,'site qui refuse : pas de nouvel essai avant 3 jours');
  // sites en panne : les couvertures enregistrées s'affichent quand même
  blockAll=true;await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(1500);
  await page.evaluate(()=>setView('cat'));await page.waitForTimeout(800);
  for(const im of await page.$$('#grid img.cover'))await im.scrollIntoViewIfNeeded();await page.waitForTimeout(700); // les couvertures se chargent à l'approche de l'écran
  const sh=await page.evaluate(()=>{const im=$$('#grid img.cover');return {n:im.length,ok:im.filter(i=>i.complete&&i.naturalWidth>0&&/^(data|blob):/.test(i.src)).length};});
  check(sh.ok===sh.n&&sh.n>=14,'sites en panne : les couvertures enregistrées s’affichent (toutes celles du Catalogue)',JSON.stringify(sh));
  const p=await page.evaluate(async()=>{setView('lib');openSettings();await new Promise(r=>setTimeout(r,300));const e=$('#pCov75');return e?e.textContent:'';});
  check(/15/.test(p)&&/4/.test(p),'Paramètres : compteur des couvertures enregistrées',p);
  await page.evaluate(()=>closeModal());
  const h=await page.evaluate(()=>{const t=themes51().flatMap(x=>x.topics).find(p=>p.s75);return t?{v:t.v,ok:t.steps.some(s=>/V2\.75/.test(s.x))}:null;});
  check(h&&h.v.includes('2.75')&&h.ok,'aide : « Couvertures automatiques » mise à jour (V2.75)',JSON.stringify(h));
  check(/sans connexion/.test(await page.evaluate(()=>steps41().find(s=>s.t==='Ajouter des livres')?.x||'')),'visite guidée mise à jour');
  check(await page.evaluate(()=>VERSION)>='2.75','version 2.75');
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
  await T.close();
 }
 console.log(failures()?`\n${failures()} échec(s)`:'\nTous les tests V2.75 sont passés.');process.exit(failures()?1:0);
})();
