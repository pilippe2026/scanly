const {start}=require('./harness');
(async()=>{const T=await start({viewport:{width:390,height:844}});const {page}=T;await T.open(process.argv[2]);
await page.evaluate(async()=>{const c=await newCase('Salon',3);const L=[newBook({title:'Dune',author:'Frank Herbert',caseId:c.id,position:1,status:'En cours',page:120,pages:604,tags:['SF','Favoris']}),newBook({title:'Prêté',caseId:c.id,position:2,loanTo:'Paul',loanDate:'2026-10-01',loanDue:'2026-11-01',status:'Prêté'}),newBook({title:'Fondation',author:'Isaac Asimov',caseId:c.id,position:3,status:'Lu',readDate:today(),pages:416,rating:5,tags:['SF']})];await DB.putMany('books',L);await load();V27.goals={[new Date().getFullYear()+'|Moi']:12};setView('dash');renderDash();});
await page.waitForTimeout(600);await page.screenshot({path:'dash27.png'});
await page.evaluate(()=>openBook(books.find(b=>b.title==='Dune').id));await page.waitForTimeout(500);
await page.evaluate(()=>{const d=document.querySelector('details[data-sec="reading27"]');d.open=true;d.scrollIntoView();});await page.waitForTimeout(300);await page.screenshot({path:'fiche27.png'});
await T.close();})();
