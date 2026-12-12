const {start}=require('./harness');const APP=process.argv[2],OUT=process.argv[3];
(async()=>{const T=await start({viewport:{width:1280,height:900}});const {page}=T;await T.open(APP,800);
await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',3),o=await newCase('Bureau',2);const L=[];for(let r=1;r<=3;r++)for(let p=1;p<=6;p++)L.push(newBook({title:'Livre '+r+'-'+p,author:'A',caseId:c.id,row:r,position:p}));L.push(newBook({title:'X',author:'B',caseId:o.id,row:2,position:1}));await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
await page.reload();await page.waitForFunction(()=>books.length>0);await page.waitForTimeout(1000);
const ks=await page.evaluate(()=>Object.keys(THEMES));for(const k of ks.slice(1,4)){await page.evaluate(k=>{theme=k;renderRoom(true);},k);await page.waitForTimeout(500);await page.screenshot({path:OUT+'_'+k+'.png',clip:{x:0,y:120,width:640,height:500}});}
await page.evaluate(()=>{curCase=ALL;renderRoom(true);});await page.waitForTimeout(500);await page.screenshot({path:OUT+'_all.png'});await T.close();})();
