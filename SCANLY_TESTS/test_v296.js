// V2.96 : valider depuis la fiche (bandeau « À vérifier k / n », C'est bon, proposition IA, ‹ ›)
// + mise en évidence « Voir dans la bibliothèque » qui reste pendant zoom / déplacement. PC, iPhone, iPad.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');const GIF='data:image/gif;base64,R0lGODlhAQABAAAAACw=';
async function run(name,opt,touch){
 console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,300);
 await page.evaluate(async GIF=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','1');localStorage.setItem('scanly_auto84','0');
  const c=await newCase('Salon',3);
  await DB.putMany('books',[
   newBook({title:'',unknown:true,caseId:c.id,row:1,position:1,cover:GIF,ai84:{at:1,conf:.5,trust:false,titre:'Le Horla',auteur:'Maupassant',serie:null,tome:null}}),
   newBook({title:'Sans image',author:'Z',caseId:c.id,row:1,position:2}),
   newBook({title:'Douteux',author:'Y',caseId:c.id,row:1,position:3,cover:GIF,scanConfidence:.4}),
   newBook({title:'Dune',author:'Frank Herbert',caseId:c.id,row:2,position:1,cover:GIF}),
   newBook({title:'Dune',author:'Frank Herbert',caseId:c.id,row:2,position:2,cover:GIF}),
   newBook({title:'Ok',author:'X',caseId:c.id,row:3,position:1,cover:GIF})]);
  localStorage.setItem('scanly_case',c.id);},GIF);
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>5);await page.waitForTimeout(900);
 await page.evaluate(()=>{window.confirm=()=>true;});
 const ev=async(fn,arg)=>{await page.evaluate(()=>document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));return page.evaluate(fn,arg);};
 const tap=async sel=>{const el=await page.$(sel);if(!el)throw new Error('absent '+sel);await el.scrollIntoViewIfNeeded();if(touch)await el.tap();else await el.click();await page.waitForTimeout(400);};
 const go=async()=>{await ev(()=>{bookDirty=false;closeDrawer();setView('review');REVIEW18.filter='all';renderReviewQueue18();});await page.waitForTimeout(300);};
 check(await page.evaluate(()=>VERSION)>='2.96','version 2.96');
 await go();
 // 1. bandeau dans la fiche
 await page.evaluate(()=>{[...$$('#v-review .rv72-card')].find(c=>!c.querySelector('h3').textContent.trim()||/inconnu|Non reconnu/i.test(c.textContent)).setAttribute('data-t96','1');});
 await tap('#v-review .rv72-card[data-t96]');
 const b1=await ev(()=>({on:$('#drawer').classList.contains('on'),ban:!!$('#dBody>#rev96'),t:$('#rev96 .r96-t')?.textContent||'',p:$('#rev96 .r96-p')?.textContent||'',ok:!!$('#rev96 [data-r96="ok"]'),nav:$$('#rev96 [data-r96="1"],#rev96 [data-r96="-1"]').length}));
 check(b1.on&&b1.ban&&/À vérifier/.test(b1.t)&&/1 \/ \d/.test(b1.t)&&/Non reconnu/.test(b1.t),'fiche ouverte depuis À vérifier : bandeau « À vérifier 1 / n » avec la raison',JSON.stringify(b1));
 check(/Le Horla/.test(b1.p)&&b1.ok&&b1.nav===2,'proposition de l’IA, « C’est bon », ‹ ›',b1.p);
 const fit=await ev(()=>{const r=$('#rev96').getBoundingClientRect(),d=$('#drawer').getBoundingClientRect();return r.left>=d.left-1&&r.right<=d.right+1&&[...$$('#rev96 .btn')].every(b=>b.getBoundingClientRect().height>=36);});
 check(fit,'bandeau dans la fiche, boutons assez grands');
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_bandeau.png'});
 await tap('#rev96 [data-r96="apply"]');await page.waitForTimeout(400);
 const ap=await ev(()=>{const b=books.find(b=>b.ai84);return {title:b.title,author:b.author,unk:!!b.unknown,ban:!!$('#rev96'),p:!!$('#rev96 .r96-p'),f:$('#eTitle')?.value};});
 check(ap.title==='Le Horla'&&ap.author==='Maupassant'&&!ap.unk&&ap.ban&&!ap.p&&ap.f==='Le Horla','« Appliquer la proposition » remplit la fiche, le bandeau reste',JSON.stringify(ap));
 await ev(()=>undo());await page.waitForTimeout(500);
 check(await ev(()=>{const b=books.find(b=>b.ai84);return !b.title&&b.unknown;}),'↶ annule la proposition appliquée');
 // ‹ › et C'est bon
 await go();await tap('#v-review .rv72-card');
 const id0=await ev(()=>NAV.cur);
 await tap('#rev96 [data-r96="1"]');
 const id1=await ev(()=>NAV.cur);
 check(id1&&id1!==id0&&await ev(()=>/2 \//.test($('#rev96 .r96-t').textContent)),'› passe au livre suivant de la liste, sans valider',id0+'→'+id1);
 await tap('#rev96 [data-r96="-1"]');check(await ev(()=>NAV.cur)===id0,'‹ revient au précédent');
 // modification en cours + C'est bon : enregistrée puis validée, livre suivant
 await ev(()=>{const i=$('#eNotes');i.value='note v296';i.dispatchEvent(new Event('input',{bubbles:true}));bookDirty=true;});
 await tap('#rev96 [data-r96="ok"]');await page.waitForTimeout(700);
 const ok=await ev(async id=>{const b=books.find(b=>b.id===id),d=(await DB.all('books')).find(b=>b.id===id);return {val:!!b.reviewValidated,rs:reviewReasons18(b).length,db:!!d.reviewValidated,notes:d.notes,cur:NAV.cur,on:$('#drawer').classList.contains('on'),ban:!!$('#rev96')};},id0);
 check(ok.val&&ok.rs===0&&ok.db&&ok.notes==='note v296','« C’est bon » enregistre la fiche puis masque ses alertes',JSON.stringify(ok));
 check(ok.on&&ok.cur!==id0&&ok.ban,'… et ouvre le livre suivant à vérifier',JSON.stringify(ok));
 await ev(()=>undo());await page.waitForTimeout(500);
 check(await ev(id=>!books.find(b=>b.id===id).reviewValidated,id0),'↶ annule la validation');
 // doublon : comparer
 await go();
 await ev(()=>{const b=books.find(b=>b.title==='Dune');REVIEW18.filter='all';openReviewBook18(b.id);});await page.waitForTimeout(300);
 const hasDup=await ev(()=>!!$('#rev96 [data-r96="dup"]'));
 if(hasDup){await tap('#rev96 [data-r96="dup"]');check(await ev(()=>!!$('#dup83')&&!$('#rev96')),'« Comparer les doublons » ouvre le bandeau Doublon');}
 else check(false,'bouton « Comparer les doublons » sur un doublon');
 // 2. mise en évidence durable
 await go();
 await tap('#v-review .dup72 [data-loc72]');await page.waitForTimeout(800);
 const hl=()=>ev(()=>({hl:$$('#unit .book.locate20').length,pins:$$('#unit .locpin72').map(p=>p.textContent).join(',')}));
 let h=await hl();check(h.hl===2&&h.pins==='1,2','« Voir dans la bibliothèque » : 2 livres en évidence',JSON.stringify(h));
 // zoom (bouton + molette / pincement simulé), déplacement
 if(!touch){await page.click('#camBar [data-z="1"]');await page.waitForTimeout(200);
  const v=await page.$('#viewport');const r=await v.boundingBox();await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.wheel(0,-300);await page.waitForTimeout(200);
  await page.mouse.down();await page.mouse.move(r.x+r.width/2+120,r.y+r.height/2+40,{steps:6});await page.mouse.up();await page.waitForTimeout(200);}
 else{await page.evaluate(()=>{VIEW.z*=1.4;applyView();});const v=await page.$('#viewport');const r=await v.boundingBox();await page.touchscreen.tap(r.x+8,r.y+r.height-30);}
 await page.waitForTimeout(9600);
 h=await hl();check(h.hl===2&&h.pins==='1,2','après zoom, déplacement et 10 s : toujours en évidence',JSON.stringify(h));
 await page.evaluate(()=>renderRoom());await page.waitForTimeout(150);
 h=await hl();check(h.hl===2&&h.pins==='1,2','pièce redessinée : la mise en évidence est remise',JSON.stringify(h));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_evidence.png'});
 // autre action : toucher un livre (vrai clic / vrai toucher)
 const bx=await page.evaluate(()=>{const v=$('#viewport').getBoundingClientRect();const L=[...$$('#unit .book:not(.locate20)')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>4&&r.left>v.left&&r.right<v.right&&r.top>v.top&&r.bottom<v.bottom);const r=L[0];return r&&{x:r.left+r.width/2,y:r.top+r.height/2};});
 if(bx){if(touch)await page.touchscreen.tap(bx.x,bx.y);else await page.mouse.click(bx.x,bx.y);}else await page.click('#camBar [data-dd]');
 await page.waitForTimeout(400);h=await hl();
 check(h.hl===0&&!h.pins,'une autre action (bouton) efface la mise en évidence',JSON.stringify(h));
 // Voir dans la pièce depuis la fiche (un livre)
 await ev(()=>showInRoom(books.find(b=>b.title==='Ok').id));await page.waitForTimeout(7200);
 h=await ev(()=>({hl:$$('#unit .book.locate20').length,pin:$$('#unit .locpin20.p96').length}));
 check(h.hl===1&&h.pin===1,'« Voir dans la pièce » : reste en évidence après 7 s',JSON.stringify(h));
 await ev(()=>setView('series'));await ev(()=>setView('lib'));
 check(await ev(()=>!$$('#unit .book.locate20').length&&!$$('#unit .locpin20').length),'changer de vue efface');
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
}
(async()=>{
 await run('PC',{viewport:{width:1280,height:860}},false);
 await run('iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}},true);
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}},true);
 console.log(failures()?failures()+' échec(s)':'Tout est OK');process.exit(failures()?1:0);
})();
