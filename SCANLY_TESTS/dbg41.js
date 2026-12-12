const {start}=require('./harness');
(async()=>{const T=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;await T.open(process.argv[2],300);
await page.evaluate(async()=>{const c=await newCase('Salon',3);const L=[];for(let r=1;r<=3;r++)for(let p=1;p<=9;p++)L.push(newBook({title:'Livre '+r+'-'+p,author:'A',caseId:c.id,row:r,position:p}));await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(1500);
const r=await page.evaluate(async()=>{const g=document.querySelector('#unit .shgrip');const out={before:JSON.stringify(g.getBoundingClientRect()),view:JSON.stringify(VIEW)};TUTO41.steps=steps41();await go41(1);await go41(2);out.step=TUTO41.steps[2].t;out.after=JSON.stringify(g.getBoundingClientRect());out.view2=JSON.stringify(VIEW);out.zmin=zMin();out.vp=JSON.stringify(document.querySelector('#viewport').getBoundingClientRect());return out;});
console.log(r);await T.close();})();
