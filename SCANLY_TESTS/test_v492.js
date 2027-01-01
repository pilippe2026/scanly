// V4.92 / V4.95 : fonds Été, Automne, Noël, Palais – fauteuils, arbres, lampes et sapin restent à côté du meuble le plus large (fractions de l'image : bord droit du décor de gauche, bord gauche du décor de droite, bas des lampes, haut de la table).
const BORDS={ete:[239/1152,902/1152,0],automne:[329/1536,1211/1536,97/1024],noel:[282/1320,1041/1320,0],palais:[329/1536,1211/1536,0,782/1024]};
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 const p=f=>path.join(APP,'assets/univers',f);check(Object.keys(BORDS).every(k=>fs.statSync(p(`u315_${k}.webp`)).size<=400000&&fs.statSync(p(`t315_${k}.webp`)).size<=15000),'fonds ≤ 400 Ko, vignettes ≤ 15 Ko');
 check(+(/scanibook-assets-(\d+)/.exec(fs.readFileSync(path.join(APP,'sw.js'),'utf8'))||[])[1]>=11,'cache des images renouvelé');
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:760},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:3}}],['PC',{viewport:{width:1500,height:900}}]]){
  const T=await start(opt),{page}=T;await T.open(APP,300);
  await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_welcome','1');localStorage.setItem('scanly_theme','ete');localStorage.setItem('scanly_theme82all','ete');
   const B=[];let first;for(const [n,rows,per] of [['Salon',6,60],['Chambre',6,7],['Bureau',6,9],['Couloir',6,12]]){const c=await newCase(n,rows);first=first||c.id;c.theme='ete';await DB.put('cases',c);
    for(let i=0;i<rows*per;i++)B.push(newBook({title:'Livre '+i,author:'A',caseId:c.id,row:1+i%rows,position:i}));}
   await DB.putMany('books',B);localStorage.setItem('scanly_case',first);});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(900);
  for(const k of [...Object.keys(BORDS)])for(const vue of ['meuble','ensemble']){
   const r=await page.evaluate(async([v,k,B])=>{localStorage.setItem('scanly_theme82all',k);for(const c of cases)c.theme=k;curCase=v==='ensemble'?ALL:cases.find(c=>c.name==='Salon').id;renderRoom(true);applyView('reset');await new Promise(r=>setTimeout(r,900));
    const w=$('#wall').getBoundingClientRect(),b=[...document.querySelectorAll('#unit,#unit .book')].map(x=>x.getBoundingClientRect()),f=x=>+((x-w.left)/w.width).toFixed(4);
    return {img:getComputedStyle($('#wall')).backgroundImage,g:f(Math.min(...b.map(r=>r.left))),d:f(Math.max(...b.map(r=>r.right))),h:+((Math.min(...b.map(r=>r.top))-w.top)/w.height).toFixed(4),b:+((Math.max(...b.map(r=>r.bottom))-w.top)/w.height).toFixed(4),R:VIEW.R};},[vue,k,BORDS[k]]);
   if(OUT)await page.screenshot({path:`${OUT}_${name}_${k}_${vue}.png`});
   check(r.img.includes(`u315_${k}.webp`)&&r.g>=BORDS[k][0]-.002&&r.d<=BORDS[k][1]+.002&&r.h>=BORDS[k][2]&&r.b<=(BORDS[k][3]||1),`${name} · ${k} · ${vue} : meuble entre les objets`,JSON.stringify(r));}
  check(!T.errors.length,name+' · aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);
})();
