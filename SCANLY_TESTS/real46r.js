// Détourage sur une vraie photo : dessine les cadres trouvés (IA simulée : lecture d'ensemble optionnelle, lecture des tranches muette)
const {start}=require('./harness');const fs=require('fs');const APP=process.argv[2],IMG=process.argv[3],OUT=process.argv[4],GJSON=process.argv[5];
(async()=>{const T=await start({viewport:{width:1280,height:900}});const {page}=T;await T.open(APP,800);
 const url='data:image/png;base64,'+fs.readFileSync(IMG).toString('base64');const G=GJSON?JSON.parse(fs.readFileSync(GJSON,'utf8')):[];if(process.env.JIT){let sd=+process.env.JIT;const R=()=>{sd=(sd*9301+49297)%233280;return sd/233280;};for(let i=G.length-1;i>=0;i--){const g=G[i],w=g.x1-g.x0,c=(g.x0+g.x1)/2+(R()-.5)*w*.7,nw=w*(.8+R()*.5);g.x0=c-nw/2;g.x1=c+nw/2;g.y0+=(R()-.5)*30;g.y1+=(R()-.5)*30;if(R()<.04)G.splice(i,1);}}
 const r=await page.evaluate(async([url,G,W46])=>{
  const img=await srcToImg(url),W=img.naturalWidth,H=img.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(img,0,0);
  const jpg=c.toDataURL('image/jpeg',.95);
  window.gemini=async parts=>{const t=parts[0].text||'';if(/Tu es un expert bibliothécaire/.test(t))return {livres:G.map((g,i)=>({titre:g.t||('Livre '+(i+1)),auteur:'X',rangee:1,position:i+1,confiance:.9,image:0,boite:[Math.round(g.y0/H*1000),Math.round(g.x0/W*1000),Math.round(g.y1/H*1000),Math.round(g.x1/W*1000)]}))};return [];};
  localStorage.setItem('scanly_mode','fast');if(W46)window.W46=W46;window.DBG46=[];window.DBG46b=[];
  const t0=performance.now();const {list}=await recognize([jpg]);const ms=performance.now()-t0;
  const im2=await srcToImg(jpg);const Q=list.map(l=>{const sp=spineFromDetection(im2,l.boite.map(Number));return sp&&sp.quad?sp.quad.map(p=>[p[0]*W,p[1]*H]):[[l.boite[1]/1000*W,l.boite[0]/1000*H],[l.boite[3]/1000*W,l.boite[0]/1000*H],[l.boite[3]/1000*W,l.boite[2]/1000*H],[l.boite[1]/1000*W,l.boite[2]/1000*H]];});
  const o=document.createElement('canvas');o.width=W*2;o.height=H*2;const x=o.getContext('2d');x.drawImage(img,0,0,W*2,H*2);x.lineWidth=2;
  Q.forEach((q,i)=>{x.strokeStyle=i%2?'#00e5ff':'#ff2bd6';x.beginPath();q.forEach((p,j)=>j?x.lineTo(p[0]*2,p[1]*2):x.moveTo(p[0]*2,p[1]*2));x.closePath();x.stroke();
   x.font='bold 15px Arial';x.fillStyle=i%2?'#00e5ff':'#ff2bd6';const tx=(q[0][0]+q[1][0])*1,ty=Math.min(q[0][1],q[1][1])*2-4-(i%2)*16;x.fillText(String(i+1),tx-6,ty);});
  return {dbg:window.DBG46b,ms:Math.round(ms),n:list.length,png:o.toDataURL('image/png'),quads:Q.map(q=>q.map(p=>p.map(v=>Math.round(v))))};
 },[url,G,process.env.W46?JSON.parse(process.env.W46):null]);
 fs.writeFileSync(OUT,Buffer.from(r.png.split(',')[1],'base64'));fs.writeFileSync(OUT.replace(/\.png$/,'.json'),JSON.stringify(r.quads));
 fs.writeFileSync(OUT.replace(/\.png$/,"_raw.json"),JSON.stringify(r.dbg.filter(d=>d[0]!=="bande").map(d=>d[0])));console.log('cadres',r.n,'durée',r.ms,'ms',T.errors.join('|'));await T.close();process.exit(0);})();
