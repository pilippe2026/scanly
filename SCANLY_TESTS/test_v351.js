// V3.51 « Les tomes se rangent dans l'ordre de la série » : un livre ou un souhait d'une série ajouté
// se place à côté des autres tomes (après le tome inférieur le plus proche, sinon avant le supérieur).
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);
 await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_read327','1');});
 await T.open(APP,600);
 check(await page.evaluate(()=>VERSION>='3.51'),'version ≥ 3.51');
 // Salon, étagère 1 : Roman A · Gardiens T1 · Gardiens T2 · Gardiens T5 · Roman B ; Bureau : Roman C
 const ids=await page.evaluate(async()=>{const c=await newCase('Salon',2),d=await newCase('Bureau',2);
  const mk=(o,p)=>newBook({author:'Anne Robillard',caseId:c.id,row:1,position:p,...o});
  const L=[mk({title:'Roman A',author:'X'},1),mk({title:'Gardiens 1',series:'Les Gardiens',volume:1},2),mk({title:'Gardiens 2',series:'Les Gardiens',volume:2},3),
   mk({title:'Gardiens 5',series:'les gardiens',volume:5},4),mk({title:'Roman B',author:'Y'},5),newBook({title:'Roman C',caseId:d.id,row:1,position:1})];
  books.push(...L);await DB.putMany('books',L);curCase=c.id;localStorage.setItem('scanly_case',c.id);renderAll();return {c:c.id,d:d.id};});
 const order=()=>page.evaluate(id=>books.filter(b=>b.caseId===id&&(b.row||1)===1).sort((a,b)=>a.position-b.position).map(b=>b.title).join(' | '),ids.c);
 // 1. calcul
 const P=await page.evaluate(()=>[place351({series:'Les Gardiens',volume:3}),place351({series:'Les Gardiens',volume:9}),place351({series:'LES GARDIENS',volume:'1'}),place351({series:'Inconnue',volume:2}),place351({series:'Les Gardiens'})]);
 check(P[0]&&P[0].index===3,'T3 → juste après le T2',JSON.stringify(P[0]));
 check(P[1]&&P[1].index===4,'T9 → juste après le T5 (avant Roman B)',JSON.stringify(P[1]));
 check(P[2]&&P[2].index===2,'série sans majuscules/accents, tome en texte : doublon du T1 rangé après le T1',JSON.stringify(P[2]));
 check(!P[3]&&!P[4],'série inconnue ou sans tome : pas de place imposée');
 // 2. fiche « Nouvel ouvrage » sur un autre meuble par défaut (Bureau), Position vide → va dans le Salon après le T2
 await page.evaluate(d=>openBook(newBook({caseId:d}),true),ids.d);await w(700);
 await page.fill('#eTitle','Gardiens 3');await page.fill('#eSeries','Les Gardiens');await page.fill('#eVol','3');
 await page.evaluate(()=>$('#bSave').click());await w(900);
 check(await order()==='Roman A | Gardiens 1 | Gardiens 2 | Gardiens 3 | Gardiens 5 | Roman B','fiche, Position vide : T3 rangé entre T2 et T5 (meuble de la série)',await order());
 // 3. position tapée respectée
 await page.evaluate(c=>openBook(newBook({caseId:c}),true),ids.c);await w(700);
 await page.fill('#eTitle','Gardiens 4');await page.fill('#eSeries','Les Gardiens');await page.fill('#eVol','4');await page.fill('#ePos','1');
 await page.evaluate(()=>$('#bSave').click());await w(900);
 check((await order()).startsWith('Gardiens 4 | Roman A'),'position tapée : respectée',await order());
 // 4. meuble choisi par l'utilisateur (Bureau) : sans tome de la série dans ce meuble → reste au Bureau, à la fin
 await page.evaluate(c=>openBook(newBook({caseId:c}),true),ids.c);await w(700);
 await page.fill('#eTitle','Gardiens 6');await page.fill('#eSeries','Les Gardiens');await page.fill('#eVol','6');await page.selectOption('#eCase',ids.d);
 await page.evaluate(()=>$('#bSave').click());await w(900);
 check(await page.evaluate(d=>{const b=books.find(x=>x.title==='Gardiens 6');return b.caseId===d&&b.position===2;},ids.d),'autre meuble choisi sans tome de la série : le choix est gardé');
 await page.evaluate(async()=>{const b=books.find(x=>x.title==='Gardiens 6');books.splice(books.indexOf(b),1);await DB.del('books',b.id);});
 // 5. souhait (formulaire « Ajouter un souhait ») → livre fantôme après le T5
 await page.evaluate(()=>openWishForm18());await w(400);
 await page.fill('#wishTitle','Gardiens 7');await page.fill('#wishSeries','Les Gardiens');await page.fill('#wishVolume','7');
 await page.evaluate(()=>$('#wishCreate').click());await w(900);
 check((await order()).includes('Gardiens 5 | Gardiens 7 | Roman B'),'souhait : fantôme rangé après le T5',await order());
 // 6. « Je l'ai acheté » propose la place (comptée sans les fantômes)
 const pp=await page.evaluate(()=>{const b=books.find(x=>x.title==='Gardiens 7');openWishPurchase18(b);return {c:$('#purchaseCase').value,r:$('#purchaseRow').value,p:$('#purchasePos').value};});
 check(pp.c===ids.c&&pp.r==='1'&&pp.p==='7','achat : meuble, étagère, position proposés',JSON.stringify(pp));
 await page.evaluate(()=>closeModal());await w(200);
 // 7. plusieurs livres d'un coup (code-barres / import) : chaque tome à sa place dans le meuble choisi
 const many=await page.evaluate(async c=>{const pos=nextPos(c,2);const made=[8,0,10].map((v,i)=>newBook({title:v?'Gardiens '+v:'Autre',series:v?'Les Gardiens':'',volume:v||null,caseId:c,row:2,position:pos+i}));
  await DB.putMany('books',made);books.push(...made);const n=await rangeMany351(made);return n;},ids.c);
 check(many===2&&(await order()).endsWith('Gardiens 7 | Gardiens 8 | Gardiens 10 | Roman B'),'lot : T8 et T10 rangés après le T7 (étagère de la série)',many+' · '+await order());
 // 8. recherche ISBN terminée après l'enregistrement : série trouvée → rangé
 const late=await page.evaluate(async c=>{const b=newBook({title:'',isbn:'9782000000099',caseId:c,row:1,position:nextPos(c,1),unknown:true,addedAt:Date.now()});books.push(b);await DB.put('books',b);
  await bgApply332(b,{found:true,title:'Gardiens 9',series:'Les Gardiens',volume:9},{},'9782000000099');return b.id;},ids.c);
 check((await order()).includes('Gardiens 8 | Gardiens 9 | Gardiens 10'),'série trouvée en arrière-plan : T9 rangé entre T8 et T10',await order());
 if(OUT)await page.screenshot({path:OUT+'_'+name+'.png'});
 // 9. aide
 check(await page.evaluate(()=>themes51().flatMap(t=>t.topics||[]).some(p=>p.k351&&(p.v||[]).includes('3.51'))),'aide : sujet « Les tomes se rangent dans l’ordre de la série » (v 3.51)');
 check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();
}
(async()=>{await run('iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}});await run('PC',{viewport:{width:1440,height:900}});
 console.log(failures()?`ÉCHEC : ${failures()}`:'OK');process.exit(failures()?1:0);})();
