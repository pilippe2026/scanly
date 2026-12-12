// V3.16 : mesure de la lenteur par univers (iPhone simulé, 500 livres, CPU ×4)
const {start}=require('./harness');const APP=process.argv[2];
(async()=>{
 const T=await start({viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:3,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}});
 const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',6);await DB.put('cases',c);
  const cv=document.createElement('canvas');const L=[];
  for(let i=0;i<500;i++){cv.width=40+(i%5)*12;cv.height=720;const x=cv.getContext('2d');x.fillStyle='hsl('+(i*37%360)+',60%,40%)';x.fillRect(0,0,cv.width,720);
   L.push(newBook({title:'Livre '+i,author:'A'+i,caseId:c.id,row:1+(i%6),position:i,spineImg:cv.toDataURL('image/jpeg',.8)}));}
  await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=500);await page.waitForTimeout(2000);
 const cdp=await T.ctx.newCDPSession(page);let LAY=[];cdp.on('LayerTree.layerTreeDidChange',e=>{if(e.layers)LAY=e.layers;});await cdp.send('LayerTree.enable');
 await cdp.send('Performance.enable');await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 const td=async()=>{const m=(await cdp.send('Performance.getMetrics')).metrics;const g=n=>m.find(x=>x.name===n).value;return g('TaskDuration');};
 const mm=async()=>{const m=(await cdp.send('Performance.getMetrics')).metrics;const o={};for(const n of ['ScriptDuration','RecalcStyleDuration','LayoutDuration','TaskDuration'])o[n]=m.find(x=>x.name===n).value;return o;};
 const themes=(process.argv[3]||'salon,bnf,magie,zen,palais,noel,obs').split(',');
 for(const k of themes){
  const c0=await td();const M0=await mm();const t0=Date.now();await page.evaluate(k=>{const b=document.querySelector('#themeBar [data-theme="'+k+'"]');if(b)b.click();else{theme=k;renderRoom(true);}},k);
  await page.waitForFunction(k=>$('#v-lib').classList.contains('th-'+k),k);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const M1=await mm();const sw=Date.now()-t0+'ms cpu '+Math.round((await td()-c0)*1000)+' '+Object.keys(M1).map(n=>n.replace('Duration','')+'='+Math.round((M1[n]-M0[n])*1000)).join(' ');
  await page.waitForTimeout(1500);const a=await td();await page.waitForTimeout(3000);const idle=Math.round((await td()-a)/3*100);
  const area=Math.round(LAY.filter(l=>l.drawsContent).reduce((s,l)=>s+l.width*l.height,0)/1e6);
  const info=await page.evaluate(()=>({R:VIEW.R,html:document.documentElement.className.match(/eco52|calm52|all98/g),anim:document.getAnimations().length,fx:document.querySelectorAll('#fx *').length}));
  console.log(k.padEnd(8),'switch',sw+'ms','idleCPU',idle+'%','layers',LAY.length,'area',area+'Mpx',JSON.stringify(info));
 }
 // menu
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
 await page.click('#themeBar [data-dd]');await page.waitForTimeout(800);
 const m=await page.evaluate(()=>{const d=document.querySelector('#themeBar .dd');const r=d.getBoundingClientRect();const tb=document.querySelector('#tabs29,.tabs29,nav');return {dd:[r.top,r.bottom,d.scrollHeight,d.clientHeight],vh:innerHeight,tab:tb?tb.getBoundingClientRect().top:null};});
 console.log('menu',JSON.stringify(m));await page.screenshot({path:'/tmp/menu316.png'});
 await T.close();
})();
