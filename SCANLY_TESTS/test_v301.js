// V3.01 : le dos (4e de couverture) est cherché tout de suite quand un livre reçoit une couverture.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
const F=n=>fs.readFileSync(path.join(__dirname,'fixtures_v300',n));
const COV=F('couverture.png'),BON=F('dos_bon.png');
const GIF=Buffer.from('R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==','base64');
const CORS={'access-control-allow-origin':'*'};
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);await T.ctx.addInitScript(()=>{try{localStorage.setItem('scanly_shop325','1');}catch(e){}}); /* V3.25 : sites marchands activés pour ce test */const {page}=T;const hits=[];
 T.st.mock={'m.media-amazon.com':(r,u)=>{hits.push(u.pathname);return /2266117920\.01\.PT01/.test(u.pathname)?r.fulfill({status:200,headers:CORS,contentType:'image/png',body:BON}):r.fulfill({status:200,headers:CORS,contentType:'image/gif',body:GIF});},
  'media.e.leclerc':r=>r.fulfill({status:404,headers:CORS,body:''})};
 await T.open(APP,300);
 const cov='data:image/png;base64,'+COV.toString('base64');
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');
   const c=await newCase('Salon',3);const old=Date.now()-864e5;const L=[
    newBook({id:'A',title:'Dune',author:'Frank Herbert',isbn:'9782266117920',caseId:c.id,row:1,position:1,addedAt:old}),
    newBook({id:'B',title:'Dune bis',isbn:'9782266117920',backCover:'data:image/png;base64,iVBORw0KGgo=',caseId:c.id,row:1,position:2,addedAt:old}),
    newBook({id:'C',title:'Dune ter',isbn:'9782266117920',caseId:c.id,row:1,position:3,addedAt:old})];
   await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>2&&FOL301.seen.size>2,null,{timeout:20000});await page.waitForTimeout(300);
 check(await page.evaluate(()=>DOS300.tries===0&&!FOL301.q.size),'rien de cherché au démarrage');
 // A reçoit une couverture (comme « Chercher la couverture sur Internet »)
 await page.evaluate(async cov=>{const b=books.find(x=>x.id==='A');b.cover=cov;await saveBook(b);},cov);
 await page.waitForFunction(()=>!!books.find(x=>x.id==='A').backCover,null,{timeout:15000}).catch(()=>{});
 let S=await page.evaluate(()=>{const b=books.find(x=>x.id==='A');return {back:(b.backCover||'').slice(0,22),src:b.backSrc89};});
 check(S.back==='data:image/jpeg;base64'&&S.src==='Amazon','couverture ajoutée → dos cherché et ajouté tout de suite',JSON.stringify(S));
 // B a déjà un dos
 const n0=hits.length;
 await page.evaluate(async cov=>{const b=books.find(x=>x.id==='B');b.cover=cov;await saveBook(b);},cov);await page.waitForTimeout(2500);
 S=await page.evaluate(()=>books.find(x=>x.id==='B').backCover);
 check(S==='data:image/png;base64,iVBORw0KGgo='&&hits.length===n0,'dos déjà présent : jamais remplacé, aucune recherche');
 // réglage désactivé
 await page.evaluate(()=>openSettings());await page.waitForTimeout(400);
 const has=await page.evaluate(()=>{const c=$('#pBackFol301');if(!c)return null;const r={on:c.checked};c.checked=false;c.dispatchEvent(new Event('change'));return r;});
 check(has&&has.on,'Paramètres : case « Chercher aussi le dos dès qu’une couverture est ajoutée » (cochée par défaut)',JSON.stringify(has));
 if(OUT){await page.evaluate(()=>{const p=$('#pBack300');const d=p&&p.closest('details');if(d)d.open=true;p&&p.scrollIntoView({block:'center'});});await page.waitForTimeout(300);await page.screenshot({path:OUT+'/dos_suit_parametres_'+name+'.png'});}
 await page.evaluate(()=>closeModal());
 await page.evaluate(async cov=>{const b=books.find(x=>x.id==='C');b.cover=cov;await saveBook(b);},cov);await page.waitForTimeout(2500);
 check(await page.evaluate(()=>!books.find(x=>x.id==='C').backCover),'case décochée : pas de recherche du dos');
 await page.evaluate(()=>localStorage.removeItem('scanly_back301'));
 // nouveau livre ajouté avec sa couverture
 await page.evaluate(async cov=>{const c=books[0].caseId;const L=[newBook({id:'D',title:'Dune 4',isbn:'9782266117920',cover:cov,caseId:c,row:2,position:1})];books.push(...L);await DB.putMany('books',L);},cov);
 await page.waitForFunction(()=>!!books.find(x=>x.id==='D').backCover,null,{timeout:15000}).catch(()=>{});
 check(await page.evaluate(()=>!!books.find(x=>x.id==='D').backCover),'livre ajouté avec sa couverture : dos ajouté');
 check(await page.evaluate(()=>themes51().flatMap(t=>t.topics).some(p=>p.k300&&p.v.includes('3.01')&&p.steps.some(s=>s.s301))),'aide mise à jour (3.01)');
 check(await page.evaluate(()=>VERSION)>='3.01','version 3.01');
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
}
(async()=>{
 const ONLY=process.env.ONLY;const R=(n,o)=>!ONLY||ONLY.split(',').includes(n)?run(n,o):null;
 await R('pc',{viewport:{width:1280,height:900}});
 await R('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:47,bottom:34}});
 console.log(failures()?'ÉCHECS : '+failures():'TOUT OK');process.exit(failures()?1:0);
})();
