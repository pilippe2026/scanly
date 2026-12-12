// V2.47 : détourage mesuré sur une vraie photo d'étagère (48 BD annotées à la main, tranches penchées).
// IA simulée : lecture d'ensemble exacte, puis 5 lectures imprécises (boîtes décalées), lecture des tranches muette.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2];
const F=n=>path.join(__dirname,'fixtures_v247',n);const T=JSON.parse(fs.readFileSync(F('verite.json'))),G0=JSON.parse(fs.readFileSync(F('ia.json')));
const jit=seed=>{const G=JSON.parse(JSON.stringify(G0));if(!seed)return G;let sd=seed;const R=()=>{sd=(sd*9301+49297)%233280;return sd/233280;};for(let i=G.length-1;i>=0;i--){const g=G[i],w=g.x1-g.x0,c=(g.x0+g.x1)/2+(R()-.5)*w*.7,nw=w*(.8+R()*.5);g.x0=c-nw/2;g.x1=c+nw/2;g.y0+=(R()-.5)*30;g.y1+=(R()-.5)*30;if(R()<.04)G.splice(i,1);}return G;};
const xat=(p,q,y)=>q[1]===p[1]?(p[0]+q[0])/2:p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]);
function score(Q){const B=Q.map(q=>({q,y0:(q[0][1]+q[1][1])/2,y1:(q[2][1]+q[3][1])/2}));const ed=(b,y)=>[xat(b.q[0],b.q[3],y),xat(b.q[1],b.q[2],y)];const used=new Set();let bad=0;
 for(const g of T){const ym=(g.y0+g.y1)/2,gl=(g.tl+g.bl)/2,gr=(g.tr+g.br)/2,w=gr-gl,h=g.y1-g.y0;let best=null;
  B.forEach((b,i)=>{const [l,r]=ed(b,ym),ov=Math.min(r,gr)-Math.max(l,gl);if(ov>w*.5&&(!best||ov>best.ov))best={ov,i};});
  if(!best){bad++;continue;}used.add(best.i);const b=B[best.i],[l,r]=ed(b,ym);let e=0;
  for(const y of [g.y0+h*.1,g.y1-h*.1]){const f=(y-g.y0)/h,A=g.tl+(g.bl-g.tl)*f,C=g.tr+(g.br-g.tr)*f,[L,R]=ed(b,y);e=Math.max(e,Math.abs(L-A),Math.abs(R-C));}
  if(r-l>w*1.6||e>Math.max(4,.3*w)||Math.abs(b.y0-g.y0)>Math.max(12,.05*h)||Math.abs(b.y1-g.y1)>Math.max(12,.05*h))bad++;}
 const extra=B.filter((b,i)=>!used.has(i)&&ed(b,400)[0]<1012).length;return (bad+extra)/T.length*100;}
(async()=>{const S=await start({viewport:{width:1280,height:900}});const {page}=S;await S.open(APP,800);
 const url='data:image/png;base64,'+fs.readFileSync(F('etagere.png')).toString('base64');const res=[];
 for(const seed of [0,7,13,21,33]){const Q=await page.evaluate(async([url,G])=>{const img=await srcToImg(url),W=img.naturalWidth,H=img.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(img,0,0);const jpg=c.toDataURL('image/jpeg',.95);
   window.gemini=async parts=>{const t=parts[0].text||'';if(/Tu es un expert bibliothécaire/.test(t))return {livres:G.map((g,i)=>({titre:g.t,auteur:'X',rangee:1,position:i+1,confiance:.9,image:0,boite:[Math.round(g.y0/H*1000),Math.round(g.x0/W*1000),Math.round(g.y1/H*1000),Math.round(g.x1/W*1000)]}))};return [];};
   localStorage.setItem('scanly_mode','fast');const {list}=await recognize([jpg]);const im2=await srcToImg(jpg);
   return list.map(l=>{const sp=spineFromDetection(im2,l.boite.map(Number));return sp.quad.map(p=>[p[0]*W,p[1]*H]);});},[url,jit(seed)]);
  const p=score(Q);res.push(p);console.log(`   ${seed?'IA imprécise (tirage '+seed+')':'IA précise'} : ${p.toFixed(1)} % de cadres à reprendre (${Q.length} cadres)`);}
 check(res[0]<=5,'IA précise : au plus 5 % de cadres à reprendre',res[0].toFixed(1)+' %');
 const m=res.slice(1).reduce((a,b)=>a+b,0)/4;check(m<=15,'IA imprécise : au plus 15 % en moyenne (V2.45 : 72 %)',m.toFixed(1)+' %');
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
