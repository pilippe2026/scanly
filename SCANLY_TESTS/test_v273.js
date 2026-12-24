// V2.73 : saisie manuelle de l'ISBN (et du titre) dans « Ajouter un livre » + champ ISBN de la fenêtre code-barres.
// Avant : onkeydown = e => e.key==='Enter' && go() renvoyait false = chaque touche annulée, le champ restait vide.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
async function run(name,opt,safe,touch){
 console.log('— '+name);const T=await start({...opt,safe});const {page}=T;await T.open(APP,600);
 const tap=async sel=>{const el=await page.$(sel);if(!el)throw new Error('absent '+sel);await el.scrollIntoViewIfNeeded();if(touch)await el.tap();else await el.click();await page.waitForTimeout(150);};
 const typeIn=async(sel,txt)=>{await tap(sel);await page.keyboard.type(txt,{delay:15});await page.waitForTimeout(120);return page.$eval(sel,e=>e.value);};
 const open=async()=>{await page.evaluate(()=>{closeModal&&closeModal();closeDrawer&&closeDrawer();addManual();});await page.waitForTimeout(300);};
 await open();
 check(await typeIn('#aQ','Dune Herbert')==='Dune Herbert','le champ titre / auteur accepte la saisie au clavier');
 check(await typeIn('#aIsbn','978-2-07-0')==='978-2-07-0','le champ ISBN accepte la saisie au clavier (tirets compris)');
 const m1=await page.$eval('#aMsg73',e=>e.textContent);check(/7 chiffres sur 13/.test(m1),'message : nombre de chiffres',m1);
 await page.keyboard.type('61275-8',{delay:15});
 const m2=await page.$eval('#aMsg73',e=>({t:e.textContent,ok:e.classList.contains('ok73')}));check(m2.ok&&/ISBN valide/.test(m2.t),'message : ✓ ISBN valide',JSON.stringify(m2));
 const at=await page.$eval('#aIsbn',e=>({ac:e.getAttribute('autocorrect'),ek:e.getAttribute('enterkeyhint'),fs:parseFloat(getComputedStyle(e).fontSize),r:e.getBoundingClientRect().right}));
 check(at.ac==='off'&&at.ek==='search'&&at.fs>=16,'clavier iPhone : pas de correction, touche Rechercher, pas de zoom (16 px)',JSON.stringify(at));
 check(at.r<=page.viewportSize().width+1&&await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'champ et boutons dans l’écran');
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_isbn.png'});
 // Entrée (touche « Rechercher » du clavier) : la fiche s'ouvre avec l'ISBN, même hors ligne
 await page.keyboard.press('Enter');
 await page.waitForFunction(()=>$('#drawer').classList.contains('on')&&$('#eIsbn'),null,{timeout:20000}).catch(()=>{});
 const f=await page.evaluate(()=>({on:$('#drawer').classList.contains('on'),isbn:$('#eIsbn')?.value}));
 check(f.on&&String(f.isbn).replace(/\D/g,'')==='9782070612758','Entrée ouvre la nouvelle fiche avec l’ISBN tapé',JSON.stringify(f));
 // ISBN-10 avec X, bouton Rechercher
 await open();await typeIn('#aIsbn','0-8044-2957-x');
 check(/ISBN valide/.test(await page.$eval('#aMsg73',e=>e.textContent)),'ISBN à 10 caractères avec X accepté');
 await tap('#aGo');await page.waitForFunction(()=>$('#drawer').classList.contains('on')&&$('#eIsbn'),null,{timeout:20000}).catch(()=>{});
 check(await page.evaluate(()=>cleanIsbn($('#eIsbn')?.value))==='080442957X','« Rechercher » ouvre la fiche (ISBN-10)');
 // incomplet / clé fausse
 await open();await typeIn('#aIsbn','97820706');await tap('#aGo');
 const inc=await page.evaluate(()=>({modal:!!$('#aIsbn'),m:$('#aMsg73').textContent,bad:$('#aMsg73').classList.contains('bad73')}));
 check(inc.modal&&inc.bad&&/incomplet/.test(inc.m),'ISBN incomplet : message, la fenêtre reste ouverte',JSON.stringify(inc));
 await page.$eval('#aIsbn',e=>{e.value='';});await typeIn('#aIsbn','9782070612759');
 check(/Clé de contrôle/.test(await page.$eval('#aMsg73',e=>e.textContent)),'clé de contrôle fausse signalée');
 // fenêtre code-barres : « Ou saisissez l'ISBN »
 await page.evaluate(()=>{closeModal();openBarcode(c=>{window._bc73=c;});});await page.waitForTimeout(300);
 check(await typeIn('#bcIn','9782070612758')==='9782070612758','fenêtre code-barres : saisie de l’ISBN au clavier');
 await page.keyboard.press('Enter');await page.waitForTimeout(200);
 check(await page.evaluate(()=>window._bc73)==='9782070612758','fenêtre code-barres : Entrée valide le code');
 // aide + visite
 const h=await page.evaluate(()=>{const t=themes51().flatMap(x=>x.topics).find(p=>p.g73);return t?{v:t.v,n:t.steps.length,kw:/isbn/.test(t.kw)}:null;});
 check(h&&h.v.includes('2.73')&&h.n===2&&h.kw,'aide : « Ajouter un livre à la main » mis à jour (V2.73)',JSON.stringify(h));
 check(/ISBN/.test(await page.evaluate(()=>steps41().find(s=>s.t==='Ajouter des livres')?.x||'')),'visite guidée mise à jour');
 const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(await page.evaluate(()=>VERSION)>='2.73','version 2.73');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone SE',{viewport:{width:320,height:568},ctxOpts:{hasTouch:true,isMobile:true}},{top:20,bottom:0},true);
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}},{top:59,bottom:34},true);
 await run('iPhone paysage',{viewport:{width:852,height:393},ctxOpts:{hasTouch:true,isMobile:true}},{top:0,bottom:21},true);
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:20},true);
 await run('Mac/PC',{viewport:{width:1440,height:900}},{top:0,bottom:0},false);
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
