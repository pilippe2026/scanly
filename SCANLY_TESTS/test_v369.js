// V3.69 : liste « En librairie » (tomes manquants + souhaits, cochable hors connexion), achat rangé dans la série avec prix payé,
// partage en image et PDF, valeur de la collection et export assurance (PDF, CSV), champs de la fiche.
const {start,check,failures}=require('./harness');const fs=require('fs');const APP=process.argv[2],OUT=process.argv[3]||'';
const IP={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}};
async function run(name,opt,lang){
 console.log('— '+name);const T=await start(opt);const {page}=T,w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
 const shot=async n=>{if(OUT)await page.screenshot({path:`${OUT}/v369_${name}_${n}.png`});};
 await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');delete window.showSaveFilePicker;});
 await T.open(APP,600);
 await ev(async lang=>{if(lang)localStorage.setItem('scanly_language',lang);const c=await newCase('Salon',3);localStorage.setItem('scanly_case',c.id);const L=[];let p=1;
  for(const v of [1,2,3,5,8])L.push(newBook({title:'Astro '+v,series:'Astro',volume:v,author:'Zoé Étoile',type:'BD',publisher:'Éd. Lune',year:2020,isbn:'978000000000'+v,caseId:c.id,position:p++,price:10,priceSource:'Google Books'}));
  L.push(newBook({title:'Vieux roman',author:'B',caseId:c.id,row:2,position:1,price:20,priceSource:'Estimation IA'}));
  L.push(newBook({title:'Sans prix',author:'C'}));L.push(newBook({title:'Numérique',author:'D',price:99,format323:'numerique'}));
  L.push(newBook({title:'Médiathèque',author:'E',price:50,lib338:{n:'M',d:'2026-12-01',due:'2027-01-01'}}));
  L.push(newBook({title:'Désiré',author:'F',wish:true,wishPriority:'high',wishTarget:15,wishReason:'SECRET',notes:'SECRET'}));
  L.push(newBook({title:'Astro 4',series:'Astro',volume:4,author:'Zoé Étoile',wish:true}));
  await DB.putMany('books',L);},lang);
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db&&books.length>=11,null,{timeout:20000});await w(1000);
 check(await ev(()=>VERSION>='3.69'),'version ≥ 3.69');
 // 1. liste en librairie, hors connexion
 await ev(()=>setView('series'));await w(400);await T.ctx.setOffline(true);await page.click('#v-series [data-shop366]');await w(300);await shot('librairie');
 const A=await ev(()=>({v:[...document.querySelectorAll('.ch366 [data-tick366]')].map(b=>b.textContent).join(),w:[...document.querySelectorAll('.wr366')].length,gold:document.querySelector('.ch366 .w366').textContent,own:/1–3, 5, 8/.test(document.querySelector('.sr366').textContent),
  big:[...document.querySelectorAll('.ch366 button,.wr366,.foot366 button')].every(b=>b.getBoundingClientRect().height>=44),fit:document.querySelector('#mbox').scrollWidth<=document.querySelector('#mbox').clientWidth+1}));
 check(A.v==='4,6,7'&&A.w===1&&A.gold==='4'&&A.own,'tomes manquants 4, 6, 7 + un souhait seul',JSON.stringify(A));check(A.big&&A.fit,'cibles ≥ 44 px, rien ne dépasse');
 await page.fill('#shQ366','desire');check(await ev(()=>!document.querySelector('.ch366')&&document.querySelectorAll('.wr366').length===1),'recherche sans accent');await page.fill('#shQ366','');
 for(const k of ['6','4'])await page.click(`.ch366 [data-tick366$="|${k}"]`);await page.click('.wr366');
 check(await ev(()=>/^3/.test(document.querySelector('#shN366').textContent)),'3 livres cochés');
 await T.ctx.setOffline(false);await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db&&books.length>=11,null,{timeout:20000});await w(800);
 await ev(()=>openShop366());check(await ev(()=>document.querySelectorAll('[data-tick366][aria-pressed=true]').length)===3,'coches gardées après fermeture de l’application');
 // 2. achat
 await page.click('#shBuy366');await page.fill('#pay366_0','7.5');await shot('prix');await page.click('#payOk366');await w(900);
 const B=await ev(()=>{const f=v=>books.filter(b=>b.series==='Astro'&&b.volume===v),o=books.filter(b=>b.series==='Astro'&&!b.wish).sort((a,b)=>a.position-b.position).map(b=>b.volume).join();
  return {n4:f(4).length,p4:f(4)[0].paid366,d4:f(4)[0].bought366===today(),o,sameCase:f(6)[0].caseId===cases[0].id,des:books.find(b=>b.title==='Désiré').wish,wish:books.filter(b=>b.wish).length,left:localStorage.getItem('scanly_shop366'),pos:new Set(books.filter(b=>b.series==='Astro').map(b=>b.position)).size};});
 check(B.n4===1&&B.p4===7.5&&B.d4,'tome 4 acheté : prix payé et date',JSON.stringify(B));check(B.o==='1,2,3,4,5,6,8'&&B.sameCase&&B.pos===7,'tomes rangés dans l’ordre de la série',B.o);
 check(B.des===false&&B.wish===0&&!B.left,'souhait devenu livre, coches vidées');
 // 3. valeur : 7,5 payé + 5×10 public + 20 estimé par l'IA + 50 estimés faute de prix (V4.69) (numérique et médiathèque exclus)
 const V=await ev(()=>{const r=value366();return {t:r.total,p:r.nPaid,pub:r.nPub,e:r.nEst,n:r.none,num:r.num};});
 check(V.t===127.5&&V.p===1&&V.pub===5&&V.e===4&&V.n===0&&V.num===1,'valeur de la collection',JSON.stringify(V));
 await ev(()=>setView('dash'));await w(400);check(await ev(()=>/127,50/.test(document.querySelector('#dVal366').textContent)),'carte du tableau de bord');
 await page.click('#dVal366 [data-value366]');await w(200);const id=await ev(()=>books.find(b=>b.title==='Vieux roman').id);await page.fill('#p366_'+id,'5');await page.locator('#p366_'+id).blur();await w(400);
 check(await ev(id=>books.find(b=>b.id===id).paid366===5&&books.find(b=>b.id===id).price===20&&/112,50/.test(document.querySelector('#vSum366').textContent),id),'prix payé saisi : total à jour, prix public gardé');await shot('valeur');
 // 4. PDF et CSV
 const save=async sel=>{const [d]=await Promise.all([page.waitForEvent('download'),page.click(sel)]);const f=await d.path();return {n:d.suggestedFilename(),b:fs.readFileSync(f)};};
 await page.fill('#vOwn366','Famille Étoile');const csv=await save('#vCsv366');const ct=csv.b.toString('utf8');check(/\.csv$/.test(csv.n)&&ct.split('\n').length===11&&/"7,50"/.test(ct)&&!/Numérique|Médiathèque/.test(ct),'CSV assurance',csv.n);
 const pdfOK=b=>{const s=b.toString('latin1'),x=+s.match(/startxref\n(\d+)/)[1],off=[...s.slice(x).matchAll(/(\d{10}) 00000 n/g)].map(m=>+m[1]);return s.startsWith('%PDF-1.4')&&s.slice(x,x+4)==='xref'&&off.length>5&&off.every((o,i)=>s.slice(o,o+12).startsWith(`${i+1} 0 obj`));};
 await page.click('#vPdf366');await page.waitForSelector('#outSave366',{timeout:20000});await shot('pdf_assurance');const pdf=await save('#outSave366');check(/\.pdf$/.test(pdf.n)&&pdfOK(pdf.b),'inventaire PDF valide',pdf.b.length+' octets');if(OUT)fs.writeFileSync(`${OUT}/v369_${name}_assurance.pdf`,pdf.b);
 // 5. partage
 await ev(async()=>{closeModal();const L=[];for(let i=0;i<30;i++)L.push(newBook({title:'Envie '+i,author:'G',wish:true,wishReason:'SECRET',notes:'SECRET'}));books.push(...L);await DB.putMany('books',L);renderAll();setView('wish');});await w(400);
 check(await ev(()=>!!document.querySelector('#v-wish [data-shop366]')),'« En librairie » aussi dans Souhaits');
 await page.click('#wishShare27');await page.click('[data-kind366=both]');const tx=await ev(()=>document.querySelector('#wsTxt').value);check(/Envie 3/.test(tx)&&/Astro.*7/.test(tx)&&!/SECRET|Salon/.test(tx),'texte : souhaits et manquants, rien de privé');await shot('partage');
 await page.click('#wsImg366');await page.waitForSelector('#outSave366',{timeout:20000});const im=await ev(async()=>{const i=document.querySelector('.out366 img');await i.decode();return [i.naturalWidth,i.naturalHeight];});check(im[0]===1080&&im[1]>4000,'image',im.join('×'));
 const jpg=await save('#outSave366');check(/\.jpg$/.test(jpg.n)&&jpg.b[0]===0xFF&&jpg.b[1]===0xD8,'image JPEG enregistrée');if(OUT)fs.writeFileSync(`${OUT}/v369_${name}_souhaits.jpg`,jpg.b);
 await page.click('#outBack366');check(await ev(()=>document.querySelector('[data-kind366=both]').getAttribute('aria-pressed')==='true'),'Retour : même choix');
 await page.click('#wsPdf366');await page.waitForSelector('#outSave366',{timeout:20000});const p2=await save('#outSave366');check(pdfOK(p2.b)&&/\/Count [3-6]/.test(p2.b.toString('latin1')),'PDF des souhaits sur plusieurs pages');if(OUT)fs.writeFileSync(`${OUT}/v369_${name}_souhaits.pdf`,p2.b);
 // 6. fiche
 const F=await ev(async()=>{closeModal();const b=books.find(x=>x.series==='Astro'&&x.volume===4);openBook(b.id);await new Promise(r=>setTimeout(r,500));const v=document.querySelector('#ePaid366').value,ex=document.querySelector('#rd327')?.textContent||'';document.querySelector('#ePaid366').value='8';await document.querySelector('#bSave').onclick({});await new Promise(r=>setTimeout(r,500));return {v,show:/7,50/.test(ex),after:books.find(x=>x.id===b.id).paid366,d:!!books.find(x=>x.id===b.id).bought366};});
 check(F.v==='7.5'&&F.show&&F.after===8&&F.d,'fiche : prix payé affiché, modifié, enregistré',JSON.stringify(F));
 check(await ev(()=>{const T=themes51().flatMap(t=>t.topics);return T.some(p=>p.k366)&&T.some(p=>p.k366v)&&steps41().some(s=>s.s366);}),'aide et visite guidée à jour');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
(async()=>{await run('iPhone',IP);await run('PC',{viewport:{width:1440,height:900}});await run('PC_ko',{viewport:{width:1280,height:900}},'ko');console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
