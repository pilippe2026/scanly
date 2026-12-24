// V2.83 : écran d'ouverture, doublons « tranche d'abord », passer de doublon en doublon dans la fiche.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
async function run(name,opt,safe){
 console.log('— '+name);const T=await start({...opt,safe});const {page}=T;
 // écran d'ouverture : visible au tout début, retiré une fois la pièce prête
 T.st.root=APP;await page.goto('https://scanly.test/');
 const early=await page.evaluate(()=>{const s=document.getElementById('splash83');if(!s)return null;const r=s.getBoundingClientRect();return {w:r.width,h:r.height,bg:getComputedStyle(s).backgroundColor,pe:getComputedStyle(s).pointerEvents};});
 check(early&&early.w>=innerWidthOf(opt)-1&&early.h>100,'écran d’ouverture ScaniBook affiché dès le chargement',JSON.stringify(early));
 await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db,null,{timeout:20000});
 await page.waitForFunction(()=>!document.getElementById('splash83'),null,{timeout:9000}).catch(()=>{});
 const gone=await page.evaluate(()=>({gone:!document.getElementById('splash83'),unit:!!document.querySelector('#unit'),lib:$('#v-lib').classList.contains('th-'+rt)}));
 check(gone.gone&&gone.lib,'écran d’ouverture retiré une fois la pièce et son décor prêts',JSON.stringify(gone));
 const anim=await page.evaluate(()=>[...document.styleSheets].some(s=>{try{return [...s.cssRules].some(r=>/splash83/.test(r.cssText)&&/infinite/.test(r.cssText));}catch(e){return false;}}));
 check(!anim,'aucune animation infinie (économie iPhone)');
 // doublons
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',3);
  const mk=(o,i)=>newBook({author:'Roald Dahl',publisher:'Gallimard Jeunesse',caseId:c.id,row:1,position:i+1,cover:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',...o});
  await DB.putMany('books',[mk({title:'Charlie et le grand ascenseur de verre',series:'Charlie',volume:2,isbn:'9782070578283'},0),mk({title:'Charlie et la chocolaterie',series:'Charlie',volume:1,isbn:'9782070578283'},1),
   mk({title:'Matilda',isbn:'9782070612598'},2),mk({title:'Matilda',isbn:'9782070601585'},3),mk({title:'Matilda',isbn:''},4),
   mk({title:'Le BGG',isbn:'9782070612000'},5)]);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>5);await page.waitForTimeout(600);
 await page.evaluate(()=>{setView('review');REVIEW18.filter='all';renderReviewQueue18();});await page.waitForTimeout(300);
 const G=await page.evaluate(()=>dupGroups72().map(g=>g.map(b=>b.title+(b.volume?' T'+b.volume:'')).sort().join(' + ')));
 check(!G.some(g=>/Charlie/.test(g)),'Charlie T1 et T2 (même ISBN, titres et tomes différents) : plus groupés comme doublons',JSON.stringify(G));
 check(G.some(g=>/^Matilda \+ Matilda \+ Matilda$/.test(g)),'Matilda ×3 (même titre, ISBN différents ou absent) : un groupe de doublons',JSON.stringify(G));
 const why=await page.evaluate(()=>[...document.querySelectorAll('.dup72 .dup72-h .hint')].map(e=>e.textContent));check(why.some(w=>/Même titre/.test(w)),'raison affichée : « Même titre et même auteur »',JSON.stringify(why));
 const ch=await page.evaluate(()=>{const b=books.find(x=>/chocolaterie/.test(x.title));return reviewReasons18(b);});
 check(ch.includes('isbn83')&&!ch.includes('duplicate'),'Charlie : alerte « ISBN partagé à vérifier » à la place',JSON.stringify(ch));
 const card=await page.evaluate(async()=>{const c=[...document.querySelectorAll('#v-review .rv72-card')].find(x=>/chocolaterie/.test(x.textContent));if(!c)return false;c.scrollIntoView();/* V3.73 : une carte n'est dessinée qu'à l'approche de l'écran */await new Promise(r=>setTimeout(r,300));return c.innerText.includes('ISBN partagé à vérifier');});check(card,'l’alerte est visible dans la liste');
 // passer de doublon en doublon
 await page.evaluate(()=>{const s=[...document.querySelectorAll('.dup72')].find(e=>/Matilda/.test(e.textContent));s.scrollIntoView();});
 await page.click('.dup72 .dup72-col:first-child .dup72-pic');await page.waitForTimeout(700);
 const b1=await page.evaluate(()=>{const d=$('#dup83');if(!d)return null;const r=d.getBoundingClientRect();return {t:d.innerText.replace(/\s+/g,' '),cur:NAV.cur,vis:r.width>0&&r.height>0&&r.top>=0&&r.bottom<=innerHeight};});
 check(b1&&/1 \/ 3/.test(b1.t)&&b1.vis,'fiche ouverte depuis la comparaison : bandeau « Doublon 1 / 3 » visible',JSON.stringify(b1));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_fiche.png'});
 await page.click('#dup83 [data-d83="1"]');await page.waitForTimeout(600);
 const b2=await page.evaluate(()=>({t:$('#dup83')?.innerText.replace(/\s+/g,' '),cur:NAV.cur,title:books.find(b=>b.id===NAV.cur).title}));
 check(b2.cur!==b1.cur&&/2 \/ 3/.test(b2.t||'')&&b2.title==='Matilda','« Suivant › » : 2e fiche du même groupe',JSON.stringify(b2));
 await page.click('#dup83 [data-d83="1"]');await page.waitForTimeout(500);
 const b3=await page.evaluate(()=>({t:$('#dup83')?.innerText.replace(/\s+/g,' '),next:$('#dup83 [data-d83="1"]').disabled,title:books.find(b=>b.id===NAV.cur).title}));
 check(/3 \/ 3/.test(b3.t||'')&&b3.next&&b3.title==='Matilda','limité au groupe : 3 / 3, « Suivant » grisé',JSON.stringify(b3));
 const kept=b2.cur;await page.click('#dup83 [data-d83="-1"]');await page.waitForTimeout(500);
 await page.click('#dup83 [data-d83k]');await page.waitForTimeout(900);
 const after=await page.evaluate(id=>({n:books.filter(b=>b.title==='Matilda').length,kept:books.some(b=>b.id===id),drawer:$('#drawer').classList.contains('on')}),kept);
 check(after.n===1&&after.kept&&!after.drawer,'« Garder celle-ci » : les 2 autres Matilda à la corbeille, fiche fermée',JSON.stringify(after));
 // ouverture ordinaire : pas de bandeau
 await page.evaluate(()=>{const b=books.find(x=>/BGG/.test(x.title));openReviewBook18(b.id);});await page.waitForTimeout(500);
 check(!(await page.evaluate(()=>!!$('#dup83'))),'fiche ouverte autrement : pas de bandeau doublon');
 const h=await page.evaluate(()=>themes51().flatMap(x=>x.topics||[]).filter(p=>(p.v||[]).includes('2.83')).map(p=>p.t));check(h.length>=1,'aide : sujet V2.83',h.join(' | '));
 const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(await page.evaluate(()=>VERSION)>='2.83','version 2.83');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
function innerWidthOf(o){return o.viewport.width;}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}},{top:59,bottom:34});
 await run('iPhone SE',{viewport:{width:375,height:667},ctxOpts:{hasTouch:true,isMobile:true}},{top:20,bottom:0});
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:20});
 await run('Mac/PC',{viewport:{width:1440,height:900}},{top:0,bottom:0});
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
