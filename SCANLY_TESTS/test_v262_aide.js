// V2.60 : sujet d'aide « Voir un livre en grand, en 3D » présent une seule fois et utilisable.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{const T=await start({viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{const c=await newCase('Salon',2);await DB.putMany('books',[newBook({title:'Test',author:'A',caseId:c.id,row:1,position:1})]);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(800);
 const r=await page.evaluate(()=>{const T=themes51();const all=T.flatMap(t=>t.topics);return {n:all.filter(p=>/zoom3d/.test(p.kw||'')).length,t:(all.find(p=>/zoom3d/.test(p.kw||''))||{}).t};});
 check(r.n===1,'sujet d’aide zoom 3D présent une fois',JSON.stringify(r));
 await page.evaluate(()=>openHelp51());await page.waitForTimeout(400);
 const shown=await page.evaluate(()=>$('#help51').textContent.includes('Voir un livre en grand, en 3D'));check(shown,'sujet visible dans l’aide');
 const st=await page.evaluate(async()=>{closeHelp51();const tp=themes51().flatMap(t=>t.topics).find(p=>/zoom3d/.test(p.kw||''));const s=tp.steps[tp.steps.length-1];await s.prep();const b=$('#bTools62');return {n:tp.steps.length,vis:!!(b&&b.getClientRects().length)};});
 check(st.n===2&&st.vis,'aide : 2e étape montre « Outils tranche et couverture »',JSON.stringify(st));
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
