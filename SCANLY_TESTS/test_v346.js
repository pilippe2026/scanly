// V3.46 : rejoindre la bibliothèque familiale par QR code — l'appareil relié montre un QR code + code à 6 chiffres
// (jeton chiffré, expiration 10 min), le nouvel appareil le lit et récupère la bibliothèque sans saisir de jeton.
const {start,check,failures}=require('./harness');const fakeGH=require('./fakegithub');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 const gh=fakeGH(),A=await start({viewport:{width:1440,height:900}}),B=await start({viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}});A.st.github=gh;B.st.github=gh;
 for(const T of [A,B])await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');});
 await A.open(APP,600);await B.open(APP,600);const w=(T,ms)=>T.page.waitForTimeout(ms);
 check(await A.page.evaluate(()=>VERSION>='3.46'),'version ≥ 3.46');
 const vis=(T,sel)=>T.page.evaluate(s=>{const e=document.querySelector(s);return !!e&&getComputedStyle(e).display!=='none'&&e.getClientRects().length>0;},sel);
 // A : relié à GitHub, 3 livres envoyés
 await A.page.evaluate(async()=>{localStorage.setItem('scanly_gh_owner','famille');localStorage.setItem('scanly_gh_token','github_pat_SECRET123456789');localStorage.setItem('scanly_sync_auto','0');localStorage.setItem('scanly_device','PC du salon');SY.branch=null;
  const c=await newCase('Salon',3);await DB.putMany('books',['b1','b2','b3'].map((id,i)=>newBook({id,title:'Livre '+(i+1),author:'Auteur',caseId:c.id,row:1,position:i})));await load();await syncPush(true);});
 // 1. Paramètres de A : bouton « Ajouter un appareil »
 await A.page.evaluate(()=>openSettings());await w(A,500);await A.page.evaluate(()=>{const d=document.querySelector('#mbox details[data-k=v97save]');if(d)d.open=true;});await w(A,200);
 check(await vis(A,'#qr346')&&!(await A.page.$('#jn346')),'appareil relié : « 📱 Ajouter un appareil (QR code) » dans Sauvegarde et appareils');
 await A.page.click('#qr346');await A.page.waitForSelector('#qrImg346',{timeout:15000}).catch(()=>{});await w(A,300);
 const q=await A.page.evaluate(async()=>{const img=document.querySelector('#qrImg346');const code=(document.querySelector('#qrCode346')||{}).textContent||'';
  let raw='';try{await img.decode();const r=await detect79(img,{photo:true,formats:['qr_code']});raw=(r[0]||{}).rawValue||'';}catch(e){raw='ERR '+e.message;}
  return {img:!!img,code:code.replace(/\D/g,''),raw,warn:(document.querySelector('.warn346')||{}).textContent||'',left:(document.querySelector('#qrLeft346')||{}).textContent||''};});
 check(q.img&&/^\d{6}$/.test(q.code),'QR code + code à 6 chiffres affichés',q.code);
 check(/#j346=[A-Za-z0-9_-]{60,}$/.test(q.raw),'le QR code se relit : lien vers l’application #j346=…',q.raw.slice(0,80));
 check(!q.raw.includes('SECRET')&&!q.raw.includes('famille'),'jeton et pseudo chiffrés (absents du QR code en clair)');
 check(/accès/.test(q.warn)&&/photographiez/.test(q.warn),'avertissement : le QR code donne l’accès, ne pas le photographier ni l’envoyer');
 check(/expire dans [89]:\d\d/.test(q.left),'compte à rebours d’expiration (10 min)',q.left);
 if(OUT)await A.page.screenshot({path:OUT+'_PC_qr.png'});
 // expiration côté A : le QR disparaît
 await A.page.evaluate(()=>{const n=Date.now;window.__now346=n;Date.now=()=>n()+11*60*1000;});await w(A,1300);
 check(await A.page.evaluate(()=>!document.querySelector('#qrImg346')&&!!document.querySelector('#qrNew346')&&/—/.test(document.querySelector('#qrCode346').textContent)),'après 10 min : QR et code effacés, « Nouveau QR code »');
 await A.page.evaluate(()=>{closeModal();});
 // 2. B : nouvel appareil vide → accueil « Déjà SCANIBOOK sur un autre appareil ? »
 check(await vis(B,'#wjoin346'),'accueil (bibliothèque vide) : « Déjà SCANIBOOK sur un autre appareil ? »');
 await B.page.click('#wjoin346');await w(B,500);
 check(await vis(B,'#jnScan346 .cam346')&&await vis(B,'#jnLink346'),'fenêtre « Rejoindre » : caméra dans l’application, photo ou lien collé');
 if(OUT)await B.page.screenshot({path:OUT+'_iPhone_scan.png'});
 await B.page.fill('#jnLink346','https://exemple.fr/pas-un-qr');await w(B,200);
 check(await B.page.evaluate(()=>!document.querySelector('#jnCode346').hidden?false:true),'un autre lien est refusé');
 await B.page.fill('#jnLink346',q.raw);await w(B,300);
 check(await vis(B,'#jnPin346'),'lien SCANIBOOK lu → code à 6 chiffres demandé');
 const bad=String((+q.code+1)%1000000).padStart(6,'0');
 await B.page.fill('#jnPin346',bad);await B.page.click('#jnGo346');await B.page.waitForFunction(()=>/incorrect/.test(document.querySelector('#jnMsg346').textContent),null,{timeout:8000}).catch(()=>{});
 check(await B.page.evaluate(()=>/incorrect/.test(document.querySelector('#jnMsg346').textContent)&&!localStorage.getItem('scanly_gh_token')),'mauvais code : refusé, rien enregistré');
 await B.page.fill('#jnPin346',q.code.slice(0,3)+' '+q.code.slice(3));await B.page.fill('#jnDev346','iPhone de Léa');await B.page.click('#jnGo346');
 await B.page.waitForFunction(()=>books.length===3,null,{timeout:15000}).catch(()=>{});
 const j=await B.page.evaluate(()=>({o:localStorage.getItem('scanly_gh_owner'),r:localStorage.getItem('scanly_gh_repo'),t:localStorage.getItem('scanly_gh_token'),d:localStorage.getItem('scanly_device'),n:books.length,err:SY.err,modal:document.querySelector('#modal').classList.contains('on')}));
 check(j.o==='famille'&&j.r==='scanly-data'&&j.t==='github_pat_SECRET123456789'&&j.d==='iPhone de Léa','bon code : pseudo, dépôt, jeton et nom de l’appareil enregistrés',JSON.stringify({...j,t:j.t&&j.t.slice(0,8)}));
 check(j.n===3&&!j.err,'la bibliothèque de A arrive sur B',JSON.stringify(j));
 // 3. QR code expiré refusé ; lien ouvert directement (#j346=…)
 const C=await start({viewport:{width:1280,height:800}});C.st.github=gh;await C.open(APP,400);
 const old=await A.page.evaluate(async()=>{const p=await seal346({o:'x',r:'scanly-data',t:'tok',e:Date.now()-20*60*1000,f:'PC'},'123456');return link346(p);});
 await C.page.evaluate(u=>join346(u),old);await w(C,300);await C.page.fill('#jnPin346','123456');await C.page.click('#jnGo346');
 await C.page.waitForFunction(()=>/expiré/.test(document.querySelector('#jnMsg346').textContent),null,{timeout:8000}).catch(()=>{});
 check(await C.page.evaluate(()=>/expiré/.test(document.querySelector('#jnMsg346').textContent)&&!localStorage.getItem('scanly_gh_token')),'QR code expiré : refusé');
 await C.page.evaluate(()=>closeModal());
 const fresh=await A.page.evaluate(async()=>{Date.now=window.__now346;const p=await seal346({o:'famille',r:'scanly-data',t:'github_pat_SECRET123456789',e:Date.now()+5*60*1000,f:'PC'},'654321');return p;});
 await C.page.goto('https://scanly.test/#j346='+fresh);await C.page.waitForSelector('#jnPin346',{state:'visible',timeout:15000}).catch(()=>{});
 check(await vis(C,'#jnPin346')&&await C.page.evaluate(()=>!location.hash),'lien ouvert directement : code demandé, lien effacé de la barre d’adresse');
 await C.close();
 // 4. moins de 15 ans sans accord : indisponible
 await B.page.evaluate(()=>{localStorage.setItem('scanly_age340','child');localStorage.removeItem('scanly_consent340');AGE340.apply();openSettings();});await w(B,400);
 check(!(await vis(B,'#pJoin346')),'moins de 15 ans sans accord parental : pas de QR code');
 await B.page.evaluate(()=>{localStorage.setItem('scanly_age340','adult');AGE340.apply();closeModal();});
 // 5. aide
 check(await B.page.evaluate(()=>themes51().some(t=>t.k==='save'&&t.topics.some(p=>p.k346&&p.v.includes('3.46')))),'aide « ? » : sujet « Ajouter un appareil par QR code » (3.46)');
 const errs=[...A.errors,...B.errors];check(!errs.length,'aucune erreur JavaScript',errs.join(' | '));
 await A.close();await B.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon');process.exit(failures()?1:0);
})();
