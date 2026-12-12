// V2.48 : fenêtre de reconnaissance photo : confirmation de la destination, ↶ qui retire les livres ajoutés,
// recadrage direct d'un cadre de la photo, ajout d'un cadre pour un livre oublié. Sur iPhone, iPad, Mac et PC.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const seed=async page=>{await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','k');const c=await newCase('Salon X',3);
 await DB.putMany('books',[newBook({title:'Déjà 1',author:'A',caseId:c.id,row:2,position:1}),newBook({title:'Déjà 2',author:'A',caseId:c.id,row:2,position:2})]);localStorage.setItem('scanly_case',c.id);});};
const reload=async page=>{await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(1200);};
const openReview=async page=>page.evaluate(async()=>{closeModal();openScan();await new Promise(r=>setTimeout(r,500));
  const c=document.createElement('canvas');c.width=600;c.height=400;const x=c.getContext('2d');x.fillStyle='#ddd';x.fillRect(0,0,600,400);['#234','#822','#284','#448'].forEach((k,i)=>{x.fillStyle=k;x.fillRect(100+i*90,60,40,300);});shots=[c.toDataURL('image/jpeg',.9)];
  // 3 livres reconnus, le 3e (x = 370) oublié par la reconnaissance
  detected=[0,1,3].map((k,j)=>({id:uid(),title:'Scan '+(j+1),author:'B',type:'BD',_shot:0,_sel:true,row:2,position:j+1,_prow:1,_box:[150,Math.round((100+k*90)/.6),900,Math.round((140+k*90)/.6)]}));
  REV38.base=2;renderReview();const s=$('#rCase');if(s){s.value=cases.find(c=>c.name==='Salon X').id;}return {rows:$$('#review tr[data-i]').length,btn:!!$('#review .add48')};});
const waitEditor=async page=>{await page.waitForSelector('#qeOk',{timeout:8000});await page.waitForTimeout(300);};
(async()=>{for(const [nom,vp,touch] of [['iPhone',{width:390,height:844},true],['iPhone paysage',{width:844,height:390},true],['iPad',{width:820,height:1180},true],['Mac',{width:1440,height:900},false],['PC',{width:1280,height:800},false]]){
 console.log(` Écran ${nom} ${vp.width}×${vp.height}`);
 const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{}});const {page}=T;await T.open(APP,300);await seed(page);await reload(page);
 const tap=async sel=>{const el=await page.$(sel);await el.scrollIntoViewIfNeeded();if(touch)await el.tap();else await el.click();};
 const r0=await openReview(page);check(r0.rows===3&&r0.btn,'vérification affichée avec le bouton « ＋ Livre oublié »',JSON.stringify(r0));
 const vis=await page.evaluate(()=>{const b=$('#review .add48').getBoundingClientRect();return {ok:b.width>20&&b.height>=30&&b.right<=innerWidth+1&&b.left>=-1,r:[b.left,b.right,b.width,b.height,innerWidth]};});check(vis.ok,'bouton « ＋ Livre oublié » visible et assez grand pour le doigt',JSON.stringify(vis.r));
 // ajout d'un cadre pour le livre oublié
 await tap('#review .add48');await waitEditor(page);
 const prop=await page.evaluate(()=>{const t=$('#mbox h3')?.textContent||'';return t;});check(/livre oublié/i.test(prop),'éditeur de cadre ouvert pour le livre oublié',prop);
 await tap('#qeOk');await page.waitForSelector('#review tr[data-i]');await page.waitForTimeout(400);
 const a=await page.evaluate(()=>{const n=detected.find(d=>d.added48);return {rows:$$('#review tr[data-i]').length,n:!!n,row:n&&n.row,pos:detected.filter(d=>d.row===2).sort((p,q)=>p.position-q.position).map(d=>d.title||'?'),box:n&&n._box,idx:detected.indexOf(n),boxes:$$('#review .bbox').length};});
 check(a.rows===4&&a.n&&a.row===2&&a.boxes===4,'livre oublié ajouté au tableau (même étagère que ses voisins)',JSON.stringify(a));
 check(a.box&&a.box[1]>400&&a.box[3]<600&&a.idx===2&&a.pos.join(',')==='Scan 1,Scan 2,?,Scan 3','cadre proposé dans le trou, position entre ses voisins',JSON.stringify(a));
 // recadrer un cadre en le touchant sur la photo
 await tap('#review .bbox[data-bi="0"]');await waitEditor(page);
 const t2=await page.evaluate(()=>$('#mbox h3')?.textContent||'');check(/Recadrer le livre n° 1/.test(t2),'toucher un cadre ouvre son recadrage',t2);
 await page.evaluate(()=>{const b=$('#qeStraight');if(b)b.click();});await page.waitForTimeout(200);await tap('#qeOk');await page.waitForSelector('#review tr[data-i]');await page.waitForTimeout(300);
 const r2=await page.evaluate(()=>({rows:$$('#review tr[data-i]').length,q:!!detected[0].quad,img:!!detected[0].spineImg}));check(r2.rows===4&&r2.q&&r2.img,'cadre recadré, retour à la vérification intacte',JSON.stringify(r2));
 // fermer l'éditeur sans appliquer : rien ne change
 await tap('#review .add48');await waitEditor(page);await page.evaluate(()=>{const x=[...$$('#mbox [data-close]')].pop();x.click();});await page.waitForSelector('#review tr[data-i]');await page.waitForTimeout(300);
 const r3=await page.evaluate(()=>$$('#review tr[data-i]').length);check(r3===4,'« Annuler » dans l\'éditeur : aucun cadre ajouté',String(r3));
 // confirmation : refus
 await page.evaluate(()=>{window.confirm=m=>{window._msg48=m;return false;};});await tap('#rAdd');await page.waitForTimeout(600);const msg=await page.evaluate(()=>window._msg48||'');
 const n1=await page.evaluate(()=>books.length);
 check(/Salon X/.test(msg)&&/étagère 2/.test(msg)&&/\(4\)/.test(msg)&&/déjà présents \(2\)/.test(msg),'confirmation : meuble, étagère, nombre de livres et livres déjà présents',msg.replace(/\n/g,' / '));
 check(n1===2,'refus : aucun livre ajouté',String(n1));
 // confirmation : acceptée
 await page.evaluate(()=>{window.confirm=m=>true;});await tap('#rAdd');await page.waitForTimeout(1500);
 const b=await page.evaluate(()=>({n:books.length,pos:books.filter(x=>x.row===2).sort((p,q)=>p.position-q.position).map(x=>(x.title||'?')+'@'+x.position),u:UNDO.stack.length&&UNDO.stack[UNDO.stack.length-1].added?.length,und:!!document.querySelector('#undo.on')}));
 check(b.n===6&&b.pos.join(',')==='Déjà 1@1,Déjà 2@2,Scan 1@3,Scan 2@4,?@5,Scan 3@6','acceptée : livres rangés à la suite, dans l\'ordre de la photo',JSON.stringify(b));
 check(b.u===4&&b.und,'↶ prêt (bandeau « Annuler » affiché)',JSON.stringify(b));
 // ↶ : bouton du bandeau sur tactile, bouton ↶ de la barre (ou Cmd+Z) sur Mac/PC
 if(touch)await tap('#undoBtn');else{const vb=await page.evaluate(()=>{const u=$('#bUndo');return !!u&&u.offsetParent!==null&&!u.disabled;});if(vb)await page.click('#bUndo');else await page.keyboard.press('Meta+z');}
 await page.waitForTimeout(900);
 const c=await page.evaluate(async()=>({n:books.length,db:(await DB.all('books')).length,t:books.map(x=>x.title).join(',')}));
 check(c.n===2&&c.db===2,'↶ retire les livres ajoutés par le scan (aussi dans la base)',JSON.stringify(c));
 await page.evaluate(()=>redo());await page.waitForTimeout(700);
 const d=await page.evaluate(async()=>({n:books.length,db:(await DB.all('books')).length}));check(d.n===6&&d.db===6,'↷ les remet',JSON.stringify(d));
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
