// V3.67 « Lecture pour tous » : pile à lire réordonnée en glissant (Prochaine lecture en tête, rang par lecteur),
// résumé lu à voix haute, grandes couvertures en mode enfant, scan en série mis en avant pour les moins de 18 ans.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{
 await Promise.all([['PC',{viewport:{width:1440,height:900}}],['iPhone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}}]].map(async([W,o])=>{
  const T=await start(o),{page}=T,ok=(c,l,d)=>check(c,W+' : '+l,d),w=ms=>page.waitForTimeout(ms),tel=W==='iPhone';
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');
   // voix simulée : note les morceaux lus, sans son
   window.SAID=[];const S={getVoices:()=>[{lang:'fr-FR',localService:true,default:true,name:'Test'},{lang:'en-GB',localService:true,name:'Test en'}],speak:u=>SAID.push(u),cancel:()=>{SAID.push('stop');}};
   Object.defineProperty(window,'speechSynthesis',{value:S,configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t;};});
  await T.open(APP,500);const cdp=await T.ctx.newCDPSession(page);
  await page.evaluate(async()=>{const c=await newCase('Salon',2);curCase=c.id;const long='Il était une fois un petit garçon qui vivait dans une grande maison avec sa sœur. '.repeat(14)+'Voici la toute dernière phrase.';
   await DB.putMany('books',[...Array(14)].map((_,i)=>newBook({id:'b'+i,title:'Livre '+i,author:'Auteur',caseId:c.id,row:1,position:i+1,isbn:'978000000000'+i,pages:100,description:i===1?'':long,addedAt:Date.now()-(20-i)*864e5})));await load();renderAll();setView('reads');});
  await w(400);
  const order=()=>page.evaluate(()=>$$('#rvPal338 .pal338r').map(e=>e.dataset.id.slice(1)).join());
  const drag=async(id,dy,{hold=0,cancel=false}={})=>{const p=await page.evaluate(id=>{const h=document.querySelector(`[data-hd367="${id}"]`);h.scrollIntoView({block:'center'});const r=h.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};},id);
   const ev=(t,y)=>tel?cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x:p.x,y}]}):t==='touchStart'?page.mouse.move(p.x,p.y).then(()=>page.mouse.down()):t==='touchEnd'?page.mouse.up():page.mouse.move(p.x,y);
   await ev('touchStart',p.y);const n=8;for(let i=1;i<=n;i++){await ev('touchMove',p.y+dy*i/n);await w(20);}
   if(hold)await w(hold);const mid=await page.evaluate(()=>!!document.querySelector('.drag367'));if(cancel)await page.keyboard.press('Escape');await ev('touchEnd');await w(350);return mid;};
  const rowH=()=>page.evaluate(()=>{const R=$$('#rvPal338 .pal338r');return [R[0].offsetHeight,R[1].offsetHeight];});
  // 1. Glisser
  ok(await order()==='0,1,2,3,4,5,6,7,8,9'&&await page.evaluate(()=>$$('.next367').length===1&&document.querySelector('.next367').dataset.id==='b0'&&/Prochaine lecture/.test($('#next367').textContent)),'« Prochaine lecture » = premier de la pile');
  const [h0,h1]=await rowH();
  const seen=await drag('b2',-(h0+h1*1.6));
  ok(seen&&await order()==='2,0,1,3,4,5,6,7,8,9','glissé en haut : devient la prochaine lecture',await order());
  ok(await page.evaluate(()=>document.querySelector('.next367').dataset.id==='b2'&&!$('#drawer.on')&&!document.querySelector('.drag367')),'affichage remis en place, aucune fiche ouverte');
  ok(await page.evaluate(()=>books.filter(b=>b.pal338!=null).length)===1,'un seul livre réécrit (les autres gardent leur ordre d’arrivée)');
  const [,h]=await rowH();await drag('b0',h*2.1);ok(await order()==='2,1,3,0,4,5,6,7,8,9','glissé vers le bas de deux places',await order());
  await drag('b1',h*2,{cancel:true});ok(await order()==='2,1,3,0,4,5,6,7,8,9'&&await page.evaluate(()=>$$('#rvPal338 .pal338r').every(r=>!r.style.transform)),'Échap : rien ne change');
  await page.evaluate(()=>$('#rvPalAll338').click());await w(200);
  const s0=await page.evaluate(()=>{$('#v-reads').scrollTop=0;document.querySelector('[data-hd367="b1"]').scrollIntoView({block:'center'});return $('#v-reads').scrollTop;});
  await drag('b1',480,{hold:1200});const s1=await page.evaluate(()=>$('#v-reads').scrollTop);
  ok(s1>s0+40,'près du bord : la liste défile toute seule',s0+' → '+s1);
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length===14);await w(400);
  const kept=await page.evaluate(()=>pile338().map(b=>b.id.slice(1)).join());ok(/^2,3,0,/.test(kept)&&kept.split(',').length===14,'ordre gardé après rechargement',kept);
  // clavier et poignée touchée
  await page.evaluate(()=>setView('reads'));await w(300);
  await page.focus('[data-hd367="b3"]');await page.keyboard.press('ArrowUp');await w(300);
  ok(/^3,2,0/.test(await order())&&await page.evaluate(()=>document.activeElement.dataset.hd367==='b3'),'clavier : ↑ déplace et garde la poignée active',await order());
  const vis=()=>page.evaluate(()=>document.querySelector('[data-up338="b0"]').getClientRects().length>0);
  if(tel){ok(!(await vis()),'lignes compactes : gestes cachés');await page.tap('[data-hd367="b0"]');await w(200);ok(await vis(),'poignée touchée : ↑ ↓ et « Je commence » affichés');await page.tap('[data-up338="b0"]');await w(300);}
  else await page.click('[data-up338="b0"]').then(()=>w(300));
  ok(/^3,0,2/.test(await order()),'↑ : une place plus haut',await order());
  // rang par lecteur, « Je commence » pour le lecteur actif
  const R=await page.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));V27.readers=[V27.me,'Léa'];FAM339.who='Léa';reads327();const a=pile338().map(b=>b.id);await move367(books.find(b=>b.id==='b5'),0);const lea=pile338()[0].id;
   document.querySelector('[data-go338="b5"]').click();await w(400);const b=books.find(b=>b.id==='b5'),o={lea,st:readOf27(b,'Léa').status,moi:readOf27(b,V27.me).status};FAM339.who=V27.me;reads327();o.me=pile338()[0].id;o.on=a.length;V27.readers=[V27.me];return o;});
  ok(R.lea==='b5'&&R.me==='b3','chaque lecteur a son ordre',JSON.stringify(R));ok(R.st==='En cours'&&R.moi==='À lire','« Je commence » : seulement pour le lecteur actif',JSON.stringify(R));
  // 2. Résumé à voix haute
  await page.evaluate(()=>openBook('b0'));await w(900);await page.evaluate(()=>{SAID.length=0;$('#lire367').click();});
  const V=await page.evaluate(()=>{const u=SAID.filter(x=>x.text);return {n:u.length,max:Math.max(...u.map(x=>x.text.length)),end:u[u.length-1].text,lang:u[0].lang,all:u.map(x=>x.text).join(' ')===books.find(b=>b.id==='b0').description.trim(),on:$('#lire367').textContent};});
  ok(V.n>3&&V.max<=220&&V.all&&/dernière phrase/.test(V.end)&&V.lang==='fr-FR','résumé lu en entier, par morceaux, en français',JSON.stringify(V));ok(/Arrêter/.test(V.on),'le bouton devient « Arrêter »');
  await page.evaluate(()=>{SAID.length=0;$('#lire367').click();});ok(await page.evaluate(()=>SAID[0]==='stop'&&/Écouter/.test($('#lire367').textContent)),'arrêt au toucher');
  await page.evaluate(()=>{$('#lire367').click();SAID.length=0;closeDrawer();});await w(300);ok(await page.evaluate(()=>SAID.includes('stop')&&!VOIX367.id),'fiche fermée : la voix s’arrête');
  await page.evaluate(()=>{openBook('b0');});await w(500);await page.evaluate(()=>{$('#lire367').click();const u=SAID.filter(x=>x.text);u[u.length-1].onend();});ok(await page.evaluate(()=>/Écouter/.test($('#lire367').textContent)),'fin du résumé : bouton remis');
  await page.evaluate(()=>openBook('b1'));await w(500);ok(await page.evaluate(()=>!$('#lire367')),'livre sans résumé : pas de bouton');
  ok(await page.evaluate(()=>{const b=newBook({description:'The boy went to the forest with his dog and he found the old house that was hidden by the trees.'});return texte367(b).lang==='en'&&voix367('en').lang==='en-GB';}),'résumé anglais : voix anglaise');
  // 3. Mode enfant
  const size=()=>page.evaluate(()=>{const c=document.querySelector('#rvPal338 .pal338r:not(.next367) .rv327-cv').getBoundingClientRect().width;return c;});
  await page.evaluate(()=>{closeDrawer();setView('reads');});await w(300);const a=await size();await page.evaluate(()=>MODE337.set('kid'));await w(300);const k=await size();ok(k>=a*1.8,'enfant : couvertures deux fois plus grandes',a+' → '+k);
  await page.evaluate(()=>openBook('b0'));await w(900);
  const K=await page.evaluate(()=>{const v=s=>{const e=document.querySelector(s);return !!e&&e.getClientRects().length>0;},B=$('#drawer .b3v .bx').getBoundingClientRect(),h=$('#drawer .det-top h2').getBoundingClientRect(),d=$('#drawer').getBoundingClientRect();
   return {info:v('#rd327 .rd327-info'),start:v('#rdStart327'),btn:$('#lire367').textContent,above:B.bottom<=h.top+20,w:Math.round(B.width),fit:h.left>=d.left&&h.right<=d.right+1};});
  ok(!K.info&&K.start&&/Écoute le/.test(K.btn)&&K.above&&K.w>90&&K.fit,'enfant : grande couverture, fiche sans détails techniques',JSON.stringify(K));
  await page.evaluate(()=>{SAID.length=0;$('#lire367').click();});ok(await page.evaluate(()=>{const u=SAID.filter(x=>x.text);return u[0].text.startsWith('Livre 0')&&u[0].rate===.9;}),'enfant : titre lu d’abord, plus lentement');
  await page.evaluate(()=>{closeDrawer();MODE337.set('full');});
  // 4. Moins de 18 ans
  const add=()=>page.evaluate(async()=>{openAdd29();await new Promise(r=>setTimeout(r,250));const o={ids:$$('#mbox .sheet29-b').filter(b=>b.getClientRects().length).map(b=>b.id),t:$('#ad29Rf').textContent,one:$$('#ad29Rf').length};return o;});
  await page.evaluate(()=>{localStorage.setItem('scanly_age340','teen');localStorage.setItem('scanly_key','AIzaTest');AGE340.apply();});
  const A=await add();ok(A.ids[0]==='ad29Rf'&&A.one===1&&/Scanne toute ton étagère/.test(A.t)&&!A.ids.some(i=>/Cam|Imp|Upd/.test(i)),'ado : scan en série en tête, aucun bouton photo IA',JSON.stringify(A));
  await page.click('#ad29Rf');await w(400);ok(await page.evaluate(()=>!!$('#rfIn')),'ado : ouvre le scan en série');await page.evaluate(()=>closeModal());
  const Wl=()=>page.evaluate(()=>{const b=books;books=[];renderRoom();const o=$('#welcome').textContent;books=b;renderRoom();return o;});
  await page.evaluate(()=>setView('lib'));const w1=await Wl();ok(/Scanne tes livres/.test(w1)&&!/photographiez/.test(w1),'ado : accueil positif, sans promesse de photo');
  await page.evaluate(()=>{localStorage.setItem('scanly_age340','adult');AGE340.apply();});const w2=await Wl();ok(/Scanner un code-barres/.test(w2)&&/photographiez/.test(w2),'adulte : accueil habituel');
  const D=await add();ok(D.ids.includes('ad29Cam')&&!/Scanne toute/.test(D.t)&&D.one===1,'adulte : menu « Ajouter » inchangé',D.ids.join());await page.evaluate(()=>{closeModal();localStorage.removeItem('scanly_key');});
  // 5. Aide
  ok(await page.evaluate(()=>themes51().flatMap(t=>t.topics).filter(p=>(p.v||[]).includes('3.67')).length===2&&steps41().some(s=>s.s367)&&!helpCoverage61().some(x=>!x.ok)),'aide et visite mises à jour (3.67)');
  ok((x=>['Prochaine lecture','Écouter le résumé','Scanne toute ton étagère'].every(k=>x.includes('"'+k+'":[')))(require('fs').readFileSync(require('path').join(APP,'i18n_extra.js'),'utf8')),'textes traduits');
  ok(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 }));
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
