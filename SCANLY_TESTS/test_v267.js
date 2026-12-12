// V2.67 : photo réelle de 11 romans « Gardiens des Cités Perdues » (tranches larges et illustrées, côté sombre visible) :
// un cadre par livre (V2.66 : 19 cadres, tranches coupées en deux). « Ajuster le détourage » tient dans l'écran.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2];
const F=n=>path.join(__dirname,'fixtures_v267',n);const T=JSON.parse(fs.readFileSync(F('verite.json'))),G0=JSON.parse(fs.readFileSync(F('ia.json')));
const url='data:image/jpeg;base64,'+fs.readFileSync(F('etagere.jpg')).toString('base64');
const jit=seed=>{const G=JSON.parse(JSON.stringify(G0));if(!seed)return G;let sd=seed;const R=()=>{sd=(sd*9301+49297)%233280;return sd/233280;};for(let i=G.length-1;i>=0;i--){const g=G[i],w=g.x1-g.x0,c=(g.x0+g.x1)/2+(R()-.5)*w*.7,nw=w*(.8+R()*.5);g.x0=c-nw/2;g.x1=c+nw/2;g.y0+=(R()-.5)*30;g.y1+=(R()-.5)*30;if(R()<.04)G.splice(i,1);}return G;};
const xat=(p,q,y)=>q[1]===p[1]?(p[0]+q[0])/2:p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]);
function score(Q){const B=Q.map(q=>({q,y0:(q[0][1]+q[1][1])/2,y1:(q[2][1]+q[3][1])/2}));const ed=(b,y)=>[xat(b.q[0],b.q[3],y),xat(b.q[1],b.q[2],y)];const used=new Set();let bad=0;
 for(const g of T){const ym=(g.y0+g.y1)/2,gl=(g.tl+g.bl)/2,gr=(g.tr+g.br)/2,w=gr-gl,h=g.y1-g.y0;let best=null;
  B.forEach((b,i)=>{const [l,r]=ed(b,ym),ov=Math.min(r,gr)-Math.max(l,gl);if(ov>w*.5&&(!best||ov>best.ov))best={ov,i};});
  if(!best){bad++;continue;}used.add(best.i);const b=B[best.i],[l,r]=ed(b,ym);let e=0;
  for(const y of [g.y0+h*.1,g.y1-h*.1]){const f=(y-g.y0)/h,A=g.tl+(g.bl-g.tl)*f,C=g.tr+(g.br-g.tr)*f,[L,R]=ed(b,y);e=Math.max(e,Math.abs(L-A),Math.abs(R-C));}
  if(r-l>w*1.6||e>Math.max(4,.3*w)||Math.abs(b.y0-g.y0)>Math.max(12,.05*h)||Math.abs(b.y1-g.y1)>Math.max(12,.05*h))bad++;}
 return (bad+B.filter((b,i)=>!used.has(i)&&ed(b,1000)[0]<2240).length)/T.length*100;}
const scan=(page,G)=>page.evaluate(async([url,G])=>{const img=await srcToImg(url),W=img.naturalWidth,H=img.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(img,0,0);const jpg=c.toDataURL('image/jpeg',.95);
  window.gemini=async parts=>{const t=parts[0].text||'';if(/Tu es un expert bibliothécaire/.test(t))return {livres:G.map((g,i)=>({titre:g.t,auteur:'X',rangee:1,position:i+1,confiance:.9,image:0,boite:[Math.round(g.y0/H*1000),Math.round(g.x0/W*1000),Math.round(g.y1/H*1000),Math.round(g.x1/W*1000)]}))};return [];};
  localStorage.setItem('scanly_mode','fast');const {list}=await recognize([jpg]);const im2=await srcToImg(jpg);
  return list.map(l=>spineFromDetection(im2,l.boite.map(Number)).quad.map(p=>[p[0]*W,p[1]*H]));},[url,G]);
(async()=>{let first=true;
 for(const [nom,vp,touch,safe] of [['iPhone',{width:390,height:844},true,{top:47,bottom:34}],['iPhone SE',{width:375,height:667},true,{top:20,bottom:0}],['iPhone paysage',{width:844,height:390},true,{left:47,right:47,bottom:21}],['iPad',{width:820,height:1180},true,{top:24,bottom:20}],['Mac',{width:1440,height:900},false,null],['PC',{width:1280,height:720},false,null]]){
 console.log(` Écran ${nom} ${vp.width}×${vp.height}`);
 const S=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{},safe});const {page}=S;await S.open(APP,300);
 if(first){first=false;const res=[];for(const seed of [0,7,13,21,33]){const Q=await scan(page,jit(seed));res.push(score(Q));if(!seed)check(Q.length<=14,'un seul cadre par livre (V2.66 : 19 cadres pour 13 livres)',Q.length+' cadres');}
  check(res[0]<=5,'IA précise : au plus 5 % de cadres à reprendre (V2.66 : 236 %)',res[0].toFixed(1)+' %');
  const m=res.slice(1).reduce((a,b)=>a+b,0)/4;check(m<=5,'IA imprécise : au plus 5 % en moyenne (V2.66 : 196 %)',m.toFixed(1)+' % ('+res.slice(1).map(v=>v.toFixed(0)).join(', ')+')');
  const A=await page.evaluate(async([url,T])=>{const img=await srcToImg(url);return T.map(g=>autoQuad(img,{x0:Math.min(g.tl,g.bl)-6,x1:Math.max(g.tr,g.br)+18,y0:g.y0-8,y1:g.y1+8}).quad);},[url,T]);
  check(score(A)===0,'« Détection automatique » depuis un cadre qui couvre le livre : bords exacts sur les 11 tomes',score(A).toFixed(1)+' %');}
 // « Ajuster le détourage » tient dans l'écran
 await page.evaluate(async url=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',3);const imp={id:'imp67',date:new Date().toISOString(),caseId:c.id,count:2,photos:[url],hd:[url]};await DB.put('imports',imp);
  const sp=document.createElement('canvas');sp.width=30;sp.height=200;sp.getContext('2d').fillRect(0,0,30,200);
  await DB.putMany('books',[0,1].map(i=>newBook({title:'Gardiens '+(i+7),type:'Roman',caseId:c.id,row:1,position:i+1,spineImg:sp.toDataURL(),quad:[[1176/2576,632/1932],[1352/2576,632/1932],[1369/2576,1546/1932],[1180/2576,1546/1932]],srcRef:{imp:'imp67',pi:0},importId:'imp67'})));localStorage.setItem('scanly_case',c.id);},url);
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(1200);
 await page.evaluate(async()=>{const b=books[0];openBook(b.id);await new Promise(r=>setTimeout(r,600));openBookTool(b,'quad');});await page.waitForSelector('#qeOk');await page.waitForTimeout(900);
 const m=await page.evaluate(()=>{const vis=s=>{const e=[...document.querySelectorAll('#mbox '+s)].pop();if(!e)return false;const b=e.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;const t=document.elementFromPoint(x,y);return b.bottom<=innerHeight+1&&b.top>=0&&b.right<=innerWidth+1&&!!t&&(t===e||e.contains(t));};
   const sc=document.querySelector('#mbox .mbody'),a=document.querySelector('#qeArea').getBoundingClientRect(),tb=[...document.querySelectorAll('#mbox .fe20-tools .btn')].filter(e=>e.offsetParent);
   return {scroll:sc.scrollHeight-sc.clientHeight,auto:vis('#qeAuto'),rect:vis('#qeStraight'),ok:vis('#qeOk'),arrows:tb.every(e=>{const b=e.getBoundingClientRect();return b.bottom<=innerHeight&&b.right<=innerWidth+1&&b.left>=-1;}),nTools:tb.length,minBtn:Math.min(...tb.map(e=>e.getBoundingClientRect().height)),area:Math.round(a.height)};});
 check(m.scroll<=1&&m.auto&&m.rect&&m.ok&&m.arrows,'« Ajuster le détourage » tient dans l\'écran : tous les boutons visibles sans défiler',JSON.stringify(m));
 check(m.area>=(vp.height<500?150:220)&&m.minBtn>=(touch?38:30),'photo assez grande et boutons assez grands pour le doigt',JSON.stringify({area:m.area,btn:Math.round(m.minBtn)}));
 await page.evaluate(()=>$('#qeAuto').click());await page.waitForTimeout(500);
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
