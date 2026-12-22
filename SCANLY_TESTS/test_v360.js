// V3.60 : images à la demande — à l'ouverture seules les fiches sont lues ; rien n'est perdu (sauvegarde, restauration,
// synchronisation, ↶, livres validés, tranches dessinées) et aucune adresse « blob: » n'est jamais enregistrée.
const {start,check,failures}=require('./harness');const fakeGH=require('./fakegithub');const APP=process.argv[2];
const SEED=async n=>{const cv=document.createElement('canvas'),x=cv.getContext('2d');
  const im=(w,h,i)=>{cv.width=w;cv.height=h;for(let k=0;k<30;k++){x.fillStyle=`hsl(${(i*37+k*50)%360},60%,${20+k}%)`;x.fillRect((k*53)%w,(k*97+i)%h,w/2,h/5);}return cv.toDataURL('image/jpeg',.8);};
  const c=await newCase('Salon',4),c2=await newCase('Bureau',4);window.__im={};
  const L=[...Array(n)].map((_,i)=>newBook({id:'b'+i,title:'Livre '+String(i).padStart(3,'0'),author:'Auteur '+i,isbn:'',caseId:i<20?c.id:c2.id,row:1+i%4,position:i+1,addedAt:1e12,spineImg:im(60,500,i),cover:im(200,300,i+500),backCover:i%2?im(200,300,i+900):undefined}));
  L[1].spineGen321=fp321(L[1].spineImg);L[2].spineGen321='1:x';
  // validé avec une version antérieure : l'empreinte contenait la couverture entière
  L[0].reviewValidated=JSON.stringify([L[0].title,L[0].author,L[0].isbn,L[0].cover,undefined,L[0].series,L[0].volume,L[0].spineImg.length,0]);L[0].confidence=.3;
  const f=JSON.parse(L[0].reviewValidated);f[4]=.3;L[0].reviewValidated=JSON.stringify(f);
  // … et un livre sans couverture, validé lui aussi
  L[4].cover='';L[4].confidence=.3;L[4].reviewValidated=JSON.stringify([L[4].title,L[4].author,L[4].isbn,'',.3,L[4].series,L[4].volume,L[4].spineImg.length,0]);
  await DB.putMany('books',L);await DB.put('imports',{id:'imp1',date:Date.now(),count:1,photos:[im(300,200,3000)],hd:[im(900,600,3001)]});
  const m={};L.forEach(b=>['cover','spineImg','backCover'].forEach(k=>{if(b[k])m[b.id+k]=b[k];}));m.hd=(await DB.all('imports')).length;
  localStorage.setItem('scanly_case',c.id);localStorage.setItem('scanly_genre324','1');return m;};
const COUNT=()=>{const c=URL.createObjectURL,r=FileReader.prototype.readAsDataURL;window.__u=0;window.__r=0;URL.createObjectURL=function(){window.__u++;return c.apply(this,arguments);};FileReader.prototype.readAsDataURL=function(){window.__r++;return r.apply(this,arguments);};};
// toutes les images d'une fiche relue sont-elles identiques à l'origine ?
const SAME=async m=>{let bad=0;for(const b of await DB.all('books'))for(const k of ['cover','spineImg','backCover']){const o=m[b.id+k];if(o&&await imgData360(b[k])!==o)bad++;if(!o&&b[k])bad++;}return bad;};
const RAW=async()=>{let n=0;for(const s of ['books','cases','imports','trash'])n+=(JSON.stringify(await DB.allRaw(s)).match(/"blob:/g)||[]).length;return n;};
(async()=>{
 await Promise.all([['PC',{}],['iPhone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}}]].map(async([W,o])=>{
  const T=await start(o),{page}=T;await T.open(APP,300);const ok=(c,l,d)=>check(c,W+' : '+l,d);
  const m=await page.evaluate(SEED,120);await T.ctx.addInitScript(COUNT);
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length===120);await page.waitForTimeout(2500);
  const s=await page.evaluate(()=>({u:__u,r:__r}));ok(s.r===0&&s.u<=60,'ouverture : seules les images du meuble affiché sont chargées (285 rangées)',JSON.stringify(s));
  ok(await page.evaluate(()=>validated360(books.find(b=>b.id==='b0'))&&!reviewReasons18(books.find(b=>b.id==='b0')).length&&validated360(books.find(b=>b.id==='b4'))),'livres validés avant la V3.60 (avec et sans couverture) : restent validés');
  ok(await page.evaluate(async()=>{const g=i=>books.find(b=>b.id===i);return isGen321(g('b1'))&&await sure321(g('b1'))&&!isGen321(g('b2'))&&!isGen321(g('b3'));}),'tranche dessinée reconnue, photo jamais prise pour un dessin');
  // Catalogue : images à la demande, toutes visibles en défilant
  await page.evaluate(()=>{__u=0;setView('cat');});await page.waitForTimeout(1500);
  const c=await page.evaluate(()=>{const L=$$('#grid img.cover');return {n:L.length,src:L.filter(i=>i.getAttribute('src')).length,bad:L.filter(i=>{const r=i.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&!i.naturalWidth;}).length};});
  ok(c.n===119&&c.src<119&&c.src>9&&!c.bad,'Catalogue : les couvertures visibles sont là, les autres attendent',JSON.stringify(c));
  const all=await page.evaluate(async()=>{const L=$$('#grid img.cover');for(let i=0;i<L.length;i+=6){L[i].scrollIntoView();await new Promise(r=>setTimeout(r,60));}L[L.length-1].scrollIntoView();await new Promise(r=>setTimeout(r,500));return L.filter(i=>i.complete&&i.naturalWidth>0).length;});
  ok(all===119,'Catalogue : toutes les couvertures s’affichent en défilant',all);
  // fiche, modification, annulation après ménage
  await page.evaluate(()=>{setView('lib');openBook('b5');});await page.waitForTimeout(700);
  ok(await page.evaluate(()=>[...$$('#dBody img')].filter(i=>i.offsetWidth&&i.src).every(i=>i.naturalWidth>0)),'fiche : images affichées');
  await page.evaluate(()=>document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
  await page.evaluate(async()=>{const b=books.find(b=>b.id==='b5');b.title='Changé';await saveBook(b);const d=books.find(b=>b.id==='b7');d.cover='';await saveBook(d);await gcImgs26();});
  ok(await page.evaluate(async o=>{await undo();const b=books.find(b=>b.id==='b7');return await imgData360(b.cover)===o;},m['b7cover']).catch(e=>String(e))===true,'↶ : couverture retirée revenue, identique');
  ok(await page.evaluate(SAME,m)===0,'toutes les images relues à l’identique');
  // copie JSON d'une fiche (annulation d'une tranche, corbeille…) : références, jamais « blob: »
  await page.evaluate(async()=>{const b=books.find(b=>b.id==='b9');preserveSpine18(b);b.notes='x';await saveBook(b);await DB.put('trash',{id:'t1',book:JSON.parse(JSON.stringify(books.find(b=>b.id==='b11'))),deletedAt:Date.now()});});
  ok(await page.evaluate(RAW)===0,'aucune adresse « blob: » enregistrée');
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length===120);
  ok(await page.evaluate(async m=>{const p=books.find(b=>b.id==='b9').previousSpine18,t=(await DB.all('trash')).find(x=>x.id==='t1');return await imgData360(p.spineImg)===m.b9spineImg&&await imgData360(t.book.cover)===m.b11cover;},m),'après rechargement : tranche précédente et corbeille ont leurs images');
  // sauvegarde complète
  const bk=await page.evaluate(async m=>{let bl=null;window.showSaveFilePicker=async()=>({name:'x',createWritable:async()=>({write:async b=>{bl=b;},close:async()=>{}})});await backupNow();if(!bl)return 'pas de fichier';const s=await bl.text(),d=JSON.parse(s);
   return {n:d.books.length,bad:d.books.filter(b=>['cover','spineImg','backCover'].some(k=>m[b.id+k]&&b[k]!==m[b.id+k])).length,hd:/^data:image/.test(d.imports[0].hd[0]),blob:s.includes('"blob:'),tag:s.includes('"§img:')};},m);
  ok(bk.n===120&&!bk.bad&&bk.hd&&!bk.blob&&!bk.tag,'sauvegarde : toutes les images dans le fichier',JSON.stringify(bk));
  // image disparue de la mémoire du navigateur : relue toute seule
  ok(await page.evaluate(()=>themes51().some(t=>t.topics.some(p=>(p.v||[]).includes('3.60')))),'aide mise à jour (3.60)');
  ok(!T.errors.length,'aucune erreur',T.errors.join(' | '));await T.close();
 }));
 // synchronisation : les images partent et arrivent sur un appareil vide
 const gh=fakeGH();const A=await start(),B=await start({viewport:{width:390,height:844}});for(const T of [A,B]){T.st.github=gh;await T.open(APP,300);}
 const m=await A.page.evaluate(SEED,30);await A.page.reload();await A.page.waitForFunction(()=>typeof books!=='undefined'&&books.length===30);
 for(const [T,d] of [[A,'PC'],[B,'iPhone']])await T.page.evaluate(d=>{localStorage.setItem('scanly_gh_owner','moi');localStorage.setItem('scanly_gh_token','t');localStorage.setItem('scanly_sync_auto','0');localStorage.setItem('scanly_device',d);SY.branch=null;},d);
 const run=(T,f,a)=>T.page.evaluate(async([f,a])=>{await window[f](a);for(let i=0;i<200&&SY.busy;i++)await new Promise(r=>setTimeout(r,50));return SY.err||'';},[f,a]);
 const e1=await run(A,'syncPush',true),e2=await run(B,'syncPull');
 check(!e1&&!e2&&await B.page.evaluate(()=>books.length)===30&&await B.page.evaluate(SAME,m)===0,'synchro : images rangées envoyées puis reçues à l’identique',e1+e2);
 check(await B.page.evaluate(async()=>/^data:image/.test(await imgData360((await DB.all('imports'))[0].hd[0]))),'synchro : photo d’étagère reçue');
 check(await A.page.evaluate(RAW)+await B.page.evaluate(RAW)===0,'synchro : aucune adresse « blob: » enregistrée');
 await A.close();await B.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
