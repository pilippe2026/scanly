// V3.36 « Lisible par tous » : zoom autorisé, tailles en rem + réglage Normal/Grand/Très grand,
// contraste élevé, libellés pour lecteurs d'écran, cibles tactiles de 44 px.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const lum=c=>{const m=c.match(/[\d.]+/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]);};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}],['iPhone SE',{viewport:{width:320,height:640},ctxOpts:{isMobile:true,hasTouch:true}}],['iPad',{viewport:{width:820,height:1180},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);const touch=name!=='PC';
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');});
  await T.open(APP,800);
  if(name==='iPhone'){check(await page.evaluate(()=>VERSION>='3.36'),'version ≥ 3.36');
   const vp=await page.evaluate(()=>document.querySelector('meta[name=viewport]').content);
   check(!/user-scalable\s*=\s*no|maximum-scale\s*=\s*1\b/.test(vp),'zoom de la page autorisé',vp);}
  await page.evaluate(async()=>{const c=await newCase('Salon',2);curCase=c.id;const L=[];
   for(let i=0;i<5;i++)L.push(newBook({title:'Livre '+i,author:'Auteur '+i,caseId:c.id,row:1,position:i+1}));
   books.push(...L);await DB.putMany('books',L);renderAll();});await w(300);
  // 1. Tailles en rem
  const fs=()=>page.evaluate(()=>({html:parseFloat(getComputedStyle(document.documentElement).fontSize),body:parseFloat(getComputedStyle(document.body).fontSize),
    hint:(()=>{const e=document.createElement('div');e.className='hint';document.body.appendChild(e);const v=parseFloat(getComputedStyle(e).fontSize);e.remove();return v;})(),
    spine:(()=>{const e=$('#unit .book .st');return e?parseFloat(getComputedStyle(e).fontSize):0;})()}));
  const n0=await fs();
  check(n0.html===16&&n0.body===14&&n0.hint===12,'taille Normale identique à avant (corps 14 px, aide 12 px)',JSON.stringify(n0));
  // 2. Réglage dans les Paramètres
  await page.evaluate(()=>settings51('#pTxt336'));await w(500);
  const s=await page.evaluate(()=>({in:!!$('#mbox details.sec97[data-k="v97look"] #pTxt336'),hc:!!$('#mbox #pHc336'),btn:$$('#pTxt336 [data-txt336]').map(b=>b.textContent).join('|')}));
  check(s.in&&s.hc&&s.btn==='Normal|Grand|Très grand','Paramètres › Apparence : Taille du texte + Contraste',JSON.stringify(s));
  await page.click('#pTxt336 [data-txt336="2"]');await w(300);
  const n2=await fs();
  check(await page.evaluate(()=>document.documentElement.classList.contains('ts336-2')&&localStorage.getItem('scanly_txt336')==='2'&&$('#pTxt336 [data-txt336="2"]').getAttribute('aria-checked')==='true'),'« Très grand » appliqué et mémorisé');
  check(Math.abs(n2.html-20.8)<.1&&Math.abs(n2.hint-15.6)<.1&&n2.spine===n0.spine,'Très grand : texte ×1,3, tranches du meuble 3D inchangées',JSON.stringify(n2));
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_reglages.png'});
  await page.evaluate(()=>closeModal());await w(300);
  const ov=await page.evaluate(()=>{const hd=$('header');const tb=$('#tabs29');return {head:hd.scrollWidth-hd.clientWidth,tabs:tb&&tb.offsetParent?tb.scrollWidth-tb.clientWidth:0,doc:document.documentElement.scrollWidth-innerWidth};});
  check(ov.head<=1&&ov.tabs<=1&&ov.doc<=1,'Très grand : en-tête, onglets et page sans débordement',JSON.stringify(ov));
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_piece_tg.png'});
  await page.evaluate(()=>openBook(books[0].id));await w(700);
  if(OUT)await page.screenshot({path:OUT+'_'+name+'_fiche_tg.png'});
  const fo=await page.evaluate(()=>{const d=$('#drawer');return d.scrollWidth-d.clientWidth;});
  check(fo<=1,'Très grand : fiche sans débordement horizontal',String(fo));
  await page.evaluate(()=>{try{closeDrawer()}catch(e){$('#dClose')?.click()}});await w(300);
  // Rechargement : réglage appliqué dès le départ
  await page.reload();await w(1200);
  check(await page.evaluate(()=>document.documentElement.classList.contains('ts336-2')),'réglage conservé au redémarrage');
  await page.evaluate(()=>TXT336.set('0'));await w(200);
  // 3. Contraste élevé
  for(const mode of ['light','dark']){
   await page.evaluate(m=>{MODE29.set(m);HC336.set('off');},mode);await w(150);
   await page.evaluate(()=>settings51('#pHc336'));await w(400);
   const c0=await page.evaluate(()=>{const h=$('#mbox .lis336 .hint');let bg=h,c='';while(bg&&(c=getComputedStyle(bg).backgroundColor)&&/rgba\(0, 0, 0, 0\)|transparent/.test(c))bg=bg.parentElement;return {fg:getComputedStyle(h).color,bg:c};});
   await page.click('#pHc336 [data-hc336="on"]');await w(200);
   const c1=await page.evaluate(()=>{const h=$('#mbox .lis336 .hint');let bg=h,c='';while(bg&&(c=getComputedStyle(bg).backgroundColor)&&/rgba\(0, 0, 0, 0\)|transparent/.test(c))bg=bg.parentElement;return {fg:getComputedStyle(h).color,bg:c,on:document.documentElement.classList.contains('hc336')};});
   const r0=ratio(c0.fg,c0.bg),r1=ratio(c1.fg,c1.bg);
   check(c1.on&&r1>=7&&r1>r0,'contraste élevé ('+mode+') : texte d’aide ≥ 7:1 (était '+r0.toFixed(1)+')',r1.toFixed(2)+' '+JSON.stringify(c1));
   if(OUT&&name==='iPhone')await page.screenshot({path:OUT+'_'+name+'_contraste_'+mode+'.png'});
   await page.evaluate(()=>closeModal());await w(200);}
  await page.evaluate(()=>{HC336.set('auto');MODE29.set('light');});
  await page.emulateMedia({contrast:'more'}).catch(()=>{});await w(200);
  check(await page.evaluate(()=>document.documentElement.classList.contains('hc336')),'« Automatique » suit « Augmenter le contraste » de l’appareil');
  await page.emulateMedia({contrast:'no-preference'}).catch(()=>{});await w(200);
  check(await page.evaluate(()=>!document.documentElement.classList.contains('hc336')),'… et revient en contraste standard');
  // 4. Libellés pour lecteurs d'écran + 5. cibles tactiles (vues principales, fiche, paramètres)
  const audit=()=>page.evaluate(touch=>{const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;};
   const L=[...document.querySelectorAll('button,[role=button],summary')].filter(e=>vis(e)&&!e.closest('#unit,#splash83')&&!e.matches('#grab53,.tap78'));
   const name=e=>(e.getAttribute('aria-label')||'').trim()||(e.textContent||'').replace(/\s+/g,' ').trim();
   const mute=L.filter(e=>!/[A-Za-zÀ-ÿ0-9]{2}/.test(name(e))).map(e=>(e.id||e.className||e.tagName)+':'+e.textContent.trim().slice(0,4));
   const small=touch?L.filter(e=>e.getBoundingClientRect().height<43.5).map(e=>(e.id||e.className||e.tagName)+':'+e.textContent.trim().slice(0,12)+':'+Math.round(e.getBoundingClientRect().height)):[];
   const inp=touch?[...document.querySelectorAll('input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=color]):not([type=file]),select,textarea')].filter(vis).filter(e=>parseFloat(getComputedStyle(e).fontSize)<16).map(e=>e.id||e.className):[];
   return {n:L.length,mute,small,inp};},touch);
  const scr=[['pièce',async()=>{}],['fiche',async()=>{await page.evaluate(()=>openBook(books[1].id));await w(700);}],
   ['paramètres',async()=>{await page.evaluate(()=>{try{closeDrawer()}catch(e){}});await page.evaluate(()=>settings51('#pTxt336'));await w(500);}],
   ['liste',async()=>{await page.evaluate(()=>{closeModal();setView('list')});await w(400);}]];
  for(const [sn,go] of scr){await go();await w(400);const a=await audit();
   check(a.mute.length===0,'« '+sn+' » : chaque bouton a un libellé lisible ('+a.n+' boutons)',a.mute.join(' | '));
   if(touch){check(a.small.length===0,'« '+sn+' » : boutons de 44 px minimum',a.small.join(' | '));
    check(a.inp.length===0,'« '+sn+' » : champs à 16 px minimum (pas de zoom automatique iOS)',a.inp.join(' | '));}}
  check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
 process.exit(failures()?1:0);})();
