const {start}=require('./harness');(async()=>{const T=await start({viewport:{width:390,height:700}});const {page}=T;await T.open(process.argv[2],800);
await page.evaluate(async()=>{localStorage.setItem('scanly_language','en');const c=await newCase('Salon',3),c2=await newCase('Chambre',2);const L=[1,2,3,4].map(i=>newBook({title:'Livre '+i,author:'A',caseId:i<3?c.id:c2.id,position:i}));const n=newBook({title:'Libre',author:'Q'});n.caseId=NONE;L.push(n);await DB.putMany('books',L);});
await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(1500);
await page.evaluate(()=>{setView('lib');document.querySelector('#caseBar [data-case="__all__"]')||0;});await page.click('#caseBar .ddt');await page.waitForTimeout(300);await page.click('#caseBar [data-case="__all__"]');await page.waitForTimeout(500);await page.click('#caseBar .ddt');await page.waitForTimeout(400);
await page.screenshot({path:process.argv[3]});await T.close();})();
