// V4.24 : première impression – un nom, un slogan, aperçu du lien, genre non répété, vignettes, onglets, emojis, étoiles.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 // fichiers : nom, slogan, aperçu du lien
 const html=fs.readFileSync(path.join(APP,'index.html'),'utf8'),man=JSON.parse(fs.readFileSync(path.join(APP,'manifest.webmanifest'),'utf8')),meta=p=>(html.match(new RegExp(`<meta (?:property|name)="${p}" content="([^"]*)"`))||[])[1]||'';
 check(!/SCANIBOOK|SCAN\. SAVE/.test(html)&&man.short_name==='ScaniBook'&&man.name==='ScaniBook – Votre bibliothèque, en un scan.','un seul nom, un seul slogan (page et manifeste)');
 const im=meta('og:image');check(/^https:\/\/.+\/assets\/apercu\.jpg$/.test(im)&&fs.existsSync(path.join(APP,'assets/apercu.jpg'))&&fs.statSync(path.join(APP,'assets/apercu.jpg')).size<300000,'image d’aperçu du lien (adresse complète, < 300 Ko)',im);
 check(/ScaniBook/.test(meta('og:title'))&&meta('og:description').length>50&&meta('description').length>50&&meta('twitter:card')==='summary_large_image','titre et phrase de l’aperçu');
 const TR=fs.readFileSync(path.join(APP,'i18n_extra.js'),'utf8')+fs.readFileSync(path.join(APP,'i18n.js'),'utf8');check(!/SCANIBOOK/.test(TR),'même nom dans les cinq langues');
 for(const [name,opt] of [['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}],['petit',{viewport:{width:320,height:568},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}],['PC',{viewport:{width:1500,height:900}}]]){
  const tel=name!=='PC',ok=(c,l,x)=>check(c,name+' · '+l,x);console.log('— '+name);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);const shot=async n=>{if(OUT)await page.screenshot({path:`${OUT}_${name}_${n}.png`});};
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_read327','1');});
  await T.open(APP,900);ok(await page.evaluate(()=>+VERSION>=4.24),'version ≥ 4.24');
  await shot('accueil');
  const EMO='\\p{Emoji_Presentation}|[\\u261D\\u270F\\u270D]|\\uFE0F';
  const emo=()=>page.evaluate(re=>{const R=new RegExp(re,'u'),L=[];const W=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(W.nextNode()){const n=W.currentNode,p=n.parentElement;if(R.test(n.data)&&p.offsetParent&&!/SCRIPT|STYLE/.test(p.tagName))L.push(n.data.trim().slice(0,40));}return L;},EMO);
  const E={};E.accueil=await emo();
  await page.evaluate(async()=>{const C=await newCase('Salon');if(!cases.includes(C))cases.push(C);const L=[['L’Étranger','Albert Camus','Roman','Roman'],['Fondation','Isaac Asimov','Roman','Science-fiction'],['Les Misérables','Victor Hugo','Roman','Romans'],['Anticonstitutionnellement','Auteur Test','Essai','Essais'],['Astérix','Goscinny','BD','Humour','Astérix',3],['1984','George Orwell','Roman','Dystopie'],['Madame Bovary','Flaubert','Roman','Roman'],['Dune','Frank Herbert','Roman','Science-fiction']];
   const id=(C&&C.id)||cases[0].id;let i=0;for(const [title,author,type,genre,series,volume] of L){const b=newBook({title,author,type,genre,series:series||'',volume:volume||null,caseId:id,row:1,position:++i,rating:i%5+1,status:i<3?'En cours':i<6?'À lire':'Lu',pages:300,format323:i===2?'numerique':''});books.push(b);await DB.put('books',b);}renderAll();});
  await w(700);await shot('piece');
  if(!tel){const t=await page.evaluate(()=>{const e=$('header .tag');return {t:e.textContent,v:!!e.offsetParent,w:$('header .word').textContent};});ok(/^Votre bibliothèque, en un scan\./.test(t.t)&&t.v&&t.w==='ScaniBook','en-tête : ScaniBook et le slogan français',JSON.stringify(t));}
  // liste
  await page.evaluate(()=>setView('list'));await w(500);await shot('liste');E.liste=await emo();
  if(tel){const c=await page.evaluate(()=>$$('#tlist .cv325 .phc').map(p=>{const t=p.querySelector('.pht'),R=document.createRange();R.selectNodeContents(t);const r=R.getBoundingClientRect(),q=p.getBoundingClientRect();return {t:t.textContent,ok:r.left>=q.left&&r.right<=q.right&&r.top>=q.top&&r.bottom<=q.bottom,l:R.getClientRects().length};}));
   ok(c.length===8&&c.every(x=>x.ok),'titres des vignettes entiers',JSON.stringify(c.filter(x=>!x.ok)));ok(c.find(x=>/tranger/.test(x.t)).l===1,'« L’Étranger » tient sur une ligne');
   const tb=await page.evaluate(()=>$$('#tabs29 button').map(b=>{const s=b.querySelector('span'),r=s.getBoundingClientRect(),q=b.getBoundingClientRect();return {t:s.textContent,f:parseFloat(getComputedStyle(s).fontSize),ok:r.left>=q.left-.5&&r.right<=q.right+.5&&q.right<=innerWidth,w:q.width,a:b.getAttribute('aria-label')};}));
   ok(tb.every(x=>x.f>=12&&x.ok&&x.w>=44),'onglets du bas : 12 px, noms entiers',JSON.stringify(tb));ok(tb[3].t==='Prêts'&&tb[3].a==='Prêts et emprunts','onglet « Prêts », nom complet lu par VoiceOver');
   await page.evaluate(()=>{document.documentElement.classList.add('ts336-2');});await w(300);await shot('tresgrand');
   const g=await page.evaluate(()=>{const S=$('#viewSeg').getBoundingClientRect(),V=$$('#viewSeg button').filter(b=>b.offsetParent).map(b=>({t:b.textContent,r:b.getBoundingClientRect().right,sw:b.scrollWidth-b.clientWidth,f:parseFloat(getComputedStyle(b).fontSize)})),N=$$('#tabs29 button').map(b=>{const r=b.querySelector('span').getBoundingClientRect(),q=b.getBoundingClientRect();return r.left>=q.left-1&&r.right<=q.right+1&&q.right<=innerWidth+.5;}),fl=$('.filter-actions19');return {S:S.right,V,N,over:$('.toolbar').scrollWidth-$('.toolbar').clientWidth,fr:fl?fl.getBoundingClientRect().right:0,w:innerWidth};});
   ok(g.V.length===4&&g.V.every(b=>b.r<=g.S+1&&b.sw<=0)&&g.over<=1&&g.fr<=g.w,'« Très grand » : quatre vues entières',JSON.stringify(g));ok(g.N.every(Boolean),'« Très grand » : onglets du bas entiers');
   await page.evaluate(()=>document.documentElement.classList.remove('ts336-2'));
  }else{const t=await page.evaluate(()=>$$('#tlist tr[data-id]').map(r=>r.cells[4].textContent+'|'+r.cells[5].textContent));ok(t.some(x=>x==='Roman|')&&t.some(x=>x==='Roman|Science-fiction')&&!t.some(x=>/^(\w+)\|\1s?$/.test(x)),'liste : genre vide quand il répète le type',t.join(' '));}
  // fiche
  const f=await page.evaluate(async()=>{const o=async t=>{openBook(books.find(b=>b.title===t).id);await new Promise(r=>setTimeout(r,500));return $$('#drawer .det-top .badge').map(e=>e.textContent.trim()).slice(0,2).join('|');};return [await o('Fondation'),await o('Les Misérables'),await o('L’Étranger')];});
  ok(f[0]==='Roman|Science-fiction'&&!/Roman\|Roman/.test(f[1]+f[2]),'fiche : « Roman · Roman » supprimé',f.join(' / '));await shot('fiche');E.fiche=await emo();
  // contraste des étoiles et de l'or
  const k=await page.evaluate(()=>{const lum=c=>{const v=c.match(/[\d.]+/g).slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4);});return .2126*v[0]+.7152*v[1]+.0722*v[2];},ra=(a,b)=>{a=lum(a);b=lum(b);return +((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2);};
   const s=document.createElement('i');s.style.cssText='color:var(--gold2);background:var(--cream)';document.body.appendChild(s);const g=getComputedStyle(s),r={cream:ra(g.color,g.backgroundColor),blanc:ra(g.color,'rgb(255,255,255)')};const c=getComputedStyle($('#bStars b.on')).color;let h=$('#bStars'),bg='';while(h&&!bg){const q=getComputedStyle(h),m=(q.backgroundImage.match(/rgba?\([^)]*\)/g)||[]).concat(/rgba\(0, 0, 0, 0\)/.test(q.backgroundColor)?[]:[q.backgroundColor]);if(m.length)bg=m;h=h.parentElement;}r.etoile=Math.min(...bg.map(x=>ra(c,x)));s.remove();return r;});
  ok(k.cream>=4.5&&k.blanc>=4.5&&k.etoile>=4.5,'or foncé ≥ 4,5 sur fond clair, étoiles de la fiche ≥ 4,5',JSON.stringify(k));
  // autres écrans sans emoji
  const go=async(n,fn)=>{await page.evaluate(fn);await w(600);E[n]=await emo();await shot(n);};
  await page.evaluate(()=>closeDrawer());await w(300);
  await go('lectures',()=>setView('reads'));await go('catalogue',()=>setView('cat'));await go('ajouter',()=>openAdd29());await go('prets',()=>{closeModal();openLoans29();});await go('parametres',()=>{closeModal();openSettings();$$('#mbox details').forEach(d=>d.open=true);});
  await go('aide',()=>{closeModal();openHelp51();});
  ok(Object.values(E).every(x=>!x.length),'aucun emoji en couleurs à l’écran',JSON.stringify(Object.fromEntries(Object.entries(E).filter(([,x])=>x.length))));
  const v=await page.evaluate(()=>{const N=new Set();document.documentElement.innerHTML;$$('.i424').forEach(s=>{if(!s.innerHTML)N.add(s.parentElement.outerHTML.slice(0,80));});const D=[...DEFIS340,...DEFIS345.kid,...DEFIS345.teen].filter(d=>!PATHS[d.ic]).map(d=>d.k),H=themes51().filter(t=>!PATHS[t.ic]).map(t=>t.k);return {vides:[...N],D,H};});
  ok(!v.vides.length&&!v.D.length&&!v.H.length,'chaque dessin existe',JSON.stringify(v));
  // carte de lecture : dessins sur l'image
  ok(await page.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=60;const x=c.getContext('2d');let n=0;for(const d of DEFIS340){x.clearRect(0,0,60,60);dessin424(x,d.ic,2,2,56,'#d9b45a');if(x.getImageData(0,0,60,60).data.some(v=>v))n++;}return n===DEFIS340.length;}),'icônes des défis dessinées sur la carte à partager');
  if(!tel){const L=await page.evaluate(async()=>{const o={};for(const l of ['en','es','ko','de']){SCANLY_I18N.set(l);await new Promise(r=>setTimeout(r,900));o[l]=['Prêts','Votre bibliothèque, en un scan.','Papier','Déjà ScaniBook sur un autre appareil ? Rejoindre sa bibliothèque','Icônes, onglets et partage du lien'].filter(s=>l==='de'&&s==='Papier'?false:SCANLY_I18N.t(s)===s);}SCANLY_I18N.set('fr');return o;});ok(Object.values(L).every(x=>!x.length),'textes traduits',JSON.stringify(L));}
  ok(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 }
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);
})();
