// V4.27 : huit fonds d'univers remplacés – format 3:2 (rien n'est étiré), poids, vignettes, cache renouvelé, affichage dans la pièce. V4.28 : Noël et Printemps dégagés autour du meuble (cache 7).
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
const K=['automne','chalet','ete','medit','noel','nordique','printemps','steam'];
(async()=>{
 const big=K.filter(k=>fs.statSync(path.join(APP,`assets/univers/u315_${k}.webp`)).size>400000||fs.statSync(path.join(APP,`assets/univers/t315_${k}.webp`)).size>15000);
 check(!big.length,'fonds ≤ 400 Ko, vignettes ≤ 15 Ko',big.join());
 const a=+(/scanibook-assets-(\d+)/.exec(fs.readFileSync(path.join(APP,'sw.js'),'utf8'))||[])[1];check(a>=7,'cache des images renouvelé',a);
 for(const [name,opt] of [['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}],['PC',{viewport:{width:1500,height:900}}]]){
  const T=await start(opt),{page}=T,ok=(c,l,x)=>check(c,name+' · '+l,x);await T.open(APP,300);
  await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_welcome','1');const c=await newCase('Salon',3);
   await DB.putMany('books',Array.from({length:24},(_,i)=>newBook({title:'Livre '+i,author:'A',caseId:c.id,row:1+i%3,position:i})));localStorage.setItem('scanly_case',c.id);});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(900);
  const d=await page.evaluate(async K=>{const o=[];for(const k of K){const s=[];for(const u of [THEMES[k].img,THEMES[k].thumb]){const i=new Image();i.src=u;await i.decode();s.push(i.naturalWidth,i.naturalHeight);}o.push([k,...s]);}return o;},K);
  ok(d.every(x=>Math.abs(x[1]/x[2]-1.5)<.01&&x[2]>=768&&x[3]===240&&x[4]===160),'fonds 3:2, vignettes 240×160',JSON.stringify(d));
  for(const k of K){
   const r=await page.evaluate(async k=>{cases[0].theme=k;await DB.put('cases',cases[0]);renderRoom(true);await new Promise(r=>setTimeout(r,500));return {i:getComputedStyle($('#wall')).backgroundImage,b:document.querySelectorAll('#unit .book').length};},k);
   ok(r.i.includes(`u315_${k}.webp`)&&r.b===24,'fond affiché : '+k,JSON.stringify(r));if(OUT)await page.screenshot({path:`${OUT}_${name}_${k}.png`});}
  ok(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 }
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);
})();
