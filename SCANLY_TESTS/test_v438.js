// V4.38 : dos bombés (reliure en cuir) délimités par le creux entre deux livres, cadre proposé à l'ouverture, cadres déjà bons
// laissés tels quels. Étagère dessinée, aucune photo privée.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const SCENE=()=>{window.bombe=(dark=0)=>{const c=document.createElement('canvas');c.width=1400;c.height=1000;const x=c.getContext('2d');x.fillStyle='#0d0a08';x.fillRect(0,0,1400,1000);
  const B=[['#2d5a3c',76,250],['#8a4b28',330,300],['#3a3836',634,266],['#8a4b28',904,300],['#2d5a3c',1208,150]],T=B.map(([k,l,w])=>{const n=[1,3,5].map(i=>parseInt(k.slice(i,i+2),16)),f=(m,s=0)=>`rgb(${n.map(v=>Math.min(255,Math.round(v*m+s))).join()})`;
    const g=x.createLinearGradient(l,0,l+w,0);g.addColorStop(0,f(.5));g.addColorStop(.12,f(.85));g.addColorStop(.36,f(1.25,22));g.addColorStop(.6,f(1));g.addColorStop(.9,f(.6));g.addColorStop(1,f(.42));x.fillStyle=g;x.fillRect(l,60,w,860);
    x.fillStyle='#c9a24a';for(const y of [120,300,520,740,860])x.fillRect(l+w*.09,y,w*.82,5);
    x.save();x.translate(l+w/2,430);x.font='bold 40px Georgia';x.textAlign='center';x.fillText('BEL',0,0,w*.7);x.fillText('AMI',0,50,w*.7);x.restore();return [[l,60],[l+w,60],[l+w,920],[l,920]];});
  if(dark){x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,0,1400,1000);}return {c,T};};
 window.off=(q,t)=>Math.round(Math.max(...q.map((p,i)=>Math.abs(p[0]-t[i][0]))));window.large=t=>[[t[0][0]-28,60],[t[1][0]+42,60],[t[2][0]+42,920],[t[3][0]-28,920]];};
(async()=>{const S=await start();const {page}=S;await S.open(APP,300);await page.evaluate(SCENE);
 for(const dark of [0,1]){const n=dark?'dans l’ombre':'en pleine lumière';const r=await page.evaluate(dark=>{const {c,T}=bombe(dark),I=[1,3];return {l:I.map(i=>off(auto415(c,large(T[i])).quad,T[i])),j:I.map(i=>off(auto415(c,T[i]).quad,T[i])),g:I.map(i=>+auto415(c,T[i]).gain.toFixed(2))};},dark);
  check(Math.max(...r.l)<16,`${n} : cadre trop large ramené au dos arrondi`,r.l.join('/')+' px');check(Math.max(...r.j)<16&&Math.max(...r.g)<=.3,`${n} : un cadre juste reste juste`,r.j.join('/')+' px · gain '+r.g.join('/'));}
 const w=await page.evaluate(async()=>{const {c,T}=bombe(0),url=c.toDataURL('image/jpeg',.93),wait=t=>new Promise(r=>setTimeout(r,t)),cs=await newCase('Test',1);await DB.put('imports',{id:'i1',date:new Date().toISOString(),caseId:cs.id,photos:[],hd:[url]});
  const mk=(id,q)=>newBook({id,title:id,caseId:cs.id,row:1,position:1,quad:quadNorm(q,c),spineImg:extractQuad(c,q).crop,srcRef:{imp:'i1',pi:0},importId:'i1',hU:150,wU:40});
  await DB.putMany('books',[mk('large',large(T[1])),mk('juste',T[3]),mk('main',large(T[3])),mk('lot',large(T[1]))]);await load();renderAll();const B=id=>books.find(o=>o.id===id),px=id=>quadPx(B(id).quad,c),R={},J=id=>JSON.stringify(B(id).quad);
  const q0=J('large');await openBookTool(B('large'),'quad');await wait(700);R.prop=!$('#qeProp').hidden;R.rien=J('large')===q0;R.guard=modalLeaveGuard();
  $('#qeBack').click();R.back=$('#qeProp').hidden&&modalLeaveGuard();closeModal(true);await wait(100);
  await openBookTool(B('large'),'quad');await wait(700);$('#qeOk').click();for(let i=0;i<40&&J('large')===q0;i++)await wait(100);await wait(900);R.saved=off(px('large'),T[1]);R.again=$('#qeProp')?!$('#qeProp').hidden:false;closeModal(true);await wait(100);
  await openBookTool(B('juste'),'quad');await wait(700);R.juste=$('#qeProp').hidden;closeModal(true);
  const m=B('main');m.okQuad=JSON.stringify(m.quad);const jm=J('main'),jj=J('juste');await restraightenMany(books.filter(b=>!b.wish));R.lot=off(px('lot'),T[1]);R.main=J('main')===jm;R.jj=J('juste')===jj;R.toast=document.body.innerText.includes('1 tranche(s) corrigée(s) sur 4');return R;});
 check(w.prop&&w.rien&&w.guard,'ancien cadre : un cadre plus juste est proposé, rien n’est enregistré',JSON.stringify(w));check(w.back,'« Revenir au cadre enregistré » remet l’ancien');check(w.saved<16,'« Appliquer » enregistre le cadre proposé',w.saved+' px');
 check(!w.again&&w.juste,'aucune proposition sur un cadre appliqué ou déjà bon');check(w.lot<16&&w.main&&w.jj,'« Redresser toutes » : corrige le mauvais, garde le bon et celui réglé à la main',JSON.stringify([w.lot,w.main,w.jj]));check(w.toast,'le bilan compte les tranches corrigées');
 const a=await page.evaluate(()=>({t:themes51().some(t=>(t.topics||[]).some(x=>x.k438)),v:steps41().some(x=>x.s438)}));check(a.t&&a.v,'aide « ? » et visite guidée',JSON.stringify(a));
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
