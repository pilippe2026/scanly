// V4.56 : le bouton doré « Carte d'identité » est en haut de la fiche, sous l'auteur, visible sans faire défiler (iPhone, petit iPhone, iPhone couché, iPad, ordinateur).
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const UA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const tel=(width,height,ua=UA)=>({viewport:{width,height},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2,...(ua?{userAgent:ua}:{})}});
async function run(nom,opt,{taille='',sombre=false,defile=false}={}){const T=await start(opt),{page}=T,w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a),ok=(c,l,x)=>check(c,nom+' · '+l,x);
 await T.ctx.addInitScript(([t,s])=>{for(const k of ['scanly_zoomtip29','scanly_cov69_offer','scanly_read327','scanly_a2hs'])localStorage.setItem(k,'1');if(t)localStorage.setItem('scanly_txt336',t);if(s)localStorage.setItem('scanly_mode29','dark');},[taille,sombre]);
 await T.open(APP,600);
 await ev(async()=>{const c=await newCase('Salon',3);await DB.putMany('books',[
  newBook({id:'a',title:'La Quête du temps – Les mémoires imaginaires d’un bibliothécaire',author:'Anne-Charlotte de Montmorency',publisher:'Glénat',year:2008,isbn:'9782723461238',description:'Un long résumé. '.repeat(30),caseId:c.id,row:1,position:1}),
  newBook({id:'s',title:'Sans auteur',caseId:c.id,row:1,position:2}),newBook({id:'u',title:'',unknown:true,caseId:c.id,row:1,position:3})]);await load();renderAll();});
 const etat=()=>ev(()=>{const e=$('#id433');if(!e)return null;const r=e.getBoundingClientRect(),B=$('#dBody'),b=B.getBoundingClientRect(),f=$('#dFoot').getBoundingClientRect(),x=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
  return {n:document.querySelectorAll('#id433').length,haut:!!e.closest('.det-top'),apres:e.previousElementSibling.matches('h2+div'),vu:r.width>0&&r.top>=b.top&&r.bottom<=f.top,touche:!!x&&!!x.closest('#id433'),h:r.height,livre:(()=>{const q=$('#b3v').getBoundingClientRect();return q.top>=b.top-2&&q.bottom<=f.top+2;})(),coupe:e.scrollWidth-e.clientWidth,large:B.scrollWidth-B.clientWidth,y:B.scrollTop};});
 for(const id of ['a','s']){await ev(i=>openBook(i),id);await w(900);if(defile)await ev(()=>$('#id433').scrollIntoView({block:'center'}));const r=await etat();
  ok(r&&r.n===1&&r.haut&&r.apres,'un seul bouton, sous l’auteur ('+id+')',JSON.stringify(r));
  ok(r&&r.vu&&r.touche&&(defile||!r.y),'visible et touchable'+(defile?'':' sans faire défiler')+' ('+id+')',JSON.stringify(r));
  ok(r&&r.h>=44&&r.coupe<=0&&r.large<=0,'44 px au moins, texte entier, pas de débordement ('+id+')',JSON.stringify(r));
  if(!defile)ok(r&&r.livre,'couverture visible à côté, même avec un long résumé ('+id+')',JSON.stringify(r));
  if(OUT)await page.screenshot({path:`${OUT}_${nom.replace(/\W+/g,'_')}_${id}.png`});}
 const c=await ev(()=>{const e=$('#id433'),L=s=>{const [r,g,b]=s.match(/[\d.]+/g).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*b;},t=L(getComputedStyle(e).color);
  return Math.min(...getComputedStyle(e).backgroundImage.match(/rgb\([^)]+\)/g).map(L).map(f=>(Math.max(f,t)+.05)/(Math.min(f,t)+.05)));});ok(c>=4.5,'texte lisible sur le doré',c.toFixed(2));
 await ev(()=>openBook('a'));await w(500);await page.locator('#id433').click();await w(300);ok(await ev(()=>!!$('#carte433 .c433')&&/Quête/.test($('#carte433').innerText)),'le bouton ouvre la carte');await ev(()=>closeModal());await w(200);
 await ev(()=>$('#bEdit327').click());await w(200);ok(await ev(()=>!$('#id433').getClientRects().length),'caché pendant la modification de la fiche');
 await ev(()=>$('#bCancel327').click());await w(400);ok(await ev(()=>$('#id433').getClientRects().length>0),'de retour après « Annuler »');
 await ev(()=>openBook('u'));await w(400);ok(await ev(()=>!$('#id433')),'absent d’un livre à identifier');
 ok(!T.errors.length,'aucune erreur',T.errors.join(' | '));await T.close();}
(async()=>{await Promise.all([run('iPhone',tel(390,844),{sombre:true}),run('petit iPhone',tel(320,568)),run('iPhone couché',tel(844,390))]);
 await Promise.all([run('iPad',tel(820,1180,'')),run('ordinateur',{viewport:{width:1440,height:900}}),run('iPhone très grand texte',tel(390,844),{taille:'2',defile:true})]);process.exit(failures()?1:0);})();
