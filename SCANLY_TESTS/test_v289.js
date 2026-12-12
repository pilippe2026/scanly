// V2.89 : « Enregistrer » laisse la fiche ouverte ; on la ferme avec ✕, « ‹ Retour » ou en touchant à côté (proposition d'enregistrer si modifié).
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
let run=async function(name,opt){
 console.log('— '+name);const touch=!!opt.ctxOpts?.hasTouch;
 const T=await start(opt);const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',2);
  await DB.putMany('books',[newBook({title:'Premier livre',author:'A',caseId:c.id,row:1,position:1}),newBook({title:'Deuxième livre',author:'B',caseId:c.id,row:1,position:2}),newBook({title:'Troisième livre',author:'C',caseId:c.id,row:1,position:3})]);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>2);await page.waitForTimeout(900);
 await page.evaluate(()=>{window.__dlg=[];window.__ans=true;window.confirm=m=>{__dlg.push(m);return window.__ans;};});const dlg=()=>page.evaluate(()=>__dlg);
 const tapXY=async(x,y)=>{if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);};
 const tap=async(sel)=>{const r=await page.evaluate(s=>{const el=$(s);el.scrollIntoView({block:'center'});const e=el.getBoundingClientRect();return {x:e.left+e.width/2,y:e.top+e.height/2};},sel);await tapXY(r.x,r.y);};
 const open=async(i)=>{await page.evaluate(i=>{NAV.list=books.slice().sort((a,b)=>a.position-b.position).map(b=>b.id);openBook(NAV.list[i],false,true);},i);await page.waitForTimeout(800);};
 const outside=async()=>{const p=await page.evaluate(()=>{const d=$('#drawer').getBoundingClientRect();const pts=[[d.left/2,innerHeight/2],[innerWidth/2,d.top/2],[innerWidth/2,(d.bottom+innerHeight)/2]];
   for(const [x,y] of pts){if(x<4||y<4||x>innerWidth-4||y>innerHeight-4)continue;const e=document.elementFromPoint(x,y);if(e&&e.id==='scrim')return {x,y};}return null;});return p;};
 const st=()=>page.evaluate(()=>({on:$('#drawer').classList.contains('on'),dirty:bookDirty,btn:$('#drawer #bSave')?.textContent,h2:$('#dBody h2')?.textContent,cur:NAV.cur}));
 await open(0);
 const id0=await page.evaluate(()=>NAV.cur);
 await page.evaluate(()=>{const t=$('#eTitle');t.value='Titre corrigé';t.dispatchEvent(new Event('input',{bubbles:true}));$('#dBody').scrollTop=Math.min(400,$('#dBody').scrollHeight-$('#dBody').clientHeight-10);});
 const sc0=await page.evaluate(()=>$('#dBody').scrollTop);
 await tap('#drawer #bSave');await page.waitForTimeout(700);
 let s=await st();const saved=await page.evaluate(id=>books.find(b=>b.id===id).title,id0);
 check(s.on&&s.cur===id0,'Enregistrer : la fiche reste ouverte',JSON.stringify(s));
 check(saved==='Titre corrigé'&&!s.dirty,'Enregistrer : modification enregistrée',saved);
 check(/✓/.test(s.btn||''),'confirmation « ✓ Enregistré » sur le bouton',s.btn);
 check(/Titre corrigé/.test(s.h2||''),'fiche mise à jour (titre en haut)',s.h2);
 const sc1=await page.evaluate(()=>$('#dBody').scrollTop);check(Math.abs(sc1-sc0)<40,'même position de défilement',sc0+' → '+sc1);
 if(OUT)await page.screenshot({path:OUT+'/enregistre_'+name+'.png'});
 await page.waitForTimeout(1800);s=await st();check(!/✓/.test(s.btn||'')&&/Enregistrer/.test(s.btn||''),'le bouton reprend son texte',s.btn);
 {const D=await dlg();check(D.length===0,'aucune question pendant l’enregistrement',D.join(' | '));}
 // deuxième enregistrement d'affilée
 await page.evaluate(()=>{const t=$('#eAuthor');t.value='Auteur corrigé';t.dispatchEvent(new Event('input',{bubbles:true}));});
 await tap('#drawer #bSave');await page.waitForTimeout(700);s=await st();
 check(s.on&&await page.evaluate(id=>books.find(b=>b.id===id).author,id0)==='Auteur corrigé','deuxième enregistrement, fiche toujours ouverte',JSON.stringify(s));
 // ✕ avec modification → proposition, OK = enregistre et ferme
 await page.evaluate(()=>{const t=$('#eTitle');t.value='Titre via croix';t.dispatchEvent(new Event('input',{bubbles:true}));});
 await tap('#dClose');await page.waitForTimeout(700);s=await st();let dialogs=await dlg();
 check(!s.on&&dialogs.length===1&&/fermer/.test(dialogs[0]),'✕ avec modifications : propose d’enregistrer puis ferme',JSON.stringify({s,dialogs}));
 check(await page.evaluate(id=>books.find(b=>b.id===id).title,id0)==='Titre via croix','✕ + OK : modification enregistrée');
 // à côté, sans modification → ferme sans question
 await open(1);const p=await outside();check(!!p,'zone « à côté de la fiche » touchable',JSON.stringify(p));
 if(p){await tapXY(p.x,p.y);await page.waitForTimeout(500);s=await st();dialogs=await dlg();check(!s.on&&dialogs.length===1,'toucher à côté : ferme sans question',JSON.stringify(s));}
 // à côté avec modification, Annuler = ferme sans enregistrer
 await open(1);await page.evaluate(()=>{const t=$('#eTitle');t.value='Ne pas garder';t.dispatchEvent(new Event('input',{bubbles:true}));});
 const p2=await outside();await page.evaluate(()=>window.__ans=false);if(p2){await tapXY(p2.x,p2.y);await page.waitForTimeout(600);}
 s=await st();dialogs=await dlg();check(!s.on&&dialogs.length===2&&!await page.evaluate(()=>books.some(b=>b.title==='Ne pas garder')),'à côté + Annuler : ferme sans enregistrer',JSON.stringify(s));await page.evaluate(()=>window.__ans=true);
 // Retour sans modification
 await open(2);if(await page.evaluate(()=>!!$('#dBack').offsetParent)){await tap('#dBack');await page.waitForTimeout(500);check(!(await st()).on,'« ‹ Retour » ferme la fiche');}
 else await page.evaluate(()=>closeDrawer());
 // Enregistrer et suivant inchangé
 await open(0);const nx=await page.evaluate(()=>NAV.list[1]);
 if(await page.evaluate(()=>!!$('#dBody #bookSaveNext'))){await tap('#dBody #bookSaveNext');await page.waitForTimeout(800);s=await st();check(s.on&&s.cur===nx,'« Enregistrer et suivant » passe au livre suivant',JSON.stringify(s));}
 // Ctrl/⌘+Entrée
 if(!touch){await open(0);await page.evaluate(()=>{const t=$('#eTitle');t.value='Clavier';t.dispatchEvent(new Event('input',{bubbles:true}));});await page.focus('#eTitle');await page.keyboard.press('Control+Enter');await page.waitForTimeout(700);s=await st();
  check(s.on&&await page.evaluate(id=>books.find(b=>b.id===id).title,id0)==='Clavier','Ctrl+Entrée enregistre sans fermer',JSON.stringify(s));await page.evaluate(()=>closeDrawer());}
 // nouveau livre : inchangé (ajout puis fermeture)
 await page.evaluate(()=>{const b=newBook({title:'Nouveau',caseId:books[0].caseId,row:1});openBook(b,true);});await page.waitForTimeout(600);
 await tap('#drawer #bSave');await page.waitForTimeout(800);s=await st();
 check(!s.on&&await page.evaluate(()=>books.some(b=>b.title==='Nouveau')),'« Ajouter à ma bibliothèque » : inchangé',JSON.stringify(s));
 const h=await page.evaluate(()=>{const p=themes51().flatMap(t=>t.topics||[]).find(x=>x.k78);return p&&{v:p.v,last:p.steps.map(s=>s.x).join(' ')};});
 check(h&&h.v.includes('2.89')&&/✓ Enregistré/.test(h.last),'aide « La fiche d’un livre » V2.89',JSON.stringify(h&&h.v));
 const tour=await page.evaluate(()=>steps41().some(s=>/✓ Enregistré/.test(s.x||'')));check(tour,'visite guidée mentionne l’enregistrement sans fermer');
 check(+await page.evaluate(()=>VERSION)>=2.89,'version 2.89 ou plus');
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
};
(async()=>{
ONLY=process.env.ONLY;const R0=run;run=(n,o)=>!ONLY||ONLY.split(',').includes(n)?R0(n,o):null;
 await run('pc',{viewport:{width:1280,height:900}});
 await run('mac_petit',{viewport:{width:1024,height:700}});
 await run('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:47,bottom:34}});
 await run('iphone_se',{viewport:{width:320,height:568},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}});
 await run('iphone_couche',{viewport:{width:844,height:390},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{left:47,right:47,bottom:21}});
 await run('ipad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:24,bottom:20}});
 console.log(failures()?'ÉCHECS : '+failures():'TOUT OK');process.exit(failures()?1:0);
})();
