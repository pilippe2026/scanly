// V3.58 : devant un meuble à niches, le mur et le voile de nuit sont reculés (translateZ(-WZ356)) avec une échelle qui compense
// la perspective : de face, le mur reste au même endroit ; en 3D et après dézoom, les livres restent devant (Safari trie les calques
// par leur centre). Vue d'ensemble : mur au même endroit. V4.35 : en économie le mur a la taille de son image puis est agrandi ;
// la référence « avant » est donc le mur sans aucun style posé par le code (ni taille, ni transform).
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const IP={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}};
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,300);const w=ms=>page.waitForTimeout(ms);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',5),c2=await newCase('Bureau',2);const L=[];for(let i=0;i<60;i++)L.push(newBook({title:'Livre '+i,caseId:c.id,row:1+i%5,position:i,wU:24}));for(let i=0;i<6;i++)L.push(newBook({title:'B '+i,caseId:c2.id,row:1+i%2,position:i,wU:24}));await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>books.length>=66);await w(1500);
 check(await page.evaluate(()=>VERSION>='3.58'),'version ≥ 3.58');
 const st=()=>page.evaluate(()=>({w:$('#wall').style.transform,d:$('#dusk').style.transform}));
 const s1=await st();check(/translateZ\(-\d+px\) .*scale\(/.test(s1.w)&&/translateZ\(-\d+px\)/.test(s1.d),'meuble à niches : mur et voile de nuit reculés',JSON.stringify(s1));
 // de face, le mur est au même endroit qu'avant (compensation de perspective)
 const pos=async()=>page.evaluate(()=>{const r=$('#wall').getBoundingClientRect();return [r.left,r.top,r.width,r.height].map(Math.round);});
 const cmp=async lbl=>{await page.evaluate(()=>{CAM.view='front';$('#scene').style.transition='none';applyCam();});await w(300);const a=await pos();
  const b=await page.evaluate(()=>{const e=$('#wall'),t=e.style.cssText;e.style.cssText='';const r=e.getBoundingClientRect();e.style.cssText=t;return [r.left,r.top,r.width,r.height].map(Math.round);});
  check(a.every((v,i)=>Math.abs(v-b[i])<=3),'de face, le mur ne bouge pas — '+lbl,JSON.stringify({recule:a,avant:b}));};
 await cmp('cadrage');await page.evaluate(()=>{zoomAt(.6,100,300);});await w(300);await cmp('dézoom');
 // 3D gauche/droite + dézoom : livres devant le mur (point central de chaque livre = le livre)
 for(const v of ['left','right']){const r=await page.evaluate(async v=>{CAM.view=v;applyCam();await new Promise(r=>setTimeout(r,900));const Ls=[...document.querySelectorAll('#unit .book')].filter(e=>{const r=e.getBoundingClientRect();return r.width>=2&&r.top>130&&r.bottom<innerHeight-150&&r.left>0&&r.right<innerWidth;});
  return [Ls.filter(e=>{const r=e.getBoundingClientRect();const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height*.6);return h&&h.closest('#wall,#dusk');}).length,Ls.length];},v);
  check(r[1]>0&&r[0]===0,`3D ${v==='left'?'gauche':'droite'} dézoomée : aucun livre sous le mur`,JSON.stringify(r));}
 const all=await page.evaluate(async()=>{curCase=ALL;renderRoom(true);await new Promise(r=>setTimeout(r,500));return $('#wall').style.transform;});
 check(!/translateZ/.test(all),'vue d’ensemble : mur non reculé',all);await cmp('vue d’ensemble');
 await page.evaluate(()=>{CAM.view='front';applyCam();});
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
(async()=>{await run('iPhone',IP);await run('PC',{viewport:{width:1440,height:900}});console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
