// V3.00 : le dos des livres (4e de couverture) est cherché tout seul (fiches produit), vérifié par le code-barres, à confirmer sinon.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
const F=n=>fs.readFileSync(path.join(__dirname,'fixtures_v300',n));
const COV=F('couverture.png'),BON=F('dos_bon.png'),AUTRE=F('dos_autre.png'),SANS=F('dos_sans_code.png');
const GIF=Buffer.from('R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==','base64');
const CORS={'access-control-allow-origin':'*'};
const IMG=(r,b)=>r.fulfill({status:200,headers:CORS,contentType:'image/png',body:b});
// ISBN-10 : A 2266117920 (dos = PT02), B 2744121932 (PT01 = autre livre, puis rien ; Leclerc _2 sans code), C 2020552302 (rien)
const AMZ={'2266117920.01.PT01':COV,'2266117920.01.PT02':BON,'2744121932.01.PT01':AUTRE};
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);await T.ctx.addInitScript(()=>{try{localStorage.setItem('scanly_shop325','1');}catch(e){}}); /* V3.25 : sites marchands activés pour ce test */const {page}=T;const hits=[];let ai=0;
 T.st.mock={
  'm.media-amazon.com':(r,u)=>{hits.push(u.pathname);const k=Object.keys(AMZ).find(k=>u.pathname.includes(k+'.'));return k?IMG(r,AMZ[k]):r.fulfill({status:200,headers:CORS,contentType:'image/gif',body:GIF});},
  'media.e.leclerc':(r,u)=>{hits.push(u.pathname);return /9782744121937_2$/.test(u.pathname)?IMG(r,SANS):r.fulfill({status:404,headers:CORS,body:''});},
  'generativelanguage.googleapis.com':(r,u)=>{ai++;return r.fulfill({status:200,headers:CORS,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:'{"dos":true,"meme_livre":true}'}]}}]})});},
 };
 await T.open(APP,300);
 const cov='data:image/png;base64,'+COV.toString('base64');
 await page.evaluate(async cov=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_back301','0');
   const c=await newCase('Salon',3);const L=[
    newBook({id:'A',title:'Dune',author:'Frank Herbert',isbn:'9782266117920',cover:cov,caseId:c.id,row:1,position:1}),
    newBook({id:'B',title:'Le Journal de Bridget Jones',author:'Helen Fielding',isbn:'9782744121937',caseId:c.id,row:1,position:2}),
    newBook({id:'C',title:'Dernières nouvelles du cosmos',author:'Hubert Reeves',isbn:'9782020552301',caseId:c.id,row:1,position:3}),
    newBook({id:'D',title:'Dos photographié',isbn:'9782266117920',backCover:'data:image/png;base64,iVBORw0KGgo=',caseId:c.id,row:1,position:4}),
    newBook({id:'E',title:'Sans ISBN',author:'X',caseId:c.id,row:1,position:5})];
   await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);},cov);
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>4);await page.waitForTimeout(600);
 const todo=await page.evaluate(()=>todo300(true).map(b=>b.id).join(''));
 check(todo==='ABC','à chercher : livres avec ISBN, sans dos (pas le dos photographié, pas sans ISBN)',todo);
 check(await page.evaluate(()=>!DOS300.busy&&DOS300.tries===0),'pas de recherche automatique pendant les tests (navigator.webdriver)');
 const u0=await page.evaluate(()=>J70.J.undo.length);
 await page.evaluate(()=>DOS300.run({bulk:true,all:true}));
 let S=await page.evaluate(()=>{const g=id=>books.find(b=>b.id===id);return {A:(g('A').backCover||'').slice(0,22),Asrc:g('A').backSrc89,Aurl:g('A').backUrl300,B:g('B').backCover||null,Bc:g('B').backCand300,C:!!g('C').backCover||!!g('C').backCand300,D:g('D').backCover,fail:Object.keys(JSON.parse(localStorage.getItem('scanly_back300fail')||'{}')).join(''),undo:J70.J.undo.length};});
 check(S.A==='data:image/jpeg;base64'&&S.Asrc==='Amazon'&&/PT02/.test(S.Aurl||''),'A : la vue identique à la couverture est refusée, le dos au code-barres = ISBN est enregistré sur l’appareil',JSON.stringify({A:S.A,src:S.Asrc,url:S.Aurl}));
 check(!S.B&&S.Bc&&/media\.e\.leclerc\/9782744121937_2/.test(S.Bc.url),'B : dos d’un autre livre (code-barres) refusé ; image sans code = « à confirmer », pas enregistrée',JSON.stringify(S.Bc));
 check(!S.C&&S.fail==='C','C : rien trouvé, réessayé plus tard seulement',S.fail);
 check(S.D==='data:image/png;base64,iVBORw0KGgo=','un dos photographié n’est jamais remplacé');
 check(S.undo===u0,'recherche de fond : rien dans ↶',S.undo-u0);
 check(!hits.some(h=>/2744121932\.01\.PT03/.test(h)),'vues Amazon : on s’arrête à la première vue absente',hits.filter(h=>/2744121932/.test(h)).join(' '));
 const saved=await page.evaluate(async()=>{const r=await DB.all('books');return (r.find(b=>b.id==='A').backCover||'').slice(0,5);});
 check(/^(data:|blob:|§img)/.test(saved),'dos enregistré dans la bibliothèque',saved);
 // Paramètres
 await page.evaluate(()=>openSettings());await page.waitForTimeout(400);
 const P=await page.evaluate(()=>{const p=$('#pBack300');if(!p)return null;const d=p.closest('details');if(d)d.open=true;p.scrollIntoView({block:'center'});return {t:p.textContent.replace(/\s+/g,' '),auto:$('#pBackAuto300').checked,ok:!!$('#pBackOk300'),run:!!$('#pBackRun300')};});
 check(P&&/Dos des livres \(4e de couverture\) : 2/.test(P.t)&&/à confirmer : 1/.test(P.t)&&P.auto&&P.ok&&P.run,'Paramètres : compteur, case automatique, boutons',JSON.stringify(P));
 if(OUT){await page.waitForTimeout(300);await page.screenshot({path:OUT+'/dos_parametres_'+name+'.png'});}
 await page.evaluate(()=>$('#pBackOk300').click());await page.waitForTimeout(500);
 const G=await page.evaluate(()=>({n:$$('#mbox .c300').length,img:!!$('#mbox .c300 img')}));
 check(G.n===1&&G.img,'« Dos à confirmer » : grille avec l’image',JSON.stringify(G));
 if(OUT)await page.screenshot({path:OUT+'/dos_confirmer_'+name+'.png'});
 const tap=async sel=>{if(opt.ctxOpts?.hasTouch)await page.tap(sel);else await page.click(sel);};
 await tap('#mbox [data-c300="yes"]');await page.waitForTimeout(800);
 S=await page.evaluate(()=>{const b=books.find(b=>b.id==='B');return {back:(b.backCover||'').slice(0,22),cand:!!b.backCand300,open:$('#modal').classList.contains('on'),undo:J70.J.undo.length};});
 check(S.back==='data:image/jpeg;base64'&&!S.cand&&!S.open,'« C’est le dos » : dos enregistré, fenêtre refermée',JSON.stringify(S));
 check(S.undo-u0===1,'confirmer = une étape ↶',S.undo-u0);
 // case automatique
 await page.evaluate(()=>{openSettings();});await page.waitForTimeout(300);
 await page.evaluate(()=>{const c=$('#pBackAuto300');c.checked=false;c.dispatchEvent(new Event('change'));});
 check(await page.evaluate(()=>localStorage.getItem('scanly_back300')==='0'&&!DOS300.on()),'case « Chercher automatiquement » décochée = arrêt');
 await page.evaluate(()=>{localStorage.removeItem('scanly_back300');closeModal();});
 // Fiche › livre 3D › Couverture : bouton pour CE livre, même avec une couverture
 await page.evaluate(async cov=>{const c=books[0].caseId;const L=[newBook({id:'F',title:'Dune (2e exemplaire)',author:'Frank Herbert',isbn:'9782266117920',cover:cov,caseId:c,row:2,position:1})];await DB.putMany('books',L);books.push(...L);renderAll();},cov);
 await page.evaluate(()=>{NAV.list=['F'];NAV.cur='F';openBook('F');});await page.waitForTimeout(500);
 const bt=await page.evaluate(()=>({b:$('#dBody #bBackFind300')?.textContent,inMenu:TOOLS58.cover.includes('#bBackFind300'),hid:HID62.cover.includes('#bBackFind300'),noA:!$('#dBody #bBackFind300')?.onclick}));
 check(bt.b==='Chercher le dos sur Internet'&&bt.inMenu&&bt.hid,'livre 3D › Couverture › « Chercher le dos sur Internet » (livre avec couverture)',JSON.stringify(bt));
 await page.evaluate(()=>{try{openZoom55();}catch(e){}});await page.waitForTimeout(400);
 const menu=await page.evaluate(async()=>{const t=$('#zoom55.on .z60-tab[data-grp60="cover"]');if(t)openMenu60(t);await new Promise(r=>setTimeout(r,200));return [...document.querySelectorAll('#zoom55 .z60-item, #zoom55 [data-t58]')].map(x=>x.textContent.trim()).join(' | ');});
 check(/Chercher le dos sur Internet/.test(menu),'présent dans le menu Couverture du livre 3D',menu.slice(0,200));
 if(OUT)await page.screenshot({path:OUT+'/dos_menu3d_'+name+'.png'});
 await page.evaluate(()=>{try{closeZoom55();}catch(e){}});await page.waitForTimeout(300);
 await page.evaluate(()=>$('#dBody #bBackFind300').click());
 await page.waitForFunction(()=>!!books.find(b=>b.id==='F').backCover,null,{timeout:20000}).catch(()=>{});await page.waitForTimeout(500);
 S=await page.evaluate(()=>{const b=books.find(b=>b.id==='F');return {back:(b.backCover||'').slice(0,22),btn:!!$('#dBody #bBackFind300'),face:!!$('#dBody #b3v img[src^="data:image/jpeg"]')};});
 check(S.back==='data:image/jpeg;base64'&&!S.btn,'fiche : dos trouvé, bouton disparu',JSON.stringify(S));
 // IA : image sans code-barres confirmée par Gemini
 await page.evaluate(async()=>{localStorage.setItem('scanly_key','AIzaTEST123456');localStorage.setItem('scanly_model','gemini-2.5-flash');try{cfg.key='AIzaTEST123456';}catch(e){}
   const c=books[0].caseId;const L=[newBook({id:'G',title:'Le Journal de Bridget Jones',author:'Helen Fielding',isbn:'9782744121937',caseId:c,row:2,position:2})];await DB.putMany('books',L);books.push(...L);});
 const r=await page.evaluate(async()=>{const b=books.find(b=>b.id==='G');const r=await find300(b,{ai:true});return r&&{state:r.state,why:r.why,src:r.src};});
 check(r&&r.state==='ok'&&r.why==='IA'&&ai>0,'avec la clé Gemini : image sans code-barres confirmée par l’IA',JSON.stringify(r)+' ai='+ai);
 // aide
 check(await page.evaluate(()=>themes51().flatMap(t=>t.topics).some(p=>p.k300&&p.v.includes('3.00'))),'aide : « Le dos des livres (4e de couverture) »');
 check(await page.evaluate(()=>steps41().some(s=>/dos des livres/.test(s.x||''))),'visite guidée mise à jour');
 check(await page.evaluate(()=>!helpCoverage61||!helpCoverage61().some(x=>x.v==='3.00'&&!x.ok&&!x.skip)),'helpCoverage61 couvre la 3.00');
 check(parseFloat(await page.evaluate(()=>VERSION))>=3,'version ≥ 3.00');
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
}
(async()=>{
 const ONLY=process.env.ONLY;const R=(n,o)=>!ONLY||ONLY.split(',').includes(n)?run(n,o):null;
 await R('pc',{viewport:{width:1280,height:900}});
 await R('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:47,bottom:34}});
 await R('ipad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:24,bottom:20}});
 console.log(failures()?'ÉCHECS : '+failures():'TOUT OK');process.exit(failures()?1:0);
})();
