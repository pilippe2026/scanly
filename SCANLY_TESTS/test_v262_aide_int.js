// V2.62 + aide V2.61 : les sujets qui montraient un bouton de tranche/couverture en bas de la fiche ouvrent le livre 3D avec la bonne liste.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
async function run(name,opt){console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{const c=await newCase('Salon',2);const sp=document.createElement('canvas');sp.width=40;sp.height=300;sp.getContext('2d').fillRect(0,0,40,300);
  await DB.putMany('books',[newBook({title:'Sans tranche',author:'A',caseId:c.id,row:1,position:1}),newBook({title:'Avec tranche',author:'B',caseId:c.id,row:1,position:2,spineImg:sp.toDataURL('image/jpeg')})]);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>1);await page.waitForTimeout(800);
 const info=await page.evaluate(()=>{const TH=themes51();const out=[];TH.forEach(th=>th.topics.forEach((tp,j)=>tp.steps.forEach((s,i)=>{if(s.z62)out.push({id:th.k+'.'+j,i,t:tp.t,x:s.x.slice(0,70),v:(tp.v||[]).includes('2.62')});})));
  const ou=TH.flatMap(t=>t.topics).find(p=>/outils barre tranche/.test(p.kw||''));return {out,ou:ou&&ou.steps.length,ouS62:ou&&ou.steps.some(s=>/Tout se fait dans le livre 3D/.test(s.x)&&/vous revenez à la fiche/.test(s.x))};});
 check(info.out.length>=4&&info.out.every(o=>/^Touchez le livre en haut de la fiche/.test(o.x)&&o.v),'sujets d’aide des outils réécrits vers le livre 3D (et marqués V2.62)',JSON.stringify(info.out.map(o=>o.t)));
 check(info.ouS62,'sujet « Outils sous le livre 3D » : tout se fait dans le livre 3D (V2.63), retour à la fiche (V2.91)',JSON.stringify(info));
 const cov=await page.evaluate(()=>typeof helpCoverage61==='function'?helpCoverage61(['2.62']).filter(r=>!r.ok).map(r=>r.v):[]);
 check(cov.length===0,'garde-fou de l’aide : V2.62 expliquée',JSON.stringify(cov));
 for(const o of info.out){
  await page.evaluate(id=>startTopic51(id),o.id);
  for(let k=0;k<o.i;k++){await page.evaluate(()=>$('#t41B').click());await page.waitForTimeout(150);}
  await page.waitForTimeout(1300);
  const r=await page.evaluate(()=>{const m=$('#zoom55.on .z60-menu');const card=$('#tuto41 .t41-card');const cr=card&&card.getBoundingClientRect(),mr=m&&m.getBoundingClientRect();
   const top=cr?document.elementFromPoint(cr.left+cr.width/2,cr.top+10):null;
   return {zoom:!!$('#zoom55.on'),menu:!!(m&&!m.hidden),items:m?[...m.querySelectorAll('.z60-item')].map(i=>i.dataset.t58):[],cardOnTop:!!(top&&card.contains(top)),txt:($('#tuto41 .t41-x2')||{}).textContent};});
  check(r.zoom&&r.menu&&r.items.length&&r.cardOnTop,'aide « '+o.t+' » : livre 3D + liste ouverte, bulle d’aide au-dessus',JSON.stringify(r).slice(0,220));
  if(OUT)await page.screenshot({path:OUT+'_'+name.replace(/\W+/g,'_')+'_'+o.id.replace('.','_')+'.png'});
  await page.evaluate(()=>{try{endTuto41(false);}catch(e){}});await page.waitForTimeout(400);
  const z=await page.evaluate(()=>!!$('#zoom55.on'));check(!z,'fin de l’aide : zoom refermé');
 }
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
(async()=>{await run('iPhone',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});await run('PC',{viewport:{width:1440,height:900}});
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
