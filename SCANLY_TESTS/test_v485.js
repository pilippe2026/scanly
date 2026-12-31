// V4.85 / V4.86 : fonds Zen et Cabinet des Mystères – les fleurs de la table basse et la lumière du grimoire (haut à 745/1024 de l'image) restent sous la dernière étagère, un meuble seul et vue d'ensemble.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 const p=f=>path.join(APP,'assets/univers',f);check(['zen','magie'].every(k=>fs.statSync(p(`u315_${k}.webp`)).size<=400000&&fs.statSync(p(`t315_${k}.webp`)).size<=15000),'fonds ≤ 400 Ko, vignettes ≤ 15 Ko');
 check(+(/scanibook-assets-(\d+)/.exec(fs.readFileSync(path.join(APP,'sw.js'),'utf8'))||[])[1]>=9,'cache des images renouvelé');
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:760},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:3}}],['PC',{viewport:{width:1500,height:900}}]]){
  const T=await start(opt),{page}=T;await T.open(APP,300);
  await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_welcome','1');localStorage.setItem('scanly_theme','zen');localStorage.setItem('scanly_theme82all','zen');
   const B=[];let first;for(const [n,rows,per] of [['Salon',6,26],['Chambre',6,7],['Bureau',6,9],['Couloir',6,12]]){const c=await newCase(n,rows);first=first||c.id;c.theme='zen';await DB.put('cases',c);
    for(let i=0;i<rows*per;i++)B.push(newBook({title:'Livre '+i,author:'A',caseId:c.id,row:1+i%rows,position:i}));}
   await DB.putMany('books',B);localStorage.setItem('scanly_case',first);});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(900);
  for(const k of ['zen','magie'])for(const vue of ['meuble','ensemble']){
   const r=await page.evaluate(async([v,k])=>{localStorage.setItem('scanly_theme82all',k);for(const c of cases)c.theme=k;curCase=v==='ensemble'?ALL:cases.find(c=>c.name==='Salon').id;renderRoom(true);applyView('reset');await new Promise(r=>setTimeout(r,900));
    const w=$('#wall').getBoundingClientRect(),b=[...document.querySelectorAll('#unit .book')].map(x=>x.getBoundingClientRect().bottom);
    return {img:getComputedStyle($('#wall')).backgroundImage,bas:Math.round(Math.max(...b)),fleurs:Math.round(w.top+w.height*745/1024),pieds:Math.round(w.top+w.height*1019/1024),vp:Math.round($('#viewport').getBoundingClientRect().bottom),R:VIEW.R};},[vue,k]);
   if(OUT)await page.screenshot({path:`${OUT}_${name}_${k}_${vue}.png`});
   check(r.img.includes(`u315_${k}.webp`)&&r.bas<=r.fleurs+2,`${name} · ${k} · ${vue} : livres au-dessus du décor`,JSON.stringify(r));}
  check(!T.errors.length,name+' · aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);
})();
