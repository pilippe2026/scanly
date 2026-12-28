// V4.53 : encadré « À vérifier » de la fiche lisible en mode sombre (texte clair sur fond clair auparavant), et les autres éléments
// « fond bleu nuit » du même défaut. Chaque texte mesuré : contraste ≥ 4,5:1, en clair, en sombre et en contraste renforcé.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const IP={viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}};
// textes d'une zone dont le contraste est insuffisant (fond = premières couches de couleur sous le texte ; image ou dégradé = non mesuré)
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
async function run(nom,opt,mode,hc){const T=await start(opt),{page}=T,w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a),N=`${nom} ${mode}${hc?' contrasté':''}`;console.log('— '+N);
 await T.ctx.addInitScript(([m,h])=>{for(const k of ['scanly_zoomtip29','scanly_cov69_offer','scanly_a2hs'])localStorage.setItem(k,'1');localStorage.setItem('scanly_auto84','0');localStorage.setItem('scanly_mode29',m);localStorage.setItem('scanly_hc336',h?'on':'off');},[mode,hc]);
 await T.open(APP,300);
 await ev(async()=>{const c=await newCase('Salon',3);localStorage.setItem('scanly_case',c.id);const v=document.createElement('canvas');v.width=200;v.height=300;const g=v.getContext('2d');g.fillStyle='#c02020';g.fillRect(0,0,200,300);const u=v.toDataURL('image/jpeg');
  await DB.putMany('books',[
   newBook({title:'',unknown:true,caseId:c.id,row:1,position:1,cover:u,ai84:{at:1,conf:.5,trust:false,titre:'Le Horla',auteur:'Maupassant',serie:null,tome:null}}),
   newBook({title:'Douteux',author:'Y',caseId:c.id,row:1,position:2,cover:u,scanConfidence:.4}),
   newBook({title:'Dune',author:'Frank Herbert',caseId:c.id,row:2,position:1,cover:u}),newBook({title:'Dune',author:'Frank Herbert',caseId:c.id,row:2,position:2,cover:u}),
   newBook({title:'Jamais rangé',author:'X',position:0})]);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>4);await w(900);
 ok=(c,l,x)=>check(c,N+' · '+l,x);
 ok(await ev(([m,h])=>document.documentElement.dataset.mode29===m&&document.documentElement.classList.contains('hc336')===h,[mode,hc]),'mode appliqué');
 const zone=async(l,sel)=>{const r=await ev(faibles,sel);ok(r.n>0&&!r.bad.length,l+' lisible',r.n+' textes'+(r.bad.length?' ; '+r.bad.join(' | '):''));if(OUT)await page.screenshot({path:`${OUT}_${N.replace(/\W+/g,'_')}_${l.replace(/\W+/g,'_')}.png`});};
 // bandeau « À vérifier » : proposition de l'IA, livre douteux, doublon, validé
 const ids=await ev(()=>{const D=books.filter(b=>b.title==='Dune');return [books.find(b=>b.ai84).id,books.find(b=>b.title==='Douteux').id,D[0].id];});
 for(const [i,l] of [[0,'proposition'],[1,'douteux'],[2,'doublon']]){await ev(id=>{bookDirty=false;closeDrawer();setView('review');REVIEW18.filter='all';openReviewBook18(id);},ids[i]);await page.waitForSelector('#rev96');await w(500);await zone('À vérifier, '+l,'#rev96');}
 await zone('barre de titre de la fiche','#drawer .dhead');await zone('boutons du bas','#dFoot');
 // autres éléments au fond bleu nuit
 await ev(()=>{bookDirty=false;closeDrawer();const m=document.querySelector('main'),d=document.createElement('div');d.id='essai453';d.style.cssText='position:relative;z-index:9';
  const H='<div class="chip421 on"><span>Étagère</span><small>+2</small></div><div class="g71"><button class="btn s sm on">Largeur</button></div><button class="c85 on">Marie</button><button class="tag27 on">Mot</button><button class="rv72-chip on">Tous</button><span class="av339">M</span><span class="pic422">P</span>'
   +'<span class="badge g">BD</span><span class="badge k">Non reconnu</span><div class="h51-chips"><button class="on">Tout</button></div><button class="h51-tour">Visite</button><div class="wcard"><div class="ic">C</div></div>';
  d.innerHTML=H;m.prepend(d);d.scrollIntoView();});
 await w(300);await zone('éléments au fond bleu nuit','#essai453 .on,#essai453 .badge,#essai453 .av339,#essai453 .pic422,#essai453 .h51-tour,#essai453 .ic');
 ok(await ev(()=>+VERSION>=4.53),'version ≥ 4.53');ok(!(await ev(()=>helpCoverage61().filter(x=>!x.ok).length)),'aide à jour');ok(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();}
let ok;
(async()=>{for(const m of ['dark','light'])for(const h of [false,true])await run('iPhone',IP,m,h);await run('PC',{viewport:{width:1440,height:900}},'dark',false);await run('PC',{viewport:{width:1440,height:900}},'light',false);
 console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
