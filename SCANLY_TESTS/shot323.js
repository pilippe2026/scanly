const {start}=require('./harness');const APP=process.argv[2],OUT=process.argv[3];
(async()=>{const T=await start({viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;await T.open(APP,300);
await page.evaluate(async()=>{localStorage.setItem('scanly_spine321','0');const c=await newCase('Livres digitaux',2);curCase=c.id;const a=newBook({title:'Le réveil',author:'Guy-Roger Duvert',genre:'Science-fiction',format323:'numerique',type:'Roman',year:2021,pages:409,caseId:c.id,row:1,position:1});books.push(a);await DB.putMany('books',[a]);renderAll();localStorage.setItem('scanly_fiche312','full');F312.simple=false;apply312();openBook(a.id);});
await page.waitForTimeout(900);
await page.screenshot({path:OUT+'_hero.png'});
await page.evaluate(()=>{document.querySelectorAll('.toast,#toast').forEach(t=>t.style.display='none');const s=document.querySelector('#dBody details[data-sec=edit78]');if(s)s.open=true;document.querySelector('#dBody #eFormat323').scrollIntoView({block:'center'});});await page.waitForTimeout(300);
await page.screenshot({path:OUT+'_a.png'});
await page.evaluate(()=>document.querySelector('#dBody #eGenre').scrollIntoView({block:'center'}));await page.waitForTimeout(300);await page.screenshot({path:OUT+'_b.png'});
await page.evaluate(()=>{closeDrawer();SEL.add(books[0].id);renderSelBar();});await page.waitForTimeout(400);await page.screenshot({path:OUT+'_c.png'});await T.close();})();
