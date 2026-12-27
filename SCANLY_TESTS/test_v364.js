// V3.64 : vue d'ensemble — planches, séparations et étiquettes à l'échelle des livres, étiquettes devant la planche,
// « Non rangés » réparti sur toutes les étagères sans changer le rangement.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const IP={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}};
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,300);const w=ms=>page.waitForTimeout(ms);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const C=[];for(const [n,r] of [['Salon',5],['Bureau',4],['Chambre',3],['Couloir',5]])C.push(await newCase(n,r));const L=[];
  for(let i=0;i<605;i++){const c=i<485?C[i%4]:null;L.push(newBook({title:'Livre '+i,author:'A',caseId:c?c.id:null,row:c?1+(i>>2)%c.rows:1,position:i,wU:14+(i%5)*6,hU:[126,145,161,176,182][i*7%5]}));}
  await DB.putMany('books',L);localStorage.setItem('scanly_case',C[0].id);});
 await page.reload();await page.waitForFunction(()=>books.length>=605,null,{timeout:90000});await w(1500);
 check(await page.evaluate(()=>VERSION>='3.64'),'version ≥ 3.64');
 for(const th of ['zen','salon','futur','magie']){
  const r=await page.evaluate(async th=>{localStorage.setItem('scanly_theme82all',th);curCase=ALL;renderRoom(true);await new Promise(r=>setTimeout(r,500));
   const H=e=>e.getBoundingClientRect().height,bk=[...document.querySelectorAll('#unit .book')],hb=Math.max(...bk.map(H)),sh=document.querySelector('#unit .sh-front'),rows=Math.max(...caseGroups().map(rowsCount));
   const U0=document.querySelector('#unit').getBoundingClientRect(),V=VP.getBoundingClientRect();
   // étiquette : l'élément peint au centre de l'étiquette est l'étiquette, jamais la planche
   const pe=document.createElement('style');pe.textContent='#unit .rowtag37,#unit .rowtag37 *,#unit .sh-front{pointer-events:auto!important}';document.head.appendChild(pe);
   const tags=[...document.querySelectorAll('#unit .rowtag37')].map(t=>{const r=t.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!(e&&e.closest('.rowtag37')===t);});pe.remove();
   const pl=[...document.querySelectorAll('#unit .plaque')].map(p=>p.getBoundingClientRect()).sort((a,b)=>a.left-b.left);
   return {n:bk.length,ratio:+(H(sh)/hb).toFixed(3),rowR:+(+document.querySelector('#unit').dataset.rowh/Math.max(...bk.map(b=>parseFloat(b.style.height)))).toFixed(2),tag:+(H(document.querySelector('#unit .rowtag37'))/hb).toFixed(2),tags,rows,over:pl.some((p,i)=>i&&p.left<pl[i-1].right-1),fit:U0.left>=V.left-2&&U0.right<=V.right+2};},th);
  check(r.n===605&&r.ratio<.15,`${th} : planche fine par rapport aux livres`,JSON.stringify(r));
  check(r.rowR<2.6&&r.tag<.35,`${th} : étagères et étiquettes proportionnées`,JSON.stringify(r));
  check(r.tags.length===r.rows&&r.tags.every(Boolean),`${th} : étiquettes visibles devant la planche`,JSON.stringify(r.tags));
  check(!r.over&&r.fit,`${th} : noms de meubles sans chevauchement, tout tient en largeur`);}
 const n=await page.evaluate(()=>{const ys=new Set([...document.querySelectorAll('#unit .book[data-case="'+NONE+'"]')].map(b=>Math.round(parseFloat(b.style.top)+parseFloat(b.style.height))));
  SEL.clear();selectRow(NONE+'|2');const s=SEL.size;SEL.clear();renderRoom();return {ys:ys.size,s,rows:books.filter(b=>!b.caseId).every(b=>b.row===1)};});
 check(n.ys===5&&n.rows,'« Non rangés » réparti sur 5 étagères, rangement inchangé',JSON.stringify(n));
 check(n.s>5&&n.s<60,'sélection d’une étagère de « Non rangés » : seulement les livres affichés dessus',n.s);
 const one=await page.evaluate(async()=>{curCase=cases[0].id;renderRoom(true);await new Promise(r=>setTimeout(r,400));return {h:document.querySelector('#unit .sh-front').offsetHeight,t:document.querySelector('#unit .rowtag37').style.transform,img:(await dessin445({id:curCase})).size};});
 check(one.h===16&&!/scale/.test(one.t)&&one.img>0,'meuble seul : inchangé',JSON.stringify(one));
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
(async()=>{await run('iPhone',IP);await run('PC',{viewport:{width:1440,height:900}});console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
