// PRÉCISION DES CADRES (à lancer avant toute modification du détourage) : chaque bord et l'inclinaison de chaque cadre sont mesurés.
// 1) partout : étagère dessinée, cadres faux remis en place, cadres justes laissés où ils sont ;
// 2) en local : photos réelles annotées (privées, absentes de la CI). Un cadre ne doit jamais être moins juste avec le dernier contrôle que sans lui.
// SORTIE=dossier : enregistre chaque photo avec ses cadres, À REGARDER avant de les montrer. DETAIL=1 : écarts livre par livre.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2];const D=n=>path.join(__dirname,n);
const at=(p,q,y)=>q[1]===p[1]?p[0]:p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]);
/* écarts d'un cadre q avec le vrai contour g : gauche, droite (% de la largeur), haut, bas (% de la hauteur), inclinaison (degrés) */
function ecart(g,q){const y0=(g[0][1]+g[1][1])/2,y1=(g[2][1]+g[3][1])/2,H=y1-y0,w=(g[1][0]-g[0][0]+g[2][0]-g[3][0])/2,e=[0,0],pente=Q=>Math.atan(((Q[0][0]-Q[3][0])/(Q[3][1]-Q[0][1])+(Q[1][0]-Q[2][0])/(Q[2][1]-Q[1][1]))/2)*180/Math.PI;
 for(const f of [.1,.9]){const y=y0+H*f;[[0,3],[1,2]].forEach(([i,j],k)=>{const d=at(q[i],q[j],y)-at(g[i],g[j],y);if(Math.abs(d)>Math.abs(e[k]))e[k]=d;});}
 return [e[0]/w*100,e[1]/w*100,((q[0][1]+q[1][1])/2-y0)/H*100,((q[2][1]+q[3][1])/2-y1)/H*100,pente(q)-pente(g)];}
const faux=e=>Math.abs(e[0])>14||Math.abs(e[1])>14||Math.abs(e[2])>3||Math.abs(e[3])>3||Math.abs(e[4])>1.5, somme=e=>e.slice(0,4).reduce((a,b)=>a+Math.abs(b),0);
const milieu=q=>(q[0][0]+q[2][0])/2, proche=(T,Q)=>T.map(g=>Q.length?ecart(g,Q.reduce((a,b)=>Math.abs(milieu(b)-milieu(g))<Math.abs(milieu(a)-milieu(g))?b:a)):[99,99,99,99,99]);
const dit=e=>e.map(v=>Math.round(v*10)/10).join(' ');
(async()=>{const S=await start({viewport:{width:1280,height:900}});const {page}=S;await S.open(APP,300);
 /* 1. étagère dessinée */
 const r=await page.evaluate(()=>{const W=1500,H=1000,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');let sd=3;const R=()=>(sd=(sd*9301+49297)%233280)/233280;
  x.fillStyle='#8d8078';x.fillRect(0,0,W,H);x.fillStyle='#c9ccd4';x.fillRect(260,170,W-260,640);x.fillStyle='#a39488';x.fillRect(0,810,W,190);
  const T=[],livre=(X,w,h,col,p,filet)=>{const y1=812,y0=y1-h,d=p*h,Q=[[X+d,y0],[X+w+d,y0],[X+w,y1],[X,y1]];x.save();x.beginPath();Q.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0],q[1]));x.closePath();x.fillStyle=col;x.fill();x.clip();
   x.transform(1,0,-p,1,X+d,y0);x.fillStyle='#e8dcb0';if(filet){x.strokeStyle='#d8b860';x.lineWidth=4;for(let k=0;k<4;k++)x.strokeRect(14,16+k*h/4,w-28,h/4-26);}else for(let k=0;k<26;k++)x.fillRect(w*.3+R()*w*.2,60+k*(h-120)/26,w*.2,9);x.restore();x.strokeStyle='rgba(0,0,0,.6)';x.lineWidth=2;x.beginPath();x.moveTo(...Q[1]);x.lineTo(...Q[2]);x.stroke();T.push(Q);};
  livre(150,100,420,'#22346e',.045);livre(252,100,424,'#e9e6e4',.045);livre(354,90,560,'#2b3230',.02);livre(446,70,330,'#dba53c',0);livre(518,90,470,'#4a1220',0,true);livre(610,80,480,'#1d2c22',0,true);livre(692,90,470,'#3a1a14',0,true);
  x.fillStyle='#35101a';x.beginPath();x.moveTo(900,560);x.lineTo(1090,440);x.lineTo(1090,870);x.lineTo(900,800);x.fill();{const Q=[[1100,435],[1175,440],[1160,882],[1085,878]];x.fillStyle='#6b4a5e';x.beginPath();Q.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0],q[1]));x.fill();x.fillStyle='#d9c890';for(let k=0;k<20;k++)x.fillRect(1122-k*.6,480+k*18,20,9);T.push(Q);}
  const px=x.getImageData(0,0,W,H).data,F=T.map(q=>q.map(p=>[...p])),mv=(i,g,d,h,b)=>{const q=F[i],a=(p,z,y)=>p[0]+(z[0]-p[0])*(y-p[1])/(z[1]-p[1]),y0=q[0][1]+h,y1=q[2][1]+b;F[i]=[[a(q[0],q[3],y0)+g,y0],[a(q[1],q[2],y0)+d,y0],[a(q[1],q[2],y1)+d,y1],[a(q[0],q[3],y1)+g,y1]];};
  mv(0,-28,0,-250,0);mv(3,0,0,-190,0);mv(5,14,-14,0,0);mv(7,-24,0,0,-90);mv(2,0,0,170,0);
  return {T,F,juste:cale452(px,W,H,T),remis:cale452(px,W,H,F)};});
 const J=r.T.map((g,i)=>ecart(g,r.juste[i])),A=r.T.map((g,i)=>ecart(g,r.F[i])),B=r.T.map((g,i)=>ecart(g,r.remis[i]));
 check(J.every(e=>!faux(e)&&somme(e)<10),'cadres justes : laissés en place',J.map(somme).map(Math.round).join(' '));
 for(const [i,n] of [[0,'trop haut et trop large, sur le meuble'],[3,'vide au-dessus d’un livre plus bas'],[2,'qui coupe le haut du livre'],[5,'arrêté sur le filet doré'],[7,'coupé en bas, élargi à la couverture vue de biais']])check(faux(A[i])&&!faux(B[i]),'cadre '+n+' : remis en place',dit(A[i])+'  →  '+dit(B[i]));
 check(B.every(e=>!faux(e)),'aucun voisin abîmé',B.filter(faux).map(dit).join(' | '));
 /* 2. photos réelles */
 const L=[['v452','etagere.jpg','etagere.verite.json'],['v505','etagere.jpg','etagere.verite.json'],['v267','etagere.jpg','verite.json'],['v282','etagere.jpg','verite.json'],['v247','etagere.png','verite.json']].filter(([v,a,b])=>(!process.env.PHOTO||process.env.PHOTO===v)&&fs.existsSync(D(`fixtures_${v}/${a}`))&&fs.existsSync(D(`fixtures_${v}/${b}`)));
 if(!L.length)console.log(' (photos réelles absentes : mesure sur le dessin seulement)');
 for(const [v,a,b] of L){const T=JSON.parse(fs.readFileSync(D(`fixtures_${v}/${b}`))).map(g=>Array.isArray(g)?g:[[g.tl,g.y0],[g.tr,g.y0],[g.br,g.y1],[g.bl,g.y1]]);const u=`data:image/${a.endsWith('png')?'png':'jpeg'};base64,`+fs.readFileSync(D(`fixtures_${v}/${a}`)).toString('base64');
  for(const ia of ['répond','muette']){const o=await page.evaluate(async([u,T,ok,png,couches])=>{localStorage.setItem('scanly_mode','fast');const im=await srcToImg(u),W=imgW(im),H=imgH(im);let sans=[],avec=[],LS=null;const n0=nettes450,j0=justes452;window.OFF=0;
    nettes450=async function(a,S,b,c,v){LS={S,v};return n0.apply(this,arguments);};justes452=function(i,M){const o=M=>M.map(s=>window.LAST363?s.Q.map(z=>ap363(LAST363.Hi,z)):s.Q);sans=o(M);j0(i,M);avec=o(M);};
    gemini=async parts=>{const t=parts[0].text||'';if(/Tu es un expert/.test(t)){if(!ok)throw new Error('lent');const R=window.LAST363,N=R?[R.W,R.Hh]:[W,H];return {livres:[...T,...couches].map((q,i)=>{const Z=R?q.map(z=>ap363(R.H,z)):q;return {titre:'Titre numéro '+(i*37+11),confiance:.9,boite:[Math.min(Z[0][1],Z[1][1])/N[1]*1000,Math.min(Z[0][0],Z[3][0])/N[0]*1000,Math.max(Z[2][1],Z[3][1])/N[1]*1000,Math.max(Z[1][0],Z[2][0])/N[0]*1000]};})};}
     if(/tranches de livres/.test(t)){const n=parts.filter(q=>/^Tranche k=/.test(q.text||'')).length,L=LS.S.slice(OFF,OFF+n);OFF+=n;let prev=-1;return L.map((s,k)=>{const q=s.Q.map(z=>LS.v?LS.v(z):z),l=(q[0][0]+q[3][0])/2,r=(q[1][0]+q[2][0])/2;let b=-1,ov=0;T.forEach((g,i)=>{const o=Math.min(r,(g[1][0]+g[2][0])/2)-Math.max(l,(g[0][0]+g[3][0])/2);if(o>ov){ov=o;b=i;}});if(b<0||ov<(r-l)*.35){prev=-1;return null;}const suite=prev===b;prev=b;return {k:k+1,...(suite?{suite:true}:{titre:'Titre numéro '+(b*37+11),confiance:.9})};}).filter(Boolean);}return [];};
    let list;try{({list}=await recognize([u]));}catch(e){if(ok)throw e;nettes450=n0;justes452=j0;return {erreur:e.message};}nettes450=n0;justes452=j0;const fin=list.map(l=>spineFromDetection(im,l.boite.map(Number)).quad.map(p=>[p[0]*W,p[1]*H]));let img=null;
    if(png){const c=document.createElement('canvas');c.width=1600;c.height=Math.round(1600*H/W);const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);x.lineWidth=5;x.strokeStyle='#0f0';fin.forEach(q=>{x.beginPath();q.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0]*1600/W,p[1]*1600/W));x.closePath();x.stroke();});img=c.toDataURL('image/jpeg',.88);}
    return {fin,n:list.length,sans,avec,img};},[u,T,ia==='répond',!!process.env.SORTIE,fs.existsSync(D(`fixtures_${v}/couches.json`))?JSON.parse(fs.readFileSync(D(`fixtures_${v}/couches.json`))):[]]);
   if(o.erreur){check(true,`${v}, IA ${ia} : erreur dite, aucun cadre au hasard`,o.erreur);continue;}
   if(o.img){fs.mkdirSync(process.env.SORTIE,{recursive:true});fs.writeFileSync(path.join(process.env.SORTIE,`${v}_${ia==='répond'?'ia':'sans_ia'}.jpg`),Buffer.from(o.img.split(',')[1],'base64'));}
   const E=proche(T,o.fin),X=proche(T,o.sans),Y=proche(T,o.avec),pire=T.map((_,i)=>i).filter(i=>[Y,E].every(Z=>somme(Z[i])>somme(X[i])+6&&faux(Z[i]))),nb=E.filter(faux).length,moy=Z=>(Z.reduce((s,e)=>s+somme(e),0)/T.length).toFixed(1);
   if(process.env.DETAIL)E.forEach((e,i)=>console.log(`    ${i+1} : ${dit(X[i])}  →  ${dit(e)}`));
   check(!pire.length,`${v}, IA ${ia} : aucun cadre moins juste qu’avant`,`faux ${X.filter(faux).length} → ${nb} / ${T.length}, écart moyen ${moy(X)} → ${moy(Y)} %`+(pire.length?', moins justes : '+pire.map(i=>i+1).join():''));
   if(v==='v452')check(o.n===T.length&&nb<=(ia==='répond'?0:1)&&E.every(e=>Math.abs(e[2])<=3&&Math.abs(e[3])<=3&&Math.abs(e[4])<=1.5),`${v}, IA ${ia} : ${T.length} cadres au bon bord, à la bonne hauteur, à la bonne inclinaison`,E.map((e,i)=>faux(e)?(i+1)+' : '+dit(e):'').filter(Boolean).join(' | '));}}
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
