// V3.14 : largeur d'un meuble = plus large étagère (auto) ou réglée à la main (case.w314) ; vue d'ensemble intacte (PC + iPhone).
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const IP={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:3,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}};
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,300);const touch=!!opt.ctxOpts;
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const C=[];for(const [n,r] of [['Petit',3],['Grand',4],['Moyen',3]])C.push(await newCase(n,r));
  const cv=document.createElement('canvas');cv.width=40;cv.height=400;const x=cv.getContext('2d');x.fillStyle='#836';x.fillRect(0,0,40,400);const img=cv.toDataURL('image/jpeg',.7);
  const L=[];const cnt=[6,160,20];C.forEach((c,ci)=>{for(let i=0;i<cnt[ci];i++)L.push(newBook({title:c.name+' '+i,author:'A',caseId:c.id,row:1+i%(ci==1?4:2),position:i,wU:20+(i%5)*6,spineImg:img}));});
  await DB.putMany('books',L);localStorage.setItem('scanly_case',C[0].id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=186);await page.waitForTimeout(1200);
 const geo=()=>page.evaluate(()=>{const u=$('#unit'),T=THEMES[rt].unit,W=T.w*VIEW.R,l=parseFloat(u.style.left),w=parseFloat(u.style.width);
  const bs=[...u.querySelectorAll('.book')].map(e=>[parseFloat(e.style.left),parseFloat(e.style.width)]),right=Math.max(0,...bs.map(b=>b[0]+b[1]));
  return {w,l,W,center:Math.abs(l+w/2-(T.x*VIEW.R+W/2)),right,rmax:VIEW.w314.rmax,inner:VIEW.w314.inner,f:VIEW.w314.f,shelfW:parseFloat((u.querySelector('.shelf')||{style:{}}).style.width)};});
 // 1. auto : largeur de la plus large étagère, meuble centré sur le mur
 await page.evaluate(()=>{curCase=cases[0].id;renderRoom(true);});await page.waitForTimeout(300);
 const a=await geo();check(a.w<a.W*.6&&a.center<2&&a.shelfW===a.w&&a.right<a.w,'meuble de 6 livres : étroit (largeur de sa plus large étagère), centré, étagères à sa largeur',JSON.stringify(a));
 const grow=await page.evaluate(async()=>{const c=cases[0];const w0=parseFloat($('#unit').style.width);const L=[];for(let i=0;i<10;i++)L.push(newBook({title:'Ajout '+i,caseId:c.id,row:3,position:i,wU:30}));await DB.putMany('books',L);books.push(...L);renderRoom();
  const w1=parseFloat($('#unit').style.width);return {w0,w1,rmax:VIEW.w314.rmax[0]};});
 check(grow.w1>grow.w0&&grow.rmax>=300,'10 livres sur l’étagère 3 : le meuble s’élargit à cette étagère',JSON.stringify(grow));
 // 2. réglage manuel par le menu du meuble
 await page.click('#caseBar .ddt');await page.waitForTimeout(200);
 const btn=await page.$('#caseBar [data-w314]');check(!!btn,'menu du meuble : bouton « ↔ Largeur du meuble »',btn?await btn.textContent():'absent');
 if(btn){await btn.click();await page.waitForTimeout(300);}
 const pv=await page.evaluate(()=>{const p=$('#w314'),r=p&&p.getBoundingClientRect(),cb=$('#caseBar').getBoundingClientRect(),cam=$('#camBar').getBoundingClientRect(),tb=document.getElementById('tabs29');const tr=tb&&tb.getBoundingClientRect();
  return p&&{on:p.classList.contains('on'),top:r.top,bottom:r.bottom,left:r.left,right:r.right,cb:cb.bottom,cam:cam.height?cam.top:innerHeight,tabs:tr&&tr.height?tr.top:innerHeight,vw:innerWidth,vh:innerHeight,side:p.classList.contains('side314')};});
 check(pv&&pv.on&&pv.left>=0&&pv.right<=pv.vw&&pv.top>=pv.cb&&(pv.side||(pv.bottom<=pv.cam+1&&pv.bottom<=pv.tabs+1)),'panneau de largeur dans l’écran, sans cacher la barre des meubles ni la barre du bas',JSON.stringify(pv));
 const setW=async v=>{await page.evaluate(v=>{const r=$('#w314r');r.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));r.value=v;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}));},v);await page.waitForTimeout(400);};
 await setW(1400);
 const wide=await geo();const saved=await page.evaluate(async()=>(await DB.allRaw('cases')).find(c=>c.id===cases[0].id).w314);
 check(saved===1400&&wide.w>grow.w1*2&&wide.f[0]===1,'largeur réglée (50 livres) : enregistrée dans le meuble, meuble élargi, livres à taille normale',JSON.stringify({saved,w:wide.w,f:wide.f}));
 await setW(140);
 const nar=await geo();const txt=await page.evaluate(()=>({n:$('#w314 .n314').textContent,warn:!$('#w314 .w314n').hidden}));
 check(nar.f[0]<1&&nar.right<=nar.w-10&&txt.warn&&/5 livres/.test(txt.n),'plus étroit que la plus large étagère : livres réduits, tous dans le meuble, avertissement affiché',JSON.stringify({nar,txt}));
 const btxt=await page.evaluate(()=>{renderCaseBar(caseGroups());return $('#caseBar [data-w314]').textContent;});check(/5 livres/.test(btxt),'menu : largeur réglée affichée',btxt);
 await page.click('#w314 [data-w314a="auto"]');await page.waitForTimeout(400);
 const au=await geo();const s2=await page.evaluate(async()=>(await DB.allRaw('cases')).find(c=>c.id===cases[0].id).w314);
 check(s2===undefined&&Math.abs(au.w-grow.w1)<1&&au.f[0]===1,'« Auto » : retour à la plus large étagère',JSON.stringify({s2,w:au.w,was:grow.w1}));
 // annulation : un seul pas pour un geste de curseur
 await setW(700);const un=await page.evaluate(async()=>{document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await undo();await new Promise(r=>setTimeout(r,400));return (await DB.allRaw('cases')).find(c=>c.id===cases[0].id).w314;});
 check(un===undefined,'↶ Annuler défait le réglage de largeur',String(un));
 await page.evaluate(()=>{document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));});await setW(560);
 // 3. vue d'ensemble : zones à la largeur de chaque meuble, panneau fermé, pas d'erreur
 const cdp=await T.ctx.newCDPSession(page);let LAY=[];cdp.on('LayerTree.layerTreeDidChange',e=>{if(e.layers)LAY=e.layers;});await cdp.send('LayerTree.enable');
 const meas=async()=>{await page.waitForTimeout(1500);return {layers:LAY.length,area:Math.round(LAY.filter(l=>l.drawsContent).reduce((s,l)=>s+l.width*l.height,0)/1e6)};};
 await page.evaluate(()=>{curCase=cases[1].id;renderRoom(true);});const one=await meas();
 await page.evaluate(()=>{curCase=ALL;renderRoom(true);});const all=await meas();
 const z=await page.evaluate(()=>{const zs=[...document.querySelectorAll('#unit .zonebg')].map(e=>parseFloat(e.style.width)+8),u=$('#unit');
  return {zs,sum:zs.reduce((a,b)=>a+b,0),w:parseFloat(u.style.width),panel:$('#w314').classList.contains('on'),books:u.querySelectorAll('.book').length,btn:!!$('#caseBar [data-w314]'),inner:VIEW.w314.inner,R:VIEW.R};});
 check(Math.abs(z.sum-z.w)<2&&z.books===196&&!z.panel&&!z.btn,'vue d’ensemble : chaque zone à la largeur de son meuble, tous les livres, panneau fermé',JSON.stringify(z));
 check(z.inner.includes(560),'vue d’ensemble : la largeur réglée du meuble est respectée',JSON.stringify(z.inner));
 if(touch)check(all.layers<=Math.max(150,one.layers*2)&&all.area<=Math.max(30,one.area*1.25),'iPhone, vue d’ensemble : budgets V2.98 tenus (calques ≤ 150 ou 2× meuble, V5.04, surface ≤ 30 Mpx)',JSON.stringify({one,all}));
 else console.log('   (ordinateur) '+JSON.stringify({one,all}));
 const tap=await page.evaluate(()=>{const L=[...document.querySelectorAll('#unit .book')].filter(e=>{const r=e.getBoundingClientRect();return r.top>120&&r.bottom<innerHeight-20&&r.left>0&&r.right<innerWidth&&r.width>=2;});
  if(!L.length)return 'aucun';const ok=L.filter(e=>{const r=e.getBoundingClientRect();const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return h&&h.closest('.book')===e;}).length;return ok>=Math.min(15,L.length*.5)?'ok':ok+'/'+L.length;});
 check(tap==='ok','vue d’ensemble : les livres restent touchables',tap);
 const img=await page.evaluate(async()=>{try{const c=await dessin445({id:ALL});return !!c;}catch(e){return 'ERR '+e.message;}});check(img===true,'image de la pièce (vue d’ensemble) sans erreur',String(img));
 await page.evaluate(()=>{curCase=cases[0].id;renderRoom(true);});await page.waitForTimeout(400);
 const back=await geo();check(Math.abs(back.w-(560*Math.min(1,1)))>0&&back.inner[0]===560&&back.center<2,'retour sur le meuble : largeur réglée, centré',JSON.stringify(back));
 // 4. aide et visite guidée
 const h=await page.evaluate(()=>{const tp=themes51().flatMap(t=>t.topics||[]).find(p=>p.k314);const st=steps41().find(s=>s.sel==='#caseBar');return {tp:!!tp&&tp.v.includes('3.14')&&tp.steps.length===2,tour:!!st&&/Largeur du meuble/.test(st.x)};});
 check(h.tp&&h.tour,'aide « Largeur d’un meuble » (v3.14) et visite guidée à jour',JSON.stringify(h));
 check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();
}
(async()=>{await run('Ordinateur',{});await run('iPhone',IP);console.log(failures()?failures()+' échec(s)':'OK');process.exit(failures()?1:0);})();
