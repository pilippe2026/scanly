// V4.22 : figurines des lecteurs dessinées au trait doré (24), choix d'avant gardés, plus d'emoji de profil à l'écran.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}],['PC',{viewport:{width:1280,height:800}}]]){
  const ok=(c,l,x)=>check(c,name+' · '+l,x);
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);const shot=async n=>{if(OUT)await page.screenshot({path:`${OUT}_${name}_${n}.png`});};
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');
   if(!localStorage.getItem('scanly_readers27')){localStorage.setItem('scanly_readers27','["Moi","Léa","Tom","Zoé"]');localStorage.setItem('scanly_prof339','{"Moi":{"age":"adult"},"Léa":{"age":"adult","av":"🦄"},"Tom":{"age":"adult","av":"🐸"},"Zoé":{"age":"adult","av":"🐲"}}');}});
  await T.open(APP,800);ok(await page.evaluate(()=>+VERSION>=4.22),'version ≥ 4.22');
  const L=await page.evaluate(()=>({n:AV339.length,old:AV339.slice(0,16).join(''),noms:new Set(AV339.map(a=>FIG422[a][0])).size,
   geo:AV339.filter(a=>{const d=document.createElement('div');d.innerHTML=fig422(a);d.style.cssText='position:fixed;left:0;top:0;width:320px;height:320px';document.body.appendChild(d);
    let bad=false;d.querySelectorAll('svg > *').forEach(e=>{const b=e.getBBox();if((!b.width&&!b.height)||b.x<2||b.y<2||b.x+b.width>30||b.y+b.height>30)bad=true;});d.remove();return bad;})}));
  ok(L.n===24&&L.noms===24,'24 figurines, 24 noms',JSON.stringify([L.n,L.noms]));ok(L.old==='🦊🐻🐼🐨🐯🦁🐸🐵🦉🐧🐢🦄🐙🐝🐬🐱','les 16 premières gardent leur ordre (choix et rangs d’avant)');
  ok(!L.geo.length,'chaque dessin tient dans son médaillon',L.geo.join());
  const emo=sel=>page.evaluate(s=>[...document.querySelectorAll(s)].filter(e=>AV339.some(a=>e.textContent.includes(a))).length,sel);
  ok(await page.evaluate(()=>/🐲/.test(avH339('Zoé'))&&/<svg/.test(avH339('Moi'))&&/<svg/.test(avH339('Léa'))),'choix d’avant dessinés ; un emoji inconnu reste affiché');
  // Qui lit ?
  await page.evaluate(()=>sheet339());await w(400);ok(await page.evaluate(()=>$$('.who339g .fig422').length)===3&&!(await emo('.who339g')),'« Qui lit ? » : dessins, aucun animal en couleurs');await shot('qui');
  await page.evaluate(()=>closeModal());
  // Paramètres
  await page.evaluate(()=>openSettings());await w(500);
  await page.evaluate(()=>{$('#pFam339').closest('details').open=true;$('#pFam339 [data-n339="Léa"] [data-avb339]').click();$('#pFam339').scrollIntoView();});await w(300);
  const g=await page.evaluate(()=>{const G=$('#pFam339 [data-n339="Léa"] .avg339'),B=[...G.querySelectorAll('button')],m=$('#mbox').getBoundingClientRect();
   const on=B.filter(b=>b.getAttribute('aria-pressed')==='true');
   return {n:B.length,on:on.map(b=>b.dataset.av339).join(),lab:on[0]&&on[0].getAttribute('aria-label'),min:Math.min(...B.map(b=>Math.min(b.offsetWidth,b.offsetHeight))),out:B.filter(b=>b.getBoundingClientRect().right>m.right-4).length,bg:getComputedStyle(B[0]).backgroundColor,c:getComputedStyle(B[0]).color};});
  ok(g.n===24&&g.on==='🦄'&&g.lab==='Figurine : licorne','24 choix, l’actuel est marqué et nommé',JSON.stringify(g));ok(g.min>=44&&!g.out,'cibles ≥ 44 px, rien ne dépasse');
  ok(g.bg==='rgb(11, 31, 68)'&&g.c==='rgb(212, 175, 124)','marine et doré de l’application');await shot('famille');
  await page.click('#pFam339 [data-n339="Léa"] [data-av339="🛡️"]');await w(300);
  ok(await page.evaluate(()=>FAM339.prof['Léa'].av==='🛡️'&&!!$('#pFam339 [data-n339="Léa"] .avb339 .fig422')),'nouveau personnage choisi et enregistré');
  await page.evaluate(()=>$('#pMode337').scrollIntoView({block:'center'}));await w(200);ok(await page.evaluate(()=>$$('#pMode337 .pic422 svg').length)===3,'modes : pictogrammes dorés');await shot('modes');
  await page.evaluate(()=>closeModal());await w(300);
  // Lectures, défi familial, fiche
  await page.evaluate(async()=>{const c=await newCase('Salon',2);const b=newBook({id:'b0',title:'Livre',author:'A',caseId:c.id,row:1,position:1,pages:100,status:'Lu',readDate:new Date().toISOString().slice(0,10)});await DB.putMany('books',[b]);await load();renderAll();setView('reads');});await w(600);
  ok(await page.evaluate(()=>$$('.rvb339 .fig422').length)===3&&!(await emo('.rv339'))&&!(await emo('#fam345')),'« Mes lectures » et défi familial : dessins');await shot('lectures');
  await page.evaluate(()=>openBook('b0'));await w(800);ok(await page.evaluate(()=>$$('.famb339 .fig422').length)>=2,'fiche : rangée « Famille » dessinée');
  await page.evaluate(()=>{const e=$('.famb339');if(e)e.scrollIntoView({block:'center'});});await w(200);await shot('fiche');await page.evaluate(()=>closeDrawer());
  await page.evaluate(()=>setWho339('Tom'));await w(300);ok(await page.evaluate(()=>/^Lecteur actif : Tom$/.test($('#toast').textContent.trim())),'message sans emoji');
  // assistant du premier lancement
  await page.evaluate(()=>wizard342(true));await w(400);ok(await page.evaluate(()=>$$('#who342 .kb342 .pic422 svg').length)===3,'premier lancement : pictogrammes dorés');await shot('assistant');
  await page.evaluate(()=>document.getElementById('who342')?.remove());
  // noms traduits dans les 4 langues
  if(name==='PC')for(const l of ['en','es','ko','de']){await page.evaluate(l=>localStorage.setItem('scanly_language',l),l);await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db);await w(600);
   const r=await page.evaluate(()=>({l:t339('Figurine : lion'),k:AV339.filter(a=>t339(FIG422[a][0])===FIG422[a][0]).length}));ok(!r.k,'noms traduits ('+l+')',r.l);}
  ok(!T.errors.length,'aucune erreur',T.errors.join(' | '));await T.close();}
 process.exit(failures()?1:0);
})();
