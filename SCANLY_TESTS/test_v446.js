// V4.46 : couvertures sans cadre gris, rappel de sauvegarde court (bouton, une fois par jour, jamais en mode enfant), astuce des boutons
// seulement dans la pièce, mur sans couture sur iPhone couché, carte d'identité sans ligne vide.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const IP=(w,h)=>({viewport:{width:w,height:h},bars:true,ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}});
async function run(nom,opt){const T=await start(opt),{page}=T,w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a),ok=(c,l,x)=>check(c,nom+' · '+l,x);
 const shot=async n=>{if(OUT)await page.screenshot({path:`${OUT}_${nom}_${n}.png`});};
 await T.ctx.addInitScript(()=>{for(const k of ['scanly_zoomtip29','scanly_cov69_offer','scanly_read327','scanly_a2hs'])localStorage.setItem(k,'1');});
 await T.open(APP,300);
 await ev(async()=>{const c=await newCase('Salon',3);localStorage.setItem('scanly_case',c.id);const v=document.createElement('canvas');v.width=400;v.height=600;const g=v.getContext('2d');g.fillStyle='#c02020';g.fillRect(0,0,400,600);const u=v.toDataURL('image/jpeg',.9);
  await DB.putMany('books',Array.from({length:30},(_,i)=>newBook({title:'Livre '+i,author:'A',caseId:c.id,row:1+i%3,position:i,cover:i%2?u:null,rating:5,status:'Lu'})));});
 // rappel de sauvegarde
 await page.reload();await page.waitForSelector('#toast.on .act443',{timeout:15000});await w(400);
 const r=await ev(()=>{const t=$('#toast'),b=t.querySelector('.act443').getBoundingClientRect(),q=t.getBoundingClientRect();return {txt:t.innerText.replace(/\s+/g,' '),h:q.height,l:q.left,r:innerWidth-q.right,bh:b.height};});
 ok(/^Gardez une copie de vos livres\. ?Enregistrer$/.test(r.txt)&&r.h<=(nom==='petit'?90:72)&&r.l>=0&&r.r>=0&&r.bh>=44,'rappel court avec bouton',JSON.stringify(r));await shot('rappel');
 // le message s'efface devant le menu Outils, revient ensuite ; caché, il ne prend aucun toucher
 if(await ev(()=>{const d=$('#camBar .ddt[title="Outils"]');return !!d&&d.offsetWidth>0;})){
  await page.click('#camBar .ddt[title="Outils"]');await w(400);ok(await ev(()=>!!$('#camBar .ddw.open')&&!$('#toast.on')&&getComputedStyle($('.act443')).pointerEvents==='none'),'le message s’efface devant le menu, sans bouton invisible');await shot('menu');
  await ev(()=>$$('.ddw.open').forEach(x=>x.classList.remove('open')));await page.waitForSelector('#toast.on .act443',{timeout:6000}).then(()=>ok(true,'le message revient ensuite'),()=>ok(false,'le message revient ensuite'));}
 await ev(()=>{window.SV=0;saveFile=async(n,c)=>{SV++;await c();return n;};});await page.click('.act443');await w(400);
 ok(await ev(()=>SV===1&&!!localStorage.getItem('scanly_lastsave')&&!$('.act443')),'« Enregistrer » crée la sauvegarde');
 const vu=async()=>{await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length===30);await w(3500);return ev(()=>/Gardez|Garde une/.test($('#toast').textContent));};
 await ev(()=>localStorage.removeItem('scanly_lastsave'));ok(!await vu(),'pas deux fois le même jour');
 await ev(()=>{localStorage.removeItem('scanly_rappel443');localStorage.setItem('scanly_mode337','kid');});ok(!await vu(),'jamais en mode enfant');
 await ev(()=>{localStorage.removeItem('scanly_mode337');localStorage.setItem('scanly_rappel443',today());localStorage.removeItem('scanly_tip425');});await page.reload();await w(1500);
 // couvertures
 for(const v of ['cat','list']){await ev(v=>setView(v),v);await w(600);
  const c=await ev(()=>{const L=[...document.querySelectorAll('.view.on img.cover')].filter(i=>i.offsetWidth>10),D=document.querySelector('.view.on .phc');return {n:L.length,p:L.filter(i=>getComputedStyle(i).padding!=='0px').length,d:D&&getComputedStyle(D).padding};});
  if(v==='cat'||nom==='portrait'||nom==='petit')ok(c.n>0&&!c.p,v+' : vraie couverture jusqu’au bord',JSON.stringify(c));if(v==='cat')ok(c.d&&c.d!=='0px','couverture dessinée : marge gardée',c.d);await shot(v);}
 // carte
 await ev(()=>{setView('lib');openBook(books.find(b=>b.title==='Livre 1').id);});await w(700);await ev(()=>$('#id433').click());await w(400);
 ok(await ev(()=>!/Signes particuliers|Aucun pour/i.test($('#carte433').innerText)&&getComputedStyle($('#carte433 img.cover')).padding==='0px'),'carte : ni ligne vide ni cadre gris');await shot('carte');
 await ev(()=>{window.DIT=[];const f=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s){DIT.push(String(s));return f.apply(this,arguments);};});
 await ev(()=>$('#part433').click());await page.waitForSelector('#img433');ok(await ev(()=>DIT.length>3&&!DIT.some(s=>/SIGNES|Aucun/.test(s))),'image partagée : pas de ligne vide');await shot('partage');
 await ev(()=>{closeModal();closeDrawer();});
 // astuce des boutons : pas hors de la pièce, et montrée au retour
 if(nom!=='pc'){await ev(()=>{localStorage.removeItem('scanly_tip425');setView('lib');MSG326.gap=Date.now()+6200;BARS425.show();});await w(5500);await ev(()=>setView('dash'));await w(2500);
  ok(await ev(()=>!/s’effacent/.test($('#toast.on')?.textContent||'')&&!localStorage.getItem('scanly_tip425')),'astuce absente du tableau de bord');
  await ev(()=>{setView('lib');MSG326.gap=0;});await page.waitForFunction(()=>/s’effacent/.test($('#toast.on')?.textContent||''),null,{timeout:9000}).then(()=>ok(true,'astuce montrée dans la pièce'),()=>ok(false,'astuce montrée dans la pièce'));}
 const m=await ev(()=>{const s=getComputedStyle($('#wall'));return s.maskImage||s.webkitMaskImage;});ok((nom==='portrait'||nom==='petit')?m==='none':/gradient/.test(m),'fondu du mur',m.slice(0,30));await ev(()=>$('#toast').classList.remove('on'));await w(300);await shot('piece');
 const h=await ev(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));ok(!h.length,'aide à jour',h.join());ok(await ev(()=>+VERSION>=4.46),'version ≥ 4.46');
 ok(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
(async()=>{await run('portrait',IP(390,844));await run('petit',IP(320,568));await run('paysage',IP(844,390));await run('pc',{viewport:{width:1440,height:900}});
 console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
