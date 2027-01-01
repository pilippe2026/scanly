// V4.55 : Paramètres sur iPhone. Le thème touché s'ouvre titre visible en haut ; les meubles tiennent dans la largeur ; icône du meuble dorée.
// Et Liste : une ligne cochée reste lisible (contraste ≥ 4,5:1), en sombre et en clair, survolée ou non.
// Safari ne recale pas le défilement quand un thème se referme au-dessus : overflow-anchor:none reproduit ce comportement dans Chromium.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const tel=(width,height)=>({viewport:{width,height},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}});
function faibles(sel){
 const rgb=s=>{const m=s.match(/[\d.]+/g).map(Number);return [m[0],m[1],m[2],m[3]===undefined?1:m[3]];},mix=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1);
 const L=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;});return .2126*f[0]+.7152*f[1]+.0722*f[2];};
 let n=0;const bad=[];
 for(const z of document.querySelectorAll(sel))for(const e of [z,...z.querySelectorAll('*')]){
  if(!e.getClientRects().length||e.disabled||e.closest('[disabled],svg,option'))continue;const s=getComputedStyle(e);if(s.visibility==='hidden')continue;
  if(![...e.childNodes].some(x=>x.nodeType===3&&x.textContent.trim()))continue;
  const C=[];let p=e,img=false,op=1;for(;p;p=p.parentElement){const q=getComputedStyle(p);op*=+q.opacity;if(q.backgroundImage!=='none'){img=true;break;}const c=rgb(q.backgroundColor);if(c[3]>0)C.push(c);if(c[3]===1)break;}
  if(img||!p)continue;let bg=C.pop();while(C.length)bg=mix(C.pop(),bg);const t=rgb(s.color);t[3]*=op;const fg=mix(t,bg),a=L(fg),b=L(bg),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
  n++;if(r<4.5)bad.push((e.id?'#'+e.id:e.tagName+'.'+e.className)+' « '+e.textContent.trim().slice(0,28)+' » '+r.toFixed(2));}
 return {n,bad};}
async function run(nom,opt,taille){const T=await start(opt),{page}=T,w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a),ok=(c,l,x)=>check(c,nom+' · '+l,x);console.log('— '+nom);
 await T.ctx.addInitScript(t=>{for(const k of ['scanly_zoomtip29','scanly_cov69_offer','scanly_a2hs'])localStorage.setItem(k,'1');localStorage.setItem('scanly_mode29','dark');if(t)localStorage.setItem('scanly_txt336',t);},taille||'');
 await T.open(APP,300);
 await ev(async()=>{let c;for(const [n,t] of [['Bibliothèque du salon, mur de gauche','bnf'],['Bureau',null],['Chambre',null],['Couloir',null],['Grenier',null]]){c=await newCase(n,5);c.createdAt=Date.now()+cases.length*1000;c.theme=t&&THEMES[t]?t:Object.keys(THEMES).sort((a,b)=>THEMES[b].name.length-THEMES[a].name.length)[0];await DB.put('cases',c);}
  localStorage.setItem('scanly_case',c.id);await DB.putMany('books',[newBook({title:'Dune',author:'Frank Herbert',caseId:c.id,row:1,position:1})]);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await w(900);
 await page.addStyleTag({content:'*{overflow-anchor:none!important}'});
 const c=await ev(()=>{const g=s=>{const e=document.querySelector(s);return e&&getComputedStyle(e).color;};return [g('#caseBar .ddt .ico'),g('#themeBar .ddt .ico')];});
 ok(c[0]&&c[0]===c[1],'icône du meuble de la même couleur que celle de l’univers',c.join(' / '));
 if(OUT)await page.screenshot({path:`${OUT}_${nom.replace(/\W+/g,'_')}_piece.png`});
 await ev(()=>openSettings());await w(400);
 const cles=await ev(()=>[...document.querySelectorAll('#mbox details.sec29')].map(d=>d.dataset.k)),mauvais=[],large=[];
 for(const k of [...cles,...[...cles].reverse().slice(1)]){ // du haut vers le bas puis l'inverse, chaque fois avec un autre thème déjà ouvert
  await ev(k=>page493(document.querySelector(`#mbox details[data-k="${k}"]`)),k);   // V4.93 : Paramètres ou Ma famille
  await page.locator(`#mbox details[data-k="${k}"]>summary`).click();await w(120);
  const r=await ev(k=>{const d=document.querySelector(`#mbox details[data-k="${k}"]`),m=d.closest('.mbody'),M=m.getBoundingClientRect(),s=d.querySelector('summary').getBoundingClientRect(),fin=m.scrollTop+m.clientHeight>=m.scrollHeight-2;
   return {open:d.open,seul:document.querySelectorAll('#mbox details.sec29[open]').length,y:Math.round(s.top-M.top),vu:s.top>=M.top-1&&s.bottom<=M.bottom+1,fin,deb:[...d.querySelectorAll('*')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>d.getBoundingClientRect().right+1).map(e=>e.id||e.tagName).slice(0,4)};},k);
  if(!(r.open&&r.seul===1&&r.vu&&(r.y<=20||r.fin)))mauvais.push(k+' '+JSON.stringify(r));if(r.deb.length)large.push(k+' : '+r.deb);
  if(OUT&&k==='v97lib')await page.screenshot({path:`${OUT}_${nom.replace(/\W+/g,'_')}_biblio.png`});}
 ok(!mauvais.length,cles.length+' thèmes : titre visible en haut après ouverture, un seul ouvert',mauvais.join(' | '));
 ok(!large.length,'aucun thème ne déborde en largeur',large.join(' | '));
 const premier=cles[0];await page.locator(`#mbox details[data-k="${premier}"]>summary`).click();await w(120);
 ok(await ev(()=>!document.querySelector('#mbox details.sec29[open]')),'un second toucher referme le thème');
 await page.locator('#mbox details[data-k="v97lib"]>summary').click();await w(150);
 const L=await ev(()=>[...document.querySelectorAll('.row455')].map(r=>({nom:r.querySelector('[data-cid]').getBoundingClientRect().width,suppr:r.querySelector('[data-cdel]').getBoundingClientRect().right<=r.closest('details').getBoundingClientRect().right})));
 ok(L.length===5&&L.every(x=>x.nom>=120&&x.suppr),'nom du meuble lisible et ✕ visible',Math.round(Math.min(...L.map(x=>x.nom)))+' px');
 const av=await ev(()=>{const m=document.querySelector('#mbox .mbody');m.scrollTop+=60;return m.scrollTop;}),noms=await ev(()=>cases.map(c=>c.name));
 await ev(()=>document.querySelectorAll('[data-cup]')[2].click());await w(400);
 const ap=await ev(()=>({y:document.querySelector('#mbox .mbody').scrollTop,open:document.querySelector('#mbox details[data-k="v97lib"]').open,n:cases.map(c=>c.name)}));
 ok(ap.open&&Math.abs(ap.y-av)<=2&&ap.n[1]===noms[2],'▲ : le meuble monte et l’écran reste en place',av+' → '+ap.y);
 await ev(()=>{closeModal();setView('list');});await w(500);
 await page.locator('#tlist [data-chk]').first().click();await w(300);
 for(const m of ['dark','light']){await ev(m=>document.documentElement.dataset.mode29=m,m);
  for(const survol of [false,true]){if(survol)await page.locator('#tlist tr.chk').first().hover();else await page.mouse.move(1,1);await w(350);
   const r=await ev(faibles,'#tlist tr.chk');ok(r.n>1&&!r.bad.length,`Liste : ligne cochée lisible (${m}${survol?', survol':''})`,r.n+' textes'+(r.bad.length?' ; '+r.bad.join(' | '):''));
   if(OUT&&!survol)await page.screenshot({path:`${OUT}_${nom.replace(/\W+/g,'_')}_liste_${m}.png`});}}
 // iPhone couché : « Plus » en haut à droite
 if(await page.locator('#hMenu').isVisible()){const b=await page.locator('#hMenu').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2,ouvert=()=>ev(()=>!!document.querySelector('#modal.on .more325')),V=opt.viewport;
  await ev(()=>document.documentElement.dataset.mode29='dark');
  await page.touchscreen.tap(x,y);await w(150);await page.touchscreen.tap(x,y);await w(300);ok(await ouvert(),'« Plus » : un double toucher ne referme pas la fenêtre');
  const c6=await ev(()=>[...document.querySelectorAll('.more325 .sheet29-b')].filter(e=>{const r=e.getBoundingClientRect(),m=e.closest('.mbody').getBoundingClientRect();return r.bottom<=m.bottom+1&&r.right<=innerWidth;}).length);ok(c6===7,'« Plus » : les sept choix visibles sans défiler',c6);
  if(OUT)await page.screenshot({path:OUT+'_plus.png'});
  await w(400);await page.touchscreen.tap(x,y);await w(300);ok(!(await ouvert()),'« Plus » : le ✕ referme ensuite');
  await page.touchscreen.tap(V.width-4,b.y+b.height+5);await w(300);ok(await ouvert(),'« Plus » : toucher au bord de l’écran l’ouvre aussi');await ev(()=>closeModal());}
 ok(await ev(()=>+VERSION>=4.55),'version ≥ 4.55');ok(!(await ev(()=>helpCoverage61().filter(x=>!x.ok).length)),'aide à jour');ok(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
const ECRANS=[['iPhone 393',tel(393,852)],['iPhone SE 320',tel(320,568)],['iPhone couché',tel(852,393)],['iPhone SE couché',tel(667,375)],['iPad',tel(820,1180)],['PC',{viewport:{width:1440,height:900}}]];
// ECRAN=« iPad » : un seul écran (pour lancer les écrans en parallèle)
(async()=>{for(const [n,o] of ECRANS)if(!process.env.ECRAN||process.env.ECRAN===n)await run(n,o);
 console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
