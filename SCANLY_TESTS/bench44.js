// Banc d'essai V2.44 : étagères de BD aux tranches fines (comme sur les captures de l'utilisateur).
// Mesure : livres retrouvés seuls dans leur cadre, cadres à deux livres, livres perdus, décalage des bords.
const {start}=require('./harness');const APP=process.argv[2];const SEEDS=(process.argv[3]||'1,2,3,4,5,6').split(',').map(Number);
(async()=>{const T=await start({viewport:{width:1280,height:900}});const {page}=T;await T.open(APP,800);if(process.env.NOREF)await page.evaluate(()=>window.NOREF44=1);if(process.env.W46)await page.evaluate(w=>window.W46B=JSON.parse(w),process.env.W46);
 const tot={books:0,ok:0,merged:0,lost:0,shift:0,boxes:0,extra:0};
 for(const seed of SEEDS){
 const r=await page.evaluate(async ([seed,MIX,PERS,HARD])=>{
  let s=seed*9301+49297;const rnd=()=>{s=(s*9301+49297)%233280;return s/233280;};
  const W=1800,H=1200,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.fillStyle='#d8d4cc';x.fillRect(0,0,W,H);x.fillStyle='#cfc9bd';x.beginPath();x.moveTo(0,1000);x.lineTo(W,PERS?930:1000);x.lineTo(W,H);x.lineTo(0,H);x.fill();x.fillStyle='#b9a887';x.fillRect(0,1110,W,90);x.fillStyle='#e6e2da';x.fillRect(0,0,W,90);
  const truth=[];let px=40;const yB=X=>Math.round(1000-(PERS?70:0)*X/W);
  const pal=['#1d2a4a','#7a1f22','#22303a','#c9c3b0','#3a4a7a','#b23a2a','#20201e','#d6cfbd','#2f5a6a','#8a6a2a','#4a2a5a','#e0d8c8'];
  while(px<W-60){const run=1+Math.floor(rnd()*7),col=pal[Math.floor(rnd()*pal.length)],w0=MIX?(rnd()<.5?14+Math.floor(rnd()*14):30+Math.floor(rnd()*60)):16+Math.floor(rnd()*16),h=430+Math.floor(rnd()*60);
   const sep=rnd()<.55,none=HARD&&rnd()<.4,col2=none?'#141414':col,pseed=Math.floor(rnd()*1e5)+1; // séries : séparation à peine visible
   for(let k=0;k<run&&px<W-60;k++){const w=w0+Math.floor(rnd()*3)-1,yBot=yB(px+w/2),y0=yBot-h;
    x.fillStyle=col2;x.fillRect(px,y0,w,h);if(!none){
    // léger dégradé (relief du dos)
    const g=x.createLinearGradient(px,0,px+w,0);g.addColorStop(0,'rgba(0,0,0,.18)');g.addColorStop(.25,'rgba(255,255,255,.06)');g.addColorStop(.8,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.14)');x.fillStyle=g;x.fillRect(px,y0,w,h);}
    // texte vertical : petits blocs clairs ou sombres au centre
    const light=!none&&['#c9c3b0','#d6cfbd','#e0d8c8'].includes(col);x.fillStyle=light?'rgba(20,20,20,.75)':'rgba(240,235,220,.8)';
    let ps=pseed;const R=none?()=>{ps=(ps*9301+49297)%233280;return ps/233280;}:rnd;let yy=y0+30+Math.floor(R()*30);const tw=Math.max(4,Math.round(w*.42)),tx=px+Math.round((w-tw)/2);
    while(yy<yBot-50){const L=4+Math.floor(R()*9),tw2=none?Math.round(w*(.8+R()*.15)):Math.max(3,Math.round(w*(.2+R()*.4))),tx2=px+Math.round((w-tw2)/2+(R()-.5)*2);x.fillRect(tx2,yy,tw2,L);yy+=L+2+Math.floor(R()*4);if(R()<.08)yy+=30;}
    // logo éditeur en bas
    x.fillRect(tx,yBot-36,tw,10);
    // séparation
    if(none){}else if(sep){x.fillStyle='rgba(0,0,0,.28)';x.fillRect(px+w-1,y0,1,h);}else{x.fillStyle='rgba(0,0,0,.7)';x.fillRect(px+w,y0,2,h);px+=2;}
    truth.push({t:'Livre '+(truth.length+1),x0:px-(sep?0:2),x1:px+w-(sep?0:2),y0,y1:yBot});px+=w;}
  }
  // bruit de photo
  const d=x.getImageData(0,0,W,H);for(let i=0;i<d.data.length;i+=4){const n=(rnd()-.5)*14;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n;}x.putImageData(d,0,0);
  const url=c.toDataURL('image/jpeg',.9);
  // IA simulée : lecture d'ensemble imprécise (cadres décalés, 10 % oubliés), lecture des tranches muette
  const box=(o,pos)=>{const w=o.x1-o.x0,dx=(rnd()-.5)*w*.9,ew=(rnd()-.3)*w*.6;return {titre:o.t,auteur:'X',rangee:1,position:pos,confiance:.9,image:0,boite:[Math.round(o.y0/H*1000),Math.round((o.x0+dx)/W*1000),Math.round(o.y1/H*1000),Math.round((o.x1+dx+ew)/W*1000)]};};
  window.gemini=async parts=>{const t=parts[0].text||'';if(/Tu es un expert bibliothécaire/.test(t))return {livres:truth.filter(()=>rnd()>.1).map((o,i)=>box(o,i+1))};return [];};
  localStorage.setItem('scanly_mode','fast');if(window.NOREF44)refineScanQuad20=(i,Q)=>Q;if(window.W46B)window.W46=window.W46B;
  const t0=performance.now();const {list}=await recognize([url]);const ms=Math.round(performance.now()-t0);
  const B=list.map(l=>({x0:l.boite[1]/1000*W,x1:l.boite[3]/1000*W,y1:l.boite[2]/1000*H}));let bot=0;
  let ok=0,merged=0,lost=0,shift=0;const used=new Set();
  truth.forEach(t=>{const w=t.x1-t.x0;const hits=B.map((b,i)=>({i,ov:Math.min(b.x1,t.x1)-Math.max(b.x0,t.x0),bw:b.x1-b.x0})).filter(h=>h.ov>w*.5);
   if(!hits.length){lost++;return;}const best=hits.sort((p,q)=>q.ov-p.ov)[0];used.add(best.i);
   if(best.bw>w*1.6)merged++;else{ok++;shift+=Math.abs(B[best.i].x0-t.x0)/w+Math.abs(B[best.i].x1-t.x1)/w;bot+=Math.abs(B[best.i].y1-t.y1)/(t.y1-t.y0);}});
  return {bot:ok?+(bot/ok).toFixed(3):0,ms,books:truth.length,ok,merged,lost,shift:ok?shift/ok/2:0,boxes:B.length,extra:B.length-used.size};
 },[seed,!!process.env.MIX,!!process.env.PERS,!!process.env.HARD]);
 console.log('graine',seed,JSON.stringify(r));tot.bot=(tot.bot||0)+r.bot/SEEDS.length;Object.keys(tot).forEach(k=>tot[k]+=k==='shift'?r[k]/SEEDS.length:r[k]);}
 console.log('TOTAL',JSON.stringify({...tot,shift:+tot.shift.toFixed(3),pctOK:+(tot.ok/tot.books*100).toFixed(1)}));
 await T.close();process.exit(0);})();
