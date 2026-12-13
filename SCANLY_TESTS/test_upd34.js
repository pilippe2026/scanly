// V2.34 : mettre à jour une étagère d'après une nouvelle photo (nouveaux, déplacés, absents). Reconnaissance simulée.
const {start,check,failures}=require('./harness');const path=require('path');const APP=process.argv[2];
const FX=process.argv[3]||path.join(__dirname,'fixtures_v233');
(async()=>{for(const [nom,vp,touch] of [['iPhone',{width:390,height:844},true],['PC',{width:1280,height:900},false]]){
 console.log(` Écran ${nom} ${vp.width}×${vp.height}`);
 const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{}});const {page}=T;await T.open(APP,800);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','test');
  const c=await newCase('Salon',3),o=await newCase('Bureau',2);
  const mk=(t,row,p,extra)=>newBook({title:t,author:'Auteur '+t,caseId:c.id,row,position:p,...extra});
  const L=[mk('Alpha',1,1),mk('Bravo',1,2),mk('Charlie',1,3),mk('Delta',1,4),mk('Echo',2,1),mk('Foxtrot',2,2),mk('Golf',2,3),mk('Hôtel',3,1),newBook({title:'Juliett',author:'Auteur Juliett',caseId:o.id,row:1,position:1})];
  await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(900);
 await page.evaluate(()=>{checkPhotos18=async()=>true;
  // la photo montre : étagère 1 = Alpha, Charlie, Bravo, Nouveau, Delta ; étagère 2 = Echo, Golf, Juliett (venu du Bureau), un dos illisible. Foxtrot est absent.
  const R=[[1,'Alpha'],[1,'Charlie'],[1,'Bravo'],[1,'Le Nouveau'],[1,'Delta'],[2,'Echo'],[2,'Golf'],[2,'Juliett'],[2,null]];const pos={};
  recognize=async()=>({list:R.map(([r,t],i)=>{pos[r]=(pos[r]||0)+1;return {titre:t,illisible:!t,auteur:t?'Auteur '+t:null,rangee:r,position:pos[r],confiance:.9,image:0,boite:[r===1?50:520,40+i*90,r===1?450:950,110+i*90]};})});});
 // accès depuis le menu Ajouter (iPhone) ou le menu Outils (PC)
 if(touch){await page.click('#tabs29 [data-tab=add]');await page.click('#ad34Upd');}
 else{await page.evaluate(()=>{const d=[...$$('#camBar .ddw')].find(w=>w.querySelector('#upd34Btn'));d.classList.add('open');});await page.click('#upd34Btn');}
 check(await page.evaluate(()=>!!$('#u34Case')&&cases.find(c=>c.id===$('#u34Case').value).name==='Salon'),'fenêtre ouverte sur le meuble affiché');
 await page.setInputFiles('#u34File',path.join(FX,'photo_liste.jpg'));await page.waitForFunction(()=>!$('#u34Go').disabled);
 await page.click('#u34Go');await page.waitForSelector('#u34Res .u34-sum',{timeout:15000});
 const res=await page.evaluate(()=>{const R=UPD34.res;return {ok:R.ok.map(d=>d.match.title),mv:R.moved.map(d=>d.match.title),nw:R.fresh.map(d=>d.title||'?'),ab:R.absent.map(b=>b.title),
   chk:$$('#u34Res [data-u34new]').map(c=>c.checked),w:Math.round($('#mbox').getBoundingClientRect().width),W:innerWidth,sw:document.querySelector('#mbox .mbody').scrollWidth<=document.querySelector('#mbox .mbody').clientWidth+1};});
 check(res.mv.length===2&&res.mv.includes('Juliett')&&(res.mv.includes('Bravo')||res.mv.includes('Charlie')),'déplacés : un seul livre interverti + celui venu d\'un autre meuble',JSON.stringify(res.mv));
 check(JSON.stringify(res.nw)==='["Le Nouveau","?"]'&&JSON.stringify(res.chk)==='[true,false]','nouveaux : titre lu coché, dos illisible décoché',JSON.stringify(res));
 check(JSON.stringify(res.ab)==='["Foxtrot"]','absent : Foxtrot (Hôtel, sur une étagère non photographiée, n\'est pas compté)',JSON.stringify(res.ab));
 check(res.w<=res.W&&res.sw,'fenêtre sans débordement',JSON.stringify(res));
 // on saisit le titre du dos illisible et on retire Foxtrot du meuble
 // V2.35 : mauvaise étagère choisie -> corrigée dans le résultat, sans relire la photo
 await page.fill('#u34Row2','2');await page.dispatchEvent('#u34Row2','change');await page.waitForTimeout(200);
 const rt=await page.evaluate(()=>({rows:UPD34.res.rows,ab:UPD34.res.absent.map(b=>b.title),txt:$('.u34-target').innerText}));
 check(JSON.stringify(rt.rows)==='[2,3]'&&rt.ab.includes('Hôtel')&&/à 3/.test(rt.txt),'étagère corrigée dans le résultat : comparaison refaite (étagères 2 à 3)',JSON.stringify(rt));
 await page.fill('#u34Row2','1');await page.dispatchEvent('#u34Row2','change');await page.waitForTimeout(200);
 check(await page.evaluate(()=>JSON.stringify(UPD34.res.rows)==='[1,2]'&&UPD34.res.moved.length===2),'retour aux étagères 1 à 2');
 await page.fill('[data-u34t="1"]','Inconnu lu');await page.check('[data-u34abs="0"]');
 page.on('dialog',d=>d.accept().catch(()=>{}));await page.click('#u34Apply');await page.waitForTimeout(900);
 const fin=await page.evaluate(async()=>{const c=cases.find(x=>x.name==='Salon'),L=await DB.all('books'),row=r=>L.filter(b=>b.caseId===c.id&&b.row===r).sort((a,b)=>a.position-b.position).map(b=>b.title);
   const f=L.find(b=>b.title==='Foxtrot'),n=L.find(b=>b.title==='Le Nouveau');return {r1:row(1),r2:row(2),r3:row(3),fox:f.caseId,nw:n&&{img:!!n.spineImg,src:!!n.srcRef,orig:!!n.orig},n:L.length,open:$('#modal').classList.contains('on')};});
 check(JSON.stringify(fin.r1)==='["Alpha","Charlie","Bravo","Le Nouveau","Delta"]','étagère 1 rangée comme sur la photo, nouveau livre à sa place',JSON.stringify(fin.r1));
 check(JSON.stringify(fin.r2)==='["Echo","Golf","Juliett","Inconnu lu"]','étagère 2 : livre venu du Bureau rangé, titre saisi ajouté',JSON.stringify(fin.r2));
 check(fin.fox===null&&JSON.stringify(fin.r3)==='["Hôtel"]','Foxtrot retiré du meuble (toujours dans la bibliothèque), étagère 3 intacte',JSON.stringify(fin));
 check(fin.n===11&&fin.nw&&fin.nw.img&&fin.nw.src&&fin.nw.orig,'nouveaux livres avec tranche et photo d\'origine, aucun livre supprimé',JSON.stringify(fin));
 // V2.35 : ↶ annule toute la mise à jour (places et livres ajoutés), ↷ la rétablit
 const snap=async()=>page.evaluate(async()=>{const L=await DB.all('books');return {n:L.length,r1:L.filter(b=>b.caseId===curCase&&b.row===1).sort((a,b)=>a.position-b.position).map(b=>b.title).join(','),fox:!!L.find(b=>b.title==='Foxtrot').caseId};});
 await page.evaluate(()=>undo());await page.waitForTimeout(400);let u=await snap();
 check(u.n===9&&u.r1==='Alpha,Bravo,Charlie,Delta'&&u.fox,'↶ annule la mise à jour : livres ajoutés retirés, places d\'origine',JSON.stringify(u));
 await page.evaluate(()=>redo());await page.waitForTimeout(400);u=await snap();
 check(u.n===11&&u.r1==='Alpha,Charlie,Bravo,Le Nouveau,Delta'&&!u.fox,'↷ rétablit la mise à jour',JSON.stringify(u));
 await page.evaluate(()=>undo());await page.waitForTimeout(400);u=await snap();check(u.n===9,'↶ de nouveau',JSON.stringify(u));
 await page.evaluate(()=>redo());await page.waitForTimeout(400);
 check(await page.evaluate(async()=>{const db=await safetyDB18();return new Promise(r=>{const q=db.transaction('points').objectStore('points').getAll();q.onsuccess=()=>r(q.result.some(p=>p.label==="Avant mise à jour d'une étagère"));});}),'point de restauration « Avant mise à jour d\'une étagère » créé');
 // V2.35 : les livres de la dernière mise à jour se sélectionnent en un geste, puis changent d'étagère ensemble
 await page.evaluate(()=>{CAM.sel=true;renderRoom();});await page.waitForSelector('#selUpd35');await page.click('#selUpd35');
 const sel=await page.evaluate(()=>SEL.size);check(sel>=4,'« Dernière mise à jour » sélectionne les livres concernés',String(sel));
 await page.evaluate(()=>{$('#selRow').value='3';});await page.click('#selGo');await page.waitForTimeout(500);
 const mv=await page.evaluate(async()=>{const L=await DB.all('books');return L.filter(b=>b.caseId===curCase&&b.row===3).map(b=>b.title);});
 check(mv.includes('Le Nouveau')&&mv.includes('Juliett')&&mv.includes('Hôtel'),'déplacés ensemble vers l\'étagère 3',JSON.stringify(mv));
 await page.evaluate(()=>{CAM.sel=false;SEL.clear();renderRoom();});
 // second passage sans changement : tout est à jour
 await page.evaluate(()=>{const pos={};recognize=async()=>({list:books.filter(b=>b.caseId===curCase&&b.row<=2).sort((a,b)=>a.row-b.row||a.position-b.position).map((b,i)=>{pos[b.row]=(pos[b.row]||0)+1;return {titre:b.title,auteur:b.author,rangee:b.row,position:pos[b.row],confiance:.9,image:0,boite:[100,40+i*60,400,90+i*60]};})});openShelfUpdate34();});
 await page.setInputFiles('#u34File',path.join(FX,'photo_liste.jpg'));await page.waitForFunction(()=>!$('#u34Go').disabled);await page.click('#u34Go');await page.waitForSelector('#u34Res .u34-sum');
 check(await page.evaluate(()=>/Tout est déjà à jour/.test($('#u34Res').innerText)),'photo identique : « Tout est déjà à jour »');
 if(!touch){await page.evaluate(()=>{closeModal();localStorage.setItem('scanly_language','ko');});await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(800);
  await page.evaluate(()=>{checkPhotos18=async()=>true;const n=books.find(b=>b.title==='Delta');recognize=async()=>({list:[{titre:'Zoulou',auteur:'Z',rangee:1,position:1,confiance:.5,image:0,boite:[50,40,450,110]}]});openShelfUpdate34();});
  await page.setInputFiles('#u34File',path.join(FX,'photo_liste.jpg'));await page.waitForFunction(()=>!$('#u34Go').disabled);await page.click('#u34Go');await page.waitForSelector('#u34Res .u34-sum');await page.waitForTimeout(400);
  const ko=await page.evaluate(()=>$('#mbox').innerText);
  check(/선반 업데이트/.test(ko)&&/새 책/.test(ko)&&/사진에 없는 책/.test(ko)&&!/étagère|Nouveaux|Absents|Appliquer|déplacé|à vérifier|ét\. /.test(ko),'fenêtre traduite (coréen)',ko.replace(/\n/g,' ~ ').slice(0,600));
  await page.evaluate(()=>localStorage.setItem('scanly_language','fr'));}
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
