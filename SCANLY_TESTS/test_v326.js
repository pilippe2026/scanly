// V3.26 : messages et accueil — gestionnaire de messages unique, accueil du premier lancement, étoiles vides, libellés Meuble / Ambiance,
// vouvoiement, tableau de bord régulier, cibles tactiles de 44 px. iPhone (portrait + paysage), iPad, PC.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const PH={viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2},safe:{top:47,bottom:34}};
async function seed(page,n=6,price=0){await page.evaluate(async([n,price])=>{const c=await newCase('Salon',3);curCase=c.id;const L=[];for(let i=1;i<=n;i++)L.push(newBook({id:'B'+i,title:'Livre '+i,author:'Auteur '+i,caseId:c.id,row:1,position:i,rating:i===1?4:0,price:price||undefined}));books.push(...L);await DB.putMany('books',L);renderAll();},[n,price]);await page.waitForTimeout(600);}
(async()=>{
 for(const [name,opt] of [['iPhone',PH],['iPhone paysage',{viewport:{width:852,height:393},ctxOpts:{isMobile:true,hasTouch:true}}],['iPad',{viewport:{width:820,height:1180},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,800);
  check(await page.evaluate(()=>VERSION>='3.26'),'version ≥ 3.26');
  // 1. premier lancement
  const W=await page.evaluate(()=>{const w=$('#welcome'),r=w.getBoundingClientRect(),h=w.querySelector('h2').getBoundingClientRect(),vh=innerHeight;
    const hit=document.elementFromPoint(h.left+h.width/2,h.top+h.height/2);
    const cards=[...w.querySelectorAll('.wcard')].map(c=>{const q=c.getBoundingClientRect();return q.bottom<=Math.min(r.bottom,vh)+1&&q.top>=0;});
    return {on:w.classList.contains('on'),cls:document.documentElement.classList.contains('empty326'),bars:['#caseBar','#themeBar','#camBar'].map(s=>getComputedStyle($(s)).display),titleFree:!!hit&&w.contains(hit),cards,key:!!document.querySelector('#wkey326:not([hidden])'),txt:w.innerText};});
  check(W.on&&W.cls&&W.bars.every(d=>d==='none'),'bibliothèque vide : accueil seul (barres Meuble / Ambiance / outils masquées)',W.bars.join(','));
  check(W.titleFree,'titre de l’accueil visible (rien par-dessus)');
  check(W.cards.length===4&&W.cards.every(Boolean)||name==='iPhone paysage'&&W.cards.length===4,'les 4 choix de l’accueil entiers à l’écran (V3.44 : code-barres en tête)',JSON.stringify(W.cards));
  check(!W.key,'V3.44 : plus de rappel de clé dans l’accueil (clé demandée à la photo d’étagère)');
  check(!/\b(tes|ton|ta|tu)\b/i.test(W.txt),'accueil au vouvoiement');
  check(!(await page.evaluate(()=>$('#toast.on')?.textContent||'')).includes('Bienvenue'),'pas de message « Bienvenue » par-dessus l’accueil');
  await seed(page,6,0);
  const L=await page.evaluate(()=>({empty:document.documentElement.classList.contains('empty326'),cb:$('#caseBar').innerText.replace(/\s+/g,' '),tb:$('#themeBar .ddt').innerText.replace(/\s+/g,' ')}));
  check(!L.empty&&/Meuble\s?:\s*Salon/.test(L.cb)&&/Ambiance\s?:/.test(L.tb)||(name==='iPhone paysage'&&/Salon/.test(L.cb)),'libellés « Meuble : Salon » / « Ambiance : … »',L.cb+' | '+L.tb);
  // 2. gestionnaire : carte de proposition jamais sur une fiche ni pendant la saisie
  await page.evaluate(()=>{const d=document.createElement('div');d.id='nud325t';d.textContent='proposition test';nudge326(d);});await page.waitForTimeout(900);
  check(await page.evaluate(()=>!$('#nud325t').hidden),'écran libre : la proposition s’affiche');
  await page.evaluate(()=>openBook('B2'));await page.waitForTimeout(1000);
  check(await page.evaluate(()=>$('#nud325t').hidden),'fiche ouverte : la proposition est masquée');
  await page.evaluate(()=>tip326('Astuce test 325',3000));await page.waitForTimeout(1200);
  check(!(await page.evaluate(()=>$('#toast.on')?.textContent||'')).includes('Astuce test 325'),'fiche ouverte : l’astuce attend');
  // 3. étoiles
  const S=await page.evaluate(()=>({t:[...document.querySelectorAll('#bStars b')].map(b=>b.textContent).join(''),nr:!$('#bStars .nr326').hidden}));
  check(S.t==='☆☆☆☆☆'&&S.nr,'livre sans note : étoiles vides en contour + « Pas encore noté »',S.t);
  await page.evaluate(()=>$('#bStars b[data-r="3"]').click());
  const S2=await page.evaluate(()=>({t:[...document.querySelectorAll('#bStars b')].map(b=>b.textContent).join(''),nr:$('#bStars .nr326').hidden}));
  check(S2.t==='★★★☆☆'&&S2.nr,'toucher la 3e étoile : ★★★☆☆, mention masquée',S2.t);
  if(opt.ctxOpts&&opt.ctxOpts.hasTouch){const x=await page.evaluate(()=>{const r=$('#dClose').getBoundingClientRect();return [r.width,r.height];});check(x[0]>=44&&x[1]>=44,'✕ de la fiche ≥ 44 px',x.join('×'));}
  // saisie au clavier : la proposition reste cachée même fiche fermée
  await page.evaluate(()=>closeDrawer());await page.waitForTimeout(400);
  await page.evaluate(()=>{const i=document.createElement('input');i.id='in325';document.body.appendChild(i);i.focus();});await page.waitForTimeout(900);
  check(await page.evaluate(()=>$('#nud325t').hidden),'saisie au clavier : la proposition reste masquée');
  await page.evaluate(()=>{$('#in325').blur();$('#in325').remove();});await page.waitForTimeout(1000);
  const tp=await page.evaluate(()=>$('#toast.on')?.textContent||'');
  check(tp.includes('Astuce test 325')&&await page.evaluate(()=>$('#nud325t').hidden),'écran libre : l’astuce passe d’abord, une seule chose à la fois',tp);
  await page.waitForTimeout(5200);
  check(await page.evaluate(()=>!$('#nud325t').hidden&&!$('#toast.on')),'puis la proposition revient');
  await page.evaluate(()=>$('#nud325t').remove());
  // 4. cibles tactiles de la pièce
  if(opt.ctxOpts&&opt.ctxOpts.hasTouch){const z=await page.evaluate(()=>['#bUndo','#bRedo','#camBar [data-z="-1"]'].map(s=>{const e=$(s);if(!e||!e.offsetParent)return null;const r=e.getBoundingClientRect();return Math.min(r.width,r.height);}).filter(v=>v!==null));
    check(z.every(v=>v>=44),'↶ ↷ − : au moins 44 px',z.join(','));}
  // 5. tableau de bord
  await page.evaluate(()=>{if(typeof setView==='function')setView('dash');else $('#viewSeg [data-v="dash"]')?.click();});await page.waitForTimeout(900);
  const D=await page.evaluate(()=>{const st=[...document.querySelectorAll('#v-dash .stat')].map(s=>s.getBoundingClientRect());return {val:/valeur estimée/.test($('#v-dash .stats').innerText),w:[...new Set(st.map(r=>Math.round(r.width)))],h:[...new Set(st.map(r=>Math.round(r.height)))]};});
  check(D.val,'aucun prix connu : valeur estimée quand même (V4.67)');
  check(D.w.length===1,'tuiles du tableau de bord de même largeur',D.w.join(','));
  await page.evaluate(async()=>{books.forEach(b=>b.price=12);renderDash();});
  check(await page.evaluate(()=>/valeur estimée/.test($('#v-dash .stats').innerText)),'avec des prix : tuile « valeur estimée » affichée');
  // 6. aide
  const H=await page.evaluate(()=>themes51().flatMap(t=>t.topics).filter(p=>(p.v||[]).includes('3.26')).map(p=>p.t));
  check(H.length>=2,'aide : sujets qui expliquent la V3.26',H.join(' | '));
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
  await T.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon');process.exit(failures()?1:0);
})();
