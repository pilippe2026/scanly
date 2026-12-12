// V2.33 : découpage des tranches sur une étagère dessinée (IA simulée).
// Cas difficiles : deux livres de même couleur collés (sans bord visible) et un livre au dos uni (sans texte).
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{const T=await start({viewport:{width:1280,height:900}});const {page}=T;await T.open(APP,800);
 const logs=[];page.on('console',m=>{if(/SCANLY/.test(m.text()))logs.push(m.text());});
 const r=await page.evaluate(async()=>{
  const W=1600,H=1000,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.fillStyle='#3a2a1a';x.fillRect(0,0,W,H);x.fillStyle='#c8a070';x.fillRect(0,440,W,30);x.fillRect(0,900,W,30);
  const pal=['#8a1f2b','#1f4e8a','#2f7a3a','#d9b23a','#6b2f8a','#d06a1f','#1f7a78','#8a6b1f','#b8b8b8','#203040','#a03070','#507020'];
  const truth=[];let id=0;
  let prevGlued=false;const shelf=(yBot,specs)=>{let px=60;const row=[];specs.forEach(sp=>{const w=sp.w,h=sp.h||330,y0=yBot-h;x.fillStyle=sp.col;x.fillRect(px,y0,w,h);
    if(!sp.plain){const gl=sp.glued||prevGlued,i0=gl?0:3;x.fillStyle='rgba(255,255,255,.55)';for(let yy=y0+30;yy<yBot-30;yy+=26)x.fillRect(px+i0,yy,w-2*i0,7);}prevGlued=!!sp.glued;   // rayures horizontales : du « texte » sans bord vertical
    if(!sp.glued){x.fillStyle='#120c06';x.fillRect(px+w,y0,3,h);px+=3;}
    row.push({t:sp.t,x0:px-(sp.glued?0:3)-0,x1:px+w-(sp.glued?0:3),y0,y1:yBot});px+=w;});truth.push(row);return row;};
  const R1=[{w:70,col:pal[0],t:'Le Petit Prince'},{w:55,col:pal[1],t:'Germinal'},{w:62,col:pal[4],t:'Astérix 1',glued:true},{w:62,col:pal[4],t:'Astérix 2'},{w:80,col:pal[2],t:'Les Misérables'},{w:60,col:pal[8],t:'Le Horla',plain:true},{w:66,col:pal[3],t:'Candide'},{w:72,col:pal[5],t:'Zadig'}];
  const R2=[{w:58,col:pal[6],t:'Tintin 1'},{w:58,col:pal[7],t:'Tintin 2'},{w:75,col:pal[9],t:'Dune'},{w:64,col:pal[10],t:'Fondation'},{w:70,col:pal[11],t:'Hypérion'},{w:66,col:pal[0],t:'Ubik'}];
  const a=shelf(440,R1),b=shelf(900,R2);
  const url=c.toDataURL('image/jpeg',.92);
  // IA simulée : la lecture d'ensemble voit tous les livres ; la lecture des tranches ne répond rien (on garde les titres probables)
  const box=(o,rang,pos)=>({titre:o.t,auteur:'X',rangee:rang,position:pos,confiance:.9,image:0,boite:[Math.round(o.y0/H*1000),Math.round(o.x0/W*1000),Math.round(o.y1/H*1000),Math.round(o.x1/W*1000)]});
  window.gemini=async parts=>{const t=parts[0].text||'';if(/Tu es un expert bibliothécaire/.test(t))return {livres:[...a.map((o,i)=>box(o,1,i+1)),...b.map((o,i)=>box(o,2,i+1))]};return [];};
  localStorage.setItem('scanly_mode','fast');
  const {list}=await recognize([url]);
  const rows=[1,2].map(r=>list.filter(l=>l.rangee===r).sort((p,q)=>p.position-q.position));
  const dup=list.filter(l=>!l.titre&&list.some(o=>o!==l&&o.titre&&o.rangee===l.rangee&&Math.min(o.boite[3],l.boite[3])-Math.max(o.boite[1],l.boite[1])>(l.boite[3]-l.boite[1])*.6)).length;
  return {n:list.length,dup,rows:rows.map(r=>r.map(l=>l.titre).filter(Boolean)),truth:truth.map(r=>r.map(o=>o.t))};
 });
 console.log(' Étagère 1 :',r.rows[0].join(' | '));console.log(' Étagère 2 :',r.rows[1].join(' | '));
 check(r.rows[0].length===8,'étagère 1 : 8 livres (ni cadre double, ni oubli)',JSON.stringify(r.rows[0]));check(r.dup===0,'aucun morceau en double dans un cadre',String(r.dup));
 check(r.rows[0].includes('Astérix 1')&&r.rows[0].includes('Astérix 2'),'deux livres collés de même couleur : 2 cadres');
 check(r.rows[0].includes('Le Horla'),'livre au dos uni : retrouvé');
 check(r.rows[1].length===6,'étagère 2 : 6 livres',JSON.stringify(r.rows[1]));
 check(JSON.stringify(r.rows)===JSON.stringify(r.truth),'ordre de gauche à droite respecté',JSON.stringify(r.truth));
 console.log(' '+logs.filter(l=>/2\.33|tranches découpées/.test(l)).join('\n '));
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
