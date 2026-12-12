// V2.77 : rafale guidée (photos automatiques en longeant l'étagère) + fusion des livres vus sur deux photos.
// Usage : node test_v277.js "<dossier SCANIBOOK>"
const {start,check,failures}=require('./harness');const APP=process.argv[2];
// Étagère de synthèse : 2 rangées de tranches colorées, texturées comme des titres
const SHELF=`(()=>{const W=3600,H=900,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 x.fillStyle='#3b2a1a';x.fillRect(0,0,W,H);const B=[];let id=0;
 [[40,420],[480,860]].forEach(([y0,y1],r)=>{let px=10;while(px<W-60){const w=Math.round(40+R()*70),h=Math.round((y1-y0)*(.72+R()*.28)),top=y1-h;
   x.fillStyle='hsl('+Math.round(R()*360)+','+Math.round(35+R()*50)+'%,'+Math.round(25+R()*45)+'%)';x.fillRect(px,top,w-3,h);
   x.fillStyle=R()<.5?'rgba(255,255,255,.85)':'rgba(0,0,0,.75)';for(let k=0;k<5;k++){const ty=top+15+R()*(h-50);x.fillRect(px+w*.25,ty,w*.45,6+R()*16);}
   x.fillStyle='rgba(230,190,80,.8)';x.fillRect(px+3,top+h-26,w-9,5);B.push({id:++id,r:r+1,x0:px,x1:px+w-3,y0:top,y1:y1});px+=w+Math.round(R()*4);}});
 x.fillStyle='#5a4028';x.fillRect(0,420,W,60);x.fillRect(0,860,W,40);return {c,B};})()`;
// IA simulée : pour une vue (x, y, largeur, hauteur dans l'étagère), les livres visibles à ≥ 35 %
const MOCK=`(B,v,unreadId)=>{const L=[];B.forEach(b=>{const a=Math.max(b.x0,v.x),z=Math.min(b.x1,v.x+v.w);if(z-a<(b.x1-b.x0)*.35||b.y0<v.y-5||b.y1>v.y+v.h+20)return;
  const N=(t,o,s)=>Math.max(0,Math.min(1000,Math.round((t-o)/s*1000)));const un=unreadId&&b.id===unreadId&&!v.first;
  L.push({titre:un?null:'Livre '+b.id,illisible:un,auteur:un?null:'Auteur '+(b.id%7),rangee:b.r,position:L.filter(q=>q.rangee===b.r).length+1,confiance:.9,image:0,boite:[N(b.y0,v.y,v.h),N(a,v.x,v.w),N(b.y1,v.y,v.h),N(z,v.x,v.w)],_id:b.id});});return L;}`;
(async()=>{
 for(const [nom,vp,touch] of [['iPhone',{width:390,height:844},true],['iPad',{width:1024,height:768},true],['Mac',{width:1440,height:900},false]]){
  console.log(` Écran ${nom}`);
  const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{}});const {page}=T;
  await T.open(APP,300);
  // --- 1. Fusion de 3 photos importées qui se chevauchent (30 %) ---
  const f=await page.evaluate(async([SHELF,MOCK])=>{const S=eval(SHELF),mock=eval(MOCK);localStorage.setItem('scanly_key','test');checkPhotos18=async()=>true;
    openScan();const views=[0,980,1960].map((x,i)=>({x,y:0,w:1400,h:900,first:i===0}));shots.length=0;
    views.forEach(v=>{const c=document.createElement('canvas');c.width=1400;c.height=900;c.getContext('2d').drawImage(S.c,v.x,0,1400,900,0,0,1400,900);shots.push(c.toDataURL('image/jpeg',.9));});
    renderShots();$('#sMerge').checked=true;const unread=S.B.find(b=>b.r===1&&b.x0<1400&&b.x1>1400).id; // livre à cheval : illisible sur la 2e photo
    let k=0;const rec=recognize;recognize=async()=>({list:mock(S.B,views[k++],unread)});const t0=performance.now();await analyze();recognize=rec;
    const exp=new Set();views.forEach(v=>mock(S.B,v).forEach(d=>exp.add(d._id)));
    const got=detected.map(d=>({t:d.title,r:d.row,p:d.position}));const ids=got.map(g=>+String(g.t).replace('Livre ','')).filter(Boolean);
    const okOrder=[1,2].every(r=>{const L=detected.filter(d=>d.row===r).sort((a,b)=>a.position-b.position).map(d=>+d.title.replace('Livre ',''));return L.every((v,i)=>!i||v>L[i-1]);});
    return {n:detected.length,exp:exp.size,uniq:new Set(ids).size,unk:detected.filter(d=>d.unknown).length,unreadKept:ids.includes(unread),rows:[...new Set(detected.map(d=>d.row))].sort(),okOrder,res:F77.last,ms:Math.round(performance.now()-t0),
      hint:($('#review .f77')||{}).textContent||'',msg:$('#sMsg').textContent,dup:detected.filter(d=>d._dup).length};},[SHELF,MOCK]);
  check(f.n===f.exp&&f.uniq===f.n,'3 photos qui se chevauchent : chaque livre n’apparaît qu’une fois',`${f.n} livres, ${f.exp} attendus (${f.res&&f.res.merged} fusionnés)`);
  check(f.res&&f.res.reg===2,'les photos sont recalées entre elles par l’image',JSON.stringify(f.res&&f.res.pos)+` (${f.ms} ms, fusion ${f.res.ms} ms)`);
  check(f.unreadKept&&f.unk===0,'livre illisible sur une photo et lu sur l’autre : la version lue est gardée');
  check(f.okOrder&&f.rows.join()==='1,2','étagères 1 et 2, positions de gauche à droite sur tout le meuble',f.rows.join());
  check(f.dup===0,'aucun livre marqué « Déjà présent » à cause du chevauchement',f.dup);
  check(/fusionn|une seule fois/.test(f.hint)&&/assemblées/.test(f.msg),'le résultat dit combien de livres ont été fusionnés',f.hint);
  await page.evaluate(()=>closeModal());
  // photos SANS chevauchement : rien n'est fusionné à tort
  const g=await page.evaluate(async([SHELF,MOCK])=>{const S=eval(SHELF),mock=eval(MOCK);checkPhotos18=async()=>true;openScan();const views=[0,1500].map(x=>({x,y:0,w:1400,h:900}));shots.length=0;
    views.forEach(v=>{const c=document.createElement('canvas');c.width=1400;c.height=900;c.getContext('2d').drawImage(S.c,v.x,0,1400,900,0,0,1400,900);shots.push(c.toDataURL('image/jpeg',.9));});
    renderShots();$('#sMerge').checked=true;let k=0;const rec=recognize;recognize=async()=>({list:mock(S.B,views[k++])});const t0=performance.now();await analyze();recognize=rec;
    const exp=views.reduce((s,v)=>s+mock(S.B,v).length,0),o={n:detected.length,exp,res:F77.last,ms:Math.round(performance.now()-t0)};closeModal();return o;},[SHELF,MOCK]);
  check(g.n===g.exp&&g.res.merged===0,'photos sans chevauchement : aucun livre fusionné à tort',`${g.n}/${g.exp} (fusion ${g.res.ms} ms)`);
  // --- 2. Rafale guidée : caméra simulée qui longe l'étagère ---
  const b=await page.evaluate(async([SHELF])=>{const S=eval(SHELF);const cv=document.createElement('canvas');cv.width=960;cv.height=540;const cx=cv.getContext('2d');
    const plan=[[0,1500],[1000,2200],[1000,1400],[2000,2200],[2000,1400],[2200,700],[2200,900]];// [x cible, durée ms] : avance puis s'arrête
    let t0=performance.now(),seg=0,from=0;window.__x=0;
    const draw=()=>{if(window.__stop)return;const t=performance.now()-t0;let x=from;if(seg<plan.length){const [to,d]=plan[seg];x=from+(to-from)*Math.min(1,t/d);if(t>=d){from=to;seg++;t0=performance.now();}}
      window.__x=x;cx.drawImage(S.c,x,56,1400,788,0,0,960,540);requestAnimationFrame(draw);};draw();
    navigator.mediaDevices.getUserMedia=async()=>cv.captureStream(30);
    localStorage.setItem('scanly_key','test');openScan();shots.length=0;renderShots();window.__xs=[];const oc=capture77;capture77=function(m){window.__xs.push(window.__x);return oc.apply(this,arguments);};
    const btn=!!$('#bRaf77');$('#bRaf77').click();await new Promise(r=>setTimeout(r,700));
    const ui=(()=>{const r=e=>{const q=$(e).getBoundingClientRect();return q.width>=40&&q.height>=40&&q.left>=0&&q.top>=0&&q.right<=innerWidth+1&&q.bottom<=innerHeight+1;};return ['#r77x','#r77shoot','#r77done','#r77next'].every(r);})();
    await new Promise(r=>setTimeout(r,8600));
    const live={n:shots.length,xs:shots.map(s=>SHOT77.get(s)).map(m=>m&&+m.x.toFixed(3)),truth:window.__xs.map(x=>+(x/1400).toFixed(3)),msg:$('#r77msg').textContent,line:$('#r77line').style.display};
    $('#r77done').click();window.__stop=true;await new Promise(r=>setTimeout(r,200));
    return {btn,ui,live,closed:!$('#raf77'),merge:$('#sMerge').checked};},[SHELF]);
  check(b.btn,'bouton « 🎞 Rafale guidée » dans la fenêtre Scanner');
  check(b.ui,'rafale plein écran : ✕, déclencheur, Terminer et Autre étagère visibles et assez grands (≥ 40 px)');
  check(b.live.n===3,'en longeant l’étagère, 3 photos partent toutes seules (début, ~70 %, ~140 %)',JSON.stringify(b.live.truth));
  const errs=b.live.xs.map((x,i)=>Math.abs(x-b.live.truth[i]));
  check(errs.length&&errs.every(e=>e<.06),'le suivi du mouvement mesure l’avance de chaque photo (écart < 6 %)',JSON.stringify(b.live.xs));
  const gaps=b.live.truth.slice(1).map((x,i)=>x-b.live.truth[i]);
  check(gaps.length===2&&gaps.every(g=>g>.62&&g<.85),'chevauchement d’environ 30 % entre deux photos',JSON.stringify(gaps.map(g=>g.toFixed(2))));
  check(b.closed&&b.merge,'« Terminer » ferme la rafale et coche l’assemblage');
  // analyse des photos de la rafale
  const a=await page.evaluate(async([SHELF,MOCK])=>{const S=eval(SHELF),mock=eval(MOCK);checkPhotos18=async()=>true;const views=window.__xs.map(x=>({x,y:56,w:1400,h:788}));
    let k=0;const rec=recognize;recognize=async()=>({list:mock(S.B,views[k++])});await analyze();recognize=rec;
    const exp=new Set();views.forEach(v=>mock(S.B,v).forEach(d=>exp.add(d._id)));const ids=detected.map(d=>+d.title.replace('Livre ',''));
    const ok=[...new Set(detected.map(d=>d.row))].every(r=>{const L=detected.filter(d=>d.row===r).sort((a,b)=>a.position-b.position).map(d=>+d.title.replace("Livre ",""));return L.length&&L.every((v,i)=>!i||v>L[i-1]);});
    const o={n:detected.length,exp:exp.size,uniq:new Set(ids).size,ok,res:F77.last};closeModal();return o;},[SHELF,MOCK]);
  check(a.n===a.exp&&a.uniq===a.n&&a.ok,'photos de la rafale : chaque livre une seule fois, dans l’ordre',`${a.n}/${a.exp}, ${a.res&&a.res.merged} fusionnés, recalage ${a.res&&a.res.reg}/2`);
  // --- 3. Aide et visite guidée ---
  const h=await page.evaluate(()=>{const t=themes51().flatMap(x=>x.topics||[]);const r=t.find(x=>x.t==='Rafale guidée'),p=t.find(x=>x.t==='Photographier une étagère');
    return {r:!!r&&r.v.includes('2.77')&&r.steps.length>=4,p:!!p&&p.v.includes('2.77'),tour:steps41().some(s=>/Rafale guidée/.test(s.x)),ver:VERSION};});
  check(h.r&&h.p,'aide : sujet « Rafale guidée » (V2.77) et « Photographier une étagère » mis à jour');
  check(h.tour,'visite guidée : la rafale guidée est citée');
  check(h.ver>='2.77','version 2.77',h.ver);
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
  await T.close();
 }
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est OK');process.exit(failures()?1:0);
})();
