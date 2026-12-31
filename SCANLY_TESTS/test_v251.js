// V2.51 : bibliothèque d'aide par thème (« ? »), recherche dans l'aide, démonstration de chaque sujet dans l'application.
const {start,check:checkVrai,failures}=require('./harness');const APP=process.argv[2];
const seed=async page=>{await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','k');localStorage.setItem('scanly_auto84','0');const c=await newCase('Salon',3);const L=[];for(let r=1;r<=3;r++)for(let p=1;p<=8;p++)L.push(newBook({title:'Livre '+r+'-'+p,author:'A',caseId:c.id,row:r,position:p}));await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);localStorage.setItem('scanly_setsec29','2');});};
const reload=async page=>{await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(2510);};
const vis=page=>page.evaluate(()=>[...document.querySelectorAll('#help51 [data-t51]')].filter(b=>b.offsetParent).length);
// V3.74 : on attend que l'étape soit en place (TUTO41.pret) au lieu d'un délai fixe, et trois écrans passent en parallèle : tous les sujets sur tous les écrans, sans dépasser les 15 minutes.
const pret=async(page,ms=420)=>{await page.waitForFunction(()=>TUTO41.pret===TUTO41.tok,null,{timeout:8000,polling:40});await page.waitForTimeout(ms);};
const aide=page=>page.waitForFunction(()=>!!$('#help51.on')&&!$('#tuto41.on'),null,{timeout:4000,polling:40}).catch(()=>{});
const ecran=async([nom,vp,touch])=>{const dit=[],check=(ok,t,d)=>dit.push([ok,t,d]);
 const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{}});try{await sujets(T,nom,vp,touch,check);}catch(e){check(false,`${nom} : le test va jusqu'au bout`,String(e).slice(0,300));}
 console.log(` Écran ${nom} ${vp.width}×${vp.height}`);dit.forEach(d=>checkVrai(...d));await T.close();};
(async()=>{const ECRANS=[['iPhone',{width:390,height:844},true],['iPhone SE',{width:320,height:568},true],['iPhone paysage',{width:844,height:390},true],['iPad',{width:820,height:1180},true],['Mac',{width:1440,height:900},false],['PC',{width:1280,height:800},false]];
 /* Trop de sujets pour les 15 minutes de GitHub : ce fichier prend trois écrans, test_v251b.js les trois autres, test_v251c.js la bibliothèque vide. */
 const part=process.env.AIDE_PART||'1',file=ECRANS.filter((e,i)=>process.env.ECRAN?e[0]===process.env.ECRAN:part===String(1+i%2));await Promise.all([0,1,2].map(async()=>{while(file.length)await ecran(file.shift());}));
 if(part==='3')await vide();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
async function sujets(T,nom,vp,touch,check){const {page}=T;await T.open(APP,300);await seed(page);await reload(page);
 await page.click('#hHelp41');await page.waitForTimeout(300);
 const h=await page.evaluate(()=>{const o=$('#help51.on'),b=o&&o.querySelector('.h51-box').getBoundingClientRect(),q=$('#h51Q');return {on:!!o,box:b&&b.left>=0&&b.right<=innerWidth+1&&b.top>=0&&b.bottom<=innerHeight+1,chips:$$('#h51Chips button').length,secs:$$('#help51 section').length,tour:!!$('#help51 .h51-tour'),focus:document.activeElement===q,tuto:!!$('#tuto41.on')};});
 check(h.on&&h.box&&!h.tuto,'« ? » ouvre l\'aide (panneau entier à l\'écran)',JSON.stringify(h));
 const N=await vis(page);check(h.secs>=8&&h.chips===h.secs+1&&N>=35&&h.tour,`${h.secs} thèmes, ${N} sujets, visite guidée complète proposée`);
 check(touch?!h.focus:h.focus,touch?'pas de clavier automatique sur écran tactile':'curseur directement dans la recherche');
 // recherche
 await page.fill('#h51Q','pret');const a=await vis(page);await page.fill('#h51Q','PRÊT');const b=await vis(page);
 const titles=await page.evaluate(()=>[...document.querySelectorAll('#help51 [data-t51]')].filter(b=>b.offsetParent).map(b=>b.querySelector('b').textContent));
 check(a>0&&a<N&&a===b&&titles.includes('Prêter un livre'),'la recherche réduit les sujets (sans accents ni majuscules)',`${a} : ${titles.join(', ')}`);
 await page.fill('#h51Q','sauvegarde fichier');const c2=await vis(page);check(c2>=1&&c2<N/4,'plusieurs mots : tous doivent correspondre',c2);
 await page.fill('#h51Q','zzzz');const none=await page.evaluate(()=>({n:[...document.querySelectorAll('#help51 [data-t51]')].filter(b=>b.offsetParent).length,msg:$('#help51 .h51-none').offsetParent?$('#help51 .h51-none').textContent:''}));
 check(none.n===0&&/zzzz/.test(none.msg),'aucun résultat : message clair',none.msg);
 await page.click('#h51Clr');check(await vis(page)===N,'× efface la recherche : tous les sujets reviennent');
 await page.click('#h51Chips [data-th51="save"]');const th=await page.evaluate(()=>[...document.querySelectorAll('#help51 section')].filter(s=>s.offsetParent).map(s=>s.dataset.k51));
 check(th.length===1&&th[0]==='save'&&await vis(page)===await page.evaluate(()=>themes51().find(t=>t.k==='save').topics.length),'puce de thème : seul ce thème reste',th.join());
 await page.click('#h51Chips [data-th51=""]');
 // chaque sujet, montré dans l'application
 const ids=await page.evaluate(()=>[...document.querySelectorAll('#help51 [data-t51]')].map(b=>b.dataset.t51));const bad=[],miss=[],manque=[];let shownN=0,texte=0;
 for(const id of ids){if(!await page.evaluate(()=>!!$('#help51.on')))await page.click('#hHelp41');
  await page.click(`#help51 [data-t51="${id}"]`);await pret(page);
  const n=await page.evaluate(()=>TUTO41.steps.length);let found=0,vise=0;
  for(let i=0;i<n;i++){const s=await page.evaluate(()=>{const o=$('#tuto41'),h=o.querySelector('.t41-hole').getBoundingClientRect(),c=o.querySelector('.t41-card').getBoundingClientRect(),st=TUTO41.steps[TUTO41.i];
    const el=st.sel?vis41(st.sel):null,r=el&&el.getBoundingClientRect();const inter=r&&h.width>0?Math.max(0,Math.min(h.right,r.right)-Math.max(h.left,r.left))*Math.max(0,Math.min(h.bottom,r.bottom)-Math.max(h.top,r.top)):0;
    return {t:st.t,x:(st.x||'').slice(0,40)+' h'+[h.left,h.top,h.right,h.bottom].map(Math.round)+(r?' r'+[r.left,r.top,r.right,r.bottom].map(Math.round):''),on:o.classList.contains('on'),card:c.left>=0&&c.right<=innerWidth+1&&c.top>=0&&c.bottom<=innerHeight+1,el:!!el,sel:!!st.sel,hit:!el||inter>0,btn:$('#t41B').textContent};});
   if(!s.on||!s.card||!s.hit)bad.push(id+' '+s.t+(s.card?'':' (fiche hors écran)')+(s.hit?'':' (halo à côté : étape '+(i+1)+' '+s.x+')'));if(s.sel)vise++;if(s.el)found++;else if(s.sel)miss.push(s.t);
   if(i===n-1&&s.btn!=='Retour à l’aide')bad.push(id+' : dernier bouton « '+s.btn+' »');
   await page.click('#t41B');if(i===n-1){await aide(page);await page.waitForTimeout(250);}else await pret(page);}
  if(found)shownN++;else if(!vise)texte++;/* sujet d'explication, sans élément à montrer */else if(manque.push(id+' '+(await page.evaluate(id=>themes51().find(t=>t.k===id.split('.')[0]).topics[+id.split('.')[1]].t,id)))){}
  const back=await page.evaluate(()=>({help:!!$('#help51.on'),tuto:!!$('#tuto41.on'),modal:$('#modal').classList.contains('on'),drawer:$('#drawer').classList.contains('on'),dd:$$('.ddw.open').length,view:$('.view.on').id,sec:localStorage.getItem('scanly_setsec29'),zoom:$$('.t41-zoom').length}));
  if(!back.help||back.tuto||back.modal||back.drawer||back.dd||back.view!=='v-lib'||back.sec!=='2'||back.zoom)bad.push(id+' retour : '+JSON.stringify(back));}
 check(bad.length===0,`${ids.length} sujets : halo sur le vrai élément, fiche à l'écran, « Retour à l'aide » remet tout en place`,JSON.stringify(bad));
 check(shownN>=ids.length-texte-2&&texte<=12,`${shownN} sujets sur ${ids.length-texte} montrés sur l'élément réel de cet écran`,'sujets sans élément : '+manque.join(' | ')+' ; étapes : '+miss.join(' | '));
 // « Fermer » pendant un sujet, puis Échap
 await page.click('#help51 [data-t51="look.2"]');await page.waitForTimeout(900);await page.click('#t41A');await page.waitForTimeout(300);
 const cl=await page.evaluate(()=>({help:!!$('#help51.on'),tuto:!!$('#tuto41.on'),modal:$('#modal').classList.contains('on')}));check(!cl.help&&!cl.tuto&&!cl.modal,'« Fermer » quitte le sujet et l\'aide, réglages refermés',JSON.stringify(cl));
 await page.click('#hHelp41');await page.waitForTimeout(200);await page.keyboard.press('Escape');check(!await page.evaluate(()=>!!$('#help51.on')),'Échap ferme l\'aide');
 if(!touch){await page.click('#hHelp41');await page.fill('#h51Q','langue');await page.keyboard.press('Enter');await page.waitForTimeout(900);
  check(await page.evaluate(()=>TUTO41.topic&&/langue|Lisible/i.test(TUTO41.topic.t)&&!!$('#tuto41.on')),'Entrée dans la recherche montre le premier sujet');await page.keyboard.press('Escape');await page.waitForTimeout(200);}
 if(nom==='PC'){await page.evaluate(()=>localStorage.setItem('scanly_language','ko'));await reload(page);await page.click('#hHelp41');await page.waitForTimeout(300);
  const k=await page.evaluate(()=>$('#help51 .h51-box').innerText+' | '+$('#h51Q').placeholder);
  check(/도움말/.test(k)&&/시작하기/.test(k)&&/전체 둘러보기/.test(k)&&!/Premiers pas|Rechercher dans|Visite guidée/.test(k),'aide traduite (coréen)',k.slice(0,120).replace(/\n/g,' ~ '));
  await page.fill('#h51Q','대출');check(await vis(page)>=1,'recherche dans la langue choisie (대출 = prêt)');
  await page.keyboard.press('Escape');await page.evaluate(()=>localStorage.setItem('scanly_language','fr'));}
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
}
// bibliothèque vide : l'aide fonctionne aussi
async function vide(){const T=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;await T.open(APP,2510);
 await page.click('#hHelp41');const ids=await page.evaluate(()=>[...document.querySelectorAll('#help51 [data-t51]')].map(b=>b.dataset.t51));
 for(const id of ids){if(!await page.evaluate(()=>!!$('#help51.on')))await page.click('#hHelp41');await page.click(`#help51 [data-t51="${id}"]`);await pret(page,60);
  const n=await page.evaluate(()=>TUTO41.steps.length);for(let i=0;i<n;i++){await page.click('#t41B');if(i===n-1)await aide(page);else await pret(page,60);}}
 checkVrai(T.errors.length===0&&await page.evaluate(()=>!!$('#help51.on')),'bibliothèque vide : tous les sujets sans erreur',T.errors.join(' | '));await T.close();}
