// V3.62 : premier appareil relié pas à pas (liens GitHub préremplis, clé vérifiée, pseudo trouvé seul), puis QR code ;
// rappel et renouvellement avant l'expiration de la clé ; champs manuels repliés.
const {start,check,failures}=require('./harness');const fakeGH=require('./fakegithub');const APP=process.argv[2],OUT=process.argv[3]||'';
const GOOD='github_pat_BONNECLE0123456789abcdef';
(async()=>{
 for(const [W,o] of [['PC',{viewport:{width:1440,height:900}}],['iPhone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}}]]){
  const T=await start(o),{page}=T,gh=fakeGH(),G={exists:false,priv:true,write:true,calls:[]};
  const js=(r,s,d)=>r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(d)});
  T.st.github=async r=>{const q=r.request(),p=new URL(q.url()).pathname,m=q.method();G.calls.push(m+' '+p);
   if((q.headers().authorization||'')!=='Bearer '+GOOD)return js(r,401,{message:'Bad credentials'});
   if(p==='/user')return js(r,200,{login:'famille-test'});
   if(!p.startsWith('/repos/famille-test/scanly-data')||!G.exists)return js(r,404,{message:'Not Found'});
   if(p==='/repos/famille-test/scanly-data')return js(r,200,{name:'scanly-data',owner:{login:'famille-test'},default_branch:'main',private:G.priv});
   if(m!=='GET'&&!G.write)return js(r,403,{message:'Resource not accessible by personal access token'});
   return gh(r);};
  await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');});
  await T.open(APP,600);const ok=(c,l,d)=>check(c,W+' : '+l,d),w=ms=>page.waitForTimeout(ms);
  const vis=s=>page.evaluate(s=>{const e=document.querySelector(s);return !!e&&e.getClientRects().length>0;},s);
  const settings=async()=>{await page.evaluate(()=>openSettings());await w(500);await page.evaluate(()=>{const d=document.querySelector('#mbox details[data-k=v97share]');if(d)d.open=true;});await w(200);};
  await page.evaluate(async()=>{const c=await newCase('Salon',3);await DB.putMany('books',['b1','b2'].map((id,i)=>newBook({id,title:'Livre '+i,author:'Auteur',caseId:c.id,row:1,position:i+1})));await load();renderAll();});
  await settings();
  ok(await vis('#su362')&&await vis('#jn346'),'Paramètres : « pas à pas » et « QR code » proposés');
  ok(await page.evaluate(()=>document.querySelector('#man362').open===false&&!!document.querySelector('#man362 #syToken')&&!!document.querySelector('#man362 #syOwner')&&!!document.querySelector('#man362 #syRepo')),'pseudo, dépôt et jeton repliés dans « Réglages manuels »');
  await page.click('#su362');await w(200);
  ok(await page.evaluate(()=>document.querySelector('.set362').dataset.step==='1'),'étape 1 : compte GitHub');
  await page.click('[data-go362="2"].btn');
  const L=async()=>page.evaluate(()=>{const a=document.querySelector('[data-lk362]'),u=new URL(a.href);return {p:u.origin+u.pathname,q:Object.fromEntries(u.searchParams),t:a.target,r:a.rel};});
  let l=await L();ok(l.p==='https://github.com/new'&&l.q.name==='scanly-data'&&l.q.visibility==='private'&&l.t==='_blank'&&/noopener/.test(l.r),'étape 2 : page de création préremplie, dépôt PRIVÉ',JSON.stringify(l));
  await page.click('.btns [data-go362="3"]');l=await L();
  ok(l.p==='https://github.com/settings/personal-access-tokens/new'&&l.q.contents==='write'&&+l.q.expires_in===366&&l.q.name.length<=40&&!('administration' in l.q),'étape 3 : clé préremplie, seul droit demandé = contenu',JSON.stringify(l.q));
  if(OUT)await page.screenshot({path:`${OUT}_${W}_cle.png`});
  await page.evaluate(()=>{closeModal();setup362();});ok(await page.evaluate(()=>document.querySelector('.set362').dataset.step==='3'),'reprise à la même étape après l’aller-retour sur GitHub');
  const tryKey=async k=>{await page.fill('#k362',k);await page.click('#ok362');await page.waitForFunction(()=>/⚠/.test((document.querySelector('#m362')||{}).textContent||''),null,{timeout:8000}).catch(()=>{});const m=await page.evaluate(()=>(document.querySelector('#m362')||{}).textContent||'');await page.evaluate(()=>{const m=document.querySelector('#m362');if(m)m.textContent='';});return m;};
  let n=G.calls.length;ok(/ancien type/.test(await tryKey('ghp_abcdefghijklmnopqrstuvwxyz'))&&G.calls.length===n,'clé « classique » refusée sans rien envoyer');
  ok(/github_pat_/.test(await tryKey('bonjour')),'texte quelconque : message clair');
  ok(/refuse cette clé/.test(await tryKey('github_pat_MAUVAISE0123456789abcdef')),'mauvaise clé : message clair');
  ok(/n’ouvre pas le rangement/.test(await tryKey(GOOD)),'dépôt absent ou non choisi : message clair');
  G.exists=true;G.priv=false;ok(/PUBLIC/.test(await tryKey(GOOD)),'dépôt public refusé');
  G.priv=true;G.write=false;ok(/pas écrire/.test(await tryKey(GOOD)),'clé en lecture seule refusée');
  ok(await page.evaluate(()=>!syncOn()&&!localStorage.getItem('scanly_gh_token')),'aucun réglage gardé tant que la clé n’est pas bonne');
  G.write=true;await page.fill('#k362',' '+GOOD.slice(0,20)+'\n'+GOOD.slice(20)+' ');await page.click('#ok362');
  await page.waitForFunction(()=>!!localStorage.getItem('scanly_sync_last')&&!SY.busy,null,{timeout:20000}).catch(()=>{});await w(300);
  const s=await page.evaluate(()=>({o:SY.owner,r:SY.repo,on:syncOn(),last:!!SY.last,err:SY.err,d:Math.round((localStorage.getItem('scanly_ghexp362')-Date.now())/864e5),step:localStorage.getItem('scanly_setup362')}));
  ok(s.o==='famille-test'&&s.r==='scanly-data'&&s.on&&s.last&&!s.err,'clé valide : pseudo trouvé seul, bibliothèque envoyée',JSON.stringify(s));
  ok(s.d===366&&!s.step,'date de fin de clé gardée, assistant terminé');
  ok(await vis('#qr346'),'puis « Ajouter un appareil (QR code) »');if(OUT)await page.screenshot({path:`${OUT}_${W}_fini.png`});
  await page.click('#qr346');ok(await page.waitForSelector('#qrImg346',{timeout:15000}).then(()=>true).catch(()=>false),'le QR code s’affiche');
  // le deuxième appareil récupère la bibliothèque et la date de fin
  let raw=[];for(let k=0;k<4&&!raw[0];k++){if(k){await page.evaluate(()=>share346());await page.waitForSelector('#qrImg346',{timeout:15000});}raw=await page.evaluate(async()=>{const i=document.querySelector('#qrImg346');await i.decode();return [((await detect79(i,{photo:true,formats:['qr_code']}))[0]||{}).rawValue,document.querySelector('#qrCode346').textContent.replace(/\D/g,'')];});} // le lecteur de Chromium rate environ 1 QR code sur 10, quel que soit le contenu : on en redemande un
  const B=await start({viewport:{width:820,height:1180}});B.st.github=T.st.github;await B.open(APP,600);await B.page.evaluate(()=>join346());await B.page.fill('#jnLink346',raw[0]);await B.page.waitForTimeout(300);await B.page.fill('#jnPin346',raw[1]);await B.page.click('#jnGo346');
  await B.page.waitForFunction(()=>books.length===2,null,{timeout:20000}).catch(()=>{});
  ok(await B.page.evaluate(()=>books.length===2&&+localStorage.getItem('scanly_ghexp362')>Date.now()),'deuxième appareil par QR code : livres et date de fin reçus');await B.close();
  // expiration
  await page.evaluate(()=>closeModal());
  ok(await page.evaluate(()=>remind362())===false,'clé récente : aucun rappel');
  await page.evaluate(()=>{localStorage.setItem('scanly_ghexp362',String(Date.now()+10*864e5));remind362();});await page.waitForFunction(()=>{const e=document.querySelector('#exp362');return e&&!e.hidden;},null,{timeout:15000}).catch(()=>{});
  ok(await vis('#exp362'),'10 jours avant la fin : rappel');if(OUT)await page.screenshot({path:`${OUT}_${W}_rappel.png`});
  await page.click('[data-x362=renew]');await w(200);
  ok(await page.evaluate(()=>/Renouveler/.test(document.querySelector('.set362').textContent)&&!document.querySelector('.st362'))&&(await L()).q.target_name==='famille-test','« Renouveler » : seulement l’étape de la clé');
  await page.fill('#k362',GOOD);await page.click('#ok362');await page.waitForFunction(()=>/renouvelée/.test(document.querySelector('#mbox').textContent),null,{timeout:8000}).catch(()=>{});
  ok(await page.evaluate(()=>Math.round((localStorage.getItem('scanly_ghexp362')-Date.now())/864e5)===366&&!!SY.last&&syncOn()&&remind362()===false),'clé renouvelée : synchronisation gardée, plus de rappel');
  await settings();ok(await page.evaluate(()=>/valable jusqu/.test(document.querySelector('#syInfo').textContent)),'Paramètres : date de validité affichée');
  // enfant sans accord parental
  await page.evaluate(()=>{closeModal();localStorage.setItem('scanly_age340','child');localStorage.removeItem('scanly_consent340');setup362(1);});ok(!(await vis('.set362')),'sans accord parental : assistant fermé');
  const ov=await page.evaluate(()=>{localStorage.setItem('scanly_age340','adult');setup362(3);const b=document.querySelector('#mbox');return b.scrollWidth-b.clientWidth;});ok(ov<=1,'rien ne dépasse en largeur',ov);
  if(W==='PC')ok(await page.evaluate(()=>themes51().flatMap(t=>t.topics).some(p=>(p.v||[]).includes('3.62'))&&!helpCoverage61().some(x=>!x.ok)),'aide à jour');
  ok(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 }
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
