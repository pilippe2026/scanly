// V3.30 – Socle : aide, visite guidée et fiche sans surcouches (aide51 / visite41 / ficheAvant / ficheApres) + garde-fou.
const {start,check,failures}=require('./harness');const path=require('path'),{spawnSync}=require('child_process');const APP=process.argv[2];
(async()=>{
 const g=spawnSync(process.execPath,[path.join(path.resolve(APP),'outils','verifier_socle.js')],{encoding:'utf8'});
 check(g.status===0,'garde-fou du socle (outils/verifier_socle.js) : aucune surcouche interdite, plafond respecté',(g.stdout||'').split('\n').filter(l=>l.includes('✘')).join(' | ')||undefined);
 for(const [name,opt] of [['PC',{viewport:{width:1440,height:900}}],['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,800);
  const r=await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');
   const c=await newCase('Salon',3);curCase=c.id;const L=[newBook({id:'A1',title:'Spes-Nova',author:'E. Barbati',series:'Spes-Nova',volume:1,caseId:c.id,row:1,position:1}),newBook({id:'A2',title:'Olympus',author:'G. Katz',caseId:c.id,row:1,position:2,description:'Un résumé.'})];
   books.push(...L);await DB.putMany('books',L);renderAll();const w=ms=>new Promise(x=>setTimeout(x,ms));
   const o={ver:VERSION,aide:AIDE51.length,vis:VISITE41.length,avant:FICHE_CROCHETS.avant.length,apres:FICHE_CROCHETS.apres.length,disp:/FICHE_CROCHETS/.test(openBook.toString()),th0:themes51().flatMap(t=>t.topics).length,st:steps41().length};
   aide51(()=>{throw new Error('test');});o.thErr=themes51().flatMap(t=>t.topics).length;AIDE51.pop();
   sujet51('order',{k330t:true,v:['3.30'],t:'Sujet de test',s:'',kw:'test',steps:[{x:'x'}]});o.th1=themes51().flatMap(t=>t.topics).filter(p=>p.k330t).length;o.th2=themes51().flatMap(t=>t.topics).filter(p=>p.k330t).length;AIDE51.pop();
   let seen=[];ficheAvant(id=>seen.push('avant:'+id));ficheApres(id=>seen.push('apres:'+id));
   openBook('A1');await w(900);o.seen=seen.slice();FICHE_CROCHETS.avant.shift();FICHE_CROCHETS.apres.pop();
   o.hero=!!document.querySelector('#dBody .det-top.hero29');o.b3v=!!document.querySelector('#dBody #b3v');o.reco=!!document.querySelector('#dBody #reco85, #dBody .reco85');
   o.drawer=document.querySelector('#drawer').classList.contains('on');o.title=(document.querySelector('#dBody h2')||{}).textContent||'';
   if(typeof openZoom55==='function'){openZoom55();await w(400);o.z1=!!(typeof Z55!=='undefined'&&Z55.open);openBook('A2');await w(900);o.z2=!!(typeof Z55!=='undefined'&&Z55.open);o.title2=(document.querySelector('#dBody h2')||{}).textContent||'';}
   return o;});
  check(r.ver>='3.30','version ≥ 3.30',r.ver);
  check(r.aide>=55&&r.vis>=25&&r.apres>=15,'compléments enregistrés : aide, visite guidée, fiche',`${r.aide} / ${r.vis} / ${r.avant}+${r.apres}`);
  check(r.disp,'openBook = la fiche + ses crochets (plus de surcouche)');
  check(r.th0>=80&&r.st>=10,'aide complète (sujets) et visite guidée (étapes)',`${r.th0} sujets, ${r.st} étapes`);
  check(r.thErr===r.th0,'un complément d’aide en erreur ne casse pas l’aide',r.thErr);
  check(r.th1===1&&r.th2===1,'sujet51 ajoute un sujet une seule fois');
  check(r.seen.join()==='avant:A1,apres:A1','ficheAvant / ficheApres appelés avec les arguments d’openBook',r.seen.join());
  check(r.drawer&&/Spes-Nova/.test(r.title)&&r.b3v&&r.hero,'fiche ouverte : livre 3D, fond flouté (crochets des versions précédentes)',r.title);
  if(r.z1!==undefined)check(r.z1&&r.z2&&/Olympus/.test(r.title2),'zoom 3D ouvert puis livre suivant : fiche du livre suivant, retour au livre 3D (V2.63)',`${r.z1} ${r.z2} ${r.title2}`);
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | ').slice(0,300));
  await T.close();}
 process.exit(failures()?1:0);
})();
