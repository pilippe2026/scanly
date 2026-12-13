// V2.82 : 1) glisser un livre : bande de cibles au lieu du menu des meubles ; 2) détourage : la planche du dessus n'est plus prise
// (photo d'étagère serrée, fixtures_v282 : livres dont le haut est caché par la planche) ; 3) vue d'ensemble : sa propre ambiance.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
const F=n=>path.join(__dirname,'fixtures_v282',n);const TR=JSON.parse(fs.readFileSync(F('verite.json'))),G0=JSON.parse(fs.readFileSync(F('ia.json')));
const url='data:image/jpeg;base64,'+fs.readFileSync(F('etagere.jpg')).toString('base64');
const jit=seed=>{const G=JSON.parse(JSON.stringify(G0));if(!seed)return G;let sd=seed;const R=()=>{sd=(sd*9301+49297)%233280;return sd/233280;};for(let i=G.length-1;i>=0;i--){const g=G[i],w=g.x1-g.x0,c=(g.x0+g.x1)/2+(R()-.5)*w*.7,nw=w*(.8+R()*.5);g.x0=c-nw/2;g.x1=c+nw/2;g.y0+=(R()-.5)*30;g.y1+=(R()-.5)*30;if(R()<.04)G.splice(i,1);}return G;};
const xat=(p,q,y)=>q[1]===p[1]?(p[0]+q[0])/2:p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]);
function topErr(Q){const B=Q.map(q=>({q,y0:(q[0][1]+q[1][1])/2,y1:(q[2][1]+q[3][1])/2}));const ed=(b,y)=>[xat(b.q[0],b.q[3],y),xat(b.q[1],b.q[2],y)];let bad=0,plank=0;
 for(const g of TR){const ym=(g.y0+g.y1)/2,gl=(g.tl+g.bl)/2,gr=(g.tr+g.br)/2,w=gr-gl,h=g.y1-g.y0;let best=null;
  B.forEach((b,i)=>{const [l,r]=ed(b,ym),ov=Math.min(r,gr)-Math.max(l,gl);if(ov>w*.5&&(!best||ov>best.ov))best={ov,i};});
  if(!best){bad++;continue;}const b=B[best.i];if(Math.abs(b.y0-g.y0)>Math.max(12,.05*h)||Math.abs(b.y1-g.y1)>Math.max(12,.05*h))bad++;if(g.y0-b.y0>.05*h)plank++;}
 return {bad:bad/TR.length*100,plank:plank/TR.length*100};}
const scan=(page,G)=>page.evaluate(async([url,G])=>{const img=await srcToImg(url),W=img.naturalWidth,H=img.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(img,0,0);const jpg=c.toDataURL('image/jpeg',.95);
  window.gemini=async parts=>{const t=parts[0].text||'';if(/Tu es un expert bibliothécaire/.test(t))return {livres:G.map((g,i)=>({titre:g.t,auteur:'X',rangee:1,position:i+1,confiance:.9,image:0,boite:[Math.round(g.y0/H*1000),Math.round(g.x0/W*1000),Math.round(g.y1/H*1000),Math.round(g.x1/W*1000)]}))};return [];};
  localStorage.setItem('scanly_mode','fast');const {list}=await recognize([jpg]);const im2=await srcToImg(jpg);
  return list.map(l=>spineFromDetection(im2,l.boite.map(Number)).quad.map(p=>[p[0]*W,p[1]*H]));},[url,G]);
async function run(name,opt,safe,bench){
 console.log('— '+name);const T=await start({...opt,safe});const {page}=T;await T.open(APP,300);
 if(bench){const res=[];for(const seed of [0,7,13,21,33])res.push(topErr(await scan(page,jit(seed))));
  check(res[0].plank===0,'étagère serrée, IA précise : aucun cadre ne prend la planche du dessus (V2.81 : 100 %)',res[0].plank.toFixed(0)+' %');
  const m=res.reduce((a,r)=>a+r.bad,0)/res.length;check(m<=10,'étagère serrée : haut et bas justes sur au moins 90 % des cadres (V2.81 : 0 %)',m.toFixed(1)+' % à reprendre ('+res.map(r=>r.bad.toFixed(0)).join(', ')+')');
  const A=await page.evaluate(async([url,T])=>{const img=await srcToImg(url);return T.map(g=>autoQuad(img,{x0:Math.min(g.tl,g.bl)-4,x1:Math.max(g.tr,g.br)+4,y0:g.y0-120,y1:g.y1+10}).quad);},[url,TR]);
  const ta=TR.map((g,i)=>(A[i][0][1]+A[i][1][1])/2-g.y0),hh=TR.map(g=>g.y1-g.y0),inPl=ta.filter((d,i)=>d<-.05*hh[i]).length;
  check(inPl<=1,'« Détection automatique » depuis un cadre qui englobe la planche : le haut est sous la planche',inPl+' / '+TR.length+' dans la planche');}
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_theme','salon');localStorage.setItem('scanly_dusk','0');
  const a=await newCase('Chambre',3),b=await newCase('Salon',3);a.theme='bnf';a.dusk=true;b.theme='loft';await DB.put('cases',a);await DB.put('cases',b);
  const L=[];for(let i=0;i<24;i++)L.push(newBook({title:'Livre '+i,author:'A'+i,caseId:i%2?a.id:b.id,row:1+i%3,position:i}));L.push(newBook({title:'Seul',author:'Z',caseId:null,row:1,position:1}));await DB.putMany('books',L);localStorage.setItem('scanly_case',a.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>20);await page.waitForTimeout(900);
 const st=()=>page.evaluate(()=>({rt,dusk:$('#v-lib').classList.contains('dusk'),th:[...$('#v-lib').classList].filter(c=>c.startsWith('th-')).join(),g:localStorage.getItem('scanly_theme'),gd:localStorage.getItem('scanly_dusk')}));
 // ---- 1. glisser un livre
 const bk=await page.evaluate(()=>{const e=[...document.querySelectorAll('#unit .book')].find(e=>{const r=e.getBoundingClientRect();return r.width>3&&r.top>120&&r.bottom<innerHeight-120&&r.left>10&&r.right<innerWidth-10;});if(!e)return null;const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,id:e.dataset.id};});
 check(!!bk,'un livre visible à glisser');
 if(bk){await page.evaluate(b=>{const el=document.querySelector(`#unit .book[data-id="${b.id}"]`);el.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true,clientX:b.x,clientY:b.y,button:0}));window.dispatchEvent(new MouseEvent('mousemove',{clientX:b.x+30,clientY:b.y+30}));},bk);
  await page.waitForTimeout(200);
  const m=await page.evaluate(()=>{const dd=$('#caseBar .ddw>.dd'),r=dd.getBoundingClientRect(),vis=[...dd.children].filter(e=>e.offsetParent&&e.getBoundingClientRect().width>0);const vp=$('#viewport').getBoundingClientRect();
   return {shown:getComputedStyle(dd).display!=='none',h:Math.round(r.height),vpH:Math.round(vp.height),right:r.right<=innerWidth+1,labels:vis.map(e=>e.textContent.trim().replace(/\d+$/,'').trim()),after:getComputedStyle(dd,'::after').content};});
  check(m.shown&&m.labels.some(l=>/Salon/.test(l))&&m.labels.some(l=>/Non rangés/.test(l)),'pendant le glisser : autres meubles et « Non rangés » proposés',JSON.stringify(m.labels));
  check(!m.labels.some(l=>/Vue d|Meuble$|étagère|Sélectionner|Chambre/.test(l)),'pendant le glisser : le reste du menu est masqué (vue d’ensemble, + Meuble, étagères, meuble actuel)',JSON.stringify(m.labels));
  check(m.h<=Math.max(60,m.vpH*.16)&&m.right,'la bande de cibles est fine et tient dans l’écran (ne recouvre plus la pièce)',JSON.stringify({h:m.h,vp:m.vpH}));
  check(/Déposer/.test(m.after),'libellé « Déposer dans : »',m.after);
  if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_glisser.png'});
  const tgt=await page.evaluate(()=>{const b=[...document.querySelectorAll('#caseBar .dd button[data-case]')].find(e=>/Salon/.test(e.textContent));const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};});
  await page.evaluate(t=>{window.dispatchEvent(new MouseEvent('mousemove',{clientX:t.x,clientY:t.y}));},tgt);await page.waitForTimeout(100);
  await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mouseup',{clientX:0,clientY:0})));await page.waitForTimeout(500);
  const moved=await page.evaluate(id=>{const b=books.find(x=>x.id===id);return cases.find(c=>c.id===b.caseId)?.name;},bk.id);
  check(moved==='Salon','lâché sur « Salon » : le livre y est rangé',moved);
  const after=await page.evaluate(()=>getComputedStyle($('#caseBar .ddw>.dd')).display);check(after==='none'||!document.body.classList.contains('dnd'),'après le glisser : la bande disparaît',after);}
 // ---- 3. ambiances
 let s=await st();check(s.rt==='bnf'&&s.dusk,'« Chambre » : son ambiance (Grande bibliothèque, nuit)',JSON.stringify(s));
 await page.click('#caseBar [data-dd]');await page.waitForTimeout(200);await page.click('#caseBar .dd [data-case="__all__"]');await page.waitForTimeout(500);
 s=await st();check(s.rt==='salon'&&!s.dusk,'vue d’ensemble sans réglage : univers et nuit généraux',JSON.stringify(s));
 await page.click('#themeBar [data-dd]');await page.waitForTimeout(150);await page.click('#themeBar [data-theme="magie"]');await page.waitForTimeout(500);
 await page.evaluate(()=>$('#camBar [data-cam="dusk"]').click());await page.waitForTimeout(300);
 s=await st();check(s.rt==='magie'&&s.dusk&&s.g==='salon'&&s.gd==='0','vue d’ensemble : son ambiance et sa nuit, sans toucher aux réglages généraux',JSON.stringify(s));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_ensemble.png'});
 await page.evaluate(()=>{curCase=cases.find(c=>c.name==='Salon').id;renderRoom(true);});await page.waitForTimeout(300);
 s=await st();check(s.rt==='loft'&&!s.dusk,'retour sur « Salon » : son ambiance, de jour',JSON.stringify(s));
 await page.evaluate(()=>{const c=cases.find(c=>c.name==='Salon');c.theme=null;delete c.dusk;});await page.evaluate(()=>renderRoom(true));await page.waitForTimeout(200);
 s=await st();check(s.rt==='salon'&&!s.dusk,'meuble sans ambiance : suit toujours l’univers général (pas celui de la vue d’ensemble)',JSON.stringify(s));
 await page.evaluate(()=>{curCase=ALL;renderRoom(true);});await page.waitForTimeout(300);s=await st();check(s.rt==='magie'&&s.dusk,'retour à la vue d’ensemble : elle retrouve la sienne',JSON.stringify(s));
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>20);await page.waitForTimeout(900);
 await page.evaluate(()=>{curCase=ALL;renderRoom(true);});await page.waitForTimeout(300);s=await st();check(s.rt==='magie'&&s.dusk,'après rechargement : ambiance de la vue d’ensemble gardée',JSON.stringify(s));
 // ---- aide + version
 const h=await page.evaluate(()=>{const A=themes51().flatMap(x=>x.topics||[]);return A.filter(p=>(p.v||[]).includes('2.82')).map(p=>p.t);});check(h.length>=3,'aide : sujets mis à jour pour la V2.82',h.join(' | '));
 const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(await page.evaluate(()=>VERSION)>='2.82','version 2.82');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}},{top:59,bottom:34},false);
 await run('iPhone SE',{viewport:{width:375,height:667},ctxOpts:{hasTouch:true,isMobile:true}},{top:20,bottom:0},false);
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:20},false);
 await run('Mac/PC',{viewport:{width:1440,height:900}},{top:0,bottom:0},true);
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
