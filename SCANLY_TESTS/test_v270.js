// V2.70 : la flèche ↶ annule TOUTES les actions (fiche, ajout, suppression, déplacement, ambiance, meuble…), depuis toutes les pages.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
async function run(name,opt,safe,desk){
 console.log('— '+name);const T=await start({...opt,safe});const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','2.70');localStorage.setItem('scanly_theme','salon');
  const a=await newCase('Salon',3),b=await newCase('Bureau',3);
  await DB.putMany('books',[newBook({title:'Un',author:'A',caseId:a.id,row:1,position:1,cover:(()=>{const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d');for(let i=0;i<160;i+=8){x.fillStyle='hsl('+i*2+',70%,50%)';x.fillRect(i,0,8,160);}return c.toDataURL('image/jpeg',.9);})()}),newBook({title:'Deux',author:'B',caseId:a.id,row:1,position:2}),newBook({title:'Trois',author:'C',caseId:b.id,row:1,position:1})]);
  localStorage.setItem('scanly_case',a.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>2);await page.waitForTimeout(900);
 const titles=()=>page.evaluate(async()=>(await DB.all('books')).map(b=>b.title).sort().join(','));
 const mem=()=>page.evaluate(()=>books.map(b=>b.title).sort().join(','));
 const fab=()=>page.evaluate(()=>{const f=$('#undo70');if(!f||!f.classList.contains('on'))return false;const r=f.getBoundingClientRect();const el=document.elementFromPoint(r.left+r.width/2-10,r.top+r.height/2);return r.width>0&&r.left>=0&&r.bottom<=innerHeight&&!!el&&!!el.closest('#undo70');});
 const undoClick=async()=>{if(await fab())await page.click('#fUndo70');else await page.click('#bUndo');await page.waitForTimeout(700);};
 check(await page.evaluate(()=>$('#bUndo').disabled),'au départ : rien à annuler (le chargement n’est pas une action)');
 // 1. fiche modifiée depuis la fiche (vrai toucher), annulée depuis la fiche
 await page.evaluate(()=>openBook(books.find(b=>b.title==='Un').id));await page.waitForTimeout(500);
 await page.click('#eTitle');await page.fill('#eTitle','Un modifié');await page.click('#bSave');await page.waitForTimeout(900);
 check((await titles()).includes('Un modifié'),'fiche enregistrée');
 await page.evaluate(()=>openBook(books.find(b=>b.title==='Un modifié').id));await page.waitForTimeout(600);
 const f1=await fab();check(f1,'fiche ouverte : la flèche ↶ flotte, visible et touchable');
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_fiche.png'});
 await undoClick();
 check((await titles()).includes('Un')&&!(await titles()).includes('modifié')&&!(await mem()).includes('modifié'),'↶ : titre d’origine rétabli (base + écran)',await titles());
 check(await page.evaluate(()=>$('#dTitle')?!/modifié/.test($('#dBody').innerHTML+$('#dTitle').textContent):true),'la fiche ouverte affiche l’ancien titre');
 check(await page.evaluate(()=>/Annulé/.test($('#undoTxt').textContent)&&/Rétablir/.test($('#undoBtn').textContent)),'message « Annulé » avec bouton « ↷ Rétablir »');
 await page.click('#undoBtn');await page.waitForTimeout(700);
 check((await titles()).includes('Un modifié'),'↷ Rétablir : la modification revient');
 await undoClick();check(!(await titles()).includes('modifié'),'↶ de nouveau');
 await page.evaluate(()=>closeDrawer());await page.waitForTimeout(400);
 // 2. suppression d'un livre (corbeille) puis ↶
 await page.mouse.click(5,300);// un geste
 await page.evaluate(async()=>{await deleteBooks([books.find(b=>b.title==='Deux').id],'',false);renderAll();});await page.waitForTimeout(400);
 check(!(await titles()).includes('Deux'),'livre supprimé');
 await undoClick();
 const tr=await page.evaluate(async()=>(await DB.all('trash')).length);
 check((await titles()).includes('Deux')&&(await mem()).includes('Deux')&&tr===0,'↶ : livre supprimé revenu, corbeille vidée de ce livre',tr);
 // 3. ajout d'un livre puis ↶
 await page.mouse.click(5,300);
 await page.evaluate(async()=>{const b=newBook({title:'Nouveau',caseId:curCase,row:1,position:9});await saveBook(b);renderAll();});await page.waitForTimeout(300);
 await undoClick();check(!(await titles()).includes('Nouveau')&&!(await mem()).includes('Nouveau'),'↶ : livre ajouté retiré');
 // 4. ambiance générale + meuble créé
 await page.mouse.click(5,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_theme','loft');theme='loft';const c=await newCase('Grenier',3);});await page.waitForTimeout(300);
 await undoClick();
 const s4=await page.evaluate(async()=>({g:localStorage.getItem('scanly_theme'),t:theme,n:(await DB.all('cases')).some(c=>c.name==='Grenier'),m:cases.some(c=>c.name==='Grenier')}));
 check(s4.g==='salon'&&s4.t==='salon'&&!s4.n&&!s4.m,'↶ : ambiance et meuble créé annulés ensemble (un geste = une étape)',JSON.stringify(s4));
 // 5. déplacement (ancien système) toujours annulable, et ↶ plusieurs fois remonte
 await page.mouse.click(5,300);
 await page.evaluate(async()=>{const b=books.find(x=>x.title==='Trois');await moveBooks([b.id],cases.find(c=>c.name==='Salon').id,1,'Déplacement test');});await page.waitForTimeout(300);
 const lbl=await page.evaluate(()=>$('#bUndo').title);check(/Déplacement test/.test(lbl),'nom de l’étape sur la flèche',lbl);
 // 6. couverture changée + ménage des images : l'ancienne image reste disponible pour ↶
 await page.mouse.click(5,300);
 await page.evaluate(async()=>{const b=books.find(x=>x.title==='Un');b.cover='';await saveBook(b);});
 const gc=await page.evaluate(async()=>{const n0=(await DB.allRaw('imgs')).length;IMGCACHE.clear();await gcImgs26();return n0+'→'+(await DB.allRaw('imgs')).length;});
 await undoClick();
 const cov=await page.evaluate(async()=>{const b=books.find(x=>x.title==='Un');if(!/^(data:image|blob:)/.test(b.cover||''))return false;const im=await srcToImg(b.cover);return im.naturalWidth>0;});
 check(cov&&/→[1-9]/.test(gc),'↶ : couverture retirée revenue (image gardée par le ménage)',gc);
 // persistance
 const n1=await page.evaluate(()=>J70.J.undo.length);
 await page.waitForTimeout(900);await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>2);await page.waitForTimeout(1200);
 const n2=await page.evaluate(()=>J70.J.undo.length);check(n2===n1&&n1>0,'après rechargement : l’historique est toujours là',n1+'/'+n2);
 await page.evaluate(()=>{curCase=cases.find(c=>c.name==='Salon').id;renderRoom(true);});await page.waitForTimeout(400);
 const inRoom=await page.evaluate(()=>{const b=$('#bUndo');const r=b.getBoundingClientRect();return r.width>0&&!b.disabled;});
 if(inRoom){check(!(await fab()),'dans la pièce : la flèche de la barre suffit, pas de doublon');}
 if(desk){await page.mouse.click(700,500);await page.keyboard.press('Control+z');await page.waitForTimeout(700);
  const where=await page.evaluate(()=>books.find(x=>x.title==='Trois').caseId===cases.find(c=>c.name==='Bureau').id);check(where,'Ctrl+Z : déplacement annulé');}
 else{await undoClick();const where=await page.evaluate(()=>books.find(x=>x.title==='Trois').caseId===cases.find(c=>c.name==='Bureau').id);check(where,'↶ après rechargement : déplacement annulé');}
 // ouvrir une fenêtre (paramètres) : flèche flottante
 await page.mouse.click(5,300);await page.evaluate(async()=>{const b=books.find(x=>x.title==='Trois');b.author='Z';await saveBook(b);});
 await page.evaluate(()=>openSettings());await page.waitForTimeout(500);
 check(await fab(),'fenêtre Paramètres : flèche ↶ visible');
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_parametres.png'});
 await undoClick();check(await page.evaluate(()=>books.find(x=>x.title==='Trois').author==='C'),'↶ depuis Paramètres');
 await page.evaluate(()=>closeModal());
 // synchro reçue : historique remis à zéro
 await page.evaluate(async()=>{await DB.replaceAll({books:await DB.allRaw('books'),cases:await DB.allRaw('cases'),imports:[],trash:[]});});await page.waitForTimeout(300);
 check(await page.evaluate(()=>J70.J.undo.length===0&&J70.J.redo.length===0),'remplacement complet (synchro reçue) : historique remis à zéro');
 const h=await page.evaluate(()=>{const t=themes51().flatMap(x=>x.topics||[]).find(p=>/^annuler retablir/.test(p.kw||''));return !!(t&&t.v.includes('2.70')&&t.steps.length===3);});check(h,'aide : sujet « Annuler n’importe quelle action » V2.70');
 check(await page.evaluate(()=>/n’importe quelle action/.test(steps41().find(s=>s.t==='Annuler, zoomer, ranger').x)),'visite guidée mise à jour');
 const cv=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cv.length,'chaque version est couverte par l’aide',cv.join());
 check(await page.evaluate(()=>VERSION)>='2.70','version 2.70');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}},{top:59,bottom:34});
 await run('iPhone couché',{viewport:{width:852,height:393},ctxOpts:{hasTouch:true,isMobile:true}},{left:59,right:59,bottom:21});
 await run('iPhone SE',{viewport:{width:375,height:667},ctxOpts:{hasTouch:true,isMobile:true}},{top:20,bottom:0});
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:20});
 await run('Mac/PC',{viewport:{width:1440,height:900}},{top:0,bottom:0},true);
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
