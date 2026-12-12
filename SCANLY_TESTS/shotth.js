// Captures de la pièce 3D pour chaque univers : node shotth.js <app> <outdir> <themes,comma> [phone]
const {start}=require('./harness');(async()=>{
const phone=process.argv[5]==='phone';
const T=await start(phone?{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}}:{viewport:{width:1440,height:900}});
const {page}=T;await T.open(process.argv[2],300);
await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_welcome','1');localStorage.setItem('scanly_loan312','0');
 const c=await newCase('Salon',4);const cols=['#7a2a1e','#0B1F44','#2c4a2c','#c9a46e','#5e1a1a','#e8cc98','#334455','#884422'];const L=[];
 for(let r=1;r<=4;r++)for(let i=1;i<=22;i++)L.push(newBook({title:'Livre '+r+'-'+i,author:'A',color:cols[(i*3+r)%8],caseId:c.id,row:r,position:i}));
 await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(1200);
for(const th of process.argv[4].split(',')){
 await page.evaluate(async th=>{const kc=cases[0];kc.theme=th;await DB.put('cases',kc);renderRoom(true);const t=document.querySelector('#toast');if(t)t.style.display='none';},th);
 await page.waitForTimeout(2500);await page.screenshot({path:process.argv[3]+'/'+th+(phone?'_iphone':'_pc')+'.png'});}
console.log('errors',T.errors);await T.close();})();
