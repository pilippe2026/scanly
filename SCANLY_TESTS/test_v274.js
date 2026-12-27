// V2.74 : lenteurs et blocages d'écran. Mesures sur 400 livres avec tranches et couvertures (iPhone, iPad, Mac, PC).
// Usage : node test_v274.js "<dossier SCANIBOOK>" [chemin des captures]
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const seed=async(page,N,th='salon')=>{await page.evaluate(async([N,th])=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_theme',th);
  const mk=(i,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=`hsl(${i*37%360},50%,40%)`;x.fillRect(0,0,w,h);for(let k=0;k<30;k++){x.fillStyle=`hsl(${(i*13+k*29)%360},60%,${30+k%40}%)`;x.fillRect((k*17+i)%w,(k*31)%h,8,12);}x.fillStyle='#fff';x.font='14px serif';x.fillText('L'+i,4,h/2);return c.toDataURL('image/jpeg',.8);};
  const cs=[];for(let k=0;k<3;k++)cs.push(await newCase('Meuble '+k,6));const L=[];
  for(let i=0;i<N;i++)L.push(newBook({title:'Livre '+i,author:'Auteur '+(i%60),series:i%5?'':'Série '+(i%20),volume:i%5?'':(1+i%9),genre:'G'+(i%9),caseId:cs[i%3].id,row:1+i%6,position:i,spineImg:mk(i,40,300),coverImg:i%2?mk(i+7,200,300):'',cover:i%3?'':mk(i+3,120,180)}));
  await DB.putMany('books',L);localStorage.setItem('scanly_case',cs[0].id);},[N,th]);
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0&&DB.db,null,{timeout:60000});await page.waitForTimeout(2500);};
const metrics=async cdp=>{const m=await cdp.send('Performance.getMetrics');const o={};m.metrics.forEach(x=>o[x.name]=x.value);return o;};
(async()=>{
 for(const [nom,vp,touch] of [['iPhone',{width:390,height:844},true],['iPad',{width:820,height:1180},true],['Mac',{width:1440,height:900},false],['PC',{width:1280,height:800},false]]){
  console.log(` Écran ${nom} ${vp.width}×${vp.height}`);
  const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{}});const {page}=T;
  if(!touch)await T.ctx.addInitScript(()=>Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8}));
  await T.open(APP,300);await seed(page,400,touch?'salon':'magie');
  const cdp=await page.context().newCDPSession(page);await cdp.send('Performance.enable');
  check(await page.evaluate(()=>VERSION)>='2.74','version 2.74 affichée');
  // 1. fiche ouverte : plus de recalcul de la pièce à chaque image (flèche ▼, bougies)
  await page.evaluate(()=>{const b=books.find(x=>x.caseId===curCase);openBook(b.id);});await page.waitForTimeout(1500);
  const pin=await page.evaluate(()=>{const p=$('#unit .pin49');return p?{anim:getComputedStyle(p).animationName,play:getComputedStyle(p).animationPlayState}:null;});
  check(pin&&pin.anim==='locpin74','fiche ouverte : la flèche ▼ bouge toujours au-dessus du livre sorti',JSON.stringify(pin));
  let a=await metrics(cdp);await page.waitForTimeout(3000);let b=await metrics(cdp);
  check(b.LayoutCount-a.LayoutCount<15,'fiche ouverte : la pièce n’est plus recalculée en continu (avant V2.74 : ~180 fois en 3 s)',b.LayoutCount-a.LayoutCount);
  if(OUT)await page.screenshot({path:`${OUT}_${nom}_fiche.png`});
  await page.evaluate(()=>closeDrawer());await page.waitForTimeout(800);
  if(!touch){const c=await page.evaluate(()=>{const c=$('#fx .fcandle');return c?getComputedStyle(c).animationName:'';});check(c==='bob74','univers Magie : les bougies flottent toujours (sans recalcul de la pièce)',c);
    a=await metrics(cdp);await page.waitForTimeout(2000);b=await metrics(cdp);check(b.LayoutCount-a.LayoutCount<10,'univers Magie : pièce immobile = aucun recalcul',b.LayoutCount-a.LayoutCount);}
  // 2. vues cachées : préparées seulement à l'ouverture, contenu identique
  const lz=await page.evaluate(()=>{const n0=document.getElementsByTagName('*').length;renderAll();const n1=document.getElementsByTagName('*').length;return {n0,n1,dirty:[...LAZY74.dirty].sort().join(','),rows:$$('#tlist tr[data-id]').length};});
  check(lz.dirty.includes('list')&&lz.dirty.includes('cat')&&lz.rows===0,'enregistrement : Catalogue, Liste, Séries… ne sont pas redessinés tant qu’ils sont cachés',JSON.stringify(lz));
  check(lz.n1<4000,'page légère : moins de 4 000 éléments (avant : ~13 000 pour 400 livres)',lz.n1);
  for(const v of ['cat','list','series','dash','review','wish']){
    const r=await page.evaluate(v=>{setView(v);const lazy=$('#v-'+v).innerHTML;LAZY74.off=true;try{window[LAZY74.views[v]]();}finally{LAZY74.off=false;}const ref=$('#v-'+v).innerHTML;return {same:lazy===ref,len:lazy.length,dirty:LAZY74.dirty.has(v)};},v);
    check(r.same&&r.len>50&&!r.dirty,`vue « ${v} » : dessinée dès son ouverture, identique à l’ancien rendu`,JSON.stringify(r));
  }
  const nl=await page.evaluate(()=>({rows:$$('#tlist tr[data-id]').length,vis:visible().length}));check(nl.rows===nl.vis&&nl.rows>300,'Liste : tous les livres présents',JSON.stringify(nl));
  // une vue affichée par un autre chemin (sans setView) se dessine aussi
  const mo=await page.evaluate(async()=>{setView('lib');const bk=books.find(x=>!x.series);bk.title='Titre changé 74';renderAll();$$('.view').forEach(s=>s.classList.toggle('on',s.id==='v-cat'));await new Promise(r=>setTimeout(r,50));const ok=$('#grid').textContent.includes('Titre changé 74');setView('lib');return ok;});
  check(mo,'vue ouverte par un autre chemin : dessinée aussitôt (filet de sécurité)');
  // 3. images : une image déjà rangée n'est pas réécrite, une nouvelle l'est, une image manquante est réécrite
  const im=await page.evaluate(async()=>{const w0=IMG74.written,s0=IMG74.skipped;const row=books.filter(b=>b.caseId===curCase&&b.row===1);row.forEach(b=>b.position++);await DB.putMany('books',row);
    const w1=IMG74.written,s1=IMG74.skipped;const c=document.createElement('canvas');c.width=30;c.height=200;const x=c.getContext('2d');x.fillStyle='#a33';x.fillRect(0,0,30,200);x.fillStyle='#ff0';x.fillRect(5,20,10,90);
    row[0].spineImg=c.toDataURL('image/jpeg',.9);await DB.put('books',row[0]);const w2=IMG74.written;
    const h=HASHOF.get(row[1].spineImg);await DB.tx('imgs','readwrite',t=>t.objectStore('imgs').delete(h));await DB.put('books',row[1]);
    const back=await DB.tx('imgs','readonly',t=>t.objectStore('imgs').get(h));
    IMGCACHE.clear();HASHOF.clear();const fresh=(await DB.all('books')).find(b=>b.id===row[0].id);
    return {n:row.length,w:w1-w0,s:s1-s0,newW:w2-w1,back:!!back,same:await imgData360(imgKey360(fresh,'spineImg'))===row[0].spineImg};});
  check(im.w===0&&im.s>=im.n,'déplacement d’une étagère : aucune image réécrite',JSON.stringify(im));
  check(im.newW===1&&im.same,'nouvelle tranche : enregistrée et relue à l’identique',JSON.stringify(im));
  check(im.back,'image absente de l’appareil : réécrite automatiquement (rien ne peut manquer)');
  // 4. démarrage : tranches affichées depuis l'image rangée (sans double conversion), images correctes
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(2500);
  // V4.35 : en économie, la pièce vue de loin montre un format intermédiaire (360 px, voir test_v435) ; en zoomant sur le livre, c'est la photo d'origine
  await page.evaluate(()=>zoomBook($('#unit .fr.ph').closest('.book').dataset.id));await page.waitForTimeout(1200);
  const sp=await page.evaluate(async()=>{const els=$$('#unit .fr.ph');const u=(els[0].style.background.match(/url\("?([^")]+)/)||[])[1]||'';const r=await fetch(u);const bl=await r.blob();
    const b=books.find(x=>x.id===els[0].closest('.book').dataset.id);const ref=await (await fetch(b.spineImg)).blob();
    const buf=async x=>new Uint8Array(await x.arrayBuffer()).join(',');return {n:els.length,blob:u.startsWith('blob:'),size:bl.size,same:await buf(bl)===await buf(ref),cached:IMG74.blob.size};});
  check(sp.n>50&&sp.blob&&sp.same,'tranches dans la pièce, zoom sur un livre : image d’origine, identique octet pour octet',JSON.stringify(sp));
  // 5. mode économie : faces cachées non créées ; qualité maximale : livres en volume
  const ec=await page.evaluate(async()=>{const eco=document.documentElement.classList.contains('eco52');const n1=$$('#unit .book>.sl').length;
    localStorage.setItem('scanly_perf52',eco?'full':'eco');applyPerf52();const n2=$$('#unit .book>.sl').length;const eco2=document.documentElement.classList.contains('eco52');
    localStorage.setItem('scanly_perf52','auto');applyPerf52();const n3=$$('#unit .book>.sl').length;return {eco,n1,n2,eco2,n3,books:$$('#unit .book').length};});
  check(ec.eco===touch,'réglage automatique inchangé ('+(touch?'économie':'qualité maximale')+')',JSON.stringify(ec));
  check(ec.eco?(ec.n1===0&&ec.n2===ec.books):(ec.n1===ec.books&&ec.n2===0),'faces cachées créées seulement en qualité maximale (bascule immédiate)',JSON.stringify(ec));
  check(ec.eco?ec.n3===0:ec.n3===ec.books,'retour en automatique : pièce redessinée correctement',JSON.stringify(ec));
  // 6. ↶ : un seul rendu de la pièce
  const un=await page.evaluate(async()=>{document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));const b=books.find(x=>x.caseId===curCase);const t0=b.title;b.title='Changé';await DB.put('books',b);renderAll();
    await new Promise(r=>setTimeout(r,900));let n=0;const o=renderRoom;renderRoom=function(){n++;return o.apply(this,arguments);};await undo();renderRoom=o;return {n,back:books.find(x=>x.id===b.id).title===t0};});
  check(un.back&&un.n===1,'↶ annule et ne redessine la pièce qu’une fois',JSON.stringify(un));
  // 7. temps mesurés (indicatifs) : processeur ralenti ×4 sur iPhone / iPad
  if(touch)await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  const tm=await page.evaluate(async()=>{const t=f=>{const a=performance.now();f();return Math.round(performance.now()-a);};
    const r={renderAll:t(()=>renderAll())};const b=books.find(x=>x.caseId===curCase);r.openBook=t(()=>openBook(b.id));await new Promise(x=>setTimeout(x,600));closeDrawer();await new Promise(x=>setTimeout(x,600));
    r.allCases=t(()=>{curCase=ALL;renderRoom(true);});curCase=cases[0].id;renderRoom(true);return r;});
  console.log('    temps (ms) :',JSON.stringify(tm));
  check(tm.renderAll<(touch?400:150),'enregistrement : rendu rapide',tm.renderAll);
  if(touch)await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
  // 8. traductions : en français rien n'est observé ; en anglais les nouveaux textes sont traduits ; retour au français
  const tr=await page.evaluate(async()=>{const w=()=>new Promise(r=>setTimeout(r,80));SCANLY_I18N.set('en');renderToolbar();await w();const en=$('#fAuthor option').textContent;
    SCANLY_I18N.set('fr');renderToolbar();await w();const fr=$('#fAuthor option').textContent;return {en,fr};});
  check(tr.en!=='Tous auteurs'&&tr.fr==='Tous auteurs','traductions : anglais toujours appliqué, retour au français correct',JSON.stringify(tr));
  // 9. aide et visite guidée
  const h=await page.evaluate(()=>{const t=themes51().flatMap(x=>x.topics).find(p=>p.s74);return t?{v:t.v,n:t.steps.length,ok:t.steps.some(s=>/V2\.74/.test(s.x))}:null;});
  check(h&&h.v.includes('2.74')&&h.ok,'aide : rubrique « Affichage de la pièce 3D » mise à jour (V2.74)',JSON.stringify(h));
  check(await page.evaluate(()=>themes51().flatMap(t=>t.topics).some(p=>p.steps.some(s=>/Économie/.test(s.x)))),'aide « ? » : mode Économie expliqué');
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
  await T.close();
 }
 console.log(failures()?`\n${failures()} échec(s)`:'\nTous les tests V2.74 sont passés.');process.exit(failures()?1:0);
})();
