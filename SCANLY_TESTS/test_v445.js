// V4.45 : « Montrer mon étagère » — bouton doré de la pièce, image signée (carrée, story), contenu, partage, cas limites.
const {start,check,failures}=require('./harness');const fs=require('fs');const APP=process.argv[2],OUT=process.argv[3]||'';
const M=(w,h,d=2)=>({viewport:{width:w,height:h},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:d}});
async function run(name,opt,complet){
  const ok=(c,l,x)=>check(c,name+' · '+l,x),T=await start(opt),{page}=T,ev=(f,a)=>page.evaluate(f,a),w=ms=>page.waitForTimeout(ms),shot=async n=>{if(OUT)await page.screenshot({path:`${OUT}_${name}_${n}.png`});};
  await T.ctx.addInitScript(()=>{for(const k of ['scanly_zoomtip29','scanly_cov69_offer','scanly_read327'])localStorage.setItem(k,'1');delete window.showSaveFilePicker;});
  await T.open(APP,500);ok(await ev(()=>+VERSION>=4.45),'version ≥ 4.45');
  ok(await ev(()=>!document.querySelector('#bMontrer445').offsetWidth),'bibliothèque vide : pas de bouton');
  await ev(async()=>{const c=await newCase('Chambre de Léo',4),d=await newCase('Bureau',2),L=[];
    const sp=(i,W=140,H=1400)=>{const v=document.createElement('canvas');v.width=W;v.height=H;const g=v.getContext('2d');g.fillStyle=`hsl(${i*37%360} 60% 45%)`;g.fillRect(0,0,W,H);g.fillStyle='#fff';for(let y=20;y<H;y+=40)g.fillRect(10,y,W-20,12);return v.toDataURL('image/jpeg',.9);};
    for(let i=0;i<36;i++)L.push(newBook({id:'a'+i,title:'Titre numéro '+i,author:'Prénom Auteur'+i,caseId:c.id,row:i<30?1:3,position:i,spineImg:i%2?sp(i):undefined,loanTo:i===4?'Bob Dupont':undefined,status:i===4?'Prêté':'À lire',faceOut:i===33,volume:i===31?4:undefined,series:i===31?'Une série':undefined,gapAfter:i===2?40:undefined}));
    L.push(newBook({id:'w',title:'Livre souhaité',wish:true,caseId:c.id,row:1,position:99}),newBook({id:'seul',title:'Seul au monde',author:'X',caseId:d.id,row:1,position:1}));
    await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);await load();curCase=c.id;renderAll();setView('lib');renderRoom(true);});await w(900);
  // le bouton
  const b=await ev(()=>{const e=$('#bMontrer445'),r=e.getBoundingClientRect(),c=$('#camBar').getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return {w:r.width,h:r.height,in:r.left>=0&&r.right<=innerWidth&&c.left>=0&&c.right<=innerWidth,top:!!h&&e.contains(h),sous:[...document.querySelectorAll('#caseBar,#themeBar')].some(z=>{const q=z.getBoundingClientRect();return q.right>c.left&&q.left<c.right&&q.bottom>c.top&&q.top<c.bottom;}),ligne:[...document.querySelectorAll('#camBar>button,#camBar>.ddw')].filter(z=>z.offsetWidth).every(z=>Math.abs((z.getBoundingClientRect().top+z.getBoundingClientRect().bottom)-(r.top+r.bottom))<4)};});
  ok(b.in&&b.top&&!b.sous&&b.ligne&&b.w>=(opt.ctxOpts?44:36)&&b.h>=(opt.ctxOpts?44:30),'bouton visible, entier, dans la barre',JSON.stringify(b));ok(await ev(()=>document.querySelectorAll('#camBar [data-act=shot]').length)===1,'un seul bouton d’image');await shot('piece');
  // la fenêtre
  await ev(()=>{window.DIT=[];const f=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s){DIT.push(String(s));return f.apply(this,arguments);};
    window.SRC=[];const d=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i){if(i.naturalHeight)SRC.push(i.naturalHeight);return d.apply(this,arguments);};});
  const pret=()=>page.waitForFunction(()=>M445.file&&$('#img445')&&$('#img445').complete,null,{timeout:20000}),refaire=async f=>{await ev(()=>{DIT=[];SRC=[];M445.file=null;});await f();await pret();await w(50);return ev(()=>DIT.join('|'));};
  await (opt.ctxOpts?page.tap('#bMontrer445'):page.click('#bMontrer445'));await pret();await w(300);await shot('fenetre');
  const dim=()=>ev(async()=>{await $('#img445').decode();return $('#img445').naturalWidth+'x'+$('#img445').naturalHeight;});ok(await dim()==='2160x2160','carrée 2160');
  let d=await ev(()=>DIT.join('|'));ok(/Chambre de Léo/.test(d)&&/36 livres/.test(d)&&/une identité/.test(d)&&/Libra\|/.test(d),'nom, nombre et signature LibraID');ok(!/Bob|Dupont|souhaité|PRÊTÉ/.test(d),'ni prêt ni souhait sur l’image');
  ok(await ev(()=>SRC.filter(h=>h===1400||h>=700).length)>=18,'tranches entières, pas les vignettes',String(await ev(()=>SRC.filter(h=>h!==1400).join())));
  ok(await ev(()=>{const m=$('#mbox');return m.scrollWidth<=m.clientWidth+1;}),'fenêtre sans débordement');if(opt.viewport.height>600)ok(await ev(()=>{const r=$('#go445').getBoundingClientRect();return r.bottom<=innerHeight&&r.top>0;}),'bouton d’envoi visible sans défiler');
  const save=async n=>{if(OUT)fs.writeFileSync(`${OUT}_${name}_${n}.jpg`,Buffer.from(await ev(async()=>[...new Uint8Array(await M445.file.arrayBuffer())])));};await save('carree');
  if(complet){
    d=await refaire(()=>page.click('#nom445'));ok(!/Léo|36 livres/.test(d)&&/une identité/.test(d),'nom du meuble retiré');
    d=await refaire(()=>page.click('[data-f445="1"]'));ok(await dim()==='1620x2880','story');await save('story');
    await refaire(()=>page.click('#nom445'));
    d=await refaire(()=>page.selectOption('#row445','3'));ok(/6 livres/.test(d),'une seule étagère');await save('etagere3');
    d=await refaire(()=>page.click('#pho445'));ok(/Titre numéro 31|Une série/.test(d)&&await ev(()=>!SRC.includes(1400)),'tranches dessinées');
    d=await refaire(()=>page.selectOption('#cas445',{label:'Bureau'}));ok(/Seul au monde/.test(d)&&/1 livre(\||$)/.test(d)&&await ev(()=>$('#row445').hidden),'meuble d’un seul livre');await save('seul');
    d=await refaire(()=>page.selectOption('#cas445',{label:'Toute la bibliothèque'}));ok(/37 livres/.test(d)&&/Ma bibliothèque/.test(d),'toute la bibliothèque');
    // ordre gardé quand l'étagère continue sur la planche suivante
    const o=await ev(()=>{const B=rangs445(cases.find(c=>c.name==='Chambre de Léo').id)[0].bs,R=[{row:1,bs:[0,1,2,3].flatMap(n=>B.map(b=>({...b,id:b.id+n})))}],p=planches445(R,2060,1800,false);return {n:p.L.length,ordre:p.L.flat().map(b=>b.id).join()===R.flatMap(r=>r.bs).map(b=>b.id).join()};});ok(o.ordre&&o.n>2,'longue étagère coupée, ordre gardé',JSON.stringify(o));
    // partage : appelé tout de suite au toucher
    await ev(()=>{Object.defineProperty(navigator,'canShare',{value:()=>true,configurable:true});Object.defineProperty(navigator,'share',{value:async o=>{window.ENV=o.files[0].name+o.files[0].type;},configurable:true});});await page.click('#go445');ok(/^libraid_etagere_[\d-]+\.jpgimage\/jpeg$/.test(await ev(()=>window.ENV)),'feuille de partage',await ev(()=>window.ENV));
    // fenêtre refermée pendant le dessin
    await ev(async()=>{openMontrer445();closeModal();$('#mbox').innerHTML='';await new Promise(r=>setTimeout(r,1500));});
    // mode enfant, moins de 15 ans
    ok(await ev(()=>{MODE337.set('kid');const r=getComputedStyle($('#bMontrer445')).display==='none';openMontrer445();const m=!$('#mont445');MODE337.set('full');return r&&m;}),'mode enfant : rien à partager');
    ok(await ev(()=>{localStorage.setItem('scanly_age340','child');const h=document.documentElement;h.classList.add('noc340');const r=getComputedStyle($('#bMontrer445')).display==='none';openMontrer445();const m=!$('#mont445');h.classList.remove('noc340');localStorage.setItem('scanly_age340','adult');return r&&m;}),'moins de 15 ans sans accord : rien à partager');
    ok(await ev(()=>themes51().some(x=>x.topics.some(p=>p.k445))&&/Montrer/.test(steps41().map(s=>s.x).join())),'aide et visite');
    // grands caractères
    await ev(()=>{closeModal();document.documentElement.style.fontSize='130%';});await w(200);ok(await ev(()=>{const c=$('#camBar').getBoundingClientRect();return c.left>=0&&c.right<=innerWidth&&c.height<80;}),'grands caractères : barre entière',await ev(()=>JSON.stringify($('#camBar').getBoundingClientRect())));await shot('grand');
  }
  if(name==='PC')for(const l of ['en','es','ko','de']){await ev(l=>localStorage.setItem('scanly_language',l),l);await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db&&books.length);await w(500);
    const src=fs.readFileSync(APP+'/js/147_v445.js','utf8'),K=[...src.matchAll(/(?:t445|e445|seg|chk)\((?:'[a-z0-9]+', M445\.\w+, |(?:true|false), )?'([^']+)'/g)].map(x=>x[1]).filter(s=>s!=='Story');
    const ko=await ev(K=>K.filter(s=>T28(s)===s),K);ok(K.length>15&&!ko.length,'textes traduits ('+l+')',K.length+' '+ko.join(' | '));ok(await ev(()=>!/étagère/.test($('#bMontrer445').textContent+$('#bMontrer445').title)),'bouton traduit ('+l+')',await ev(()=>$('#bMontrer445').textContent));}
  ok(!T.errors.length,'aucune erreur',T.errors.join(' | '));await T.close();
}
(async()=>{await require('/'+require('path').resolve(APP)+'/outils/regrouper.js').assurer();
  await Promise.all([run('iPhone',M(390,844,3),true),run('SE',M(320,568)),run('Paysage',M(844,390)),run('iPad',M(820,1180)),run('PC',{viewport:{width:1440,height:900}},true)]);process.exit(failures()?1:0);})();
