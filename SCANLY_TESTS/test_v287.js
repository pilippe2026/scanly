// V2.87 : la « Vue d'ensemble » ne fait plus redémarrer l'application sur iPhone (trop de calques graphiques).
// 595 livres, 4 meubles aux ambiances différentes (dont nuit), profil iPhone : calques et surface graphique mesurés (CDP LayerTree).
const {start,check,failures}=require('./harness');const APP=process.argv[2];
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_theme','magie');localStorage.setItem('scanly_dusk','1');
  const th=['bnf','loft','magie','futur'];const C=[];for(let i=0;i<4;i++){const c=await newCase('M'+i,5);c.theme=th[i];c.dusk=i%2==0;await DB.put('cases',c);C.push(c);}
  const L=[];for(let i=0;i<595;i++)L.push(newBook({title:'Livre '+i,author:'A'+i,caseId:(i<511?C[1]:C[[0,2,3][i%3]]).id,row:1+i%5,position:i}));
  await DB.putMany('books',L);localStorage.setItem('scanly_case',C[1].id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>500);await page.waitForTimeout(1500);
 const cdp=await T.ctx.newCDPSession(page);let layers=0,area=0;cdp.on('LayerTree.layerTreeDidChange',e=>{if(e.layers){layers=e.layers.length;area=e.layers.filter(l=>l.drawsContent).reduce((s,l)=>s+l.width*l.height,0);}});await cdp.send('LayerTree.enable');
 await page.evaluate(()=>renderRoom(true));await page.waitForTimeout(1200);const one={layers,area:Math.round(area/1e6)};
 await page.evaluate(()=>{curCase=ALL;renderRoom(true);});await page.waitForTimeout(1800);const all={layers,area:Math.round(area/1e6)};
 const touch=!!opt.ctxOpts;
 if(touch){check(all.layers<=Math.max(250,one.layers*2),'vue d’ensemble : nombre de calques graphiques proche d’un meuble seul (V2.86 : ≈ 750)',JSON.stringify({meuble:one,ensemble:all}));
  check(all.area<=70,'vue d’ensemble : surface graphique ≤ 70 Mpx (V2.86 : 86 Mpx avec la nuit)',all.area+' Mpx');
  const v=await page.evaluate(()=>{localStorage.setItem('scanly_dusk82all','1');applyCam();return {dusk:$('#v-lib').classList.contains('dusk'),ov:getComputedStyle($('#viewport'),'::after').backgroundImage.startsWith('radial'),d:getComputedStyle($('#dusk')).display,n:$$('#unit .book').length};});
  check(v.dusk&&v.ov&&v.d==='none'&&v.n>=595,'nuit dans la vue d’ensemble : voile de la taille de l’écran, tous les livres affichés',JSON.stringify(v));}
 else console.log('   (ordinateur, rendu complet) '+JSON.stringify({meuble:one,ensemble:all}));
 const tap=await page.evaluate(()=>{const e=[...document.querySelectorAll('#unit .book')].find(e=>{const r=e.getBoundingClientRect();return r.top>150&&r.bottom<innerHeight-150&&r.left>0&&r.right<innerWidth;});if(!e)return 'aucun';const r=e.getBoundingClientRect();const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return h&&h.closest('.book')===e?'ok':'masqué';});
 check(tap==='ok','les livres restent touchables',tap);
 await page.evaluate(()=>{curCase=cases[0].id;renderRoom(true);});await page.waitForTimeout(300);
 check(!(await page.evaluate(()=>$('#unit').classList.contains('all87'))),'retour sur un meuble : rendu normal');
 const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(await page.evaluate(()=>VERSION)>='2.87','version 2.87');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:3}});
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}});
 await run('Mac/PC',{viewport:{width:1440,height:900}});
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
