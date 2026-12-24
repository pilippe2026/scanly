// V3.74 « Tests fiables » : les vrais défauts que cachaient les échecs ignorés.
const fs=require('fs'),path=require('path');const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{
 const connus=JSON.parse(fs.readFileSync(path.join(__dirname,'echecs_connus.json'),'utf8'));
 check(Object.keys(connus).every(k=>k==='test_v259.js'),'liste des échecs ignorés vidée (sauf la mesure de penché de test_v259, sans objet en CI)',Object.keys(connus).join());
 for(const [nom,vp,touch] of [['iPhone couché',{width:844,height:390},true],['iPhone',{width:390,height:844},true],['Mac',{width:1440,height:900},false]]){
  console.log(' '+nom);const T=await start({viewport:vp,ctxOpts:touch?{isMobile:true,hasTouch:true}:{}});const {page}=T,w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
  await T.ctx.addInitScript(()=>{for(const k of ['scanly_zoomtip29','scanly_read327'])localStorage.setItem(k,'1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_auto84','0');});await T.open(APP,400);
  await ev(async()=>{const c=await newCase('Salon',3);localStorage.setItem('scanly_case',c.id);localStorage.setItem('scanly_key','k');await DB.putMany('books',[1,2,3,4].map(i=>newBook({title:'Livre '+i,author:'A'+i,caseId:c.id,row:1,position:i,scanConfidence:i===1?.4:1,cover:'https://exemple.invalid/'+i+'.jpg'})));});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length===4&&document.querySelector('#unit .book'),null,{timeout:20000});await w(700);
  const box=s=>ev(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return {w:r.width,in:r.width>0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight+1};},s);
  const u=await box('#bUndo'),d=await box('#bRedo'),cb=await box('#camBar');check(u.in&&d.in&&cb.in,'↶ et ↷ visibles dans la barre de la pièce',JSON.stringify([u,d,cb]));
  // alerte validée : l'enregistrement de la couverture sur l'appareil ne la fait pas revenir ; une couverture perdue, oui
  const v=await ev(()=>{const b=books.find(x=>x.title==='Livre 1'),R=()=>{reviewCache18.clear();return reviewReasons18(b).length;};const o=[R()];b.reviewValidated=reviewFingerprint18(b);o.push(R());const c=b.cover;b.cover='data:image/png;base64,'+'A'.repeat(200);o.push(R());b.cover=null;o.push(R());b.cover=c;b.title='Autre';o.push(R());b.title='Livre 1';b.reviewValidated=null;R();return o;});
  check(v[0]>0&&v[1]===0&&v[2]===0&&v[3]>0&&v[4]>0,'alerte validée : ne revient que si le livre change vraiment',v.join());
  // proposition appliquée puis ↶ pendant la recherche en arrière-plan : elle ne remet pas le titre ; sans ↶, elle complète la fiche
  const pr=await ev(async()=>{const at=ms=>new Promise(r=>setTimeout(r,ms)),e0=enrich,o=[];enrich=async b=>{await at(900);b.publisher='Éditeur trouvé';b.title=b.title+'';return b;};
   const b=books.find(x=>x.title==='Livre 2');b.title='';b.unknown=true;b.ai84={at:1,conf:.5,trust:false,titre:'Le Horla',auteur:'Maupassant'};await DB.put('books',b);reviewCache18.clear();
   for(const annule of [true,false]){reviewCache18.clear();setView('review');renderReviewQueue18();openReviewBook18(b.id);await at(500);document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));$('#rev96 [data-r96="apply"]').click();await at(400);o.push(b.title);
    if(annule){await undo();await at(1100);const d=(await DB.all('books')).find(x=>x.id===b.id);o.push([b.title,b.unknown,b.publisher||'',d.title,d.publisher||'']);}else{await at(1100);o.push([b.title,b.publisher]);}}
   enrich=e0;closeDrawer();await at(400);setView('lib');return o;});
  check(pr[0]==='Le Horla'&&JSON.stringify(pr[1])==='["",true,"","",""]'&&JSON.stringify(pr[3])==='["Le Horla","Éditeur trouvé"]','↶ pendant la recherche automatique : la fiche reste annulée',JSON.stringify(pr));
  // aide : la bonne cible, puis retour à l'état de départ
  const sujet=async t=>{await ev(()=>{if(!$('#help51.on'))$('#hHelp41').click();});await ev(t=>{const T=themes51();for(const th of T){const i=th.topics.findIndex(p=>p.t===t);if(i>=0)return startTopic51(th.k+'.'+i);}throw Error('sujet absent : '+t);},t);await page.waitForFunction(()=>TUTO41.pret===TUTO41.tok,null,{timeout:8000});await w(450);
   return ev(()=>{const s=TUTO41.steps[TUTO41.i],e=vis41(s.sel),h=$('.t41-hole').getBoundingClientRect(),r=e&&e.getBoundingClientRect(),n=$('#t41B').getBoundingClientRect();return {id:e&&e.id,halo:!!r&&h.width>0&&h.left<r.right&&h.right>r.left&&h.top<r.bottom&&h.bottom>r.top,suiv:n.top>=0&&n.bottom<=innerHeight};});};
  const fin=async()=>{for(let i=0;i<9&&await ev(()=>!!$('#tuto41.on'));i++){await ev(()=>$('#t41B').click());await page.waitForFunction(()=>!$('#tuto41.on')||TUTO41.pret===TUTO41.tok,null,{timeout:8000});await w(150);}await w(350);return ev(()=>({v:$('.view.on').id,m:$('#modal').classList.contains('on'),d:$('#drawer').classList.contains('on'),f:localStorage.getItem('scanly_fiche312')||'simple'}));};
  const ok=r=>r.v==='v-lib'&&!r.m&&!r.d&&r.f==='simple';
  let s=await sujet('Importer des photos'),f=await fin();check(s.id==='ad29Imp'&&s.halo&&s.suiv&&ok(f),'aide « Importer des photos » : fenêtre Ajouter ouverte, puis refermée',JSON.stringify([s,f]));
  s=await sujet('Genres du livre');f=await fin();check(s.id==='eGenre'&&s.halo&&s.suiv&&ok(f),'aide « Genres du livre » : liste montrée, « fiche simple » conservée',JSON.stringify([s,f]));
  s=await sujet('Prochaine lecture et résumé à voix haute');f=await fin();check(s.halo&&s.suiv&&ok(f),'aide des lectures : retour à la pièce 3D',JSON.stringify([s,f]));
  s=await sujet('Barre du bas de la pièce');f=await fin();check(s.id==='camBar'&&s.halo&&ok(f)&&await ev(()=>themes51().flatMap(t=>t.topics).some(p=>(p.v||[]).includes('3.74'))),'aide à jour (barre du bas)',JSON.stringify([s,f]));
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.log('✘ PLANTAGE',e);process.exit(1);});
