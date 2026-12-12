// V2.59 : chaque tranche est redressée selon sa propre inclinaison (livre penché au milieu de livres droits),
// au scan d'une étagère comme avec « Redresser ». Photo réelle : aucun recul. Sur iPhone, iPad, Mac et PC.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2];
const F=n=>path.join(__dirname,'fixtures_v247',n);const TR=JSON.parse(fs.readFileSync(F('verite.json'))),G0=JSON.parse(fs.readFileSync(F('ia.json')));
const D=Math.PI/180,ang=(t,b,h)=>Math.atan((b-t)/h)/D,xat=(p,q,y)=>p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]);
function errs(Q,T){return T.map(g=>{const ym=(g.y0+g.y1)/2,gl=(g.tl+g.bl)/2,gr=(g.tr+g.br)/2,w=gr-gl,h=g.y1-g.y0;let best=null;
  Q.forEach(q=>{const l=xat(q[0],q[3],ym),r=xat(q[1],q[2],ym),ov=Math.min(r,gr)-Math.max(l,gl);if(ov>w*.5&&(!best||ov>best.ov))best={ov,q};});
  if(!best)return null;const q=best.q;return (ang(q[0][0],q[3][0],q[3][1]-q[0][1])+ang(q[1][0],q[2][0],q[2][1]-q[1][1]))/2-(ang(g.tl,g.bl,h)+ang(g.tr,g.br,h))/2;});}
const scan=(page,url,G)=>page.evaluate(async([url,G])=>{const img=await srcToImg(url),W=img.naturalWidth,H=img.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(img,0,0);const jpg=c.toDataURL('image/jpeg',.95);
  window.gemini=async parts=>{const t=parts[0].text||'';if(/Tu es un expert bibliothécaire/.test(t))return {livres:G.map((g,i)=>({titre:g.t,auteur:'X',rangee:1,position:i+1,confiance:.9,image:0,boite:[Math.round(g.y0/H*1000),Math.round(g.x0/W*1000),Math.round(g.y1/H*1000),Math.round(g.x1/W*1000)]}))};return [];};
  localStorage.setItem('scanly_mode','fast');const {list}=await recognize([jpg]);const im2=await srcToImg(jpg);
  return list.map(l=>spineFromDetection(im2,l.boite.map(Number)).quad.map(p=>[p[0]*W,p[1]*H]));},[url,G]);
const shelf=page=>page.evaluate(()=>{const W=2000,H=900,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.fillStyle='#d8d0c0';x.fillRect(0,0,W,H);x.fillStyle='#6b4a2a';x.fillRect(0,760,W,60);
  const A=[0,0,6,0,-4,0,0,9,2,2,0,-7,0,0,3,0,-2,5,0,0,-9,0,4,0],cols=['#203a6a','#8a2a2a','#2a6a3a','#d0b030','#5a2a6a','#e0e0d8','#305a8a','#a04a20'],T=[],G=[];let cx=90;const y0=170,y1=760,h=y1-y0;
  A.forEach((a,i)=>{const w=34+((i*7)%4)*9,sh=h*Math.tan(a*Math.PI/180),bl=cx+Math.max(0,-sh),tl=bl+sh;cx=bl+w+Math.max(0,sh)+3;
   x.save();x.beginPath();x.moveTo(tl,y0);x.lineTo(tl+w,y0);x.lineTo(bl+w,y1);x.lineTo(bl,y1);x.closePath();x.fillStyle=cols[i%cols.length];x.fill();x.strokeStyle='#111';x.lineWidth=2;x.stroke();
   x.clip();x.translate((tl+bl)/2+w/2,(y0+y1)/2);x.rotate(-a*Math.PI/180+Math.PI/2);x.fillStyle=i%8===3||i%8===5?'#222':'#f4f0e0';x.font='bold 22px sans-serif';x.textAlign='center';x.fillText('TOME '+(i+1)+' SERIE',0,8);x.restore();
   T.push({t:'Tome '+(i+1),a,tl,tr:tl+w,bl,br:bl+w,y0,y1});G.push({t:'Tome '+(i+1),x0:Math.min(tl,bl),x1:Math.max(tl,bl)+w,y0,y1});});
  return {url:cv.toDataURL('image/png'),T,G};});
(async()=>{let first=true;for(const [nom,vp,touch] of [['iPhone',{width:390,height:844},true],['iPad',{width:820,height:1180},true],['Mac',{width:1440,height:900},false],['PC',{width:1280,height:800},false]]){
 console.log(` Écran ${nom} ${vp.width}×${vp.height}`);
 const S=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{}});const {page}=S;await S.open(APP,500);
 const syn=await shelf(page),e=errs(await scan(page,syn.url,syn.G),syn.T),lean=syn.T.map((g,i)=>[g.a,e[i]]).filter(([a])=>a);
 check(lean.every(([a,v])=>v!=null&&Math.abs(v)<=1.5),'scan : chaque livre penché (2° à 9°) est redressé selon son propre angle (écart ≤ 1,5°)',lean.map(([a,v])=>a+'°:'+(v==null?'-':v.toFixed(1))).join(' '));
 check(e.every(v=>v!=null&&Math.abs(v)<=2),'scan : les livres droits restent droits, aucun livre perdu',e.map(v=>v==null?'-':v.toFixed(1)).join(' '));
 // « Redresser » d'un livre déjà enregistré dont le cadre est droit (ancien scan)
 const r=await page.evaluate(async([url,T])=>{const img=await srcToImg(url),out=[];for(const g of T.filter(g=>g.a)){const q=autoQuad(img,{x0:Math.min(g.tl,g.bl),x1:Math.max(g.tr,g.br),y0:g.y0,y1:g.y1}).quad;
   out.push(((Math.atan((q[3][0]-q[0][0])/(q[3][1]-q[0][1]))+Math.atan((q[2][0]-q[1][0])/(q[2][1]-q[1][1])))/2*180/Math.PI)-Math.atan((g.bl-g.tl)/(g.y1-g.y0))*180/Math.PI);}return out;},[syn.url,syn.T]);
 check(r.every(v=>Math.abs(v)<=1.5),'« Redresser » : un ancien cadre droit sur un livre penché prend l\'angle du livre',r.map(v=>v.toFixed(1)).join(' '));
 if(first){first=false;const url='data:image/png;base64,'+fs.readFileSync(F('etagere.png')).toString('base64'),v=errs(await scan(page,url,G0),TR).filter(x=>x!=null).map(Math.abs),m=v.reduce((a,b)=>a+b,0)/v.length;
  check(v.length===48&&m<=.4&&Math.max(...v)<=1.5,'photo réelle (48 BD) : inclinaison toujours exacte (V2.57 : 0,26° en moyenne)',m.toFixed(2)+'°, max '+Math.max(...v).toFixed(1)+'°');}
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
