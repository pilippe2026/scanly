// V2.79 : codes-barres en photo (1 ou plusieurs), lecteur de secours ZXing (iPhone), couplage EAN/ISBN, recherche en fond.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
const FX=path.join(__dirname,'fixtures_v279'),C=JSON.parse(fs.readFileSync(FX+'/codes.json'));
const png=n=>'data:image/png;base64,'+fs.readFileSync(FX+'/'+n+'.png').toString('base64');
const IMG={};['isbn_addon','isbn1','isbn2','isbn3','ean_shop','qr','c128','ean8','upca'].forEach(n=>IMG[n]=png(n));
let run=async function(name,opt){
 console.log('— '+name);
 const T=await start(opt);const {page}=T;await T.open(APP,300);
 await page.evaluate(async I=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',2);
  await DB.putMany('books',[newBook({title:'Livre sans ISBN',author:'',caseId:c.id,row:1,position:1}),newBook({title:'Autre',author:'B',caseId:c.id,row:1,position:2})]);localStorage.setItem('scanly_case',c.id);},IMG);
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>1);await page.waitForTimeout(700);
 /* outils de test : composer des « photos » */
 await page.evaluate(I=>{window.I79=I;window.compose79=async(list,w=1600,h=1000,rot=0,text='')=>{const cv=document.createElement('canvas');cv.width=rot?h:w;cv.height=rot?w:h;const g=cv.getContext('2d');g.fillStyle='#f4efe4';g.fillRect(0,0,cv.width,cv.height);
   if(rot){g.translate(cv.width,0);g.rotate(Math.PI/2);}
   for(const [n,x,y,s] of list){const im=await srcToImg(I[n]);g.drawImage(im,x,y,im.width*(s||1),im.height*(s||1));}
   if(text){g.fillStyle='#222';g.font='28px sans-serif';text.split('\n').forEach((l,i)=>g.fillText(l,60,60+i*36));}
   return srcToImg(cv.toDataURL('image/jpeg',.92));};},IMG);
 const poly=await page.evaluate(async()=>({poly:!!window.BarcodeDetector.poly79,f:(await window.BarcodeDetector.getSupportedFormats()).length}));
 check(poly.poly&&poly.f>=10,'lecteur de secours installé (navigateur sans BarcodeDetector, comme iPhone)',JSON.stringify(poly));
 /* 1. dos de livre : EAN-13 ISBN + code prix 5 chiffres + QR */
 const d1=await page.evaluate(async()=>{const im=await compose79([['isbn_addon',120,380],['qr',1150,420]],1600,1000,0,'Prix TTC France : 15,90 €\nDès 9 ans');const t0=performance.now();const r=await detect79(im,{photo:true});return {ms:Math.round(performance.now()-t0),r,P:pair79(r,{})};});
 const e1=d1.r.find(c=>c.format==='ean_13');
 check(e1&&e1.rawValue===C.isb[0],'EAN-13 (ISBN) lu sur la photo',JSON.stringify(d1.r)+' '+d1.ms+' ms');
 check(e1&&e1.ext==='51299'&&d1.P.extPrice==='12,99 $ US','code prix à 5 chiffres collé à l’EAN',e1&&e1.ext+' / '+d1.P.extPrice);
 check(d1.r.some(c=>c.format==='qr_code'&&c.rawValue.includes(C.isb[2])),'QR Code lu sur la même photo');
 /* 2. pile de livres : 3 codes sur une photo */
 const d2=await page.evaluate(async()=>{const im=await compose79([['isbn1',100,80],['isbn2',760,330],['isbn3',200,640]],1400,1000);return (await detect79(im,{photo:true})).map(c=>c.rawValue);});
 check([1,2,3].every(i=>d2.includes(C.isb[i])),'plusieurs codes-barres sur une seule photo (3 livres)',d2.join(', '));
 /* 3. autres formats + photo de côté */
 const d3=await page.evaluate(async()=>{const o={};for(const n of ['c128','ean8','upca']){const im=await compose79([[n,300,300]],1000,800);o[n]=(await detect79(im,{photo:true})).map(c=>c.format+':'+c.rawValue).join();}
   o.rot=(await detect79(await compose79([['isbn1',200,300]],1200,900,1),{photo:true})).map(c=>c.rawValue).join();return o;});
 check(/code_128:BIB-000123/.test(d3.c128)&&/ean_8:/.test(d3.ean8)&&/upc_a:/.test(d3.upca),'Code 128, EAN-8, UPC-A',JSON.stringify(d3));
 check(d3.rot.includes(C.isb[1]),'code photographié de côté (90°)',d3.rot);
 /* 4. couplage : EAN magasin (non-livre) + ISBN imprimé lu par l'IA, sur la même photo */
 const p4=await page.evaluate(C=>pair79([{rawValue:C.ean,format:'ean_13'}],{isbn:'979-10-354-0012-5',ean:C.ean}),C);
 check(p4.isbn===C.isb[2]&&p4.ean===C.ean&&p4.isbnFrom==='texte','EAN-13 magasin couplé à l’ISBN imprimé',JSON.stringify(p4));
 /* mocks : bases de livres et IA */
 await page.evaluate(C=>{localStorage.setItem('scanly_key','test');window.__ai=0;window.__look=0;window.LOOKMS=0;window.AIMS=0;
  isbnLookup=async(isbn)=>{window.__look++;await sleep(window.LOOKMS);return {isbn,found:true,title:'Titre base '+isbn.slice(-3),author:'Auteur Base',publisher:'Gallimard',year:2019,pages:320,sources:['Google Books'],errors:[]};};
  gemini=async(parts)=>{window.__ai++;await sleep(window.AIMS);return {isbn:null,prix_eur:15.9,prix_texte:'15,90 € TTC',age:'Dès 9 ans',depot_legal:'mars 2021',edition:'2e édition',collection:'Folio Junior',resume:'Un résumé lu sur le dos.',editeur:'Gallimard Jeunesse',livre_cadre:[50,100,950,700]};};},C);
 /* 5. fiche › livre 3D › Notice › Photographier les codes-barres */
 await page.evaluate(()=>{NAV.list=books.slice().sort((a,b)=>a.position-b.position).map(b=>b.id);openBook(NAV.list[0],false,true);});await page.waitForTimeout(700);
 await page.evaluate(()=>openZoom55());await page.waitForTimeout(500);await page.evaluate(()=>$('#zoom55 .z60-tab[data-grp60="notice"]').click());await page.waitForTimeout(300);
 const m=await page.evaluate(()=>[...$$('#zoom55 .z60-item')].map(i=>i.dataset.t58+'='+i.textContent.trim()));
 check(m.length===6&&/^bCodes79=Photographier les codes-barres/.test(m[1]),'menu Notice : « Photographier les codes-barres »',m.join(' | '));
 if(OUT)await page.screenshot({path:OUT+'/notice79_'+name+'.png'});
 await page.evaluate(()=>$('#zoom55 .z60-item[data-t58="bCodes79"]').click());await page.waitForTimeout(700);
 const md=await page.evaluate(()=>({open:!!$('#c79Shot'),zoom:Z55.open,over:[...$$('#mbox .btn')].filter(b=>b.getBoundingClientRect().right>innerWidth+1).length}));
 check(md.open&&!md.zoom&&!md.over,'fenêtre des codes-barres ouverte, rien ne déborde',JSON.stringify(md));
 await page.evaluate(()=>{window.LOOKMS=1800;});
 await page.evaluate(async()=>{const im=await compose79([['isbn_addon',120,380]],1600,1000,0,'Prix 15,90 €');await FX79.job.addShot(im,true);});
 await page.waitForTimeout(300);
 const sm=await page.evaluate(()=>({t:$('#c79Sum').innerText,back:$('#c79Back').checked,ok:!$('#c79Ok').disabled}));
 check(/Dès 9 ans/.test(sm.t)&&/15,9/.test(sm.t)&&/mars 2021/.test(sm.t)&&sm.back&&sm.ok,'résumé : ISBN, prix imprimé, âge, dépôt légal',sm.t.replace(/\n/g,' · '));
 if(OUT)await page.screenshot({path:OUT+'/codes79_'+name+'.png'});
 await page.evaluate(()=>$('#c79Ok').click());await page.waitForTimeout(400);
 const f1=await page.evaluate(()=>({isbn:$('#eIsbn').value,price:$('#ePrice').value,age:$('#eAge79').value,dl:$('#eDl79').value,ed:$('#eEd79').value,author:$('#eAuthor').value,modal:$('#modal').classList.contains('on')}));
 check(f1.isbn===C.isb[0]&&f1.price==='15.9'&&f1.age==='Dès 9 ans'&&f1.dl==='mars 2021'&&/Folio Junior/.test(f1.ed)&&!f1.modal,'fiche remplie (cases vides seulement)',JSON.stringify(f1));
 check(f1.author==='','bases de livres encore en cours…',f1.author);
 await page.waitForTimeout(2200);
 const f2=await page.evaluate(()=>{const b=books.find(x=>x.title==='Livre sans ISBN');return {author:$('#eAuthor').value,title:$('#eTitle').value,db:b&&{a:b.author,age:b.age79,back:!!b.backCover,src:b.priceSource,codes:(b.codes79||[]).length}};});
 check(f2.author==='Auteur Base'&&f2.title==='Livre sans ISBN','recherche en fond : auteur arrivé ensuite, titre gardé',JSON.stringify(f2));
 check(f2.db&&f2.db.age==='Dès 9 ans'&&f2.db.back&&f2.db.src==='Prix imprimé'&&f2.db.codes>=1,'livre enregistré : âge, dos, prix imprimé, codes',JSON.stringify(f2.db));
 await page.evaluate(()=>{$('#eAge79').value='8-12 ans';$('#bSave').click();});await page.waitForTimeout(600);
 check(await page.evaluate(()=>books.find(x=>x.title==='Livre sans ISBN').age79)==='8-12 ans','case Âge conseillé enregistrée');
 if(OUT){await page.evaluate(()=>{openBook(books.find(x=>x.title==='Livre sans ISBN').id);});await page.waitForTimeout(500);await page.evaluate(()=>$('#eAge79').scrollIntoView({block:'center'}));await page.screenshot({path:OUT+'/fiche79_'+name+'.png'});}
 await page.evaluate(()=>closeDrawer&&closeDrawer());await page.waitForTimeout(300);
 /* 6. Scanner plusieurs livres : une photo = 3 livres ; infos arrivées après « Ranger » */
 await page.evaluate(()=>{window.LOOKMS=0;openRafale27();});await page.waitForTimeout(500);
 check(await page.evaluate(()=>!!$('#rf79Shot')&&!!$('#rf79File')),'boutons Photographier / Photos… dans Scanner plusieurs livres');
 if(OUT)await page.screenshot({path:OUT+'/rafale79_'+name+'.png'});
 await page.evaluate(async()=>{await rfShot79(await compose79([['isbn1',100,80],['isbn2',760,330],['isbn3',200,640]],1400,1000));});await page.waitForTimeout(400);
 const n3=await page.evaluate(()=>$$('#rfList .rf27-item').length);
 check(n3===3,'une photo, 3 livres ajoutés à la liste',n3);
 await page.evaluate(()=>{window.AIMS=1500;});
 await page.evaluate(async()=>{window.__p=rfShot79(await compose79([['isbn_addon',120,380]],1600,1000));});await page.waitForTimeout(600);
 const n4=await page.evaluate(()=>$$('#rfList .rf27-item').length);
 check(n4===4,'4e livre (photo du dos) ajouté pendant que l’IA lit le texte',n4);
 await page.evaluate(()=>$('#rfSave').click());await page.waitForTimeout(400);
 await page.evaluate(()=>window.__p);await page.waitForTimeout(500);
 const late=await page.evaluate(C=>{const b=books.find(x=>x.isbn===C.isb[0]&&x.addedAt>RF79.t0);return b&&{age:b.age79,p:b.price,src:b.priceSource,ext:b.priceExt79};},C);
 check(late&&late.age==='Dès 9 ans'&&late.p===15.9&&late.ext==='12,99 $ US','infos du dos ajoutées au livre après « Ranger » (fond)',JSON.stringify(late));
 /* 7. caméra : code lu tout seul (lecteur de secours) */
 await page.evaluate(async()=>{const cv=document.createElement('canvas');cv.width=1280;cv.height=720;const g=cv.getContext('2d');const im=await srcToImg(I79.isbn2);
  const draw=()=>{g.fillStyle='#fff';g.fillRect(0,0,1280,720);g.drawImage(im,400,200);};draw();setInterval(draw,100);navigator.mediaDevices.getUserMedia=async()=>cv.captureStream(15);});
 await page.evaluate(()=>{openBook(books.find(x=>x.title==='Autre').id);});await page.waitForTimeout(500);
 await page.evaluate(()=>$('#dBody #bCodes79').click());await page.waitForTimeout(3500);
 const lv=await page.evaluate(()=>$('#c79Sum').innerText);
 check(lv.includes(C.isb[2]),'caméra : code-barres lu automatiquement',lv.replace(/\n/g,' · '));
 await page.evaluate(()=>closeModal());
 /* 8. ancienne fenêtre « Scanner le code-barres » : détection automatique avec le lecteur de secours */
 await page.evaluate(()=>{window.__got=null;openBarcode(c=>{window.__got=c;});});await page.waitForTimeout(3500);
 check(await page.evaluate(()=>window.__got)===C.isb[2],'Scanner le code-barres : lecture automatique (iPhone aussi)');
 const h=await page.evaluate(()=>{const all=themes51().flatMap(t=>t.topics||[]);const p=all.find(x=>x.k79);return p&&{v:p.v,n:p.steps.length};});
 check(h&&h.v.includes('2.79')&&h.n===3,'sujet d’aide V2.79',JSON.stringify(h));
 check(await page.evaluate(()=>VERSION)>='2.79','version 2.79');
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
};
(async()=>{
 const ONLY=process.env.ONLY;const R0=run;run=(n,o)=>!ONLY||ONLY.split(',').includes(n)?R0(n,o):null;
 await run('pc',{viewport:{width:1280,height:900}});
 await run('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:47,bottom:34}});
 await run('iphone_se',{viewport:{width:320,height:568},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}});
 console.log(failures()?'ÉCHECS : '+failures():'TOUT OK');process.exit(failures()?1:0);
})();
