const {start}=require('./harness');const OUT=process.argv[3];
(async()=>{const T=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}});const {page}=T;await T.open(process.argv[2],800);
await page.evaluate(async()=>{localStorage.setItem('scanly_mode29','dark');localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',3);const L=[];for(let i=0;i<8;i++)L.push(newBook({title:'Livre '+i,author:'A'+i,caseId:c.id,position:i,status:'Lu',readDate:'2026-0'+(1+i%8)+'-10',series:i<4?'Astro':'',volume:i<4?i+1:null}));L.push(newBook({title:'Envie',wish:true,author:'W',wishTarget:12}));await DB.putMany('books',L);});
await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(1500);
for(const v of ['dash','list','series','wish']){await page.evaluate(v=>setView(v),v);await page.waitForTimeout(500);await page.screenshot({path:`${OUT}/d_${v}.png`});}
await page.evaluate(()=>{setView('lib');document.querySelector('.hsearch').click();});await page.keyboard.type('Livre');await page.waitForTimeout(400);await page.screenshot({path:`${OUT}/d_search.png`});
console.log('errors:',T.errors.join('|')||'none');await T.close();})();
