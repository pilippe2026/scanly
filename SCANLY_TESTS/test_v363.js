// V3.63 : photo de biais / sombre remise de face avant le découpage ; taille des livres d'après leur format, pas d'après la photo.
// Étagère dessinée (aucune photo privée) : 14 livres, déformée par une perspective connue ; IA simulée.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const SCENE=()=>{window.scene=({hs,types,yaw=0,roll=0,light=1,n=14})=>{ // hs(i) = hauteur en cm du livre i ; échelle libre de la photo
  const W=1600,H=1000,yb=820,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');let sd=5;const R=()=>{sd=(sd*9301+49297)%233280;return sd/233280;};
  x.fillStyle='#b9a88f';x.fillRect(0,0,W,H);x.fillStyle='#3a3129';x.fillRect(0,130,W,yb-130);x.fillStyle='#d8cdb8';x.fillRect(0,90,W,40);x.fillRect(0,yb,W,50);
  const cm=Math.max(...Array.from({length:n},(_,i)=>hs(i))),k=600/cm,T=[];let X=130;const col=['#8c1f28','#e8e0cc','#1f4a7a','#d9a21b','#2c6b45','#efefef','#57306f'];
  for(let i=0;i<n;i++){const w=66+Math.round(R()*40),h=hs(i)*k;x.fillStyle=col[i%7];x.fillRect(X,yb-h,w,h);x.fillStyle=i%7===1||i%7===5||i%7===3?'#222':'#f4e9c8';x.save();x.translate(X+w/2+9,yb-h*.12);x.rotate(-Math.PI/2);x.font='bold 30px Arial';x.fillText('TITRE '+String.fromCharCode(65+i)+' ROMAN',0,0);x.restore();
   x.fillStyle='rgba(0,0,0,.55)';x.fillRect(X+w-1,yb-h,2,h);T.push([[X,yb-h],[X+w,yb-h],[X+w,yb],[X,yb]]);X+=w+1;}
  const sL=1-Math.max(0,yaw),sR=1+Math.min(0,yaw),a=roll*Math.PI/180,S=[[0,0],[W,0],[W,H],[0,H]],D=[[0,H/2*(1-sL)],[W,H/2*(1-sR)],[W,H/2*(1+sR)],[0,H/2*(1+sL)]].map(p=>{const u=p[0]-W/2,v=p[1]-H/2;return [W/2+u*Math.cos(a)-v*Math.sin(a),H/2+u*Math.sin(a)+v*Math.cos(a)];});
  const Hf=solveH(S,D),Hi=solveH(D,S),o=document.createElement('canvas');o.width=W;o.height=H;const y=o.getContext('2d'),s=x.getImageData(0,0,W,H).data,od=y.createImageData(W,H);
  for(let v=0;v<H;v++)for(let u=0;u<W;u++){const p=ap363(Hi,[u,v]),i=(clamp(Math.round(p[1]),0,H-1)*W+clamp(Math.round(p[0]),0,W-1))*4,j=(v*W+u)*4,no=(R()-.5)*6;for(let q=0;q<3;q++)od.data[j+q]=s[i+q]*light*(light<1?1-.5*u/W:1)+no;od.data[j+3]=255;}
  y.putImageData(od,0,0);return {url:o.toDataURL('image/jpeg',.92),T:T.map(q=>q.map(p=>ap363(Hf,p))),types,W,H};};
 window.mock=Z=>{window.gemini=async parts=>{if(!/Tu es un expert bibliothécaire/.test(parts[0].text||''))return [];const L=window.LAST363,W=L?L.W:Z.W,H=L?L.Hh:Z.H;
  return {livres:Z.T.map((q,i)=>{const B=quadBox(L?q.map(p=>ap363(L.H,p)):q);return {titre:Z.types+' '+String.fromCharCode(65+i),auteur:'X',type:Z.types,rangee:1,position:i+1,confiance:.9,boite:[B.y0/H*1000,B.x0/W*1000,B.y1/H*1000,B.x1/W*1000].map(v=>Math.round(clamp(v,0,1000)))};})};};};
 // scan complet (analyze) : livres détectés et cadres
 window.scan=async Zs=>{const out=[];for(const Z of Zs){mock(Z);const {list}=await recognize([Z.url]),img=await srcToImg(Z.url),L=list.map(d=>({d,b:{type:d.type,series:'',publisher:''},sp:spineFromDetection(img,d.boite)}));
   sizes363(L.map(o=>({b:o.b,...spSize363(o.sp)})));let bad=0;for(const t of Z.T){const e=Math.min(...L.map(o=>Math.max(...quadPx(o.sp.quad,img).map((p,i)=>Math.hypot(p[0]-t[i][0],p[1]-t[i][1])))));if(e>16)bad++;}
   out.push({n:list.length,bad,h:L.map(o=>o.b.hU),w:L.map(o=>o.b.wU),med:L.map(o=>o.b.pxMed),hpx:L.map(o=>o.sp.hpx),rect:!!window.LAST363});}return out;};};
(async()=>{const S=await start();const {page}=S;await S.open(APP,300);await page.evaluate(SCENE);
 const r=await page.evaluate(async()=>{const H=[17.8,18,17.6],bd=[30,31,29.5],p=i=>H[i%3],b=i=>bd[i%3];localStorage.setItem('scanly_mode','fast');
  return scan([scene({hs:b,types:'BD'}),scene({hs:b,types:'BD',yaw:.2}),scene({hs:b,types:'BD',yaw:-.18,roll:4}),scene({hs:b,types:'BD',light:.25}),scene({hs:p,types:'Manga'}),scene({hs:p,types:'Manga',yaw:.2,roll:-3})]);});
 const N=['de face','de côté','de côté et penchée','sombre','mangas de face','mangas de côté'];
 r.forEach((o,i)=>{check(o.bad<=1&&Math.abs(o.n-14)<=1,`photo ${N[i]} : cadres justes`,`${o.n} cadres, ${o.bad} faux`);const u=[...new Set(o.h)];check(u.length===1&&u[0]===(i<4?182:126),`photo ${N[i]} : tous les livres à la hauteur de leur format`,u.join('/'));});
 check(!r[0].rect&&r[1].rect&&r[2].rect,'seule une photo de biais est recalculée');
 const g=o=>Math.max(...o.hpx)/Math.min(...o.hpx);check(g(r[1])>1.12,'(la photo de côté montrait bien des hauteurs différentes)',g(r[1]).toFixed(2));
 check(r[1].h.every((h,i)=>Math.abs(170*r[1].hpx[i]/r[1].med[i]-h)<1.5),'recadrage à la main : l’échelle locale redonne la même taille');
 // formats mélangés, avis de l'IA, série déjà mesurée
 const m=await page.evaluate(()=>{const mk=(type,cm,o={})=>({b:{type,publisher:'',series:'',...o},hr:cm*20,wr:40}),L=[mk('BD',30),mk('BD',31),mk('Manga',18),mk('Roman',22.6),mk('Roman',17.7,{publisher:'Folio'}),mk('Beau livre',36)];sizes363(L);
  const A=[22.5,22.4,22.7].map(c=>({...mk('Roman',c),haut:22.5}));sizes363(A);return {mix:L.map(o=>o.b.hU),ia:A.map(o=>o.b.hU)};});
 check(m.mix.join()==='182,182,126,161,126,214','photo mélangée : chaque livre à son format',m.mix.join());check(m.ia.join()==='161,161,161','romans seuls : hauteur donnée par l’IA',m.ia.join());
 // livres déjà enregistrés : bouton, annulation
 const h=await page.evaluate(async()=>{const c=await newCase('Test',3);const Z=[scene({hs:()=>30,types:'BD',yaw:.2}),scene({hs:()=>18,types:'Manga'})],L=[];
  for(let k=0;k<2;k++){const id='imp_'+k,img=await srcToImg(Z[k].url);await DB.put('imports',{id,date:new Date().toISOString(),caseId:c.id,photos:[],hd:[Z[k].url]});
   Z[k].T.forEach((q,i)=>{const hp=size363(q).hr;L.push(newBook({id:'h'+k+'_'+i,title:'L'+k+i,type:Z[k].types,caseId:c.id,row:1+k,position:i+1,quad:quadNorm(q,img),srcRef:{imp:id,pi:0},importId:id,pxMed:500,hU:Math.round(170*hp/500),wU:20}));});}
  L.push(newBook({id:'sans',title:'Sans photo',caseId:c.id,row:3,position:1}));await DB.putMany('books',L);await load();renderAll();
  const get=()=>[0,1].map(k=>[...new Set(books.filter(b=>b.id.startsWith('h'+k)).map(b=>b.hU))]);const av=get();await openSettings();const btn=document.querySelector('#pSize363');const has=!!btn;await btn.onclick({currentTarget:btn});const ap=get();
  const sans=books.find(b=>b.id==='sans').hU;await load();const db=get();const u=document.querySelector('#undo.on #undoBtn');if(u)u.click();await new Promise(r=>setTimeout(r,900));return {av,ap,db,has,sans,u:!!u,re:get()};});
 check(h.av[0].length>3,'avant : une même BD avait plusieurs hauteurs',h.av[0].join('/'));check(h.has&&h.ap.join('|')==='182|126','« Harmoniser les tailles » : une hauteur par format',h.ap.join(' | '));check(h.db.join('|')==='182|126'&&h.sans==null,'enregistré ; livre sans photo inchangé');
 check(h.u&&h.re.join('|')===h.av.join('|'),'↶ rend les tailles d’avant',h.re.map(x=>x.length).join('/'));
 const a=await page.evaluate(()=>({t:themes51().some(t=>(t.topics||[]).some(x=>x.k363)),v:steps41().some(x=>x.s363),en:(()=>{const f=window.SCANLY_I18N_EXTRA;return f&&!!f['Harmoniser les tailles'];})()}));check(a.t&&a.v,'aide « ? » et visite guidée',JSON.stringify(a));
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
