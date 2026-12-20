// V3.52 « Fiche, barre du bas et menu Plus harmonisés » : Supprimer entier sur iPhone, barre du bas sans
// « Comme sur les photos » (déplacé dans Paramètres › Bibliothèque), icônes dorées (onglets, Plus).
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
async function run(name,opt,phone){
 console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);
 await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_read327','1');});
 await T.open(APP,800);
 check(await page.evaluate(()=>VERSION>='3.52'),'version ≥ 3.52');
 const ids=await page.evaluate(async()=>{const c=await newCase('Salon',2);const L=[1,2,3].map(i=>newBook({title:'Les Gardiens des cités perdues '+i,author:'Shannon Messenger',caseId:c.id,row:1,position:i,orig:{caseId:c.id,row:1,position:4-i}}));
  books.push(...L);await DB.putMany('books',L);curCase=c.id;localStorage.setItem('scanly_case',c.id);setView('lib');renderAll();return {c:c.id,b:L[0].id};});
 await w(500);
 // 1. barre du bas : plus de bouton « Comme sur les photos »
 const bar=await page.evaluate(()=>({orig:!!document.querySelector('#camBar .orig,#camBar [data-act=origin]'),undo:!!document.querySelector('#bUndo .i352'),
  lab:[...document.querySelectorAll('#camBar .lb352,#camBar .ddt .lb')].filter(e=>getComputedStyle(e).display!=='none').length,
  fit:(()=>{const r=document.querySelector('#camBar').getBoundingClientRect();return r.right<=innerWidth+1&&r.left>=-1;})()}));
 check(!bar.orig&&bar.undo,'barre du bas : « Comme sur les photos » retiré, ↶ ↷ dessinés',JSON.stringify(bar));
 check(bar.fit,'barre du bas entièrement à l’écran');
 if(phone)check(bar.lab>=4,'téléphone : libellés sous les icônes (Annuler, Rétablir, Vue, Outils)',bar.lab);
 // 2. onglets dorés
 if(phone)check(await page.evaluate(()=>{const g=getComputedStyle(document.querySelector('#tabs29 [data-tab=loan] .ico')).color,a=getComputedStyle(document.querySelector('#tabs29 [data-tab=add] .ico')).color;return g===a;}),'onglets : icônes Prêts et Ajouter de la même couleur dorée');
 // 3. menu Plus : icônes au trait dorées, toutes de la même couleur
 const more=await page.evaluate(async()=>{openMore325();await new Promise(r=>setTimeout(r,300));const S=[...document.querySelectorAll('#mbox .sheet29-b .si')];
  const r={n:S.length,svg:S.filter(s=>s.querySelector('svg.i352')).length,cols:[...new Set(S.map(s=>getComputedStyle(s.querySelector('svg')||s).color))]};closeModal();return r;});
 check(more.n>=5&&more.svg===more.n&&more.cols.length===1,'Plus : toutes les icônes dessinées, même couleur dorée',JSON.stringify(more));
 // 4. Paramètres › Bibliothèque › Remettre comme sur les photos
 const set=await page.evaluate(async()=>{openSettings();await new Promise(r=>setTimeout(r,400));const b=document.querySelector('#mbox details[data-k="v97lib"] #pOrigBtn352');return {b:!!b,v:document.querySelector('#pOrig352')?.value};});
 check(set.b&&set.v===ids.c,'Paramètres › Bibliothèque : bouton « Remettre comme sur les photos », meuble affiché présélectionné',JSON.stringify(set));
 await page.evaluate(()=>{window.ask312=async()=>true;document.querySelector('#pOrigBtn352').click();});await w(1200);
 const ord=await page.evaluate(c=>books.filter(b=>b.caseId===c).sort((a,b)=>a.position-b.position).map(b=>b.title.slice(-1)).join(''),ids.c);
 check(ord==='321','livres remis comme sur les photos depuis les Paramètres',ord);
 // 5. fiche : Supprimer entier
 await page.evaluate(id=>openBook(id),ids.b);await w(900);
 await page.evaluate(()=>document.querySelector('#bEdit327')?.click());await w(500);
 const del=await page.evaluate(()=>{const d=document.querySelector('#bDel'),f=document.querySelector('#dFoot').getBoundingClientRect(),r=d.getBoundingClientRect();
  const all=[...document.querySelectorAll('#dFoot .btn')].filter(b=>b.offsetParent);return {right:r.right,fr:f.right,w:r.width,clip:d.scrollWidth>d.clientWidth+1,over:all.some(b=>b.getBoundingClientRect().right>f.right+1),aria:d.getAttribute('aria-label')};});
 check(!del.clip&&!del.over&&del.right<=del.fr,'fiche : « Supprimer » entier et dans l’écran',JSON.stringify(del));
 if(OUT)await page.screenshot({path:OUT+'_'+name+'.png'});
 // 6. aide
 check(await page.evaluate(()=>themes51().flatMap(t=>t.topics||[]).some(p=>p.k352&&(p.v||[]).includes('3.52'))),'aide : sujet « Barre du bas de la pièce » (v 3.52)');
 check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();
}
(async()=>{await run('iPhone',{viewport:{width:375,height:740},ctxOpts:{isMobile:true,hasTouch:true}},true);await run('PC',{viewport:{width:1440,height:900}},false);
 console.log(failures()?`ÉCHEC : ${failures()}`:'OK');process.exit(failures()?1:0);})();
