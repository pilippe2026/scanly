// V4.97 : abonnement Apple. Serveur : signature vérifiée (fausse autorité), renouvellement, arrêt, remboursement, essai unique, réserve de départ.
// Application iPhone (faux App Store) : essai, achat, restauration, fin ; ni code d'accès, ni Stripe à l'écran. Site et bêta : inchangés.
const {start,check,failures}=require('./harness');const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
const APP=path.resolve(process.argv[2]||'.'),OUT=process.argv[3]||'';const {serveur}=require('./serveur_vente');
const T=fs.mkdtempSync(path.join(os.tmpdir(),'v497-')),J=864e5,f=n=>path.join(T,n),ssl=(...a)=>execFileSync('openssl',a,{cwd:T,stdio:'pipe'});
/* chaîne de certificats faite comme celle d'Apple : racine, intermédiaire, feuille, avec les deux marques */
function chaine(nom,marques=true){
  const cle=n=>ssl('ecparam','-name',n==='f'?'prime256v1':'secp384r1','-genkey','-noout','-out',nom+n+'.key');['r','i','f'].forEach(cle);
  fs.writeFileSync(f(nom+'.cnf'),`[i]\nbasicConstraints=critical,CA:TRUE\n${marques?'1.2.840.113635.100.6.2.1=ASN1:NULL\n':''}[f]\nbasicConstraints=critical,CA:FALSE\n${marques?'1.2.840.113635.100.6.11.1=ASN1:NULL\n':''}`);
  ssl('req','-x509','-new','-key',nom+'r.key','-sha384','-days','900','-subj','/CN=Racine '+nom,'-out',nom+'r.pem');
  for(const [x,par,cn] of [['i','r','Inter'],['f','i','Feuille']]){ssl('req','-new','-key',nom+x+'.key','-subj','/CN='+cn+' '+nom,'-out',nom+x+'.csr');ssl('x509','-req','-in',nom+x+'.csr','-CA',nom+par+'.pem','-CAkey',nom+par+'.key','-set_serial','7','-sha384','-days','800','-extfile',nom+'.cnf','-extensions',x,'-out',nom+x+'.pem');}
  const C=['f','i','r'].map(x=>new crypto.X509Certificate(fs.readFileSync(f(nom+x+'.pem')))),k=crypto.createPrivateKey(fs.readFileSync(f(nom+'f.key'))),b=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
  return {empreinte:crypto.createHash('sha256').update(C[2].raw).digest('hex'),signer:(o,x5c=C.map(c=>c.raw.toString('base64')))=>{const t=b({alg:'ES256',x5c})+'.'+b(o);return t+'.'+crypto.sign('sha256',Buffer.from(t),{key:k,dsaEncoding:'ieee-p1363'}).toString('base64url');},x5c:C.map(c=>c.raw.toString('base64'))};
}
const A=chaine('vrai'),F=chaine('faux'),N=chaine('nu',false),now=Date.now();
const tx=(o={})=>({bundleId:'fr.libraid.app',productId:'fr.libraid.app.ia.mois',type:'Auto-Renewable Subscription',environment:'Production',originalTransactionId:'1000',transactionId:'1',purchaseDate:now-1000,expiresDate:now+30*J,signedDate:now,...o});
const recu=(id,o={})=>({bundleId:'fr.libraid.app',receiptType:'Production',appTransactionId:id,receiptCreationDate:now,...o});

async function cote(){
  const ok=(c,l,x)=>check(c,'Serveur : '+l,x),S=await serveur({APPLE_RACINE:A.empreinte}),post=async(op,b,h)=>{const r=await S.brut('/ia/apple/'+op,{b,h});return {s:r.status,d:await r.json()};},achat=(o,C=A,x)=>post('achat',{transaction:C.signer(tx(o),x)});
  const a=await achat();ok(a.s===200&&a.d.etat==='actif'&&/^SB-/.test(a.d.code)&&a.d.formule==='mois','achat signé : accès ouvert',JSON.stringify(a.d));
  ok((await achat()).d.code===a.d.code&&[...S.D.keys()].filter(k=>k.startsWith('c:')).length===1,'même abonnement sur un autre appareil : même accès, un seul compte');
  const bon=A.signer(tx()),P=bon.split('.'),truque=[P[0],Buffer.from(JSON.stringify(tx({expiresDate:now+9e10}))).toString('base64url'),P[2]].join('.');
  const refus=[['autre autorité',F.signer(tx())],['date changée',truque],['racine vraie collée sur une fausse chaîne',F.signer(tx(),[F.x5c[0],F.x5c[1],A.x5c[2]])],['feuille fausse',F.signer(tx(),[F.x5c[0],A.x5c[1],A.x5c[2]])],['autre application',A.signer(tx({bundleId:'com.autre'}))],['autre produit',A.signer(tx({productId:'fr.libraid.app.cadeau'}))],['achat local Xcode',A.signer(tx({environment:'Xcode'}))],['signature datée du futur',A.signer(tx({signedDate:now+J}))],['vide','']];
  for(const [l,t] of refus)ok((await post('achat',{transaction:t})).s===400,'refusé : '+l);
  const S2=await serveur({APPLE_RACINE:N.empreinte});ok((await S2.brut('/ia/apple/achat',{b:{transaction:N.signer(tx())}})).status===400,'refusé : certificats sans les marques d’Apple');
  const S3=await serveur();ok((await S3.brut('/ia/apple/achat',{b:{transaction:bon}})).status===400,'sans réglage, seule la vraie racine d’Apple est admise');
  // forfait : 1 € par mois + 1,5 € une seule fois ; passage à l'année : complété à 3 €
  const cher=()=>S.ia(a.d.code,{model:'claude-sonnet-5-5',max_tokens:500,messages:[{role:'user',content:'x'}]});S.rep=()=>({status:200,body:{content:[],usage:{input_tokens:0,output_tokens:65218}}});   // 0,60 €
  let n=0;while(n<9&&(await cher()).s===200)n++;ok(n===5,'premier mois : 2,50 € d’IA puis arrêt',n);ok((await cher()).d.error.type==='forfait_epuise'&&(await S.compte(a.d.code)).d.utilise===100,'forfait épuisé annoncé');
  const an=await achat({productId:'fr.libraid.app.ia.an',expiresDate:now+365*J,transactionId:'2'});ok(an.d.formule==='an'&&an.d.code===a.d.code,'passage à l’année');n=0;while(n<9&&(await cher()).s===200)n++;ok(n===2||n===3,'réserve complétée, pas doublée',n);
  await achat({productId:'fr.libraid.app.ia.an',expiresDate:now+365*J,transactionId:'2'});ok((await cher()).s===402,'relire le même achat ne redonne rien');
  // avis d'Apple
  const avis=(t,r,type='X')=>post('avis',{signedPayload:A.signer({notificationType:type,signedDate:now,data:{bundleId:'fr.libraid.app',environment:'Production',signedTransactionInfo:A.signer(tx(t)),...(r?{signedRenewalInfo:A.signer({signedDate:now,autoRenewStatus:1,...r})}:{})}})}),cli=o=>[...S.D].find(([k,v])=>k.startsWith('c:')&&v.nom.endsWith(o))[1];
  const B={originalTransactionId:'2000'};await avis({...B,expiresDate:now+5*J});ok(cli('2000').abo==='actif','avis reçu avant l’application : abonnement déjà connu');
  await avis({...B,expiresDate:now+5*J},{autoRenewStatus:0,signedDate:now+10});ok(cli('2000').abo==='resilie'&&cli('2000').fin===new Date(now+5*J).toISOString().slice(0,10),'arrêt demandé : accès jusqu’à la fin payée');
  await avis({...B,expiresDate:now+5*J},{autoRenewStatus:1,signedDate:now-10});ok(cli('2000').abo==='resilie','ancien avis arrivé en retard : ignoré');
  await achat({...B,expiresDate:now+35*J,transactionId:'3'});ok(cli('2000').abo==='actif'&&cli('2000').jusqu===new Date(now+35*J).toISOString().slice(0,10),'abonnement repris');
  await avis({...B,expiresDate:now+5*J,revocationDate:now});ok(cli('2000').abo==='actif','remboursement d’une ancienne période : l’accès actuel reste');
  const c2=(await achat({...B,expiresDate:now+35*J})).d.code;await avis({...B,expiresDate:now+35*J,revocationDate:now});ok((await S.ia(c2)).s===403&&(await achat({...B,expiresDate:now+35*J,revocationDate:now})).d.etat==='termine','remboursé : accès coupé tout de suite');
  ok((await achat({...B,expiresDate:now+20*J,purchaseDate:now+5000,transactionId:'9'})).d.etat==='actif'&&(await S.ia(c2)).s===200,'nouvel achat après un remboursement : rouvert');
  await avis({originalTransactionId:'3000',expiresDate:now-3*J},{gracePeriodExpiresDate:now+10*J});ok((await S.compte([...S.D].find(([k])=>k==='ap:P3000')[1].code)).s===200,'paiement en échec : accès gardé pendant le délai d’Apple');
  ok((await achat({originalTransactionId:'4000',expiresDate:now-5*J})).d.etat==='termine','abonnement fini : pas d’accès');
  ok((await post('avis',{signedPayload:F.signer({data:{}})})).s===400&&(await post('avis',{signedPayload:A.signer({notificationType:'TEST',signedDate:now,data:{}})})).s===200,'faux avis refusé, avis d’essai d’Apple accepté');
  // essai
  const e=await post('essai',{application:A.signer(recu('77'))});ok(e.s===200&&e.d.essai&&(await post('essai',{application:A.signer(recu('77'))})).d.code===e.d.code,'essai : un seul par compte Apple, même après réinstallation');
  ok((await post('essai',{application:F.signer(recu('78'))})).s===400,'essai : reçu d’une autre autorité refusé');
  ok((await S.ia(e.d.code,{model:'claude-haiku-5-5',max_tokens:50,tools:[{type:'web_search_20260318',name:'web_search'}],messages:[{role:'user',content:'x'}]})).d.error.type==='web_abonnes','essai : recherche web réservée aux abonnés');
  ok((await S.ia(e.d.code)).s===200&&(await S.ia(e.d.code,{model:'claude-sonnet-5-5',max_tokens:500,messages:[{role:'user',content:'x'}]})).s===200&&(await S.ia(e.d.code)).d.error.type==='essai_fini','essai : s’arrête une fois consommé');
  ok((await S.fam('ab'.repeat(16),'cd'.repeat(32),'','POST',null,{'x-scanibook-relais':e.d.code})).s===401,'essai : pas de bibliothèque familiale en ligne');
  S.env.ESSAIS_MOIS='0.2';ok((await post('essai',{application:A.signer(recu('79'))})).s===503,'nombre d’essais du mois limité');
  const o=h=>S.brut('/ia/apple/achat',{b:{transaction:bon},h:{origin:h}});ok((await o('capacitor://localhost')).headers.get('access-control-allow-origin')==='capacitor://localhost'&&(await o('https://autre.test')).status===403,'ouvert à l’application, fermé aux autres sites');
}

(async()=>{
  await cote();
  const ED=require(path.join(APP,'outils','edition_vendue.js')),base=JSON.parse(fs.readFileSync(path.join(APP,'vente/edition.json'),'utf8')),D=f('app');await ED.fabriquer(D,{...base,...JSON.parse(fs.readFileSync(path.join(APP,'mobile/edition.json'),'utf8')),serveur:'https://vente.test'});
  const PB=fs.readFileSync(path.join(APP,'mobile/ios/App/App.xcodeproj/project.pbxproj'),'utf8');{const D=[...PB.matchAll(/^\t\t(\w{24}) .*= \{/gm)].map(m=>m[1]);check(D.length>20&&new Set(D).size===D.length,'projet Xcode : aucun identifiant en double (sinon illisible)')}check((PB.match(/AbonnementPlugin\.swift/g)||[]).length===6&&/PurchaseHistory/.test(fs.readFileSync(path.join(APP,'mobile/ios/App/App/PrivacyInfo.xcprivacy'),'utf8')),'projet iPhone : extension ajoutée, historique d’achat déclaré');
  const S=await serveur({APPLE_RACINE:A.empreinte}),W=await start({viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}}),{page}=W;
  await W.ctx.route('https://vente.test/ia/**',async r=>{const q=r.request(),h=q.headers(),g={};if(h['x-scanibook-relais'])g['x-scanibook-relais']=h['x-scanibook-relais'];const x=await S.brut(new URL(q.url()).pathname,{method:q.method(),h:g,b:q.postData()||undefined});await r.fulfill({status:x.status,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:await x.text()});});
  const jm=A.signer(tx({originalTransactionId:'5001'})),ja=A.signer(tx({originalTransactionId:'5001',productId:'fr.libraid.app.ia.an',expiresDate:now+365*J})),app=A.signer(recu('5001'));
  await W.ctx.addInitScript(({jm,ja,app})=>{window.AS={jm,ja,actif:'',rep:'achete',gere:0,prix:true};const P={offres:async()=>({offres:AS.prix?[{id:'fr.libraid.app.ia.mois',prix:'4,99 €',valeur:4.99,devise:'EUR'},{id:'fr.libraid.app.ia.an',prix:'29,99 €',valeur:29.99,devise:'EUR'}]:[]}),
    acheter:async({id})=>{if(AS.rep!=='achete')return {etat:AS.rep};AS.actif=/an$/.test(id)?AS.ja:AS.jm;return {etat:'achete',jws:AS.actif};},etat:async()=>AS.actif?{jws:AS.actif}:{},restaurer:async()=>AS.actif?{jws:AS.actif}:{},gerer:async()=>{AS.gere++;},application:async()=>({jws:app}),addListener:(e,f)=>{AS.change=f;}};
    window.Capacitor={isNativePlatform:()=>true,Plugins:{Abonnement:P}};},{jm,ja,app});
  await W.open(D,500);await page.evaluate(()=>{localStorage.setItem('scanly_age340','adult');localStorage.setItem('scanly_accord463',JSON.stringify({claude:'2027-01-01'}));document.querySelector('#who342')?.remove();document.querySelectorAll('#welcome.on').forEach(e=>e.classList.remove('on'));});
  const txt=()=>page.evaluate(()=>document.querySelector('#mbox,#modal').innerText),shot=async k=>{if(OUT)await page.screenshot({path:`${OUT}_${k}.png`});},att=(f,a)=>page.waitForFunction(f,a,{timeout:9000}).then(()=>true,()=>false);
  await page.evaluate(()=>{window.repris=0;code400(()=>{repris++;});});await page.waitForSelector('[data-ach497]');await page.waitForTimeout(400);await shot('offre');const t=await txt();
  check(/29,99\s€ par an/.test(t)&&/4,99\s€ par mois/.test(t)&&/2,49\s€ par mois/.test(t)&&/Restaurer/.test(t)&&/Conditions d’utilisation/.test(t)&&/Confidentialité/.test(t)&&/Renouvelé automatiquement/.test(t),'première photo : prix, durée, renouvellement, restauration et conditions affichés');
  check(!/code|SB-|Stripe/i.test(t.replace(/codes-barres/g,''))&&!await page.$('#k400'),'aucun code d’accès demandé');
  await page.evaluate(()=>{closeModal();code400(()=>{repris++;});});await page.waitForTimeout(400);check(await page.evaluate(()=>!document.querySelector('.f497 details')&&/Renouvelé automatiquement/.test(document.querySelector('.f497').innerText)),'rouvert : conditions de renouvellement jamais repliées');
  const g=await page.evaluate(()=>{const b=[...document.querySelectorAll('#modal [data-ach497],#modal [data-essai497],#modal [data-rest497]')].map(x=>x.getBoundingClientRect());return b.every(r=>r.height>=40&&r.left>=0&&r.right<=innerWidth);});check(g,'boutons assez grands et dans l’écran');
  await page.click('[data-essai497]');check(await att(()=>repris===1)&&await page.evaluate(()=>IA.ready()&&AB497.v.etat==='essai'&&!document.querySelector('#modal.on')),'essai gratuit : ouvert, la photo reprend');
  check(await page.evaluate(()=>/abonnement/.test(IA.over('web.auto')||'')&&!IA.over('tranche.auto')),'essai : pas de recherche web en fond');
  await page.evaluate(()=>settings51('#ia400'));await att(()=>/%/.test(document.querySelector('#f400').textContent));await shot('essai');check(/Essai gratuit/.test(await page.textContent('#ia400'))&&!await page.$('#ia400 [data-essai497]'),'Paramètres : essai en cours, avancement montré');
  S.rep=()=>({status:200,body:{content:[{type:'text',text:'ok'}],stop_reason:'end_turn',usage:{input_tokens:0,output_tokens:65218}}});
  const fin=await page.evaluate(async()=>{const r=[];for(let i=0;i<2;i++)r.push(await gemini([{text:'x'}],{task:'assistant'}).then(()=>'ok',e=>e.message));return r;});check(fin[0]==='ok'&&/essai gratuit/.test(fin[1])&&await page.evaluate(()=>!IA.ready()&&AB497.v.etat==='essai_fini'),'fin de l’essai dite clairement, puis l’abonnement est proposé',JSON.stringify(fin));
  check(/essai gratuit est terminé/.test(await page.textContent('#ia400'))&&!await page.$('[data-essai497]'),'écran à jour, essai non reproposé');
  await page.waitForSelector('[data-ach497]');await page.evaluate(()=>{AS.rep='annule';});await page.click('[data-ach497$=mois]');await page.waitForTimeout(400);check(await page.evaluate(()=>!IA.ready()&&!document.querySelector('#m400').textContent&&!document.querySelector('[data-ach497]').disabled),'achat annulé : rien ne change, sans message d’erreur');
  await page.evaluate(()=>{AS.rep='attente';});await page.click('[data-ach497$=mois]');check(await att(()=>/en attente/.test(document.querySelector('#m400').textContent)),'achat à faire accepter : dit');
  await page.evaluate(()=>{AS.rep='achete';});await page.click('[data-ach497$=mois]');check(await att(()=>IA.ready()&&/mois actif/.test(document.querySelector('#ia400').textContent)&&/renouvelé/i.test(document.querySelector('#f400').textContent)),'achat : IA activée, renouvellement affiché');await shot('abonne');
  await page.click('[data-gerer497]');await page.waitForTimeout(300);check(await page.evaluate(()=>AS.gere===1),'gérer : page d’Apple ouverte');
  check(await page.evaluate(async()=>{AS.actif=AS.ja;AS.change();await new Promise(r=>setTimeout(r,600));return AB497.v.formule==='an'&&/an actif/.test(document.querySelector('#ia400').textContent);}),'passage à l’année signalé par l’App Store : suivi');
  await page.evaluate(()=>{localStorage.removeItem('scanly_ia_relay_token');localStorage.removeItem('scanly_abo497');maj497();});await page.click('[data-rest497]');check(await att(()=>IA.ready()&&AB497.v.formule==='an'),'restaurer : abonnement retrouvé');
  check(await page.evaluate(async()=>{AS.actif='';AB497.v={...AB497.v,fin:'2026-01-01'};await suivre497();return !IA.ready()&&/abonnement est terminé/.test(document.querySelector('#ia400').textContent);}),'abonnement fini : IA arrêtée, offres de retour');
  await page.evaluate(()=>{AS.prix=false;AB497.offres=null;maj497();});check(await att(()=>!!document.querySelector('[data-lire497]')),'App Store muet : dit, avec « Réessayer »');
  check(await page.evaluate(()=>{const t=themes51().flatMap(t=>t.topics).find(p=>p.k328);return t.t==='Abonnement à l’IA'&&!/code|Stripe/i.test(JSON.stringify(t.steps.map(s=>s.x)));}),'aide : essai, abonnement, arrêt');
  const js=fs.readFileSync(path.join(D,'js/scanibook.js'),'utf8');check(!/code d’accès (à l’)?IA/i.test(js.replace(/Ce code d’accès IA[^"]*/g,'')),'plus de « code d’accès IA » dans l’application');
  const priv=await page.evaluate(()=>{openPrivacy325();return document.body.textContent.replace(/<script[^]*/,'');});check(/paiement est fait par Apple/.test(priv)&&!/Stripe|code d’accès/.test(priv),'confidentialité : Apple, pas Stripe',(priv.match(/.{60}(Stripe|code d’accès).{40}/g)||[]).join(' || ')+' '+/paiement est fait par Apple/.test(priv));
  await page.evaluate(()=>{localStorage.setItem('scanly_age340','child');});check(await page.evaluate(()=>!/S’abonner/.test(ia400())),'moins de 18 ans : rien à acheter');
  check(!W.errors.length,'aucune erreur JavaScript',W.errors.join(' | '));await W.close();
  const site=f('site');await ED.fabriquer(site,base);const V=await start({viewport:{width:390,height:844}});await V.open(site,400);check(await V.page.evaluate(()=>{localStorage.setItem('scanly_age340','adult');return /c400/.test(ia400())&&!/data-ach497/.test(ia400());}),'site vendu : toujours le code d’accès');await V.close();
  console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
