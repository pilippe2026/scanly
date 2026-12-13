const {start}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'/tmp/claude-0/-home-user/d3594c3b-e0ee-50ee-ad66-378c404be9fc/scratchpad/s37';
(async()=>{for(const [n,vp,t] of [['ip',{width:390,height:844},true],['pc',{width:1280,height:900},false]]){const T=await start({viewport:vp,ctxOpts:t?{hasTouch:true,isMobile:true}:{}});const {page}=T;await T.open(APP,800);
await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',4);const L=[];for(let r=1;r<=4;r++)for(let p=1;p<=8;p++)L.push(newBook({title:'Livre '+r+'-'+p,author:'A',caseId:c.id,row:r,position:p}));await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(1200);
await page.screenshot({path:OUT+'_'+n+'.png'});await T.close();}})();
