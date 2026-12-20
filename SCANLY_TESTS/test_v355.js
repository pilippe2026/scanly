// V3.55 « Grand écran » : meuble cadré sur Mac/PC, vues regroupées (Lectures, Prêts, Plus), raccourcis clavier,
// bords du fond de l'univers fondus (images des univers inchangées).
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
async function seed(page,perRow){return page.evaluate(async n=>{const c=await newCase('Salon',3);const L=[];for(let r=1;r<=3;r++)for(let i=1;i<=n;i++)L.push(newBook({title:'Livre '+r+'-'+i,author:'Auteur',caseId:c.id,row:r,position:i}));
 L[0].loanTo='Marie';L[0].loanDate='2026-01-01';L[0].loanDue='2026-02-01';L[0].status='Prêté';
 books.push(...L);await DB.putMany('books',L);curCase=c.id;localStorage.setItem('scanly_case',c.id);setView('lib');renderAll();renderRoom(true);await new Promise(r=>setTimeout(r,700));applyView('reset');return c.id;},perRow);}
const fill=page=>page.evaluate(()=>{const u=document.querySelector('#unit').getBoundingClientRect(),v=document.querySelector('#viewport').getBoundingClientRect(),cb=document.querySelector('#camBar').getBoundingClientRect(),tb=document.querySelector('#caseBar').getBoundingClientRect();
 const H=cb.top-tb.bottom;return {z:+VIEW.z.toFixed(2),fw:+(u.width/v.width).toFixed(2),fh:+(u.height/H).toFixed(2),inside:u.left>=v.left-1&&u.right<=v.right+1&&u.top>=tb.bottom-2&&u.bottom<=cb.top+2};});
async function pc(name,vw,vh,n){
 console.log('— '+name);const T=await start({viewport:{width:vw,height:vh}});const {page}=T;const w=ms=>page.waitForTimeout(ms);
 await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_read327','1');});
 await T.open(APP,800);
 check(await page.evaluate(()=>VERSION>='3.55'),'version ≥ 3.55');
 await seed(page,n);await w(400);
 // 1. cadrage
 const f=await fill(page);
 check((name!=='PC 1440'||f.z>1.05)&&f.inside&&Math.max(f.fw/.9,f.fh)>=.85,'meuble cadré : il remplit la place libre sans dépasser',JSON.stringify(f));
 const wall=await page.evaluate(()=>{const s=getComputedStyle(document.querySelector('#wall'));return (s.maskImage||s.webkitMaskImage||'');});
 check(/gradient/.test(wall),'fond : bords de l’image fondus (masque en dégradé)',wall);
 if(OUT)await page.screenshot({path:OUT+'_'+name+'.png'});
 if(name!=='PC 1440')return T.close();
 // 2. vues regroupées
 const seg=await page.evaluate(()=>[...document.querySelectorAll('#viewSeg button')].filter(b=>b.offsetParent).map(b=>b.dataset.v||b.dataset.n355).join());
 check(seg==='lib,cat,list,series,reads,loan,more','vues : Pièce 3D, Catalogue, Liste, Séries | Lectures, Prêts, Plus',seg);
 check(await page.evaluate(()=>{const s=document.querySelector('#viewSeg');return s.scrollWidth<=s.clientWidth+1;}),'barre des vues sans défilement');
 check(await page.evaluate(()=>{const d=document.querySelector('#viewSeg .dot355');return d&&!d.hidden&&d.textContent==='1';}),'Prêts : pastille « 1 » prêt en retard');
 await page.click('#viewSeg [data-n355="more"]');await w(400);
 check(await page.evaluate(()=>['mo341Sug','mo325Wish','mo325Dash','mo325Rev','mo325Set'].every(i=>document.getElementById(i))&&document.querySelector('.view.on').id==='v-lib'),'« Plus » ouvre le menu (souhaits, tableau de bord, À vérifier, suggestions, paramètres)');
 await page.click('#mo325Wish');await w(500);
 check(await page.evaluate(()=>document.querySelector('.view.on').id==='v-wish'&&document.querySelector('#viewSeg [data-n355="more"]').classList.contains('on')),'Souhaits ouvert, « Plus » allumé');
 await page.click('#viewSeg [data-n355="loan"]');await w(400);
 check(await page.evaluate(()=>!!document.querySelector('#mbox .loan29')),'« Prêts » ouvre les prêts en cours');
 await page.evaluate(()=>closeModal());await w(200);
 // 3. raccourcis
 await page.evaluate(()=>document.activeElement&&document.activeElement.blur());
 await page.keyboard.press('3');await w(300);
 check(await page.evaluate(()=>document.querySelector('.view.on').id==='v-list'&&!document.querySelector('#viewSeg [data-n355="more"]').classList.contains('on')),'touche 3 : Liste');
 await page.keyboard.press('1');await w(400);check(await page.evaluate(()=>document.querySelector('.view.on').id==='v-lib'),'touche 1 : Pièce 3D');
 await page.keyboard.press('l');await w(400);check(await page.evaluate(()=>document.querySelector('.view.on').id==='v-reads'),'touche L : Lectures');
 await page.keyboard.press('m');await w(400);check(await page.evaluate(()=>!!document.getElementById('mo325Dash')),'touche M : menu Plus');
 await page.keyboard.press('2');await w(300);check(await page.evaluate(()=>document.querySelector('.view.on').id==='v-reads'),'pas de raccourci quand une fenêtre est ouverte');
 await page.keyboard.press('Escape');await w(300);
 await page.keyboard.press('?');await w(300);check(await page.evaluate(()=>document.querySelectorAll('#mbox .keys355 kbd').length>=10),'touche ? : liste des raccourcis');
 await page.keyboard.press('Escape');await w(300);
 await page.click('#q');await page.keyboard.type('4');await w(300);
 check(await page.evaluate(()=>document.querySelector('.view.on').id==='v-reads'&&document.querySelector('#q').value.includes('4')),'pas de raccourci pendant une saisie');
 // 4. aide et visite
 check(await page.evaluate(()=>themes51().flatMap(t=>t.topics||[]).some(p=>p.k355&&(p.v||[]).includes('3.55'))),'aide : sujet « Sur grand écran » (v 3.55)');
 check(await page.evaluate(()=>themes51().flatMap(t=>t.topics||[]).flatMap(p=>p.steps||[]).filter(s=>[].concat(s.sel||[]).some(x=>/data-v="?dash/.test(x))).every(s=>[].concat(s.sel).includes('#viewSeg .b355[data-n355="more"]'))),'aide : les sujets du tableau de bord montrent « Plus »');
 check(await page.evaluate(()=>{const s=steps41().find(s=>s.t==='Les vues');return !s||/Prêts/.test(s.x);}),'visite : étape « Les vues » à jour');
 check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();
}
async function phone(){
 console.log('— iPhone');const T=await start({viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}});const {page}=T;
 await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_read327','1');});
 await T.open(APP,800);await seed(page,14);await page.waitForTimeout(400);
 const s=await page.evaluate(()=>({seg:[...document.querySelectorAll('#viewSeg button')].filter(b=>b.offsetParent).map(b=>b.dataset.v||b.dataset.n355).join(),z:VIEW.z,
  mask:getComputedStyle(document.querySelector('#wall')).maskImage||getComputedStyle(document.querySelector('#wall')).webkitMaskImage||''}));
 check(s.seg==='lib,cat,list,series'&&s.z>1&&!/gradient/.test(s.mask),'iPhone inchangé : 4 vues en haut, cadrage V3.29, fond sans masque',JSON.stringify(s));
 check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{await pc('PC 1440',1440,900,14);await pc('PC 1920 meuble large',1920,1080,45);await phone();
 console.log(failures()?`ÉCHEC : ${failures()}`:'OK');process.exit(failures()?1:0);})();
