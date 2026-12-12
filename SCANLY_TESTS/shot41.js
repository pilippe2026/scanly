const {start}=require('./harness');const OUT='/tmp/claude-0/-home-user/d3594c3b-e0ee-50ee-ad66-378c404be9fc/scratchpad/s41/';
(async()=>{for(const [n,vp,t] of [['ip',{width:390,height:844},true],['pc',{width:1280,height:900},false]]){const T=await start({viewport:vp,ctxOpts:t?{hasTouch:true,isMobile:true}:{},tuto:true});const {page}=T;await T.open(process.argv[2],300);
await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',3);const L=[];for(let r=1;r<=3;r++)for(let p=1;p<=9;p++)L.push(newBook({title:'Livre '+r+'-'+p,author:'A',caseId:c.id,row:r,position:p}));await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);localStorage.removeItem('scanly_tuto41');});
await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(2600);
await page.screenshot({path:OUT+n+'_00.png'});const N=await page.evaluate(()=>TUTO41.steps.length);
await page.click('#t41B');for(let i=1;i<N;i++){await page.waitForTimeout(700);await page.screenshot({path:OUT+n+'_'+String(i).padStart(2,'0')+'.png'});if(i<N-1)await page.click('#t41B');}
console.log(n,N,T.errors.join('|'));await T.close();}})();
