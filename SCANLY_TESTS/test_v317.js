// V3.17 : vue d'ensemble sur iPhone — mémoire graphique réduite (R ≤ 1,25) et plus de redémarrages en boucle.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const IPH={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:3,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}};
async function seed(page,N=600){await page.evaluate(async N=>{localStorage.setItem('scanly_zoomtip29','1');const th=['noel','palais','magie','zen','bnf','obs'];const C=[];
  for(let i=0;i<6;i++){const c=await newCase('M'+i,5);c.theme=th[i];await DB.put('cases',c);C.push(c);}
  const cv=document.createElement('canvas');const L=[];
  for(let i=0;i<N;i++){cv.width=40+(i%5)*12;cv.height=720;const x=cv.getContext('2d');x.fillStyle='hsl('+(i*37%360)+',60%,40%)';x.fillRect(0,0,cv.width,720);
   L.push(newBook({title:'Livre '+i,author:'A'+i,caseId:C[i%6].id,row:1+(i%5),position:i,spineImg:cv.toDataURL('image/jpeg',.8)}));}
  await DB.putMany('books',L);localStorage.setItem('scanly_case',ALL);localStorage.setItem('scanly_theme82all','noel');},N);}
(async()=>{
 console.log('— iPhone');
 const T=await start(IPH);let page=T.page;await T.open(APP,300);await seed(page);
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=600);await page.waitForTimeout(1500);
 const v=await page.evaluate(()=>({ver:VERSION,cur:curCase,R:VIEW.R,flag:localStorage.getItem('scanly_all317'),zmax:ZMAX81}));
 check(v.ver>='3.17','version ≥ 3.17',v.ver);
 check(v.cur==='__all__'&&v.R<=1.25+1e-6&&v.zmax>8,'vue d’ensemble : pièce plafonnée à 1,25, zoom maximal augmenté',JSON.stringify(v));
 const cdp=await T.ctx.newCDPSession(page);let LAY=[];cdp.on('LayerTree.layerTreeDidChange',e=>{if(e.layers)LAY=e.layers;});await cdp.send('LayerTree.enable');
 await page.evaluate(()=>{VIEW.px+=1;applyView();});await page.waitForTimeout(2500);
 const area=Math.round(LAY.filter(l=>l.drawsContent).reduce((s,l)=>s+l.width*l.height,0)/1e6);
 check(area<=14,'surface graphique de la vue d’ensemble ≤ 14 Mpx (V3.16 : ≈ 24 Mpx)',area+' Mpx');
 check(!!v.flag,'marque anti-boucle posée pendant la vue d’ensemble',v.flag);
 // rechargement normal (page fermée proprement) : la vue d'ensemble reste
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=600);await page.waitForTimeout(1200);
 const n=await page.evaluate(()=>({cur:curCase,crash:CRASH317,cap:localStorage.getItem('scanly_allcap317')}));
 check(n.cur==='__all__'&&!n.crash&&!n.cap,'fermeture normale : pas de faux redémarrage, vue d’ensemble rouverte',JSON.stringify(n));
 // plantage simulé (page tuée sans pagehide), puis réouverture
 // (un plantage ne déclenche pas pagehide : on remet la marque juste après, comme si la page avait été tuée)
 await page.evaluate(()=>{const r=Storage.prototype.removeItem;Storage.prototype.removeItem=function(k){if(k==='scanly_all317')return;return r.call(this,k);};});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=600,null,{timeout:20000});await page.waitForTimeout(2000);
 await page.waitForFunction(()=>/redémarrer/.test((document.querySelector('#toast')||{}).textContent||''),null,{timeout:6000}).catch(()=>{});
 const c=await page.evaluate(()=>({cur:curCase,crash:!!CRASH317,cap:localStorage.getItem('scanly_allcap317'),flag:localStorage.getItem('scanly_all317'),toast:(document.querySelector('#toast')||{}).textContent||''}));
 check(c.crash&&c.cur&&c.cur!=='__all__'&&c.cap==='1','après un plantage dans la vue d’ensemble : réouverture sur un meuble, version la plus légère retenue',JSON.stringify(c));
 check(!c.flag,'sur un meuble : pas de marque anti-boucle',c.flag);
 check(/redémarrer/.test(c.toast),'message expliquant la réouverture',c.toast);
 const l=await page.evaluate(()=>{curCase=ALL;renderRoom(true);return {R:VIEW.R,flag:!!localStorage.getItem('scanly_all317')};});
 check(l.R<=1+1e-6&&l.flag,'vue d’ensemble ensuite rouverte à la main : pièce plafonnée à 1',JSON.stringify(l));
 const h=await page.evaluate(()=>{const t=themes51().flatMap(x=>x.topics||[]).find(p=>/^decor univers theme ambiance/.test(p.kw||''));return t&&(t.v||[]).includes('3.17')&&t.steps.filter(s=>s.s317).length===2;});
 check(h,'aide « Changer de décor » mise à jour (V3.17)');
 await T.close();
 console.log('— ordinateur');
 const P=await start({});await P.open(APP,300);await seed(P.page,120);await P.page.reload();await P.page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=120);await P.page.waitForTimeout(1200);
 const d=await P.page.evaluate(()=>{localStorage.setItem('scanly_perf52','full');return {cur:curCase,flag:localStorage.getItem('scanly_all317'),all98:document.documentElement.classList.contains('all98')};});
 check(d.cur==='__all__'&&!!d.flag===d.all98,'ordinateur : marque seulement en mode allégé (mode économie)',JSON.stringify(d));
 await P.close();
 console.log(failures()?'ÉCHECS : '+failures():'OK');process.exit(failures()?1:0);
})();
