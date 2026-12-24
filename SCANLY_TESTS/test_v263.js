// V2.63 : rubrique « Tranche photographiée » retirée de la fiche, messages de l'IA dans le livre 3D, retour au livre 3D après un outil, livre précédent / suivant partout.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
async function run(name,opt,safe){
 console.log('— '+name);const touch=!!opt.ctxOpts?.hasTouch;
 const T=await start({...opt,safe});const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',2);
  const sp=col=>{const s=document.createElement('canvas');s.width=40;s.height=300;const g=s.getContext('2d');g.fillStyle=col;g.fillRect(0,0,40,300);g.fillStyle='#fff';g.fillRect(8,40,24,220);return s.toDataURL('image/jpeg');};
  const cv=document.createElement('canvas');cv.width=300;cv.height=450;const g=cv.getContext('2d');g.fillStyle='#c9c2b0';g.fillRect(0,0,300,450);
  await DB.putMany('books',[newBook({title:'Premier livre',author:'A',caseId:c.id,row:1,position:1,spineImg:sp('#1d4f8a'),cover:cv.toDataURL('image/jpeg')}),
   newBook({title:'',unknown:true,caseId:c.id,row:1,position:2,spineImg:sp('#8a1d1d')}),
   newBook({title:'Troisième livre',author:'C',caseId:c.id,row:1,position:3,spineImg:sp('#1d8a3a')})]);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>2);await page.waitForTimeout(1000);
 await page.evaluate(()=>{NAV.list=books.slice().sort((a,b)=>a.position-b.position).map(b=>b.id);openBook(NAV.list[0],false,true);});await page.waitForTimeout(900);
 const f=await page.evaluate(()=>{const s=$('#dBody details.fsec20[data-sec="images"]');return {exists:!!s,hidden:!s||getComputedStyle(s).display==='none',btn:!!($('#bTools62')&&$('#bTools62').offsetParent),txt:[...$$('#dBody summary')].filter(x=>x.offsetParent).map(x=>x.textContent).join('|')};});
 check(f.hidden&&!f.btn&&!/Tranche photographi/.test(f.txt),'fiche : plus de rubrique « Tranche photographiée »',JSON.stringify(f));
 const open=async()=>{const r=await page.evaluate(()=>{const v=$('#b3v').getBoundingClientRect();return {x:v.left+v.width/2,y:v.top+v.height/2};});if(touch)await page.touchscreen.tap(r.x,r.y);else await page.mouse.click(r.x,r.y);await page.waitForTimeout(500);};
 await open();
 const lay=async()=>page.evaluate(()=>{const o=$('#zoom55.on');if(!o)return null;const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {t:Math.round(r.top),b:Math.round(r.bottom),l:Math.round(r.left),r:Math.round(r.right)};};
  const top=R(o.querySelector('.z63-pos')),st=R(o.querySelector('.z56-stage')),tools=R(o.querySelector('.z60-tools'));
  return {top,st,tools,pos:(o.querySelector('.z63-pos')||{}).textContent,prev:o.querySelector('[data-d63="-1"]')?.disabled,next:o.querySelector('[data-d63="1"]')?.disabled,msg:(o.querySelector('.z63-msg')||{}).textContent||'',H:innerHeight,W:innerWidth,cur:NAV.cur};});
 let L=await lay();
 const fits=l=>l&&l.top&&l.st&&l.tools&&l.top.t>=0&&l.top.b<=l.st.t+2&&l.st.b<=l.tools.t+2&&l.tools.b<=l.H&&l.top.r<=l.W&&l.tools.r<=l.W;
 check(L&&/Premier livre/.test(L.pos)&&/1 \/ 3/.test(L.pos)&&L.prev===true&&L.next===false,'vue 3D : titre, 1 / 3, ‹ grisé, › actif',JSON.stringify(L));
 check(fits(L),'vue 3D : barre du haut, livre et outils sans chevauchement ni débordement',JSON.stringify(L));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_1.png'});
 // livre suivant (non reconnu) : message de l'IA du scan
 await page.evaluate(()=>{Z56.ry=95;setT56($('#zoom55'));});
 const tapSel=async s=>{const r=await page.evaluate(s=>{const e=$(s);if(!e)return null;const b=e.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2};},s);if(!r)return false;if(touch)await page.touchscreen.tap(r.x,r.y);else await page.mouse.click(r.x,r.y);await page.waitForTimeout(700);return true;};
 await tapSel('#zoom55 [data-d63="1"]');
 L=await lay();const ry=await page.evaluate(()=>Z56.ry);
 check(L&&/2 \/ 3/.test(L.pos)&&L.prev===false&&L.next===false,'› : livre suivant dans la vue 3D',JSON.stringify(L&&{pos:L.pos,prev:L.prev}));
 check(Math.round(ry)===95,'même face gardée en changeant de livre',ry);
 check(L&&/n’a pas pu lire cette tranche/.test(L.msg),'message de l’IA (non reconnu au scan) affiché dans la vue 3D',L&&L.msg.slice(0,90));
 check(fits(L),'avec message : rien ne se chevauche',JSON.stringify(L));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_2_message.png'});
 // Identifier avec l'IA : douteux → choix dans la vue 3D
 await page.evaluate(()=>{window.gemini=async()=>{await new Promise(r=>setTimeout(r,1500));return {lu:'',titre:'Roman inventé',auteur:'Inconnu',confiance:.3};};});
 await tapSel('#zoom55 .z60-tab[data-grp60="spine"]');await tapSel('#zoom55 .z60-item[data-t58="bIdent"]');
 const mid=await page.evaluate(()=>({on:!!$('#zoom55.on'),msg:$('#zoom55 .z63-msg')?.textContent||''}));
 check(mid.on&&/Lecture/.test(mid.msg),'Identifier avec l’IA : la vue 3D reste, « Lecture… » affiché',JSON.stringify(mid));
 await page.waitForTimeout(1500);
 const res=await page.evaluate(()=>({on:!!$('#zoom55.on'),msg:$('#zoom55 .z63-msg')?.textContent||'',btns:$$('#zoom55 .z63-msg [data-i49]').length}));
 check(res.on&&/Roman inventé/.test(res.msg)&&res.btns>=1,'résultat de l’analyse IA affiché dans la vue 3D, avec ses choix',JSON.stringify(res).slice(0,200));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_3_analyse.png'});
 await tapSel('#zoom55 .z63-msg [data-i49="ai"]');
 const ap=await page.evaluate(()=>({on:!!$('#zoom55.on'),t:$('#eTitle').value,msg:$('#zoom55 .z63-msg')?.textContent||''}));
 check(ap.on&&ap.t==='Roman inventé','choix dans la vue 3D : champs de la fiche remplis, vue 3D conservée',JSON.stringify(ap));
 // fiable : proposition + bouton vers la fiche
 await page.evaluate(()=>{window.gemini=async()=>({lu:'LE TITRE LU',titre:'Titre sûr',auteur:'Auteur sûr',confiance:.92});});
 await tapSel('#zoom55 .z60-tab[data-grp60="spine"]');await tapSel('#zoom55 .z60-item[data-t58="bIdent"]');await page.waitForTimeout(400);
 const ok=await page.evaluate(()=>({msg:$('#zoom55 .z63-msg')?.textContent||'',go:!!$('#zoom55 [data-z63="fiche"]')}));
 check(/92/.test(ok.msg)&&/LE TITRE LU/.test(ok.msg)&&ok.go,'proposition fiable : confiance, texte lu et « Vérifier et enregistrer dans la fiche »',JSON.stringify(ok).slice(0,200));
 await tapSel('#zoom55 [data-z63="fiche"]');
 const fi=await page.evaluate(()=>({on:!!$('#zoom55.on'),t:$('#eTitle').value}));
 check(!fi.on&&fi.t==='Titre sûr','« Vérifier et enregistrer » : retour à la fiche pré-remplie',JSON.stringify(fi));
 await page.evaluate(()=>{bookDirty=false;openBook(NAV.list[0],false,true);});await page.waitForTimeout(400);
 // outils : retour à la fiche à la sortie (V2.91, choix de l'utilisateur)
 await open();await page.evaluate(()=>{Z56.ry=100;setT56($('#zoom55'));});
 for(const [grp,id,kind] of [['spine','bLoupe','loupe'],['spine','bQuad','quad'],['spine','bSplit','split'],['cover','bCoverOpen','cover'],['cover','bBackOpen','back']]){
  if(!await page.evaluate(()=>!!$('#zoom55.on'))){await open();}
  await tapSel(`#zoom55 .z60-tab[data-grp60="${grp}"]`);const has=await tapSel(`#zoom55 .z60-item[data-t58="${id}"]`);await page.waitForTimeout(500);
  const m=await page.evaluate(()=>({modal:$('#modal').classList.contains('on'),zoom:!!$('#zoom55.on'),nav:!!$('#mbox .tool-nav, #mbox #lpPrev, #mbox #ogPrev'),cnt:($('#mbox .tool-nav span, #mbox .dhead span')||{}).textContent}));
  check(has&&m.modal&&!m.zoom&&m.nav,'outil « '+id+' » : ouvert, avec livre précédent / suivant',JSON.stringify(m));
  if(OUT&&kind==='cover')await page.screenshot({path:OUT+'_'+slug(name)+'_4_outil_couverture.png'});
  await page.evaluate(()=>{modalLeaveGuard=null;const x=$('#mbox [data-close]');if(x)x.click();else closeModal();});await page.waitForTimeout(800);
  const back=await page.evaluate(()=>({zoom:!!$('#zoom55.on'),fiche:$('#drawer').classList.contains('on')&&!!$('#b3v'),modal:$('#modal').classList.contains('on')}));
  check(!back.zoom&&!back.modal&&back.fiche,'sortie de « '+id+' » : retour à la fiche',JSON.stringify(back));
 }
 // navigation dans un outil puis sortie : fiche du nouveau livre
 await open();
 await tapSel('#zoom55 .z60-tab[data-grp60="cover"]');await tapSel('#zoom55 .z60-item[data-t58="bCoverOpen"]');await page.waitForTimeout(400);
 await page.evaluate(()=>$('#toolNext').click());await page.waitForTimeout(500);
 const nx=await page.evaluate(()=>({cur:NAV.cur,i:NAV.list.indexOf(NAV.cur),modal:$('#modal').classList.contains('on'),h:$('#mbox h3')?.textContent}));
 check(nx.i===1&&nx.modal,'outil Couverture : › passe au livre suivant',JSON.stringify(nx));
 await page.evaluate(()=>{modalLeaveGuard=null;$('#mbox [data-close]').click();});await page.waitForTimeout(800);
 const af=await page.evaluate(()=>({zoom:!!$('#zoom55.on'),i:NAV.list.indexOf(NAV.cur),same:$('#eTitle').value===(books.find(b=>b.id===NAV.cur).title||'')}));check(!af.zoom&&af.i===1&&af.same,'sortie après navigation : fiche du livre affiché',JSON.stringify(af));await open();
 // fermer la vue 3D : on reste sur la fiche (pas de retour intempestif)
 await page.keyboard.press('Escape');await page.waitForTimeout(300);
 await page.evaluate(()=>{const b=books.find(x=>x.id===NAV.cur);openCoverTool(b);});await page.waitForTimeout(300);await page.evaluate(()=>{modalLeaveGuard=null;closeModal();});await page.waitForTimeout(800);
 check(!(await page.evaluate(()=>!!$('#zoom55.on'))),'outil ouvert depuis la fiche (vue 3D fermée) : pas de retour forcé dans la vue 3D');
 // toast au-dessus du zoom
 await open();const tz=await page.evaluate(()=>{toast('test');return +getComputedStyle($('#toast')).zIndex>+getComputedStyle($('#zoom55')).zIndex;});check(tz,'messages (toast) visibles au-dessus de la vue 3D');
 // clavier : PageSuiv
 if(!touch){await page.keyboard.press('PageDown');await page.waitForTimeout(700);L=await lay();check(L&&/3 \/ 3/.test(L.pos),'PageSuiv : livre suivant',L&&L.pos);}
 // aide
 const h=await page.evaluate(()=>{const tp=themes51().flatMap(t=>t.topics).find(p=>p.steps.some(s=>s.s63));return {ok:!!tp,v:tp&&tp.v,s62:tp&&tp.steps.some(s=>s.s62),cov:helpCoverage61(['2.63']).filter(r=>!r.ok).map(r=>r.v)};});
 check(h.ok&&h.v.includes('2.63')&&!h.s62&&!h.cov.length,'aide : V2.63 expliquée, plus de mention du bouton retiré',JSON.stringify(h));
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
(async()=>{
 await run('iPhone',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}},{top:59,bottom:34});
 await run('iPhone paysage',{viewport:{width:852,height:393},ctxOpts:{hasTouch:true,isMobile:true}},{left:59,right:59,bottom:21});
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true}},{top:24,bottom:20});
 await run('PC',{viewport:{width:1440,height:900}});
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
