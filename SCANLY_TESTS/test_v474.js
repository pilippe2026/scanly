// V4.74 : tranche mince dont la couverture se voit de biais à côté (photo prise de côté). Étagère dessinée, aucune photo privée.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
/* part = largeur de la couverture visible / largeur du cadre ; sens 1 : couverture à droite, −1 : à gauche ; sorte : image | bande (dos fait de deux couleurs unies) */
const SCENE=()=>{window.biais=({part=.41,sens=1,dos='#7fb6c2',w=84,sorte='image',dark=0,vide=20,trait=0})=>{const c=document.createElement('canvas');c.width=1000;c.height=1500;const x=c.getContext('2d');let sd=7;const R=()=>(sd=(sd*9301+49297)%233280)/233280;
  if(sens<0){x.translate(1000,0);x.scale(-1,1);}
  const T=140,B=1380,L=440,cw=Math.round(w*part/(1-part));x.fillStyle='#b9b2ab';x.fillRect(0,0,1000,1500);x.fillStyle='#1f2b26';x.fillRect(300,60,140,B-60);x.fillStyle='#3a3f46';x.fillRect(L+w+cw,470,150,B-470);x.fillStyle='#4a2226';x.fillRect(L+w+cw+153,480,140,B-480);x.fillStyle='#8f867b';x.fillRect(0,B,1000,120);
  x.save();x.beginPath();x.moveTo(L+w,T);x.lineTo(L+w+170,T+170);x.lineTo(L+w+170,470);x.lineTo(L+w+cw,470);x.lineTo(L+w+cw,B);x.lineTo(L+w,B);x.closePath();x.clip();
  if(sorte==='bande'){x.fillStyle='#e9e2d2';x.fillRect(L+w,0,cw,1500);}else{['#c98a8c','#2b2440','#cfc3bb','#1d1a16','#6d6a3a','#2f2750','#8d8a5a','#37402c'].forEach((k,i)=>{x.fillStyle=k;x.beginPath();x.moveTo(L+w-5,T+i*155);x.lineTo(L+w+180,T+i*155-60+R()*120);x.lineTo(L+w+180,T+i*155+260);x.lineTo(L+w-5,T+i*155+170);x.fill();});}
  x.restore();const g=x.createLinearGradient(0,T,0,B);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(0,0,0,.2)');x.fillStyle=dos;x.fillRect(L,T,w,B-T);x.fillStyle=g;x.fillRect(L,T,w,B-T);
  if(trait){x.fillStyle='#e8c86a';x.fillRect(L,T,w,trait);}
  x.save();x.translate(L+w*.68,640);x.rotate(-Math.PI/2);x.fillStyle='rgba(20,30,40,.75)';x.font=Math.round(w*.5)+'px Arial';x.fillText('Fables',0,0);x.fillText('La Fontaine',-520,0);x.restore();
  if(dark){x.fillStyle='rgba(0,0,0,.55)';x.fillRect(0,0,1000,1500);}
  const q=(a,b,t)=>sens>0?[[a,t],[b,t],[b,B],[a,B]]:[[1000-b,t],[1000-a,t],[1000-a,B],[1000-b,B]];return {c,juste:q(L,L+w,T),large:q(L,L+w+cw,T-vide),tout:q(L,L+w+cw,T)};};
 window.off=(q,t)=>Math.round(Math.max(...q.map((p,i)=>Math.max(Math.abs(p[0]-t[i][0]),Math.abs(p[1]-t[i][1])))));};
(async()=>{const S=await start();const {page}=S;await S.open(APP,300);await page.evaluate(SCENE);
 for(const [n,o] of [['couverture à droite',{}],['couverture à gauche',{sens:-1}],['dans l’ombre',{dark:1}],['dos blanc devant un mur clair',{dos:'#e8e4da',vide:4}],['dos noir',{dos:'#17181c'}],['dos rouge',{dos:'#a3262c'}]]){
  const r=await page.evaluate(o=>[.15,.25,.35,.41,.48,.55,.6].map(part=>{const s=biais({...o,part}),a=auto415(s.c,s.large),x=s.c.getContext('2d'),k=cale452(x.getImageData(0,0,1000,1500).data,1000,1500,[grow415(s.c,s.large).quad])[0];return {l:off(a.quad,s.juste),g:a.gain,k:off(k,s.juste),kj:off(cale452(x.getImageData(0,0,1000,1500).data,1000,1500,[s.juste])[0],s.juste),j:off(auto415(s.c,s.juste).quad,s.juste)};}),o);
  check(r.every(v=>v.l<=8&&v.g>.3),`${n} : couverture vue de biais retirée du cadre, de 15 à 60 % de sa largeur`,r.map(v=>v.l).join('/')+' px');
  check(r.every(v=>v.k<=10),`${n} : le dernier contrôle du scan garde ce cadre`,r.map(v=>v.k).join('/')+' px · juste '+r.map(v=>v.kj).join('/'));check(r.every(v=>v.j<=6),`${n} : un cadre juste reste juste`,r.map(v=>v.j).join('/')+' px');}
 const z=await page.evaluate(()=>({b:[.45,.5,.55].map(part=>{const s=biais({part,sorte:'bande'});const q=grow415(s.c,s.tout).quad;return Math.round(Math.max(...q.map((p,i)=>Math.abs(p[0]-s.tout[i][0]))));}),t:[12,20,30].map(trait=>{const s=biais({trait});return off(grow415(s.c,s.juste).quad,s.juste);})}));
 check(z.b.every(v=>v<=8),'dos fait de deux bandes unies : gardé entier',z.b.join('/')+' px');check(z.t.every(v=>v<=8),'filet doré en haut du dos : gardé',z.t.join('/')+' px');
 const w=await page.evaluate(async()=>{const s=biais({}),url=s.c.toDataURL('image/jpeg',.93),wait=t=>new Promise(r=>setTimeout(r,t)),cs=await newCase('Test',1);await DB.put('imports',{id:'i1',date:new Date().toISOString(),caseId:cs.id,photos:[],hd:[url]});
  await DB.putMany('books',[newBook({id:'f',title:'Fables',caseId:cs.id,row:1,position:1,quad:quadNorm(s.large,s.c),spineImg:extractQuad(s.c,s.large).crop,srcRef:{imp:'i1',pi:0},importId:'i1',hU:150,wU:16})]);await load();renderAll();
  await openBookTool(books.find(b=>b.id==='f'),'quad');await wait(700);const prop=!$('#qeProp').hidden;$('#qeOk').click();let d=99;for(let i=0;i<40&&d>8;i++){await wait(100);d=off(quadPx(books.find(b=>b.id==='f').quad,s.c),s.juste);}closeModal(true);
  return {prop,d,a:themes51().some(t=>(t.topics||[]).some(x=>x.k474)),v:JSON.stringify(steps41()).includes('de biais')};});
 check(w.prop&&w.d<=8,'livre déjà enregistré : le cadre juste est proposé à l’ouverture, « Appliquer » le garde',JSON.stringify(w));check(w.a&&w.v,'aide « ? » et visite guidée');
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
