// V3.75 « Ranger ma pile » : toucher les couvertures dans l'ordre voulu, série entière, tri, recherche, glisser, clavier, rang par lecteur
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3];
(async()=>{
 await Promise.all([['PC',{viewport:{width:1440,height:900}}],['iPhone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}}],['iPhone couché',{viewport:{width:844,height:390},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}}]].map(async([W,o])=>{
  const T=await start(o),{page}=T,ok=(c,l,d)=>check(c,W+' : '+l,d),w=ms=>page.waitForTimeout(ms),tel=W!=='PC';
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');});
  await T.open(APP,500);const cdp=await T.ctx.newCDPSession(page);
  // une écriture automatique au même instant met ↶ en pause (défaut ancien, hors de cette version) : neutralisé pour un test stable
  await page.evaluate(()=>Object.defineProperty(J70.J,'suspend',{get:()=>0,set(){}}));
  await page.evaluate(async()=>{const c=await newCase('Salon',2);curCase=c.id;const S=['Dune','Gardiens des Cités','La Quête du Temps','Astérix'],cv=i=>{const k=document.createElement('canvas');k.width=80;k.height=120;const x=k.getContext('2d');x.fillStyle=`hsl(${i*37%360} 55% 45%)`;x.fillRect(0,0,80,120);return k.toDataURL('image/jpeg',.7);};
   // tomes ajoutés dans le désordre ; 30 livres de série + 10 seuls
   await DB.putMany('books',[...Array(40)].map((_,i)=>{const s=i<30;return newBook({id:'b'+i,title:s?S[i%4]:'Roman '+(i-29),series:s?S[i%4]:'',volume:s?10-Math.floor(i/4):null,author:s?'Auteur '+(i%4):'Auteur seul',caseId:c.id,row:1,position:i+1,isbn:'97800000000'+(10+i),pages:100,cover:i%3?cv(i):'',addedAt:Date.now()-(60-i)*864e5});}));await load();renderAll();setView('reads');});
  await w(400);
  const hit=async s=>{await page.evaluate(s=>document.querySelector(s).scrollIntoView({block:'nearest'}),s);await (tel?page.tap(s):page.click(s));await w(200);};
  const sel=()=>page.evaluate(()=>$$('#sel375 [data-ote375]').map(e=>e.dataset.ote375.slice(1)).join());
  const pil=()=>page.evaluate(()=>choisis375().map(b=>b.id.slice(1)).join());
  ok(await page.evaluate(()=>!document.querySelector('[data-up338],[data-dn338]')&&$$('#rvPal338 .pal338r').length===1&&$$('.rest375 .cover').length===12),'« Mes lectures » : plus de flèches, prochaine lecture + aperçu du reste');
  if(OUT)await page.screenshot({path:`${OUT}/${W}_1.png`});
  await hit('#rvRange375');
  ok(await page.evaluate(()=>$$('#rest375 [data-add375]').length===40&&!!$('#sel375 .hint')),'l’écran montre toute la pile');
  const vus=await page.evaluate(()=>{const r=$('.reste375').getBoundingClientRect();return $$('#rest375 .c375').filter(c=>{const q=c.getBoundingClientRect();return q.top>=r.top-1&&q.bottom<=r.bottom+1;}).length;});ok(vus>=(W==='iPhone couché'?4:W==='iPhone'?10:14),'couvertures entières visibles',vus);
  ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&$$('.c375').every(c=>{const r=c.getBoundingClientRect(),v=c.querySelector('.cover').getBoundingClientRect();return r.right<=innerWidth+1&&v.width<=r.width+1&&Math.abs(v.height/v.width-1.5)<.05;})),'rien ne déborde, couvertures au bon format');
  await hit('[data-add375="b35"]');await hit('[data-add375="b31"]');await hit('[data-add375="b38"]');
  ok(await sel()==='35,31,38'&&await pil()==='35,31,38','trois touchers = 1, 2, 3',await sel());
  ok(await page.evaluate(()=>books.filter(b=>b.pal338!=null).length)===3,'seuls les livres choisis sont écrits');
  await hit('[data-serie375="dune"]');
  const vol=await page.evaluate(()=>choisis375().slice(3).map(b=>b.series+b.volume).join());
  ok(vol==='Dune3,Dune4,Dune5,Dune6,Dune7,Dune8,Dune9,Dune10','série entière ajoutée, tomes dans l’ordre',vol);
  if(OUT)await page.screenshot({path:`${OUT}/${W}_2.png`});
  await page.evaluate(()=>{$('#sel375').scrollTop=0;});await hit('[data-ote375="b31"]');ok(/^35,38,/.test(await sel())&&await page.evaluate(()=>!!document.querySelector('[data-add375="b31"]')),'toucher en haut : retiré, revient dans le reste');
  // ↶ dans l'en-tête, sans cacher de livre
  const nU=await page.evaluate(()=>J70.J.undo.length);await hit('#vide375');await page.waitForFunction(n=>J70.J.undo.length>n,nU);await w(400);
  const U=await page.evaluate(()=>{const f=$('#undo70'),r=f.getBoundingClientRect(),h=$('#mbox .dhead').getBoundingClientRect(),t=$('#fin375').getBoundingClientRect();return {on:f.classList.contains('on'),dans:r.top>=h.top&&r.bottom<=h.bottom&&r.right<=t.left,vide:choisis375().length};});
  ok(U.on&&U.dans&&U.vide===0,'« Tout retirer » : ↶ proposé dans l’en-tête',JSON.stringify(U));await (tel?page.tap('#fUndo70'):page.click('#fUndo70'));await w(900);
  ok(/^35,38,/.test(await sel())&&await page.evaluate(()=>!$('#undo').getClientRects().length),'↶ : sélection revenue à l’écran, aucun message par-dessus',await sel());
  // glisser le 3e en 1re place
  await page.evaluate(()=>{$('#sel375').scrollTop=0;});
  const id3=(await sel()).split(',')[2],P=await page.evaluate(()=>$$('#sel375 .c375').slice(0,3).map(c=>{const r=c.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};}));
  const glisse=async(a,b,hold)=>{if(tel){const ev=(t,p)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[p]});await ev('touchStart',a);await w(hold);for(let i=1;i<=8;i++){await ev('touchMove',{x:a.x+(b.x-a.x)*i/8,y:a.y+(b.y-a.y)*i/8});await w(20);}await ev('touchEnd');}
   else{await page.mouse.move(a.x,a.y);await page.mouse.down();for(let i=1;i<=8;i++){await page.mouse.move(a.x+(b.x-a.x)*i/8,a.y+(b.y-a.y)*i/8);await w(20);}await page.mouse.up();}await w(500);};
  const n0=(await sel()).split(',').length;await glisse(P[2],P[0],400);
  const s1=(await sel()).split(',');ok(s1[0]===id3&&s1[1]==='35'&&s1.length===n0,'glisser : 3e livre mis en premier, rien de retiré',s1.join());
  if(tel){await w(500);const avant=await sel();await glisse(P[2],{x:P[2].x,y:P[2].y-60},0);ok(await sel()===avant,'doigt qui défile : rien ne bouge');}
  // clavier
  await w(450);await page.focus('[data-ote375="b35"]');await page.keyboard.press('ArrowLeft');await w(200);
  ok(/^35,/.test(await sel())&&await page.evaluate(()=>document.activeElement.dataset.ote375==='b35'),'clavier : flèche = déplacer, livre gardé actif');
  // tri et recherche
  await hit('[data-tri375="ancien"]');ok(await page.evaluate(()=>{const L=$$('#rest375 [data-add375]').map(e=>books.find(b=>b.id===e.dataset.add375).addedAt);return L.every((x,i)=>!i||L[i-1]<=x)&&$$('.gh375').length===0;}),'tri « Plus anciens »');
  await hit('[data-tri375="auteur"]');ok(await page.evaluate(()=>$$('.gh375').length===4),'tri « Par auteur »',await page.evaluate(()=>{const r=$('[data-tri375="auteur"]').getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return tri375()+' '+$$('.gh375').map(g=>g.textContent).join('|')+' choisis : '+choisis375().map(b=>b.id+' '+b.author).join()+' dessus : '+(e?e.outerHTML.slice(0,90):'rien');}));
  await page.fill('#q375','quete 5');await w(200);ok(await page.evaluate(()=>$$('#rest375 [data-add375]').length===1&&document.activeElement.id==='q375'),'recherche dans la pile, curseur gardé');
  await page.fill('#q375','');const fin=await sel();await hit('#fin375');await w(400);
  ok(await page.evaluate(()=>!$('#modal.on')&&$$('#rvPal338 .pal338r').length===Math.min(10,choisis375().length)&&document.querySelector('.next367').dataset.id==='b35'),'« Terminé » : « Mes lectures » à jour');
  if(OUT)await page.screenshot({path:`${OUT}/${W}_3.png`});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length===40);await w(400);ok(await pil()===fin,'ordre gardé après rechargement');
  // rang par lecteur
  const R=await page.evaluate(async()=>{setView('reads');V27.readers=[V27.me,'Léa'];const moi=choisis375().length;FAM339.who='Léa';const lea0=choisis375().length;ouvrir375();await choisir375([pile338()[4]]);const lea=choisis375().length;FAM339.who=V27.me;const o={moi,lea0,lea,moi2:choisis375().length};await choisir375([]);o.vide=choisis375().length;o.txt=$('#nRest375').textContent;closeModal();V27.readers=[V27.me];return o;});
  ok(R.lea0===0&&R.lea===1&&R.moi===R.moi2&&R.vide===0&&/40/.test(R.txt),'chaque lecteur a sa sélection ; tout retirer',JSON.stringify(R));
  ok(await page.evaluate(()=>{const t=themes51().flatMap(t=>t.topics||[]).find(x=>x.k375);return VERSION>='3.75'&&t&&t.v.includes('3.75')&&t.steps.length===3;}),'aide : sujet « Ranger ma pile »');
  ok(!T.errors.length,'aucune erreur',T.errors.join(' | '));await T.close();
 }));
 console.log(failures()?failures()+' échec(s)':'Tout est bon');process.exit(failures()?1:0);
})();
