// V3.16 : menu des univers adapté à l'iPhone (panneau entre la pièce et la barre d'onglets, raccourcis de catégorie)
// et changement d'univers plus léger (fond décodé avant, livres non reconstruits si le meuble garde sa place).
const {start,check,failures}=require('./harness');const APP=process.argv[2];const fs=require('fs');
async function seed(page,th){await page.evaluate(async th=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','x');localStorage.setItem('scanly_welcome','1');localStorage.setItem('scanly_loan312','0');
 const c=await newCase('Salon',4);c.theme=th;await DB.put('cases',c);await DB.putMany('books',[...Array(80)].map((_,i)=>newBook({title:'L'+i,author:'A',caseId:c.id,row:1+i%4,position:i})));localStorage.setItem('scanly_case',c.id);},th);
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=80);await page.waitForTimeout(1200);}
(async()=>{
 const sw=fs.readFileSync(APP+'/sw.js','utf8');{const m=sw.match(/scanly-v(\d+\.\d+)/);check(m&&+m[1]>=3.16,'sw.js : cache ≥ V3.16',m&&m[1]);}
 // ---------- iPhone ----------
 console.log('— iPhone');
 let T=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}});let {page}=T;await T.open(APP,300);
 check(await page.evaluate(()=>parseFloat(VERSION)>=3.16),'version 3.16+');
 await seed(page,'zen');
 await page.evaluate(()=>{const u=document.querySelector('.undo70');if(u)u.style.display='flex';});
 await page.click('#themeBar [data-dd]');await page.waitForTimeout(500);
 let m=await page.evaluate(()=>{const d=document.querySelector('#themeBar .ddw.open>.dd');const r=d.getBoundingClientRect();const tb=$('#tabs29').getBoundingClientRect();
  const u=document.querySelector('.undo70');
  return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,tab:tb.top,pos:getComputedStyle(d).position,cols:getComputedStyle(d.querySelector('.ddg315')).gridTemplateColumns.split(' ').length,
   chips:[...d.querySelectorAll('[data-jump316]')].map(b=>b.textContent),x:!!d.querySelector('[data-x316]'),th316:document.body.classList.contains('th316'),undo:u?getComputedStyle(u).display:'none',n:d.querySelectorAll('[data-theme]').length,on:d.querySelector('button.on[data-theme]')?.dataset.theme};});
 check(m.pos==='fixed'&&m.bottom<=m.tab-4&&m.top>=0&&m.left>=7&&m.right<=383,'panneau entier à l’écran, au-dessus de la barre d’onglets',JSON.stringify(m));
 check(m.cols===4&&m.n===21&&m.on==='zen','grille 4 colonnes, 21 univers, univers actuel marqué',JSON.stringify({cols:m.cols,n:m.n,on:m.on}));
 check(m.chips.length===5&&m.chips.join()==='Élégants,Naturels,Imaginaires,Saisonniers,D’origine'&&m.x,'raccourcis de catégorie + ✕',m.chips.join());
 check(m.th316&&m.undo==='none','le bouton ↶ flottant est caché pendant le choix',JSON.stringify({th316:m.th316,undo:m.undo}));
 await page.click('#themeBar [data-jump316="orig"]');await page.waitForTimeout(900);
 const vis=await page.evaluate(()=>{const d=document.querySelector('#themeBar .ddw.open>.dd');const dr=d.getBoundingClientRect();const top=d.querySelector('.top316').getBoundingClientRect().bottom;
  return ['bnf','canopee','loft','salon','futur'].map(k=>{const r=d.querySelector(`[data-theme="${k}"]`).getBoundingClientRect();return r.top>=top-1&&r.bottom<=dr.bottom+1;});});
 check(vis.every(Boolean),'« D’origine » : la Grande bibliothèque et les autres univers d’origine sont visibles',JSON.stringify(vis));
 if(process.env.OUT)await page.screenshot({path:process.env.OUT+'/v316_menu_origine.png'});
 // ↺ univers général visible
 check(await page.evaluate(()=>{const p=document.querySelector('#themeBar [data-pin]');return !!p;}),'« ↺ Univers général » présent pour un meuble à ambiance propre');
 await page.click('#themeBar [data-x316]');await page.waitForTimeout(300);
 check(await page.evaluate(()=>!document.querySelector('#themeBar .ddw.open')&&!document.body.classList.contains('th316')),'✕ ferme le panneau');
 // changement d'univers sans reconstruire les livres (même emplacement du meuble)
 await page.evaluate(()=>{window.__b316=document.querySelector('#unit .book');});
 await page.click('#themeBar [data-dd]');await page.waitForTimeout(300);
 await page.click('#themeBar [data-jump316="sais"]');await page.waitForTimeout(700);
 await page.click('#themeBar [data-theme="noel"]');
 await page.waitForFunction(()=>$('#v-lib').classList.contains('th-noel'),null,{timeout:5000});await page.waitForTimeout(300);
 const r=await page.evaluate(async()=>({same:document.querySelector('#unit .book')===window.__b316,img:getComputedStyle($('#v-lib')).getPropertyValue('--roomImg'),saved:(await DB.all('cases'))[0].theme,open:!!document.querySelector('#themeBar .ddw.open'),lb:$('#themeBar .ddt .lb').textContent}));
 check(r.same&&/u315_noel/.test(r.img)&&r.saved==='noel'&&!r.open&&/No/.test(r.lb),'Zen → Noël : décor changé et enregistré, livres non reconstruits, menu refermé',JSON.stringify(r));
 // vers un univers d'origine (autre emplacement) : reconstruction normale
 await page.click('#themeBar [data-dd]');await page.waitForTimeout(300);await page.click('#themeBar [data-jump316="orig"]');await page.waitForTimeout(700);
 await page.click('#themeBar [data-theme="bnf"]');await page.waitForFunction(()=>$('#v-lib').classList.contains('th-bnf'),null,{timeout:5000});await page.waitForTimeout(400);
 const r2=await page.evaluate(()=>({n:document.querySelectorAll('#unit .book').length,u:THEMES[rt].unit.x}));
 check(r2.n===80&&r2.u===320,'Noël → Grande bibliothèque : meuble replacé, 80 livres',JSON.stringify(r2));
 // aide
 const h=await page.evaluate(()=>{const t=themes51().flatMap(t=>t.topics||[]).find(p=>p.k315);return t&&{v:t.v,n:t.steps.length};});
 check(h&&h.v.includes('3.16')&&h.n>=4,'aide « Les univers de la pièce » couvre la V3.16',JSON.stringify(h));
 check(T.errors.length===0,'aucune erreur JS (iPhone)',T.errors.join(' | '));await T.close();
 // ---------- PC ----------
 console.log('— PC');
 T=await start({viewport:{width:1280,height:900}});page=T.page;await T.open(APP,300);await seed(page,'palais');
 await page.click('#themeBar [data-dd]');await page.waitForTimeout(400);
 m=await page.evaluate(()=>{const d=document.querySelector('#themeBar .ddw.open>.dd');const r=d.getBoundingClientRect();return {pos:getComputedStyle(d).position,hd:getComputedStyle(d.querySelector('.hd316')).display,chips:d.querySelectorAll('[data-jump316]').length,bottom:r.bottom,h:innerHeight,cols:getComputedStyle(d.querySelector('.ddg315')).gridTemplateColumns.split(' ').length};});
 check(m.pos==='absolute'&&m.hd==='none'&&m.chips===5&&m.bottom<=m.h&&m.cols===2,'PC : menu déroulant (2 colonnes), raccourcis de catégorie, sans titre de panneau',JSON.stringify(m));
 await page.click('#themeBar [data-theme="hauss"]');await page.waitForFunction(()=>$('#v-lib').classList.contains('th-hauss'),null,{timeout:5000});
 check(true,'PC : choix d’un univers');
 check(T.errors.length===0,'aucune erreur JS (PC)',T.errors.join(' | '));await T.close();
 console.log(failures()?failures()+' échec(s)':'Tout est OK');process.exit(failures()?1:0);
})();
