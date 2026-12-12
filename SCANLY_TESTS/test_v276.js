// V2.76 : choisir une série de livres (un par un, du 1er au dernier, fenêtre), repère visible, déplacement.
// Usage : node test_v276.js "<dossier SCANIBOOK>"
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{
 for(const [nom,vp,touch] of [['iPhone',{width:390,height:844},true],['Mac',{width:1440,height:900},false]]){
  console.log(` Écran ${nom}`);
  const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{}});const {page}=T;
  await T.open(APP,300);
  await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',4),c2=await newCase('Chambre',3);const L=[];const cols=['#7a2e2e','#24476b','#2f5d3a','#6b5a24','#4b2e6b'];
   for(let i=0;i<40;i++)L.push(newBook({title:'Livre '+(i+1),series:i<12?'Blake':'',volume:i<12?i+1:'',author:'A'+(i%5),caseId:c.id,row:1+Math.floor(i/10),position:i+1,color:cols[i%5]}));
   L.push(newBook({title:'Souhait',wish:true,caseId:c.id,row:1,position:99}));
   await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0&&typeof S76!=='undefined');await page.waitForTimeout(600);
  const id=t=>page.evaluate(t=>books.find(b=>b.title===t).id,t);
  const tapBook=async t=>{const i=await id(t);await page.evaluate(i=>focusBook(i),i);await page.waitForTimeout(150);const r=await page.evaluate(i=>{const e=$(`#unit .book[data-id="${i}"]`).getBoundingClientRect();return {x:e.left+e.width/2,y:e.top+e.height*.6};},i);
    if(touch)await page.touchscreen.tap(r.x,r.y);else await page.mouse.click(r.x,r.y);await page.waitForTimeout(450);};
  // entrer en mode sélection, un par un
  await page.evaluate(()=>{CAM.sel=true;renderRoom();});await page.waitForTimeout(300);
  check(await page.evaluate(()=>$$('#selBar [data-m76]').length===3),'barre : 3 façons de choisir (un par un, du 1er au dernier, fenêtre)');
  await page.evaluate(()=>{setMode76('tap');});await tapBook('Livre 3');
  const v=await page.evaluate(i=>{const e=$(`#unit .book[data-id="${i}"]`),a=getComputedStyle(e.querySelector('.fr'),'::after'),o=$$('#unit .book:not(.sel)')[0];
    return {sel:SEL.has(i),after:a.content,bg:a.backgroundImage,dim:getComputedStyle(o).opacity,chip:$$('#selBar .ch76 [data-un76]').map(b=>b.textContent)};},await id('Livre 3'));
  check(v.sel&&/✓/.test(v.after)&&/gradient/.test(v.bg),'livre choisi : tranche bleue avec une coche ✓',v.after);
  check(+v.dim<.6,'les autres livres sont atténués',v.dim);
  check(v.chip.length===1&&/Livre 3/.test(v.chip[0]),'le titre choisi est listé dans la barre',JSON.stringify(v.chip));
  // retirer via la puce
  await page.evaluate(()=>$('#selBar .ch76 [data-un76]').click());await page.waitForTimeout(200);
  check(await page.evaluate(()=>SEL.size===0&&!$$('#unit .book.sel').length),'toucher un titre de la barre le retire');
  // du 1er au dernier, sur deux étagères
  await page.evaluate(()=>setMode76('range'));await page.waitForTimeout(300);
  await tapBook('Livre 8');
  const anc=await page.evaluate(()=>({a:!!$('#unit .book.anc76'),tip:$('#selBar .tip76').textContent}));
  check(anc.a&&/DERNIER/.test(anc.tip),'1er livre : repère doré « 1er », la barre demande le dernier',anc.tip);
  await tapBook('Livre 14');
  const rg=await page.evaluate(()=>[...SEL].map(i=>books.find(b=>b.id===i).title).sort((a,b)=>parseInt(a.slice(6))-parseInt(b.slice(6))));
  check(rg.length===7&&rg[0]==='Livre 8'&&rg[6]==='Livre 14','du Livre 8 au Livre 14 (deux étagères) : 7 livres choisis, souhaits exclus',rg.join(','));
  check(await page.evaluate(()=>!$('#unit .book.anc76')&&$$('#unit .book.sel').length===7),'7 repères visibles dans la pièce');
  // fenêtre
  await page.evaluate(()=>{SEL.clear();setMode76('win');applyView('reset');});await page.waitForTimeout(500);
  const box=await page.evaluate(()=>{const ids=['Livre 22','Livre 25'].map(t=>books.find(b=>b.title===t).id);const r=ids.map(i=>$(`#unit .book[data-id="${i}"]`).getBoundingClientRect());
    return {x0:r[0].left+1,y0:r[0].top+r[0].height*.3,x1:r[1].right-1,y1:r[1].bottom-r[1].height*.3};});
  const und0=await page.evaluate(()=>J70.J.undo.length);
  if(touch){await page.evaluate(b=>{const tg=document.elementFromPoint(b.x0,b.y0);const mk=(x,y)=>new Touch({identifier:1,target:tg,clientX:x,clientY:y});
      const fire=(type,x,y,end)=>tg.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:end?[]:[mk(x,y)],changedTouches:[mk(x,y)]}));
      fire('touchstart',b.x0,b.y0);for(let k=1;k<=6;k++)fire('touchmove',b.x0+(b.x1-b.x0)*k/6,b.y0+(b.y1-b.y0)*k/6);return new Promise(r=>requestAnimationFrame(()=>{window.__pre=$$('#unit .book.pre76').length;fire('touchend',b.x1,b.y1,true);r();}));},box);}
  else{await page.mouse.move(box.x0,box.y0);await page.mouse.down();for(let k=1;k<=6;k++)await page.mouse.move(box.x0+(box.x1-box.x0)*k/6,box.y0+(box.y1-box.y0)*k/6);await page.waitForTimeout(80);await page.evaluate(()=>window.__pre=$$('#unit .book.pre76').length);await page.mouse.up();}
  await page.waitForTimeout(500);
  const w=await page.evaluate(()=>({pre:window.__pre,sel:[...SEL].map(i=>books.find(b=>b.id===i).title).sort(),open:!!($('#drawer')&&$('#drawer').classList.contains('on'))}));
  check(w.sel.length===4&&w.sel.includes('Livre 22')&&w.sel.includes('Livre 25'),'fenêtre : les 4 livres du cadre sont choisis',w.sel.join(','));
  check(w.pre>=4,'aperçu pendant le tracé',w.pre);
  check(!w.open,'tracer ne fait pas ouvrir de fiche');
  // déplacer vers l'autre meuble
  await page.evaluate(()=>{const c2=cases.find(c=>c.name==='Chambre');$('#selCase').value=c2.id;$('#selRow').value='2';document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));$('#selGo').click();});
  await page.waitForTimeout(900);
  const mv=await page.evaluate(()=>{const c2=cases.find(c=>c.name==='Chambre');return {n:books.filter(b=>b.caseId===c2.id&&b.row===2).length,sel:SEL.size,u:J70.J.undo.length};});
  check(mv.n===4&&mv.sel===0,'les 4 livres sont déplacés sur l’étagère 2 de « Chambre »',JSON.stringify(mv));
  check(mv.u===und0+1,'une seule étape d’historique ↶',`${und0} → ${mv.u}`);
  // Maj+clic (ordinateur)
  if(!touch){await page.evaluate(()=>{setMode76('tap');const c=cases.find(c=>c.name==='Salon');curCase=c.id;renderRoom(true);});await page.waitForTimeout(400);
    await tapBook('Livre 31');const i2=await id('Livre 35');const r=await page.evaluate(i=>{const e=$(`#unit .book[data-id="${i}"]`).getBoundingClientRect();return {x:e.left+e.width/2,y:e.top+e.height*.6};},i2);
    await page.keyboard.down('Shift');await page.mouse.click(r.x,r.y);await page.keyboard.up('Shift');await page.waitForTimeout(300);
    check(await page.evaluate(()=>SEL.size)===5,'Maj+clic : du Livre 31 au Livre 35 = 5 livres',await page.evaluate(()=>SEL.size));}
  // replier la barre
  await page.evaluate(()=>{S76.min=false;renderSelBar();$('#min76').click();});await page.waitForTimeout(150);
  check(await page.evaluate(()=>{const b=$('#selBar');window.__h=b.getBoundingClientRect().height;return b.classList.contains('min76')&&window.__h<90;}),'▾ replie la barre (seuls les modes restent)',await page.evaluate(()=>window.__h));
  await page.evaluate(()=>$('#min76').click());
  // Terminer
  await page.evaluate(()=>$('#selDone').click());await page.waitForTimeout(200);
  check(await page.evaluate(()=>!document.documentElement.classList.contains('sel76')&&!document.documentElement.classList.contains('win76')&&!$('#selBar').classList.contains('on')),'« Terminer la sélection » : pièce normale');
  const h=await page.evaluate(()=>{const t=themes51().flatMap(x=>x.topics).find(p=>p.s76);return t?{v:t.v,n:t.steps.length,ok:t.steps.some(s=>/V2\.76/.test(s.x))}:null;});
  check(h&&h.v.includes('2.76')&&h.ok&&h.n>=4,'aide : « Sélectionner plusieurs livres » mise à jour (V2.76)',JSON.stringify(h));
  check(/Sélection/.test(await page.evaluate(()=>steps41().find(s=>s.t==='Annuler, zoomer, ranger')?.x||'')),'visite guidée mise à jour');
  check(await page.evaluate(()=>VERSION)>='2.76','version 2.76');
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
  await T.close();
 }
 console.log(failures()?`\n${failures()} échec(s)`:'\nTous les tests V2.76 sont passés.');process.exit(failures()?1:0);
})();
