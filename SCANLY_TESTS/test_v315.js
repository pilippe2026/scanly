// V3.15 : nouveaux univers (catégories, vignettes, fonds légers), Cabinet des Mystères enchanté.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');
(async()=>{const app=process.argv[2];
 // fichiers
 const src=fs.readFileSync(path.join(app,'js/01_base.js'),'utf8');
 check(/VERSION = '(3\.(1[5-9]|[2-9]\d)|[4-9]\.\d+)'/.test(src),'VERSION >= 3.15');
 const sw=fs.readFileSync(path.join(app,'sw.js'),'utf8');check(sw.includes("'./js/79_v315.js'")||(sw.includes("'./js/scanibook.js'")&&fs.readFileSync(path.join(app,'outils/regroupement.json'),'utf8').includes('"js/79_v315.js"')),'sw.js : 79_v315.js dans CODE (V3.49 : dans js/scanibook.js)');
 const ex=fs.readFileSync(path.join(app,'i18n_extra.js'),'utf8');
 for(const n of ['Palais Émeraude','Observatoire Céleste','Bibliothèque de Noël','Univers saisonniers','Les univers de la pièce'])check(ex.includes(JSON.stringify(n)+':'),'traduction : '+n);
 for(const ph of [{width:1280,height:850},{width:390,height:844,m:1}]){
  const T=await start(ph.m?{viewport:{width:ph.width,height:ph.height},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}}:{viewport:ph});const {page}=T;await T.open(app,300);
  await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_welcome','1');localStorage.setItem('scanly_loan312','0');const c=await newCase('Test',2);
   await DB.putMany('books',[1,2,3,4,5].map(i=>newBook({title:'L'+i,author:'A',caseId:c.id,row:1,position:i})));localStorage.setItem('scanly_case',c.id);});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(800);
  const tag=ph.m?' (iPhone)':' (PC)';
  const info=await page.evaluate(()=>({n:Object.keys(THEMES).length,cats:themeGroups().map(g=>g.keys.length),files:Object.values(THEMES).map(t=>[t.img,t.thumb])}));
  check(info.n===21,'21 univers'+tag,info.n);check(info.cats.join()==='4,4,4,4,5','5 catégories (4+4+4+4+5)'+tag,info.cats.join());
  if(!ph.m){let ok=true,big=[];for(const [a,b] of info.files){for(const f of [a,b]){const p=path.join(app,f);if(!fs.existsSync(p)){ok=false;big.push('absent '+f);}else if(f.includes('/univers/u315')&&fs.statSync(p).size>400000)big.push(f);}}
   check(ok&&!big.length,'fonds et vignettes présents, fonds ≤ 400 Ko',big.join(' '));}
  await page.click('#themeBar [data-dd]');await page.waitForTimeout(300);
  const dd=await page.evaluate(()=>{const d=document.querySelector('#themeBar .dd.th315'),r=d.getBoundingClientRect();return {h:d.querySelectorAll('.ddh315').length,b:d.querySelectorAll('[data-theme]').length,img:d.querySelectorAll('img.tv315[loading="lazy"]').length,in:r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1,scroll:getComputedStyle(d).overflowY};});
  check(dd.h===5&&dd.b===21,'menu des univers : 5 catégories, 21 choix'+tag,JSON.stringify(dd));
  check(dd.img===21,'vignettes chargées à la demande (lazy)'+tag);check(dd.in,'menu entièrement visible à l’écran'+tag,JSON.stringify(dd));check(dd.scroll==='auto','menu défilant'+tag);
  await page.locator('#themeBar [data-theme="chalet"]').scrollIntoViewIfNeeded();await page.click('#themeBar [data-theme="chalet"]');await page.waitForTimeout(500);
  const ch=await page.evaluate(()=>({cls:document.querySelector('#v-lib').classList.contains('th-chalet'),img:document.querySelector('#v-lib').style.getPropertyValue('--roomImg'),th:cases[0].theme,pl:getComputedStyle(document.querySelector('#v-lib')).getPropertyValue('--plBg').trim()}));
  check(ch.cls&&ch.th==='chalet'&&ch.img.includes('u315_chalet.webp'),'choisir « Chalet Alpin » : fond et ambiance du meuble'+tag,JSON.stringify(ch));
  check(ch.pl==='#3a2414','étagères assorties (plaque du chalet)'+tag,ch.pl);
  await page.evaluate(async()=>{cases[0].theme='magie';await DB.put('cases',cases[0]);renderRoom(true);});await page.waitForTimeout(400);
  const mg=await page.evaluate(()=>({b:document.querySelectorAll('#fx .fbook315').length,c:document.querySelectorAll('#fx .fcandle').length,img:document.querySelector('#v-lib').style.getPropertyValue('--roomImg'),anim:getComputedStyle(document.querySelector('#fx .fbook315')).animationName}));
  check(mg.b===5&&mg.img.includes('u315_magie.webp'),'Cabinet des Mystères enchanté : fond + 5 livres volants'+tag,JSON.stringify(mg));
  if(ph.m)check(mg.anim==='none','iPhone (mode économie) : livres volants immobiles',mg.anim);
  // Paramètres
  await page.evaluate(()=>openSettings());await page.waitForTimeout(400);
  const st=await page.evaluate(()=>({g:document.querySelectorAll('#pTheme .thgrp315').length,c:document.querySelectorAll('#pTheme .thcard').length,lazy:document.querySelectorAll('#pTheme img[loading="lazy"]').length,og:document.querySelectorAll('select[data-cth] optgroup').length}));
  check(st.g===5&&st.c===21&&st.lazy===21,'Paramètres : univers général par catégorie, vignettes lazy'+tag,JSON.stringify(st));
  check(st.og===5,'liste des meubles : univers groupés (optgroup)'+tag,st.og);
  // aide
  const help=await page.evaluate(()=>themes51().flatMap(t=>t.topics).filter(p=>(p.v||[]).includes('3.15')).map(p=>p.t));
  check(help.includes('Les univers de la pièce'),'aide : sujet « Les univers de la pièce »'+tag,help.join());
  check(T.errors.length===0,'aucune erreur JS'+tag,T.errors.join(' | '));
  await T.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est OK');process.exit(failures()?1:0);})();
