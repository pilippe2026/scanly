// V3.13 : changer l'ISBN en scannant (confirmation), dimensions du livre (cm) dans la fiche et en 3D.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const A='9782070612758',B='9782070584628';
(async()=>{
 for(const [name,opt] of [['PC',{}],['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,400);
  await page.evaluate(async(A)=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',3);await DB.putMany('books',[newBook({id:'b1',title:'Livre un',author:'A',isbn:A,caseId:c.id,row:1,position:0}),newBook({id:'b2',title:'Livre deux',author:'B',caseId:c.id,row:1,position:1})]);localStorage.setItem('scanly_case',c.id);},A);
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=2);await page.waitForTimeout(800);
  await page.evaluate(B=>{window.isbnLookup=async()=>({found:false,sources:[]});window.ASK312_FORCE=true;window.openBarcode=cb=>setTimeout(()=>cb(B),30);openBook('b1');},B);await page.waitForTimeout(1200);
  // 1. « Scanner le code-barres » sur un livre qui a déjà un ISBN
  await page.evaluate(()=>document.getElementById('bScanIsbn').click());await page.waitForTimeout(500);
  const a=await page.evaluate(()=>{const e=document.getElementById('ask312');if(!e)return null;const r=e.querySelector('.a312-box').getBoundingClientRect();return {t:e.querySelector('.a312-t').textContent,ok:e.querySelector('[data-a="1"]').textContent,inView:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth};});
  check(a&&/Êtes-vous sûr de vouloir changer ce numéro/.test(a.t)&&a.t.includes(A)&&a.t.includes(B)&&a.inView,'scan : « Êtes-vous sûr de vouloir changer ce numéro ? » avec l’ancien et le nouveau',JSON.stringify(a));
  if(OUT&&name==='iPhone')await page.screenshot({path:OUT+'/isbn_confirmation_iphone.png'});
  await page.click('#ask312 [data-a="0"]');await page.waitForTimeout(300);
  check(await page.evaluate(A=>$('#eIsbn').value===A,A),'« Annuler » : l’ancien ISBN est gardé');
  await page.evaluate(()=>document.getElementById('bScanIsbn').click());await page.waitForTimeout(500);
  await page.click('#ask312 [data-a="1"]');await page.waitForTimeout(400);
  check(await page.evaluate(B=>$('#eIsbn').value===B,B),'« Changer le numéro » : le champ ISBN prend le nouveau numéro');
  await page.evaluate(()=>document.getElementById('bSave').click());await page.waitForTimeout(1500);
  check(await page.evaluate(B=>books.find(b=>b.id==='b1').isbn===B,B),'Enregistrer : le nouvel ISBN est enregistré');
  // même numéro : aucune question
  await page.evaluate(()=>document.getElementById('bScanIsbn').click());await page.waitForTimeout(500);
  check(await page.evaluate(()=>!document.getElementById('ask312')),'même numéro rescanné : pas de question');
  // 2. « Photographier les codes-barres » : avant V3.13 « Il ne sera pas remplacé »
  await page.evaluate(async A=>{const b=books.find(x=>x.id==='b1');b.isbn=A;await saveBook(b);openBook('b1');},A);await page.waitForTimeout(900);
  await page.evaluate(B=>{window.getUserMediaOld=navigator.mediaDevices&&navigator.mediaDevices.getUserMedia;const b=books.find(x=>x.id==='b1');openCodes79(b,false);const J=FX79.job;J.shots.push({codes:[{rawValue:B,format:'ean_13'}]});J.P=pair79(J.shots.flatMap(s=>s.codes),J.text);J.draw();},B);await page.waitForTimeout(400);
  const w=await page.evaluate(()=>({warn:(document.querySelector('#c79Sum .bad79')||{}).textContent||'',dis:$('#c79Ok').disabled}));
  check(/sera remplacé après votre confirmation/.test(w.warn)&&!w.dis,'codes-barres en photo : annonce le remplacement après confirmation',JSON.stringify(w));
  await page.evaluate(()=>$('#c79Ok').click());await page.waitForTimeout(400);
  check(await page.evaluate(()=>!!document.getElementById('ask312')),'« Appliquer à la fiche » : demande de confirmation');
  await page.click('#ask312 [data-a="1"]');await page.waitForTimeout(1500);
  const c=await page.evaluate(()=>({isbn:books.find(x=>x.id==='b1').isbn,old:books.find(x=>x.id==='b1').isbnOld313,fld:($('#dBody #eIsbn')||{}).value}));
  check(c.isbn===B&&c.old===A&&c.fld===B,'confirmé : ISBN remplacé (livre et fiche), ancien gardé en mémoire',JSON.stringify(c));
  // 3. dimensions
  await page.evaluate(()=>{localStorage.setItem('scanly_fiche312','simple');apply312();openBook('b1');});await page.waitForTimeout(900);
  check(await page.evaluate(()=>{const e=$('#dBody #eDimH');return !!e&&!e.offsetParent&&!!e.closest('details[data-sec=edit78]');}),'fiche simple : dimensions rangées dans « Édition et classement »');
  await page.evaluate(()=>{const m=document.getElementById('bMore312');m.scrollIntoView();m.click();});await page.waitForTimeout(500);
  const v=await page.evaluate(()=>{const r=['eDimH','eDimL','eDimE'].map(i=>{const e=$('#dBody #'+i);const b=e.getBoundingClientRect();return {vis:!!e.offsetParent,in:b.left>=0&&b.right<=innerWidth,w:Math.round(b.width),mode:e.inputMode};});return {r,empty:[...document.querySelectorAll('#dBody .dim313')].filter(g=>!g.children.length).length};});
  check(v.r.every(x=>x.vis&&x.in&&x.w>=60&&x.mode==='decimal'),'toute la fiche : Hauteur, Largeur, Épaisseur visibles, clavier décimal',JSON.stringify(v));
  await page.evaluate(()=>{$('#dBody #eDimE').scrollIntoView({block:'center'});});
  if(OUT&&name==='iPhone')await page.screenshot({path:OUT+'/dimensions_iphone.png'});
  const w0=await page.evaluate(()=>bookDims(books.find(x=>x.id==='b1')));
  await page.fill('#eDimH','21,5');await page.fill('#eDimL','14');await page.fill('#eDimE','4.6');
  await page.evaluate(()=>document.getElementById('bSave').click());await page.waitForTimeout(1500);
  const d=await page.evaluate(()=>{const b=books.find(x=>x.id==='b1');const D=bookDims(b),V=dims64(b),el=document.querySelector('#unit .book[data-id="b1"]');return {dimH:b.dimH,dimL:b.dimL,dimE:b.dimE,D,V,el:el?[parseFloat(el.style.width),parseFloat(el.style.height)]:null,f:$('#dBody #eDimH')&&$('#dBody #eDimH').value};});
  check(d.dimH===21.5&&d.dimL===14&&d.dimE===4.6&&d.f==='21,5','enregistré en cm (virgule ou point acceptés), affiché avec une virgule',JSON.stringify(d));
  check(d.D.h===151&&d.D.w===64&&d.D.w>w0.w,'pièce 3D : taille du livre d’après les dimensions',JSON.stringify([w0,d.D,d.el]));
  check(Math.abs(d.V.W/d.V.H-14/21.5)<.02&&Math.abs(d.V.D/d.V.H-4.6/21.5)<.02,'livre 3D de la fiche : proportions des dimensions',JSON.stringify(d.V));
  await page.fill('#eDimE','');await page.evaluate(()=>document.getElementById('bSave').click());await page.waitForTimeout(1200);
  check(await page.evaluate(()=>books.find(x=>x.id==='b1').dimE==null),'épaisseur effacée : retour à la taille automatique');
  check(await page.evaluate(()=>{const e=themes51().flatMap(t=>t.topics);return e.some(p=>(p.v||[]).includes('3.13')&&/ISBN/.test(p.t))&&e.some(p=>(p.v||[]).includes('3.13')&&/Dimensions/.test(p.t))&&!helpCoverage61().some(x=>!x.ok)&&VERSION>='3.13'&&steps41().some(s=>/dimensions/.test(s.x||''));}),'aide, visite guidée et version 3.13');
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
  await T.close();
 }
 console.log(failures()?`\n${failures()} échec(s)`:'\nV3.13 : tout est OK');process.exit(failures()?1:0);
})();
