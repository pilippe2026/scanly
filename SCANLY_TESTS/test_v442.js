// V4.42 : paysage → portrait, le meuble retrouve sa taille (vue déplacée, « Tout voir », autre onglet, fiche ouverte, événement « resize » perdu).
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const IP={viewport:{width:393,height:760},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}};
(async()=>{const T=await start(IP);const {page}=T,w=ms=>page.waitForTimeout(ms);await T.open(APP,300);
 // iOS : « resize » (et l'orientation) parfois perdu ou envoyé trop tôt ; window._perdu bloque les deux
 await page.addInitScript(()=>{for(const [o,ev] of [[window,'resize'],[MediaQueryList.prototype,'change']]){const add=o.addEventListener;o.addEventListener=function(t,f,x){return add.call(this||window,t,t===ev&&typeof f==='function'?function(e){if(!window._perdu)return f.call(this,e);}:f,x);};}});
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_a2hs','1');const c=await newCase('M',6);c.theme='noel';await DB.put('cases',c);localStorage.setItem('scanly_case',c.id);
  const L=[];for(let i=0;i<180;i++)L.push(newBook({title:'Livre '+i,author:'A',caseId:c.id,row:1+Math.floor(i/30),position:i,wU:30}));await DB.putMany('books',L);});
 await page.reload();await page.waitForFunction(()=>document.querySelectorAll('#unit .book').length>=180,null,{timeout:20000});await w(700);
 const v=()=>page.evaluate(()=>({z:VIEW.z,k:VIEW.k,px:VIEW.px,py:VIEW.py,w:Math.round($('#unit').getBoundingClientRect().width),vw:VP.clientWidth,cx:768*VIEW.R-VIEW.px/(VIEW.k*VIEW.z)}));
 const paysage=()=>page.setViewportSize({width:852,height:393}),portrait=()=>page.setViewportSize({width:393,height:760});
 const raz=async()=>{await page.evaluate(()=>applyView('reset'));await w(80);};
 for(const cam of ['front','left']){
  await page.evaluate(c=>{$('#scene').style.transition='none';CAM.view=c;applyCam();},cam);await raz();await w(300);const ref=await v(),bon=async(nom)=>{const a=await v();check(Math.abs(a.w-ref.w)<=2&&Math.abs(a.z-ref.z)<.01,`${cam} : ${nom}`,`${a.w} px (à l’ouverture ${ref.w}), zoom ${a.z.toFixed(3)} / ${ref.z.toFixed(3)}`);};
  const cas={'sans toucher':null,'vue déplacée en paysage':()=>{VIEW.px+=30;applyView();},'« Tout voir » en paysage':()=>applyView('all')};
  for(const perdu of [false,true])for(const [nom,f] of Object.entries(cas)){await raz();await paysage();await w(300);if(f)await page.evaluate(f);await page.evaluate(p=>{window._perdu=p;},perdu);await portrait();await w(500);await page.evaluate(()=>{window._perdu=false;});await bon(nom+(perdu?' (événement perdu)':''));}
  await raz();await paysage();await w(300);await page.evaluate(()=>setView('list'));await portrait();await w(300);await page.evaluate(()=>setView('lib'));await w(800);await bon('écran tourné dans un autre onglet');
  await raz();await paysage();await w(300);await page.evaluate(()=>openBook(books[40].id));await w(700);await portrait();await w(700);await page.evaluate(()=>closeDrawer());await w(700);await bon('écran tourné pendant une fiche');
 }
 // fiche ouverte et fermée sans tourner : la vue choisie revient
 await page.evaluate(()=>{CAM.view='front';applyCam();applyView('reset');zoomAt(2);});await w(300);let a=await v();
 await page.evaluate(()=>openBook(books[40].id));await w(700);await page.evaluate(()=>closeDrawer());await w(700);let b=await v();check(Math.abs(a.z-b.z)<.01&&Math.abs(a.px-b.px)<1&&Math.abs(a.py-b.py)<1,'fiche refermée : zoom et place retrouvés',JSON.stringify([a,b]));
 // vrai zoom : gardé, au même endroit de la pièce
 await page.evaluate(()=>{VIEW.z=4;VIEW.px=60;applyView();});await w(300);a=await v();await paysage();await w(350);b=await v();check(b.z===4&&Math.abs(a.cx-b.cx)<3,'zoom gardé en paysage, même endroit',a.cx.toFixed(0)+' → '+b.cx.toFixed(0));
 await portrait();await w(350);b=await v();check(b.z===4&&Math.abs(a.cx-b.cx)<3,'zoom gardé au retour en portrait',a.cx.toFixed(0)+' → '+b.cx.toFixed(0));
 if(process.env.SHOT){await raz();await paysage();await w(300);await page.evaluate(()=>applyView('all'));await portrait();await w(600);await page.screenshot({path:process.env.SHOT});}
 const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length,'aide à jour',h.join());check(await page.evaluate(()=>+VERSION>=4.42),'version ≥ 4.42');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
