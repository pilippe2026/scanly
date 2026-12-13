const {start}=require('./harness');const APP=process.argv[2];
(async()=>{const T=await start({viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;await T.open(APP,1200);
await page.evaluate(()=>{document.documentElement.classList.add('app32');localStorage.setItem('scanly_zoomtip29','1')});await page.waitForTimeout(300);
await page.screenshot({path:'../shot32.png'});await T.close();})();
