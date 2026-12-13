// V2.37 : numéros d'étagère dans la vue 3D (plaquette sur la tablette) et dans le rond ⇕ de chaque étagère.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{for(const [nom,vp,touch] of [['iPhone',{width:390,height:844},true],['iPad',{width:820,height:1180},true],['PC',{width:1280,height:900},false]]){
 console.log(` Écran ${nom} ${vp.width}×${vp.height}`);
 const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{}});const {page}=T;await T.open(APP,800);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',4),o=await newCase('Bureau',2);const L=[];
  for(let r=1;r<=4;r++)for(let p=1;p<=6;p++)L.push(newBook({title:'Livre '+r+'-'+p,author:'A',caseId:c.id,row:r,position:p}));
  L.push(newBook({title:'Autre',author:'B',caseId:o.id,row:1,position:1}));await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(900);
 const a=await page.evaluate(()=>({grips:$$('#unit .shgrip').map(g=>g.innerText.trim()),tags:$$('#unit .rowtag37').map(t=>t.innerText.replace(/\s+/g,' ').trim()),
   vis:$$('#unit .rowtag37').every(t=>{const r=t.getBoundingClientRect();return r.width>0&&r.height>0;}),aria:$$('#unit .shgrip').map(g=>g.getAttribute('aria-label'))}));
 check(JSON.stringify(a.grips)==='["1","2","3","4"]','numéro dans chaque rond ⇕',JSON.stringify(a.grips));
 check(a.tags.length===4&&a.tags.every((t,i)=>new RegExp('^ÉTAGÈRE '+(i+1)+'$','i').test(t))&&a.vis,'plaquette « Étagère n » sur chaque tablette',JSON.stringify(a.tags));
 check(a.aria.every((t,i)=>t==='Étagère '+(i+1)),'nom accessible des ronds');
 // le rond ouvre toujours le menu de l'étagère (même numéro)
 await page.evaluate(()=>openShelfMenu20($$('#unit .shgrip')[1].dataset.grip));await page.waitForTimeout(300);
 check(await page.evaluate(()=>/2/.test($('#mbox').innerText)),'menu de l\'étagère 2 ouvert depuis le rond 2');
 await page.evaluate(()=>closeModal());
 // tous les thèmes
 const th=await page.evaluate(()=>{const out=[];for(const k of Object.keys(THEMES)){theme=k;cases.forEach(c=>delete c.theme);renderRoom(true);out.push(k+':'+$$('#unit .rowtag37').length+':'+$('#v-lib').className.includes('th-'+k));}return out;});
 check(th.every(n=>/:4:true$/.test(n)),'plaquettes présentes dans tous les décors',JSON.stringify(th));
 // vue « Tout voir » : une plaquette par étagère, à gauche
 const all=await page.evaluate(()=>{curCase=ALL;renderRoom(true);return $$('#unit .rowtag37').map(t=>t.innerText.replace(/\s+/g,' ').trim());});
 check(all.length===4,'« Tout voir » : numéros d\'étagère affichés',JSON.stringify(all));
 if(!touch){await page.evaluate(()=>{curCase=cases.find(c=>c.name==='Salon').id;localStorage.setItem('scanly_language','ko');});await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(1200);
  const ko=await page.evaluate(()=>$$('#unit .rowtag37').map(t=>t.innerText.replace(/\s+/g,' ').trim()));
  const kar=await page.evaluate(()=>$$('#unit .shgrip').map(g=>g.getAttribute('aria-label')));
  check(kar.every((t,i)=>t==='선반 '+(i+1)),'ronds : nom traduit (coréen)',JSON.stringify(kar));
  check(ko.length===4&&ko.every((t,i)=>t==='선반 '+(i+1)),'plaquettes traduites (coréen)',JSON.stringify(ko));
  await page.evaluate(()=>localStorage.setItem('scanly_language','fr'));}
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
