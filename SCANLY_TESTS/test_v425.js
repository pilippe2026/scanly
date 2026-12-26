// V4.25 : moins de boutons : barres de la pièce 3D qui s'effacent (téléphone), mode enfant allégé, écrans vides avec une seule action.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const IPH={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}},PC={viewport:{width:1440,height:900}};
const init=T=>T.ctx.addInitScript(()=>{for(const k of ['scanly_zoomtip29','scanly_cov69_offer','scanly_read327'])localStorage.setItem(k,'1');});
const seed=async()=>{const c=await newCase('Salon',3),L=[];for(let i=0;i<12;i++)L.push(newBook({id:'b'+i,title:'Livre '+i,author:'Auteur '+i%4,series:i<4?'Saga':'',volume:i<4?String(i+1):'',caseId:c.id,row:1+i%3,position:i,pages:100,unknown:i===11}));
  await DB.putMany('books',L);await load();curCase=c.id;renderAll();};
const visF=s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').length;
async function run(name,opt){
  const phone=name==='iPhone',ok=(c,l,x)=>check(c,name+' · '+l,x);
  const T=await start({...opt,bars:true});await init(T);const {page}=T,ev=(f,a)=>page.evaluate(f,a),w=ms=>page.waitForTimeout(ms),vis=s=>ev(visF,s),shot=async n=>{if(OUT)await page.screenshot({path:`${OUT}_${name}_${n}.png`});};
  await T.open(APP,800);ok(await ev(()=>+VERSION>=4.25),'version ≥ 4.25');
  // 1. écrans vides : un dessin et au plus un bouton
  for(const [v,n] of [['cat',1],['list',1],['series',1],['reads',1],['dash',1],['sug',1],['wish',1],['review',0]]){
    await ev(v=>setView(v),v);await w(250);
    const r={art:await vis(`#v-${v} .vide425 svg`),b:await vis(`#v-${v} button,#v-${v} input,#v-${v} select`),zero:await vis(`#v-${v} .stat`)};
    ok(r.art===1&&r.b===n&&!r.zero,'vide '+v+' : dessin, '+n+' bouton, aucune case à zéro',JSON.stringify(r));}
  ok(!(await vis('#filtersOpen19')),'bibliothèque vide : pas de bouton Filtres');
  await ev(()=>setView('cat'));await page.click('#v-cat [data-v425=add]');await w(300);ok(await vis('#mbox .sheet29-b')>0,'« Ajouter un livre » ouvre Ajouter');await ev(()=>closeModal());
  await ev(()=>setView('wish'));await page.click('[data-v425=wish]');await w(300);ok(await ev(()=>!!document.querySelector('#modal.on,#drawer.on')),'« Ajouter un souhait » ouvre le formulaire');await ev(()=>{closeModal();try{closeDrawer();}catch(e){}});
  await ev(()=>openLoans29());await w(200);ok(await vis('#loans413 .vide425 #libNew413')===1&&await vis('#loans413 button')===1,'prêts vides : une action');await ev(()=>closeModal());
  // 2. filtre trop étroit
  await ev(seed);await w(500);await ev(()=>{F.q='zzzz';$('#q').value='zzzz';setView('cat');renderAll();});await w(400);
  ok(await vis('#grid [data-v425=clear]')===1,'recherche sans résultat : « Tout afficher »');await shot('filtre');await page.click('#grid [data-v425=clear]');await w(400);ok(await vis('#grid .bk')===12,'… remet les 12 livres');
  ok(await ev(()=>{setView('dash');return ![...$$('#v-dash .stat span')].some(e=>/prêts en cours/.test(e.textContent));}),'tableau de bord : pas de « 0 prêts »');
  ok(await ev(()=>{setView('wish');return $('#v-wish').classList.contains('nul425');}),'souhaits vides avec des livres');
  // 3. barres de la pièce
  const op=()=>ev(()=>['#caseBar','#themeBar','#camBar'].map(s=>+getComputedStyle($(s)).opacity).join());
  await ev(()=>{BARS425.D=900;setView('lib');});await w(300);ok(await op()==='1,1,1','barres visibles en arrivant dans la pièce');await w(1600);
  if(phone){ok(await op()==='0,0,0','elles s’effacent');await shot('efface');
    ok(await ev(()=>{const r=$('#caseBar').getBoundingClientRect();return !document.elementFromPoint(r.x+20,r.y+20).closest('#caseBar');}),'effacées : on ne peut pas appuyer dessus');
    const p=await ev(()=>{const r=$('#caseBar .ddt').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];});
    await page.touchscreen.tap(...p);await w(100);ok(await ev(()=>!document.documentElement.classList.contains('fade425')&&!$('#caseBar .ddw.open')),'toucher la pièce les ramène sans ouvrir de menu');
    await w(500);await ev(()=>{try{closeDrawer();}catch(e){}BARS425.show();});await w(450);await page.touchscreen.tap(...p);await w(300);ok(await ev(()=>!!$('#caseBar .ddw.open')),'le toucher suivant ouvre le menu');
    await w(1800);ok(/^1,/.test(await op()),'menu ouvert : elles restent');
    await ev(()=>{$$('.ddw.open').forEach(x=>x.classList.remove('open'));CAM.sel=true;renderRoom();});await w(2200);ok(await op()==='1,1,1','sélection : elles restent');await ev(()=>{CAM.sel=false;renderRoom();});
    await w(3200);ok(await op()==='0,0,0','… puis s’effacent à nouveau');
    await ev(()=>renderRoom());await w(200);ok(await op()==='0,0,0','une mise à jour en arrière-plan ne les ramène pas');
    await page.click('#tabs29 [data-tab=lib]');await w(500);ok(await op()==='1,1,1','l’onglet Bibliothèque les ramène');
    await ev(()=>openSettings());await w(500);await ev(()=>{const e=$('#pBars425');e.closest('details').open=true;e.scrollIntoView({block:'center'});});await w(200);await shot('reglage');
    await page.click('#pBars425 [data-bars425=on]');ok(await ev(()=>localStorage.getItem('scanly_bars425')==='on'&&$('#pBars425 [data-bars425=on]').getAttribute('aria-checked')==='true'),'réglage « Toujours visibles »');
    await ev(()=>closeModal());await w(2200);ok(await op()==='1,1,1','… elles ne s’effacent plus');
  }else ok(await op()==='1,1,1','ordinateur : elles ne s’effacent jamais');
  // 4. mode enfant
  await ev(async()=>{await setPin337('1234');MODE337.set('kid');MODE337.until=0;renderAll();setView('lib');});await w(400);
  ok(!(await vis('#tabs29 [data-tab=loan],#viewSeg [data-n355=loan],#filtersOpen19,#camBar .out425,#zoomLbl,#camBar [data-z="1"]')),'enfant : ni prêts, ni filtres, ni outils, ni zoom');ok(await vis('#bUndo')===1&&await vis('#themeBar .ddt')===1&&await vis('#caseBar .ddt')===1,'… ↶, ambiance et meuble restent');await shot('enfant');
  await ev(()=>$('#caseBar .ddw').classList.add('open'));ok(!(await vis('#caseBar [data-case=__add],#caseBar [data-rows],#caseBar [data-shelves21],#caseBar [data-sel21]')),'menu Meuble : choisir seulement');await ev(()=>$('#caseBar .ddw').classList.remove('open'));
  await ev(()=>setView('list'));await w(300);ok(!(await vis('#tlist input,#listBar input'))&&await vis('#tlist tr[data-id]')===12,'liste sans cases à cocher');
  for(const id of ['b0','b11']){await ev(i=>openBook(i),id);await w(700);ok(await ev(()=>$('#drawer').classList.contains('rd327'))&&!(await vis('#bEdit327,#bSave,#bDel,#tap78')),'fiche '+(id==='b11'?'à identifier ':'')+'en lecture seule');}
  ok(await vis('#rd327 button')>0,'… « Je commence » reste');await shot('enfant_fiche');await ev(()=>closeDrawer());await w(300);
  await ev(()=>openLoans29());await w(200);ok(await vis('#pin337')===1&&!(await vis('#loans413')),'prêts atteints quand même : code parent');await page.fill('#pinIn337','1234');await page.click('#pin337 [data-p337="1"]');await w(400);ok(await vis('#loans413')===1,'… bon code : ils s’ouvrent');await ev(()=>{closeModal();MODE337.until=0;});
  await ev(()=>{F.status='Lu';$('#fStatus').value='Lu';setView('cat');renderAll();});await w(300);ok(await vis('#filtersOpen19')===1&&/Tout afficher/.test(await page.textContent('#filtersOpen19')),'filtre posé : « Tout afficher ✕ »');
  await page.click('#filtersOpen19');await w(400);ok(await vis('#grid .bk')===12&&!(await vis('#filtersOpen19,#modal.on')),'… le retire et disparaît');
  await ev(()=>MODE337.set('full'));await w(200);await ev(()=>{renderAll();setView('lib');});await w(300);ok(await vis('#filtersOpen19')===1&&/Filtres/.test(await page.textContent('#filtersOpen19'))&&await vis('#camBar .out425')===1,'mode complet : tout revient');
  // 5. aide et langues
  ok(await ev(()=>themes51().some(t=>t.topics.some(p=>p.k425))),'aide « Moins de boutons »');
  if(!phone)for(const l of ['en','es','ko','de']){await ev(l=>localStorage.setItem('scanly_language',l),l);await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db);await w(500);
    const m=await ev(()=>[...Object.values(VIDE425),...Object.values(ACT425),...BARS425.L.map(x=>x[1]),'Rien à vérifier','Aucun prêt ni emprunt','Boutons de la pièce 3D'].filter(s=>t425(s)===s));ok(!m.length,'textes traduits ('+l+')',m.join());}
  ok(!T.errors.length,'aucune erreur',T.errors.join(' | '));await T.close();
}
(async()=>{await Promise.all([run('iPhone',IPH),run('PC',PC)]);process.exit(failures()?1:0);})();
