// V4.91 : meubles et étagères masqués aux enfants (partout, sans rien supprimer), code parent pour revenir à un adulte, profil à l'ouverture.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
async function run(nom,opt){const T=await start(opt),ok=(a,l,x)=>check(a,nom+' : '+l,x),{page}=T,ev=(f,a)=>page.evaluate(f,a);await T.open(APP,300);
 const pret=async n=>{await page.waitForFunction(n=>typeof books!=='undefined'&&HID491.pret&&tous491('books').length>=n,n);await page.waitForTimeout(500);};
 const code=async c=>{await page.waitForSelector('#pinIn337');await page.fill('#pinIn337',c);await page.click('[data-p337="1"]');await page.waitForTimeout(400);};
 await ev(async()=>{const A=await newCase('Salon',4),B=await newCase('Bureau',3);let p=0;const b=(t,c,row,x={})=>newBook({title:t,author:'Auteur '+t,type:'Roman',caseId:c.id,row,position:++p,...x});
  const s={id:'impX',date:new Date().toISOString(),caseId:A.id,count:1,photos:[]};await DB.put('imports',s);
  await DB.putMany('books',[b('Visible un',A,1),b('Secret rangée',A,2,{importId:'impX',status:'Lu',readDate:'2026-12-01'}),b('Visible trois',A,3),b('Secret bureau',B,1,{series:'Interdit',volume:1}),b('Secret bureau deux',B,1,{series:'Interdit',volume:2})]);
  localStorage.setItem('scanly_case',A.id);V27.readers=['Papa','Ado','Léa','Tom'];FAM339.prof={Papa:{age:'adult'},Ado:{age:'preteen',consent:'2026-01-01'},'Léa':{age:'child',kid:true,consent:'2026-01-01'},Tom:{age:'child',kid:true,consent:'2026-01-01'}};});
 await page.reload();await pret(5);
 // réglage par l'écran
 await ev(()=>{openSettings();document.querySelector('#mbox details[data-k=v97lib]').open=true;document.querySelector('#pCache491').scrollIntoView({block:'start'});});
 ok(await page.locator('#pCache491 .m491').count()===2,'une case par meuble dans Paramètres › Bibliothèque');
 await page.locator('#pCache491 .m491').nth(0).locator('summary').click();await page.locator('#pCache491 .m491').nth(0).locator('[data-r491="2"]').check();await page.waitForTimeout(200);
 await page.locator('#pCache491 .m491').nth(1).locator('input').first().check();await page.waitForTimeout(300);
 ok(await page.isVisible('#creer491'),'sans code parent : prévenu, et création proposée');
 ok(await ev(()=>document.querySelector('#mbox .mbody').scrollWidth<=document.querySelector('#mbox .mbody').clientWidth+1),'rien ne dépasse dans les Paramètres');
 if(OUT)await page.screenshot({path:`${OUT}_${nom}_reglage.png`});
 let r=await ev(()=>({n:books.length,c:cases.map(c=>[c.name,!!c.cache491,c.etag491||0])}));ok(r.n===5&&r.c[1][1]&&r.c[0][2][0]===2,'l’adulte voit toujours tout',JSON.stringify(r));
 await page.click('#creer491');await page.fill('#pnA342','1234');await page.fill('#pnB342','1234');await page.click('[data-pn342="1"]');await page.click('[data-rec342]');await page.waitForTimeout(300);
 ok(!(await page.locator('#creer491').count()),'code créé : l’avertissement part');await ev(()=>{closeModal();MODE337.until=0;});
 // l'enfant
 await ev(()=>setWho339('Léa'));await page.waitForTimeout(700);
 const vue=()=>ev(async()=>{const o={};for(const v of ['cat','list','series','reads','dash','sug','review','lib']){setView(v);renderAll();o[v]=/Secret|Interdit|Bureau/.test(document.querySelector('#v-'+v)?.textContent||'');}
  F.q='secret';renderAll();o.rech=visible().length;F.q='';curCase=ALL;renderAll();return {o,n:books.length,c:cases.length,i:imports.length,h:HID491.books.length,db:(await DB.all('books')).length,undo:J70.can()};});
 r=await vue();ok(r.n===2&&r.c===1&&r.i===0&&r.h===3&&r.db===5&&!r.undo&&r.o.rech===0&&!Object.values(r.o).some(x=>x===true),'enfant : absents de tous les écrans, de la recherche et de ↶ ; rien d’effacé',JSON.stringify(r));
 r=await ev(()=>({g:[...document.querySelectorAll('#unit .g37n')].map(x=>x.textContent).join(),d:[...document.querySelectorAll('#unit .dropz')].map(x=>x.dataset.row).join()}));ok(r.g==='1,3,4'&&r.d==='1,3,4','l’étagère 2 n’est plus dessinée, les autres gardent leur numéro',JSON.stringify(r));
 if(OUT)await page.screenshot({path:`${OUT}_${nom}_enfant.png`});
 r=await ev(async()=>{const c=cases[0],id=books.find(b=>b.title==='Visible un').id,av=c.rows;await changeRows(-1);await deleteShelf20(c.id,1);const m=await moveBooks([id],c.id,2,'x');return {m,rows:c.rows===av,row:books.find(b=>b.id===id).row};});ok(r.m===false&&r.rows&&r.row===1,'l’enfant ne déplace rien dans l’étagère masquée ni ne décale les étagères',JSON.stringify(r));
 r=await ev(async()=>{const S=await snapshot();return [S.core.books.length,S.core.cases.length,S.core.cases.filter(c=>c.cache491).length];});ok(r.join()==='5,2,1','la synchronisation envoie tout, avec le réglage',r.join());
 r=await ev(async()=>{let j;const o=saveFile;saveFile=async(n,f)=>{j=JSON.parse(await f());return '';};await backupNow();saveFile=o;return [j.books.length,j.cases.length];});ok(r.join()==='5,2','la sauvegarde garde tout',r.join());
 // rechargement, puis entre enfants
 await page.reload();await pret(5);ok(await ev(()=>who339()==='Léa'&&books.length===2),'après rechargement : même profil, toujours masqués');
 r=await ev(()=>setWho339('Tom'));ok(r&&!(await page.locator('#pin337').count())&&await ev(()=>books.length===2),'d’un enfant à l’autre : sans code');
 // vers un adulte : code
 ev(()=>{setWho339('Papa');});await code('9999');ok(await ev(()=>who339()==='Tom'&&books.length===2),'mauvais code : refusé');await page.fill('#pinIn337','1234');await page.click('[data-p337="1"]');await page.waitForTimeout(600);
 ok(await ev(()=>who339()==='Papa'&&books.length===5&&cases.length===2&&!kid337()),'bon code : tout revient');
 // préado (mode simple, pas enfant)
 await ev(()=>setWho339('Ado'));await page.waitForTimeout(500);ok(await ev(()=>!kid337()&&books.length===2),'11–14 ans : masqué aussi');
 await ev(()=>openSettings());ok(await ev(()=>!!document.querySelector('#code491')&&!document.querySelector('#pCache491 input')),'le réglage lui demande le code');await ev(()=>closeModal());
 // chemin détourné : le lecteur est retiré sans code
 await ev(()=>{V27.readers=V27.readers.filter(x=>x!=='Ado');FAM339.who='';localStorage.setItem('scanly_age340','adult');renderAll();});await page.waitForTimeout(600);
 ok(await ev(()=>!brut491()&&books.length===2)&&await page.locator('#pin337').count()===1,'profil quitté par un autre chemin : toujours masqué, code demandé');await code('1234');ok(await ev(()=>books.length===5),'puis rendu avec le code');
 // étagère masquée déplacée par un parent
 r=await ev(async()=>{const c=cases[0];await deleteShelf20(c.id,1);return {e:c.etag491,t:books.find(b=>b.title==='Secret rangée').row};});ok(r.e.join()==='1'&&r.t===1,'étagère supprimée au-dessus : le masquage suit la bonne étagère',JSON.stringify(r));
 // « Qui lit ? » à l'ouverture
 await ev(()=>{OUV491.v='ask';});await page.reload();await page.waitForSelector('#ouv491');await pret(4);
 ok(await page.locator('[data-ouv491]').count()===3,'« Qui lit ? » à l’ouverture');if(OUT){await page.evaluate(()=>document.querySelector('#splash83')?.remove());await page.screenshot({path:`${OUT}_${nom}_qui.png`});}
 await page.click('[data-ouv491="Papa"]');await page.waitForSelector('#pinIn337');await page.click('[data-p337="0"]');ok(await page.isVisible('#ouv491'),'adulte sans code : on reste sur la question');
 await page.click('[data-ouv491="Léa"]');await page.waitForTimeout(600);ok(!(await page.locator('#ouv491').count())&&await ev(()=>who339()==='Léa'&&books.length<4),'un enfant entre sans code');
 await ev(()=>{OUV491.parti=Date.now()-6*60000;document.dispatchEvent(new Event('visibilitychange'));});ok(await page.isVisible('#ouv491'),'demandé de nouveau après 5 minutes');
 await page.click('[data-ouv491="Papa"]');await code('1234');ok(await ev(()=>who339()==='Papa'&&!document.querySelector('#ouv491')&&books.length===4),'adulte avec le code');
 // appareil personnel
 await ev(()=>{OUV491.v='=Léa';});await page.reload();await pret(4);ok(await ev(()=>who339()==='Léa'&&kid337()&&books.length<4),'« Toujours ouvrir pour Léa »');
 await ev(()=>{OUV491.v='=Papa';});await page.reload();await pret(4);ok(await ev(()=>who339()==='Léa'),'jamais d’un enfant vers un adulte sans code');
 ok(await ev(()=>document.documentElement.scrollWidth<=innerWidth+1&&helpCoverage61().every(x=>x.ok)&&VERSION>='4.91'),'rien ne dépasse, version et aide');
 ok(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
(async()=>{await Promise.all([run('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}}),run('pc',{viewport:{width:1280,height:900}})]);console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
