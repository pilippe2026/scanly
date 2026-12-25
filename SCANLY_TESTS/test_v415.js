// V4.15 : bords d'après la couleur et les écritures. Étagère dessinée (aucune photo privée) : titre et étiquette alignés qui
// ressemblent à un bord, ombre en bas, livres jumeaux séparés par un fin sillon.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const SCENE=()=>{window.shelf=(dark=0,px=62)=>{const c=document.createElement('canvas');c.width=1200;c.height=900;const x=c.getContext('2d');
  x.fillStyle='#2c241e';x.fillRect(0,0,1200,900);x.fillStyle='#8d8272';x.fillRect(0,760,1200,140);x.fillRect(0,0,1200,60);
  const B=[['#4a2a1c',150,90,170],['#5a5fa8',260,110,120],['#1c2440',374,130,140],['#d8d0c0',508,80,200],['#a3262c',592,70,180],['#a3262c',664,70,180],['#2f7a4c',738,90,150]],T=B.map(([k,l,w,t])=>{
    const g=x.createLinearGradient(0,t,0,760),n=[1,3,5].map(i=>parseInt(k.slice(i,i+2),16)),f=m=>`rgb(${n.map(v=>Math.round(v*m)).join()})`;g.addColorStop(0,f(1.1));g.addColorStop(.75,f(.8));g.addColorStop(1,f(.5));x.fillStyle=g;x.fillRect(l,t,w,760-t);
    x.fillStyle='rgba(0,0,0,.75)';x.fillRect(l+w,t,2,760-t);return [[l,t],[l+w,t],[l+w,760],[l,760]];});
  // livre 1 : grand titre et étiquette blanche, tous deux terminés à 24 px du bord droit
  x.save();x.translate(346,600);x.rotate(-Math.PI/2);x.fillStyle='#f3efe4';x.font=`bold ${px}px Georgia`;x.fillText('DERNIÈRES NOU',0,0,460);x.restore();x.fillStyle='#e6ddcc';x.fillRect(290,615,56,100);
  if(dark){const g=x.createLinearGradient(0,0,1200,0);g.addColorStop(0,'rgba(0,0,0,.25)');g.addColorStop(1,'rgba(0,0,0,.75)');x.fillStyle=g;x.fillRect(0,0,1200,900);}
  return {c,T};};
 window.off=(q,t)=>Math.max(...q.map((p,i)=>Math.max(Math.abs(p[0]-t[i][0]),Math.abs(p[1]-t[i][1]))));};
(async()=>{const S=await start();const {page}=S;await S.open(APP,300);await page.evaluate(SCENE);
 for(const dark of [0,1]){const n=dark?'dans l’ombre':'en pleine lumière';const r=await page.evaluate(dark=>{const {c,T}=shelf(dark),t=T[1],cut=[[260,120],[346,120],[346,690],[260,690]];
   return {cap:off(grow415(c,cut).quad,t),btn:off(auto415(c,cut,0).quad,t),juste:T.map(q=>Math.round(off(grow415(c,q).quad,q))),auto:T.map(q=>Math.round(off(auto415(c,q,0).quad,q))),
    pol:[46,52,58,72].map(px=>{const s=shelf(dark,px);return Math.round(off(grow415(s.c,cut).quad,t));}),
    jum:off(grow415(c,[[592,180],[645,180],[645,760],[592,760]]).quad,T[4]),large:off(grow415(c,[[260,120],[395,120],[395,760],[260,760]]).quad,t)};},dark);
  check(r.cap<9,`${n} : titre et étiquette coupés, le cadre retrouve toute la tranche`,r.cap.toFixed(1)+' px');check(r.btn<9,`${n} : « Détection automatique » aussi`,r.btn.toFixed(1)+' px');
  check(Math.max(...r.juste)<9&&Math.max(...r.auto)<9,`${n} : un cadre juste reste juste`,r.juste.join('/')+' · '+r.auto.join('/'));
  check(Math.max(...r.pol)<9,`${n} : quelle que soit la taille des lettres`,r.pol.join('/'));check(r.jum<9,`${n} : deux tomes de la même couleur ne sont pas réunis`,r.jum.toFixed(1)+' px');check(r.large<9,`${n} : le morceau du livre voisin est retiré`,r.large.toFixed(1)+' px');}
 // dans la fenêtre « Ajuster le détourage », puis pour toute la bibliothèque
 const w=await page.evaluate(async()=>{const {c,T}=shelf(0),url=c.toDataURL('image/jpeg',.93);let got=null;await openQuadEditor({src:url,quad:quadNorm([[260,120],[346,120],[346,690],[260,690]],c),onSave:async q=>{got=quadPx(q,c);}});
  $('#qeAuto').click();$('#qeOk').click();await new Promise(r=>setTimeout(r,400));
  const cs=await newCase('Test',1);await DB.put('imports',{id:'i1',date:new Date().toISOString(),caseId:cs.id,photos:[],hd:[url]});const cut=quadNorm([[260,120],[346,120],[346,690],[260,690]],c),sp=extractQuad(c,quadPx(cut,c));
  await DB.putMany('books',[newBook({id:'b1',title:'Dernières nouvelles',caseId:cs.id,row:1,position:1,quad:cut,spineImg:sp.crop,srcRef:{imp:'i1',pi:0},importId:'i1',hU:150,wU:20})]);await load();renderAll();
  const b=books.find(o=>o.id==='b1');await restraighten(b);return {ed:got&&off(got,T[1]),all:off(quadPx(b.quad,c),T[1])};});
 check(w.ed!=null&&w.ed<9,'fenêtre « Ajuster le détourage » : Détection automatique puis Appliquer',String(w.ed));check(w.all<9,'livre déjà enregistré : « Redresser » retrouve toute la tranche',String(w.all));
 const a=await page.evaluate(()=>({t:themes51().some(t=>(t.topics||[]).some(x=>x.k415)),v:steps41().some(x=>x.s415)}));check(a.t&&a.v,'aide « ? » et visite guidée',JSON.stringify(a));
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
