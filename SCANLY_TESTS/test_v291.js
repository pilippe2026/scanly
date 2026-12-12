// V2.91 : en sortant de n'importe quel outil (Tranche, Couverture, Notice), retour à la fiche ouvrage ; Échap ferme l'outil seulement.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
let run=async function(name,opt){
 console.log('— '+name);const touch=!!opt.ctxOpts?.hasTouch;
 const T=await start(opt);const {page}=T;const CORS={'access-control-allow-origin':'*'};
 T.st.mock={'generativelanguage.googleapis.com':(r,u)=>{if(/models$/.test(u.pathname))return r.fulfill({status:200,headers:CORS,contentType:'application/json',body:JSON.stringify({models:[{name:'models/gemini-2.5-flash',supportedGenerationMethods:['generateContent']}]})});
  const o={lu:"ARLESTON - MOURIER - Trolls de Troy - 8 - ROCH'N TROLL ATTITUDE",titre:"Roch'n Troll attitude",auteur:'Arleston & Mourier',serie:'Trolls de Troy',tome:8,editeur:'Soleil',type:'BD',confiance:1};
  return r.fulfill({status:200,headers:CORS,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify(o)}]}}]})});}};
 await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','AIzaTEST123456');localStorage.setItem('scanly_model','gemini-2.5-flash');const c=await newCase('Salon',2);const cv=document.createElement('canvas');cv.width=60;cv.height=400;const g=cv.getContext('2d');g.fillStyle='#844';g.fillRect(0,0,60,400);
  const cv2=document.createElement('canvas');cv2.width=300;cv2.height=450;cv2.getContext('2d').fillRect(0,0,300,450);
  await DB.putMany('books',[newBook({title:'Un',author:'A',isbn:'9782070368228',caseId:c.id,row:1,position:1,spineImg:cv.toDataURL(),cover:cv2.toDataURL('image/jpeg'),backCover:cv2.toDataURL('image/jpeg')}),newBook({title:'Deux',author:'B',caseId:c.id,row:1,position:2,spineImg:cv.toDataURL()})]);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>1);await page.waitForTimeout(900);
 await page.evaluate(()=>{window.confirm=()=>false;window.prompt=()=>null;});
 const tapXY=async(x,y)=>{if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);};
 const tap=async(sel)=>{const r=await page.evaluate(s=>{const el=$(s);if(!el)return null;if(el.closest('.z60-menu'))el.scrollIntoView({block:'nearest'});const e=el.getBoundingClientRect();return {x:e.left+e.width/2,y:e.top+e.height/2};},sel);if(r)await tapXY(r.x,r.y);return !!r;};
 const st=()=>page.evaluate(()=>({modal:$('#modal').classList.contains('on'),drawer:$('#drawer').classList.contains('on'),zoom:Z55.open,h2:$('#dBody h2')?.textContent}));
 const fiche=async()=>{await page.evaluate(()=>{try{closeModal()}catch(e){};try{closeZoom55()}catch(e){};NAV.list=books.slice().sort((a,b)=>a.position-b.position).map(b=>b.id);openBook(NAV.list[0],false,true);});await page.waitForTimeout(500);};
 const launch=async(grp,id)=>{await fiche();await tap('#b3v');await page.waitForTimeout(400);if(!await page.evaluate(()=>Z55.open)){await page.evaluate(()=>openZoom55());await page.waitForTimeout(300);}
   await tap(`#zoom55 .z60-tab[data-grp60="${grp}"]`);await page.waitForTimeout(250);const ok=await tap(`#zoom55 .z60-item[data-t58="${id}"]`);await page.waitForTimeout(900);return ok&&await page.evaluate(()=>$('#modal').classList.contains('on'));};
 const TOOLS=[['spine','bLoupe'],['spine','bQuad'],['spine','bStraight'],['spine','bSplit'],['spine','bZone'],['cover','bCoverOpen'],['cover','bBackOpen'],['notice','bScanIsbn'],['notice','bEdition'],['notice','bBnf'],['notice','bReco92']];
 const bad=[];
 for(const [g,id] of TOOLS){const on=await launch(g,id);if(!on){bad.push(id+':pas ouvert');continue;}
  const x=await tap('#modal.on [data-close]');if(!x)await page.evaluate(()=>closeModal());await page.waitForTimeout(1400);const s=await st();
  if(s.modal||!s.drawer||s.zoom)bad.push(id+':'+JSON.stringify(s));}
 check(!bad.length,'✕ de chaque outil (Tranche, Couverture, Notice) : retour à la fiche, pas au livre 3D',bad.join(' | '));
 // appui à côté de la fenêtre de l'outil
 await launch('cover','bCoverOpen');const p=await page.evaluate(()=>{const b=$('#modal.on .mbox, #mbox').getBoundingClientRect();const pts=[[4+ (b.left)/2,innerHeight/2],[innerWidth/2,b.top/2],[innerWidth/2,(b.bottom+innerHeight)/2]];for(const [x,y] of pts){if(x<3||y<3)continue;const e=document.elementFromPoint(x,y);if(e&&e.id==='modal')return {x,y};}return null;});
 if(p){await tapXY(p.x,p.y);await page.waitForTimeout(1400);const s=await st();check(!s.modal&&s.drawer&&!s.zoom,'appui à côté de l’outil : retour à la fiche',JSON.stringify(s));}
 else console.log('  (outil plein écran : pas de zone à côté)');
 // fiche mise à jour si l'outil a modifié le livre
 await launch('spine','bStraight');await page.evaluate(async()=>{const b=books.find(x=>x.id===NAV.cur);b.title='Titre changé par l’outil';await saveBook(b);});
 await tap('#modal.on [data-close]');await page.waitForTimeout(1400);let s=await st();check(s.drawer&&/Titre changé/.test(s.h2||''),'fiche redessinée à jour après l’outil',JSON.stringify(s));
 if(OUT)await page.screenshot({path:OUT+'/retour_fiche_'+name+'.png'});
 if(!touch){ await launch('spine','bLoupe');await page.keyboard.press('Escape');await page.waitForTimeout(1400);s=await st();check(!s.modal&&s.drawer&&!s.zoom,'Échap : ferme l’outil, la fiche reste',JSON.stringify(s));
  await page.keyboard.press('Escape');await page.waitForTimeout(500);s=await st();check(!s.drawer,'2e Échap : ferme la fiche',JSON.stringify(s));}
 // ‹ › dans le livre 3D inchangé
 await fiche();await page.evaluate(()=>openZoom55());await page.waitForTimeout(400);const id0=await page.evaluate(()=>NAV.cur);
 await page.evaluate(()=>{const b=$('#zoom55 [data-d63="1"]');b&&b.click();});await page.waitForTimeout(900);s=await st();const id1=await page.evaluate(()=>NAV.cur);
 check(s.zoom&&id1!==id0,'‹ › dans le livre 3D : reste dans le livre 3D (inchangé)',JSON.stringify(s));
 // proposition de l'IA dans le livre 3D
 const ia=async()=>{await page.evaluate(async()=>{const b=books.find(x=>x.position===1);Object.assign(b,{title:'Inconnu',author:'',series:'',volume:null,publisher:'',type:'Roman'});await saveBook(b);});
   await fiche();await page.evaluate(()=>$('#dBody').scrollTop=0);await tap('#b3v');await page.waitForTimeout(400);if(!await page.evaluate(()=>Z55.open)){await page.evaluate(()=>openZoom55());await page.waitForTimeout(300);}await tap('#zoom55 .z60-tab[data-grp60="spine"]');await page.waitForTimeout(250);await tap('#zoom55 .z60-item[data-t58="bIdent"]');
   await page.waitForFunction(()=>!!$('#zoom55 [data-z91="save"]'),null,{timeout:15000}).catch(()=>{});};
 const got=()=>page.evaluate(()=>{const b=books.find(x=>x.position===1);return {t:b.title,a:b.author,s:b.series,v:b.volume,p:b.publisher,ty:b.type};});
 const OKV=g=>g.t==="Roch'n Troll attitude"&&g.a==='Arleston & Mourier'&&g.s==='Trolls de Troy'&&g.v===8&&g.p==='Soleil'&&g.ty==='BD';
 await ia();if(OUT)await page.screenshot({path:OUT+'/ia_enregistrer_'+name+'.png'});
 check(await tap('#zoom55 [data-z91="save"]'),'proposition IA : bouton « Enregistrer »');await page.waitForTimeout(1500);
 let g=await got();s=await st();check(OKV(g)&&s.zoom&&s.drawer,'« Enregistrer » de la proposition : tout est enregistré, le livre 3D reste affiché',JSON.stringify({g,s}));
 check(/Enregistré/.test(await page.evaluate(()=>$('#toast').textContent)),'confirmation « ✓ Enregistré »');
 await ia();await page.evaluate(()=>{const s=$('#drawer #bSave');s.onclick=async()=>{};});   // enregistrement de la fiche bloqué
 await tap('#zoom55 [data-z91="save"]');await page.waitForTimeout(1500);g=await got();check(OKV(g),'enregistrement de la fiche bloqué : informations trouvées écrites quand même',JSON.stringify(g));
 await ia();await tap('#zoom55 [data-z63="fiche"]');await page.waitForTimeout(700);await tap('#drawer #bSave');await page.waitForTimeout(1200);g=await got();s=await st();
 check(OKV(g)&&s.drawer,'« Vérifier et enregistrer dans la fiche » puis Enregistrer : informations enregistrées',JSON.stringify({g,s}));
 const h=await page.evaluate(()=>{const all=themes51().flatMap(t=>t.topics||[]);const p=all.find(x=>x.k78);return {v:p&&p.v,old:all.some(t=>(t.steps||[]).some(s=>/revenez au livre 3D, sur la même face/.test(s.x||'')))};});
 check(h.v&&h.v.includes('2.91')&&!h.old,'aide mise à jour (plus de « retour au livre 3D »)',JSON.stringify(h));
 check(await page.evaluate(()=>steps41().some(s=>/revenez à la fiche/.test(s.x||''))),'visite guidée mise à jour');
 check(parseFloat(await page.evaluate(()=>VERSION))>=2.91,'version ≥ 2.91');
 await T.close();
};
(async()=>{
ONLY=process.env.ONLY;const R0=run;run=(n,o)=>!ONLY||ONLY.split(',').includes(n)?R0(n,o):null;
 await run('pc',{viewport:{width:1280,height:900}});
 await run('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:47,bottom:34}});
 await run('iphone_couche',{viewport:{width:844,height:390},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{left:47,right:47,bottom:21}});
 await run('ipad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:24,bottom:20}});
 console.log(failures()?'ÉCHECS : '+failures():'TOUT OK');process.exit(failures()?1:0);
})();
