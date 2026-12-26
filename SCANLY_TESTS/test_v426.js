// V4.26 : l'application s'appelle LibraID – nom et slogan partout, stockage et anciennes sauvegardes inchangés, textes traduits.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 const rd=f=>fs.readFileSync(path.join(APP,f),'utf8'),NEW='139_v426.js';
 // ancien nom affiché : seulement là où il est voulu (aide de la V4.26, ouverture d'une ancienne sauvegarde)
 const src=fs.readdirSync(path.join(APP,'js')).filter(f=>/^\d+_.*\.js$/.test(f)&&f!==NEW).map(f=>[f,rd('js/'+f).replace("'Sauvegarde LibraID / ScaniBook / SCANLY'",'')]);
 const old=src.concat(['index.html','manifest.webmanifest','i18n.js','book_sources.js'].map(f=>[f,rd(f)])).filter(([,t])=>/ScaniBook/.test(t)).map(x=>x[0]);
 check(!old.length,'plus d’ancien nom dans les textes',old.join(', '));
 const tr=rd('i18n_extra.js').split('\n').filter(l=>/ScaniBook/.test(l)&&!/ScaniBook devient LibraID/.test(l));check(!tr.length,'traductions : nouveau nom',(tr[0]||'').slice(0,120));
 check(!/en un scan\./.test(rd('index.html')+rd('manifest.webmanifest')+rd('i18n_extra.js'))&&/og:title" content="LibraID – Chaque livre a une identité\./.test(rd('index.html')),'slogan « Chaque livre a une identité. », aperçu du lien compris');
 check(!/LibraID(을|은|과|이(?!라))/.test(rd('i18n_extra.js')+rd('i18n.js')),'coréen : particules accordées à LibraID');
 for(const [name,opt] of [['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}],['PC',{viewport:{width:1500,height:900}}]]){
  const T=await start(opt),{page}=T,ok=(c,l,x)=>check(c,name+' · '+l,x);await T.open(APP,900);
  const r=await page.evaluate(()=>{const w=$('header .word'),h=$('header');return {v:+VERSION,t:document.title,w:w.textContent,a:w.getAttribute('aria-label'),s:$('#splash83 .w')?$('#splash83 .w').textContent:'LibraID',over:h.scrollWidth-h.clientWidth};});
  ok(r.v>=4.26&&/^LibraID – /.test(r.t)&&r.w==='LibraID'&&r.a==='LibraID'&&r.s==='LibraID'&&r.over<=1,'titre, ouverture et en-tête',JSON.stringify(r));if(OUT)await page.screenshot({path:`${OUT}_${name}.png`});
  // sauvegarde faite sous l'ancien nom : même format, reprise entière
  const b=await page.evaluate(async()=>{const C=await newCase('Salon');if(!cases.includes(C))cases.push(C);const k=newBook({title:'Dune',author:'Frank Herbert',caseId:C.id,row:1,position:1});books.push(k);await DB.put('books',k);
   const db=(await indexedDB.databases()).map(d=>d.name);const q=[];const w=console.warn;LOG361.L&&(LOG361.L.length=0);console.warn('LibraID essai',new Error('x'));return {db,n:(await DB.all('books')).length,log:/LibraID essai/.test(text361())};});
  ok(b.db.includes('scanly')&&b.n===1,'même base de données',JSON.stringify(b));ok(b.log,'journal : avertissements toujours notés');
  ok(await page.evaluate(()=>themes51().some(t=>t.topics.some(p=>p.k426))),'aide « L’application s’appelle LibraID »');
  if(name==='PC'){ // QR code « Ajouter un appareil » : toujours relu (avant : 1 tirage sur 6 illisible)
   const Q=await page.evaluate(async()=>{localStorage.setItem('scanly_gh_owner','famille');localStorage.setItem('scanly_gh_token','github_pat_SECRET123456789');let ko=0,n=0;for(let i=0;i<30;i++){await share346();const im=$('#qrImg346');if(!im)continue;n++;await im.decode();for(const o of [{hard:false,max:900,multi:1},{hard:true,max:1600,multi:4}])if(!(await zxDecode79(im,{formats:['qr_code'],...o})).some(c=>payload346(c.rawValue)))ko++;}closeModal();return {n,ko};});ok(Q.n===30&&!Q.ko,'30 QR codes affichés, tous relus',JSON.stringify(Q));
   const L=await page.evaluate(async()=>{const p=themes51().flatMap(t=>t.topics).find(p=>p.k426),S=[p.t,p.s,...p.steps.map(s=>s.x),'Aide de LibraID','Sauvegarde LibraID','Chaque livre a une identité.','Chaque livre','a une identité.'],o={};for(const l of ['en','es','ko','de']){SCANLY_I18N.set(l);await new Promise(r=>setTimeout(r,900));o[l]=S.filter(s=>SCANLY_I18N.t(s)===s);}SCANLY_I18N.set('fr');return o;});ok(Object.values(L).every(x=>!x.length),'textes traduits',JSON.stringify(L));}
  ok(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 }
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);
})();
