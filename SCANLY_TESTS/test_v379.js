// V3.79 : sources autorisées — mode sans Google Books ni sites marchands (aucune demande ne part vers eux), couvertures dessinées
// dans les partages, logo et liens Google Books tant que la bêta s'en sert.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const D='Une petite fille découvre un monde étrange et y trouve des amis pour la vie, au fil de mille aventures avec son chat.';
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/iZk9HQAAAABJRU5ErkJggg==','base64');
const SVG=(w,h,c)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${c}"/></svg>`;
const GOO='https://books.google.com/books/content?id=';
const vol=(id,t,a)=>({id,volumeInfo:{title:t,authors:[a],language:'fr',publishedDate:'2015',description:D,imageLinks:{thumbnail:GOO+id+'&zoom=1',smallThumbnail:GOO+id+'&zoom=5'},industryIdentifiers:[{type:'ISBN_13',identifier:'9782070612758'}]}});
const olDoc=(k,t,a)=>({key:'/works/'+k,title:t,author_name:[a],first_publish_year:2012,cover_i:77,editions:{docs:[{key:'/books/'+k,title:t,language:['fre'],cover_i:77,isbn:['9782070612758'],publisher:['Gallimard']}]}});
const INTERDIT=/google|amazon|leclerc|fnac|decitre|babelio|cultura|img\.test/i;
(async()=>{
 await Promise.all([['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]].map(async([name,opt])=>{
  const ok=(c,l,x)=>check(c,name+' : '+l,x);const T=await start(opt);const {page}=T;const w=ms=>page.waitForTimeout(ms);const R=[];
  /* une demande bloquée par la politique de sécurité (CSP) n'est jamais sortie du navigateur : elle ne compte pas */
  T.ctx.on('request',r=>{const h=new URL(r.url()).host;if(h!=='scanly.test')R.push(r.url());});T.ctx.on('requestfailed',r=>{if(/csp/i.test(r.failure()?.errorText||'')){const i=R.lastIndexOf(r.url());if(i>=0)R.splice(i,1);}});
  const H={'access-control-allow-origin':'*'},json=(r,o)=>r.fulfill({status:200,headers:H,contentType:'application/json',body:JSON.stringify(o)}),img=(r,c='#e00000',x=200,y=300)=>r.fulfill({status:200,headers:H,contentType:'image/svg+xml',body:SVG(x,y,c)});
  T.st.mock={'www.googleapis.com':(r,u)=>{const m=/\/volumes\/([^/?]+)$/.exec(u.pathname);return json(r,m?vol(m[1],'Pandemia','Franck Thilliez'):{items:[vol('g1','Pandemia','Franck Thilliez'),vol('g2','Angor','Franck Thilliez')]});},
   'books.google.com':(r,u)=>/poweredby/.test(u.pathname)?img(r,'#4285f4',120,30):img(r),'covers.openlibrary.org':r=>img(r,'#00a000'),'m.media-amazon.com':r=>img(r),'img.test':r=>img(r),
   'openlibrary.org':(r,u)=>/search/.test(u.pathname)?json(r,{docs:[olDoc('OL1W','Vertige','Franck Thilliez'),olDoc('OL2W','Puzzle','Franck Thilliez')]}):json(r,{})};
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_read327','1');localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_zoomtip29','1');});
  await T.open(APP,600);
  await page.evaluate(async png=>{const c=await newCase('Salon',2);curCase=c.id;const v=document.createElement('canvas');v.width=200;v.height=300;const x=v.getContext('2d');x.fillStyle='#00f';x.fillRect(0,0,200,300);
   const L=[newBook({title:'Syndrome E',author:'Franck Thilliez',genre:'Thriller',type:'Roman',cover:v.toDataURL('image/jpeg'),price:9,color:'#804020',gb379:'zz9',status:'Lu',readDate:today(),caseId:c.id,row:1,position:1}),
    newBook({title:'Gataca',author:'Franck Thilliez',genre:'Thriller',type:'Roman',cover:'https://books.google.com/books/content?id=old&zoom=1',coverManual:true,caseId:c.id,row:1,position:2}),
    newBook({title:'Souhait',author:'A',color:'#804020',wish:true,cover:v.toDataURL('image/jpeg')})];COV75.paused=true;await DB.putMany('books',L);books.push(...L);renderAll();},PNG);
  const attend=()=>page.waitForFunction(()=>SUG341.rows.length&&!SUG341.running&&SUG341.rows.some(r=>r.items&&r.items.length),null,{timeout:9000});
  const titres=()=>page.evaluate(()=>[...document.querySelectorAll('#v-sug .op376 b')].map(b=>b.textContent));
  // nombre de points du bleu vif de la vraie couverture
  const vrais=e=>page.evaluate(async code=>{const f=await (0,eval)('('+code+')')();const i=await createImageBitmap(f),c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let n=0;for(let k=0;k<d.length;k+=40)if(d[k]<60&&d[k+1]<60&&d[k+2]>200)n++;return n;},e).catch(e=>String(e.message||e));
  // 1. Google Books utilisé : logo, liens, mention
  ok(await page.evaluate(()=>!src379()&&!document.getElementById('verrou379')),'mode désactivé par défaut');
  await page.evaluate(()=>setView('sug'));await attend();await w(400);
  ok((await titres()).includes('Pandemia')&&await page.isVisible('#goo379 .g379 img'),'Suggestions : logo « Powered by Google » près des résultats');
  if(OUT)await page.screenshot({path:`${OUT}_${name}_sug.png`});
  await page.evaluate(()=>{const r=SUG341.rows.find(r=>r.shown&&r.shown.length);open341(r,r.shown[0]);});await w(500);
  ok(/books\.google\.com\/books\?id=g/.test(await page.getAttribute('#mbox .g379 .l379','href')),'suggestion ouverte : lien vers le livre sur Google Books');
  await page.evaluate(()=>{closeModal();addManual();});await page.fill('#aQ','thilliez');await page.click('#aSearch');await page.waitForSelector('#aRes [data-res]');
  ok(await page.isVisible('#aRes .g379')&&await page.locator('#aRes [data-res] .l379').count()===2,'recherche par titre : logo et un lien par livre');
  if(OUT)await page.screenshot({path:`${OUT}_${name}_ajout.png`});
  await page.evaluate(()=>{closeModal();setView('lib');openBook(books[0].id);});await w(900);
  ok(/id=zz9/.test(await page.getAttribute('#goof379 a','href').catch(()=>''))&&await page.isVisible('#goof379'),'fiche : « Notice complétée avec Google Books » et lien');
  await page.evaluate(()=>closeDrawer());
  // 2. Partages : couverture dessinée, puis vraie sur demande ; inventaire inchangé
  const S={conseil:'()=>image92(books[0])',fichier:'()=>coverFile85(books[0])',carte:'()=>draw340(String(new Date().getFullYear()))',liste:'async()=>(await pages366({title:"L",blocks:[{h:300,b:books.find(b=>b.wish),paint(x,X,Y,w,im){cover366(x,im,X,Y,200,300);}}],fixed:false}))[0].blob'};
  for(const [k,f] of Object.entries(S)){const n=await vrais(f),un=k==='conseil'||k==='fichier';ok(un?n>50:n===0,'partage « '+k+' » : '+(un?'vraie couverture (V4.75)':'couverture dessinée'),n);}
  await page.evaluate(()=>localStorage.setItem('scanly_partage379','1'));
  for(const [k,f] of Object.entries(S)){const n=await vrais(f);ok(n>50,'partage « '+k+' » : vraie couverture sur demande',n);}
  await page.evaluate(()=>localStorage.removeItem('scanly_partage379'));
  {const n=await vrais('async()=>(await insurance366(""))[0].blob');ok(n>50,'inventaire pour l’assurance : vraies couvertures',n);}
  // 3. Mode « Sources autorisées seulement »
  await page.evaluate(()=>{localStorage.setItem('scanly_shop325','1');openSettings();});await w(400);
  await page.evaluate(()=>{const e=document.querySelector('#pSrc379');e.closest('details').open=true;e.scrollIntoView({block:'center'});});
  ok(await page.evaluate(()=>/1\s*couverture/.test([...document.querySelectorAll('.src493')].map(e=>e.innerText).join(' '))),'le réglage annonce la couverture concernée');
  if(OUT)await page.screenshot({path:`${OUT}_${name}_reglages.png`});
  await page.click('#pSrc379');await w(300);
  ok(await page.evaluate(()=>src379()&&!shopOn325()&&document.querySelector('#pShop325').disabled&&!!document.getElementById('verrou379')),'mode activé : marchands coupés avec lui');
  await page.evaluate(()=>closeModal());await w(300);R.length=0;
  await page.evaluate(()=>setView('sug'));await attend();const L=await titres();
  ok(L.includes('Vertige')&&!L.includes('Pandemia')&&!await page.locator('#v-sug .g379').count(),'Suggestions d’Open Library, sans logo Google',L.join(' | '));
  ok(await page.evaluate(()=>/d’après Open Library/.test(document.querySelector('.src341').textContent)),'source affichée exacte');
  await page.evaluate(()=>addManual());await page.fill('#aQ','thilliez');await page.click('#aSearch');await page.waitForSelector('#aRes [data-res]');
  ok(/Vertige/.test(await page.innerText('#aRes'))&&!await page.locator('#aRes .g379').count(),'recherche par titre : Open Library prend le relais');
  await page.click('#aRes [data-res]');await w(500);ok(await page.evaluate(()=>document.querySelector('#eTitle').value==='Vertige'),'le résultat ouvre une fiche remplie');
  await page.evaluate(()=>{bookDirty=false;closeDrawer();});
  const res=await page.evaluate(async()=>{localStorage.setItem('scanly_key','x');const P=[];const o0=IA.web;IA.web=async(t,p)=>{P.push(p);return {o:{titre:'Gataca',couverture_url:'https://img.test/c.jpg',prix_eur:9},src:[]};};
    const r=await isbnLookup('9782070612758',null,{useAI:false,no322:true});const b=newBook({title:'Gataca',author:'Franck Thilliez',isbn:'9782070612758'});await webFill80(b);const n=P.length;
    const c=await coverWeb86(newBook({title:'Inconnu',author:'Zed'}),{});const d=await backWeb89(b,{});const im=await imgOk86('https://img.test/c.jpg')||await imgOk80('https://m.media-amazon.com/x.jpg');
    const e=newBook({title:'Pandemia',author:'Franck Thilliez'});await enrich(e);const lien=link85(b),s=sites84({}).join();IA.web=o0;localStorage.removeItem('scanly_key');
    return {src:(r.sources||[]).join(),web:n,sans:P.every(p=>p.includes(SANS379)),marchand:P.some(p=>/Fnac|Amazon/.test(p.replace(SANS379,''))),cov:b.cover||'',c,d,im,apres:P.length-n,e:e.cover||'',lien,s};});
  ok(!/Google/.test(res.src),'recherche par ISBN sans Google Books',res.src);
  ok(res.web>0&&res.sans&&!res.marchand&&!/img\.test/.test(res.cov),'recherche web par l’IA : consigne sans marchands, image du web refusée',JSON.stringify(res));
  ok(!res.c&&!res.d&&!res.im&&res.apres===0,'aucune recherche web de couverture ni de dos');
  ok(/openlibrary\.org\/isbn/.test(res.lien)&&!/Amazon|Fnac|Goodreads|Google/.test(res.s),'liens et sites conseillés : bibliothèques seulement',res.s);
  await page.evaluate(()=>{setView('cat');renderAll();});await w(700);
  ok(await page.evaluate(()=>![...document.images].some(i=>/google/.test(i.src)&&i.naturalWidth>0)),'couverture restée chez Google : dessinée');
  await page.evaluate(()=>{setView('lib');openBook(books[1].id);});await w(900);await page.evaluate(()=>closeDrawer());await w(300);
  const bad=[...new Set(R.filter(u=>INTERDIT.test(new URL(u).host)))];ok(bad.length===0,'aucune demande vers Google Books ni un marchand ('+R.length+' demandes)',bad.join(' '));
  ok(await page.evaluate(()=>(books[1].cover||(books[1].cov494||{}).u||'').includes('id=old')),'la fiche garde son adresse de couverture');
  ok(await page.evaluate(()=>/coupé \(sources autorisées/.test(privacyHTML325(false))&&!/>Google Books<\/a>/.test(privacyHTML325(false))),'page Confidentialité exacte');
  // 4. Retour en arrière : rechargement une fois la fenêtre fermée
  await page.evaluate(()=>openSettings());await w(400);await page.evaluate(()=>{window.__avant=1;const e=document.querySelector('#pSrc379');e.closest('details').open=true;e.scrollIntoView({block:'center'});});await page.click('#pSrc379');await w(900);
  ok(await page.evaluate(()=>window.__avant===1),'pas de rechargement tant que la fenêtre est ouverte');await page.evaluate(()=>closeModal());
  await page.waitForFunction(()=>!window.__avant&&typeof books!=='undefined'&&books.length>1,null,{timeout:15000});ok(await page.evaluate(()=>!src379()&&!document.getElementById('verrou379')),'mode quitté : Google Books de nouveau disponible');
  // 5. Aide et traductions
  ok(await page.evaluate(()=>themes51().flatMap(t=>t.topics).some(p=>p.k379)),'aide « ? » : sujet présent');
  await page.evaluate(()=>localStorage.setItem('scanly_language','en'));await T.open(APP,600);
  ok(await page.evaluate(()=>{const s=reglages379()+logo379('g1');return /Authorised sources only/.test(s)&&/Show the real covers/.test(s)&&/View on Google Books/.test(s)&&!/couverture/.test(s);}),'réglages et lien traduits');
  ok(T.errors.length===0,'aucune erreur',T.errors.join(' | '));await T.close();}));
 process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
