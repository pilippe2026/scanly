// V2.53 : fiche ouvrage plus haute sur iPhone (en-tête replié, pièce en bandeau, poignée plein écran).
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{const T=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Chambre',3);const L=[];for(let r=1;r<=3;r++)for(let p=1;p<=14;p++)L.push(newBook({title:'Livre '+r+'-'+p,author:'A',caseId:c.id,row:r,position:p}));await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(2000);
 const z0=await page.evaluate(()=>({z:VIEW.z,hdr:$('header').getBoundingClientRect().height}));
 await page.evaluate(()=>openBook(books.find(b=>b.title==='Livre 2-9').id));await page.waitForTimeout(1200);
 let s=await page.evaluate(()=>({c:document.documentElement.classList.contains('c53'),hdr:$('header').offsetHeight,top:$('#drawer').getBoundingClientRect().top,b:$('#unit .book.out49').getBoundingClientRect().bottom}));
 check(s.c&&s.hdr===0&&s.top<230&&s.b<=s.top,'iPhone : en-tête replié, fiche haute, livre visible au-dessus',JSON.stringify(s));
 await page.tap('#grab53');await page.waitForTimeout(400);
 s=await page.evaluate(()=>({f:document.documentElement.classList.contains('full53'),top:$('#drawer').getBoundingClientRect().top}));check(s.f&&s.top===0,'poignée : fiche en plein écran',JSON.stringify(s));
 if(OUT)await page.screenshot({path:OUT+'_plein.png'});
 await page.tap('#grab53');await page.waitForTimeout(500);
 s=await page.evaluate(()=>({f:document.documentElement.classList.contains('full53'),top:$('#drawer').getBoundingClientRect().top,b:$('#unit .book.out49').getBoundingClientRect().bottom}));check(!s.f&&s.top<230&&s.b<=s.top,'poignée : retour sous le bandeau, livre visible',JSON.stringify(s));
 await page.evaluate(()=>openBook(books.find(b=>b.title==='Livre 3-2').id,false,true));await page.waitForTimeout(800);
 s=await page.evaluate(()=>({c:document.documentElement.classList.contains('c53'),top:$('#drawer').getBoundingClientRect().top,b:$('#unit .book.out49').getBoundingClientRect().bottom}));check(s.c&&s.b<=s.top,'livre suivant : reste compact et visible',JSON.stringify(s));
 await page.click('#dClose');await page.waitForTimeout(700);
 s=await page.evaluate(()=>({c:document.documentElement.className,hdr:$('header').getBoundingClientRect().height,z:VIEW.z}));check(!/c53|p53|full53/.test(s.c)&&s.hdr===z0.hdr&&Math.abs(s.z-z0.z)<1e-6,'fermeture : en-tête et zoom d\'origine',JSON.stringify(s));
 // livre sans place (souhait) : pas de repli
 await page.evaluate(async()=>{const w=newBook({title:'Souhait',author:'X',wish:true});await DB.put('books',w);books.push(w);openBook(w.id);});await page.waitForTimeout(600);
 s=await page.evaluate(()=>({c:document.documentElement.classList.contains('c53'),hdr:$('header').offsetHeight}));check(!s.c,'souhait : fiche normale',JSON.stringify(s));
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
