const {start}=require('./harness');
(async()=>{const T=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;await T.open(process.argv[2],800);
await page.evaluate(()=>{localStorage.setItem('scanly_key','k');gemini=async()=>'OK réponse';});
await page.click('#tabs29 [data-tab=me]');await page.waitForTimeout(400);await page.click('#me29AI');await page.waitForTimeout(600);
const r=await page.evaluate(()=>({drawer:$('#drawer').classList.contains('on'),top:document.elementFromPoint(195,800)?.id||document.elementFromPoint(195,800)?.className,send:JSON.stringify($('#aiSend')?.getBoundingClientRect()),q:JSON.stringify($('#aiQ')?.getBoundingClientRect())}));
console.log(JSON.stringify(r));await page.screenshot({path:'/tmp/claude-0/-home-user/d3594c3b-e0ee-50ee-ad66-378c404be9fc/scratchpad/s41/ai_ip.png'});
await page.fill('#aiQ','Bonjour');await page.click('#aiSend');await page.waitForTimeout(500);console.log(await page.evaluate(()=>$('#chat').innerText.slice(-60)),T.errors);await T.close();})();
