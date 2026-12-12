const {start}=require('./harness');(async()=>{const T=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}});const {page}=T;await T.open(process.argv[2],300);
await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_welcome','1');localStorage.setItem('scanly_key','x');localStorage.setItem('scanly_loan312','0');const c=await newCase('Salon',2);c.theme='magie';await DB.put('cases',c);
await DB.putMany('books',[1,2,3].map(i=>newBook({title:'L'+i,author:'A',caseId:c.id,row:1,position:i})));localStorage.setItem('scanly_case',c.id);});
await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(1200);
await page.click('#themeBar [data-dd]');await page.waitForTimeout(1500);await page.screenshot({path:process.argv[3]+'/menu_univers_iphone.png'});
await page.evaluate(()=>document.querySelector('#themeBar .dd.th315').scrollTop=400);await page.waitForTimeout(1200);await page.screenshot({path:process.argv[3]+'/menu_univers2_iphone.png'});
await T.close();})();
