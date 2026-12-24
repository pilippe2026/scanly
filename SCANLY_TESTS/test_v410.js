// V4.1 : vente en règle — offre fermée tant que le vendeur n'est pas renseigné, commande par Stripe (simulé), code livré,
// abonnement mensuel prolongé à chaque paiement, résiliation et rétractation en deux étapes avec accusé, remboursement, page de gestion, pages légales, liens dans l'application.
const {start,check,failures}=require('./harness'),{serveur,GEST,FAUX}=require('./serveur_vente');const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto');
const APP=path.resolve(process.argv[2]||'.'),OUT=process.argv[3]||'',WH='whsec_test_0123456789',SITE='https://scanly.test';
const {fabriquer,manques}=require(path.join(APP,'outils','edition_vendue.js')),REEL=JSON.parse(fs.readFileSync(path.join(APP,'vente','edition.json'),'utf8'));
const PLEINE={...REEL,editeur:'Camille Test EI',contact:'aide@exemple.test',telephone:'01 00 00 00 00',adresse:'1 rue de l’Essai, 75000 Paris',immatriculation:'RNE 000 000 000',mediateur:'Médiateur Test',mediateur_adresse:'2 rue du Test, Paris',mediateur_site:'https://mediateur.test/',prix:4.9};
let n=0;
/* serveur + faux Stripe : garde les pages de paiement et les remboursements */
async function boutique(dist,vars={}){
  const url=`https://stripe${++n}.test/v1`,S=await serveur({STRIPE_KEY:'sk_test_x',STRIPE_WEBHOOK:WH,STRIPE_URL:url,ASSETS:{fetch:async r=>{const f=path.join(dist,new URL(r.url).pathname);return fs.existsSync(f)?new Response(fs.readFileSync(f)):new Response('',{status:404});}},...vars});
  const St={ses:new Map(),abo:new Map(),arrets:[],remb:[],cles:[],panne:false};S.St=St;
  FAUX.set(url+'*',async(u,o)=>{const p=String(u).slice(url.length),b=Object.fromEntries(new URLSearchParams(o.body||'')),J=(d,s=200)=>new Response(JSON.stringify(d),{status:s});St.cles.push(o.headers['idempotency-key']||'');
    if(St.panne)return J({error:{type:'api_error'}},500);
    if(p==='/checkout/sessions'){const id='cs_test_'+crypto.randomBytes(8).toString('hex'),m={};for(const k in b){const x=/^metadata\[(.+)\]$/.exec(k);if(x)m[x[1]]=b[k];}const s={id,url:'https://checkout.stripe.com/c/pay/'+id,payment_status:'unpaid',created:Math.floor(Date.now()/1000),metadata:m,amount_total:+b['line_items[0][price_data][unit_amount]'],brut:b};St.ses.set(id,s);return J(s);}
    if(p.startsWith('/checkout/sessions/')){const s=St.ses.get(p.slice(19));return s?J(s):J({error:{code:'resource_missing'}},404);}
    if(p.startsWith('/subscriptions/')){const id=p.slice(15),a=St.abo.get(id);if(!a||a.status==='canceled')return J({error:{code:'resource_missing'}},404);if(o.method==='DELETE'){a.status='canceled';St.arrets.push(id);}if(b.cancel_at_period_end)a.cancel_at_period_end=b.cancel_at_period_end==='true';return J(a);}
    if(p.startsWith('/invoice_payments?')){const i=new URLSearchParams(p.split('?')[1]).get('invoice');return J({data:[{payment:{type:'payment_intent',payment_intent:i.replace('in_','pi_')}}]});}
    if(p==='/refunds'){St.remb.push(b);return J({id:'re_1',status:'succeeded'});}return J({},404);});
  S.payer=(id,mail)=>{const s=St.ses.get(id);St.abo.set('sub_'+id,{id:'sub_'+id,status:'active',metadata:{commande:s.metadata.commande},items:{data:[{current_period_end:Math.floor(Date.now()/1000)+30*86400}]}});return Object.assign(s,{payment_status:'paid',subscription:'sub_'+id,invoice:'in_'+id,customer_details:{email:mail}});};
  S.mois=(ref,fin)=>S.stripe('invoice.paid',{parent:{type:'subscription_details',subscription_details:{metadata:{commande:ref}}},lines:{data:[{period:{end:Math.floor(fin/1000)}}]}});
  S.stripe=(type,object,{secret=WH,t=Math.floor(Date.now()/1000)}={})=>{const c=JSON.stringify({type,data:{object}});return S.brut('/ia/vente/stripe',{h:{'stripe-signature':`t=${t},v1=${crypto.createHmac('sha256',secret).update(t+'.'+c).digest('hex')}`},b:c});};
  S.v=async(op,b,ip)=>{const r=await S.brut('/ia/vente/'+op,{h:{'cf-connecting-ip':ip||'ip'+(++n)},b});return {s:r.status,d:await r.json()};};
  return S;
}
async function serveurVente(VIDE,DIST){
  const ok=(c,l,x)=>check(c,'Serveur : '+l,x),acc={accord:true,centimes:490,cgv:PLEINE.conditions};
  {const F=await boutique(VIDE);ok((await F.v('commander',{accord:true})).s===503&&!F.St.ses.size,'vendeur non renseigné : vente fermée');}
  {const F=await boutique(DIST,{STRIPE_KEY:''});ok((await F.v('commander',acc)).s===503,'Stripe non branché : vente fermée');}
  const S=await boutique(DIST);
  ok((await S.v('commander',{...acc,accord:false})).s===400&&(await S.v('commander',{...acc,centimes:1})).s===409&&!S.St.ses.size,'sans accord ou avec un ancien prix : pas de paiement');
  const c=await S.v('commander',acc),s=[...S.St.ses.values()][0],b=s.brut;
  ok(c.d.url===s.url&&b['line_items[0][price_data][unit_amount]']==='490'&&b['line_items[0][price_data][recurring][interval]']==='month'&&b.mode==='subscription'&&b.success_url.endsWith('?s={CHECKOUT_SESSION_ID}'),'page de paiement au bon prix, chaque mois');
  const pied=b['subscription_data[invoice_settings][footer]'],code=b['subscription_data[invoice_settings][custom_fields][1][value]'],ref=s.metadata.commande;
  ok(b['subscription_data[metadata][commande]']===ref&&/Camille Test EI/.test(pied)&&/vente\/resiliation/.test(pied)&&/vente\/retractation/.test(pied)&&/14 jours/.test(pied)&&/Médiateur Test/.test(pied)&&/conformité/.test(pied)&&!/\{site\}|undefined/.test(pied)&&pied.length<5000,'factures : vendeur, résiliation, rétractation, garanties, médiateur');
  ok((await S.compte(code)).s===401&&(await S.v('commande',{s:s.id})).d.etat==='attente','avant paiement : le code n’ouvre rien');
  S.payer(s.id,'Client@Exemple.test');
  ok((await S.stripe('checkout.session.completed',s,{secret:'faux'})).status===400&&(await S.stripe('checkout.session.completed',s,{t:Math.floor(Date.now()/1000)-900})).status===400&&(await S.compte(code)).s===401,'message de Stripe non signé ou trop vieux refusé');
  await S.stripe('checkout.session.completed',s);await S.stripe('checkout.session.completed',s);
  const k=(await S.compte(code)).d,M=(await S.v('commande',{s:s.id})).d,G=(await S.ges('liste')).d;
  ok(M.code===code&&M.commande===ref&&G.clients.length===1&&G.clients[0].nom===ref,'payé : code actif une seule fois, remontré sur la page Merci');
  const J=t=>new Date(t).toISOString().slice(0,10),VK='v:'+ref,CK='c:'+S.D.get(VK).id,f1=S.D.get(VK).jusqu;
  ok(k.abo==='actif'&&k.fin===J(f1)&&M.fin===k.fin&&S.D.get(CK).fin===J(f1+2*864e5),'accès d’un mois, avec 2 jours pour encaisser le suivant',k.fin);
  await S.mois(ref,f1+30*864e5);await S.mois(ref,f1);ok((await S.compte(code)).d.fin===J(f1+30*864e5),'mois suivant payé : accès prolongé, jamais raccourci');
  {const c=S.D.get(CK),g=c.fin;c.fin=J(Date.now()-864e5);ok((await S.compte(code)).s!==200,'mois non payé : l’IA s’arrête');c.fin=g;}
  ok(!JSON.stringify([...S.D]).toLowerCase().includes('client@')&&!JSON.stringify([...S.D]).includes(code.slice(3)),'ni e-mail ni code gardés en clair');
  ok((await S.v('commande',{s:'cs_test_inconnue000'})).s===404&&(await S.v('commande',{s:'../x'})).s===404,'commande inconnue');
  // rétractation
  ok((await S.v('retracter',{nom:'A B',commande:ref,mail:'pas un mail'})).s===400,'champs exigés');
  let r=(await S.v('retracter',{nom:'A B',commande:ref,mail:'autre@exemple.test'})).d;ok(r.date&&!r.rembourse&&!S.St.remb.length&&(await S.compte(code)).s===200,'autre e-mail : enregistrée, à vérifier, rien de coupé');
  S.St.panne=true;r=(await S.v('retracter',{nom:'A B',commande:ref.toLowerCase(),mail:' client@exemple.test'})).d;
  ok(r.date&&!r.rembourse&&(await S.ges('liste')).d.retractations.some(x=>x.etat==='a_rembourser'),'Stripe en panne : déclaration reçue, signalée à rembourser');
  S.St.panne=false;const r2=(await S.v('retracter',{nom:'A B',commande:ref,mail:'client@exemple.test'})).d;
  ok(r2.rembourse&&r2.date===r.date&&S.St.arrets.includes('sub_'+s.id)&&S.St.remb.length===1&&S.St.remb[0].payment_intent==='pi_'+s.id&&S.St.cles.includes('retractation-'+ref),'nouvel envoi : abonnement arrêté, remboursé en entier, même accusé');
  await S.stripe('customer.subscription.deleted',{metadata:{commande:ref}});await S.mois(ref,f1+90*864e5);ok((await S.compte(code)).s===403&&(await S.v('commande',{s:s.id})).d.etat==='rembourse','code coupé, et il le reste');
  await S.v('retracter',{nom:'A B',commande:ref,mail:'client@exemple.test'});ok(S.St.remb.length===1,'jamais remboursé deux fois');
  // hors délai, puis résiliation
  await S.v('commander',acc);const s2=[...S.St.ses.values()][1];S.payer(s2.id,'b@exemple.test');await S.stripe('checkout.session.completed',s2);const K='v:'+s2.metadata.commande,v=S.D.get(K);v.paye-=30*864e5;
  r=(await S.v('retracter',{nom:'B C',commande:s2.metadata.commande,mail:'b@exemple.test'})).d;const code2=s2.brut['subscription_data[invoice_settings][custom_fields][1][value]'];
  ok(!r.rembourse&&S.St.remb.length===1&&(await S.compte(code2)).s===200,'après le délai : enregistrée, pas de remboursement automatique');
  const ref2=s2.metadata.commande,D2={nom:'B C',commande:ref2,mail:'b@exemple.test'},sub2=S.St.abo.get('sub_'+s2.id);
  r=(await S.v('resilier',{...D2,mail:'x@exemple.test'})).d;ok(r.date&&!r.fin&&!sub2.cancel_at_period_end,'résiliation avec un autre e-mail : enregistrée, à vérifier');
  S.St.panne=true;r=(await S.v('resilier',D2)).d;ok(r.fin===J(v.jusqu)&&(await S.ges('liste')).d.retractations.some(x=>x.etat==='a_resilier'&&x.type==='resiliation'),'Stripe en panne : résiliation reçue, signalée à faire');S.St.panne=false;
  const r3=(await S.v('resilier',D2)).d;ok(r3.date===r.date&&sub2.cancel_at_period_end===true&&sub2.status==='active'&&(await S.ges('liste')).d.retractations.some(x=>x.ref===ref2&&x.etat==='resilie'),'résiliation : plus de prélèvement après le mois payé');
  {const c=(await S.compte(code2)).d;ok(c.abo==='resilie'&&c.fin===J(v.jusqu)&&S.D.get('c:'+v.id).fin===c.fin,'accès gardé jusqu’à la fin du mois payé');}
  await S.stripe('customer.subscription.updated',{metadata:{commande:ref2},cancel_at_period_end:false});ok((await S.compte(code2)).d.abo==='actif','résiliation annulée dans Stripe : abonnement actif');
  await S.stripe('customer.subscription.deleted',{metadata:{commande:ref2}});ok((await S.compte(code2)).s===403,'abonnement arrêté tout de suite dans Stripe : code coupé');
  await S.v('commander',acc);const s3=[...S.St.ses.values()][2];S.payer(s3.id,'c@exemple.test');await S.stripe('checkout.session.completed',s3);S.D.get('v:'+s3.metadata.commande).jusqu=Date.now()-3600e3;
  await S.v('resilier',{nom:'C D',commande:s3.metadata.commande,mail:'c@exemple.test'});ok(S.St.arrets.includes('sub_'+s3.id),'mois suivant entamé et non payé : arrêt immédiat, rien de plus n’est prélevé');
  const q=(await S.ges('liste')).d.retractations.find(x=>x.etat==='a_verifier');await S.ges('classer',{id:q.k});ok((await S.ges('liste')).d.retractations.find(x=>x.k===q.k).etat==='classe','gestion : demande classée');
  let z;for(let i=0;i<11;i++)z=(await S.v('commander',{accord:false},'9.9.9.9')).s;ok(z===429,'commandes à la chaîne freinées');
}
(async()=>{
  const T0=fs.mkdtempSync(path.join(os.tmpdir(),'v410-')),VIDE=path.join(T0,'vide'),DIST=path.join(T0,'dist');
  await fabriquer(VIDE,{...PLEINE,editeur:'',mediateur:''});await fabriquer(DIST,{...PLEINE});
  const lire=(d,p)=>fs.readFileSync(path.join(d,'vente',p,'index.html'),'utf8');
  check(manques(PLEINE).length===0&&/pas ouverte/.test(lire(VIDE,''))&&/<button disabled>Commander/.test(lire(VIDE,''))&&/nom du vendeur à compléter/.test(lire(VIDE,'mentions')),'Pages : vendeur absent, page fermée et manques affichés');
  check(['','merci','conditions','mentions','retractation','resiliation'].every(p=>/Résilier votre contrat/.test(lire(DIST,p))&&/Renoncer au contrat ici/.test(lire(DIST,p))&&!/à compléter|\{\{|undefined/.test(lire(DIST,p))),'Pages : complètes, résiliation et rétractation accessibles partout');
  await serveurVente(VIDE,DIST);
  await Promise.all([['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]].map(async([name,opt])=>{
    const ok=(c,l,x)=>check(c,name+' : '+l,x),S=await boutique(DIST),T=await start(opt),{page}=T,w=ms=>page.waitForTimeout(ms),MAIL='client@exemple.test';T.st.root=DIST;
    // comme Cloudflare : un dossier sert son index.html
    await T.ctx.route(SITE+'/vente/**',r=>{const u=new URL(r.request().url()),f=path.join(DIST,u.pathname,u.pathname.endsWith('/')?'index.html':'');r.fulfill({status:200,body:fs.readFileSync(f),contentType:{'.css':'text/css','.js':'application/javascript','.html':'text/html; charset=utf-8'}[path.extname(f)]});});
    await T.ctx.route(SITE+'/ia/**',async r=>{const q=r.request(),h=q.headers(),x=await S.brut(new URL(q.url()).pathname,{h:{'x-scanibook-relais':h['x-scanibook-relais']||'','cf-connecting-ip':name},b:q.postData()||'{}'});await r.fulfill({status:x.status,contentType:'application/json',body:await x.text()});});
    await T.ctx.route('https://checkout.stripe.com/**',r=>r.fulfill({status:200,contentType:'text/html',body:'<h1>Stripe</h1>'}));
    const large=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('button,footer a')].every(e=>!e.offsetParent||e.getBoundingClientRect().height>=44));
    await page.goto(SITE+'/vente/');ok(/4,90 €/.test(await page.innerText('main'))&&/obligation de paiement/.test(await page.innerText('#commande button')),'offre : prix et bouton clairs');
    let bien=await large();if(OUT)await page.screenshot({path:`${OUT}_${name}_offre.png`,fullPage:true});
    await page.click('#commande button');await w(100);ok(!S.St.ses.size,'sans la case cochée, pas de commande');
    await page.check('#accord');await page.click('#commande button');await page.waitForURL(/checkout\.stripe\.com/,{timeout:5000});ok(S.St.ses.size===1,'commande : page de paiement ouverte');
    const id=[...S.St.ses.keys()][0];S.payer(id,MAIL);await page.goto(SITE+'/vente/merci/?s='+id);await page.waitForSelector('#recu:not([hidden])',{timeout:5000});
    const code=await page.innerText('#code'),ref=await page.innerText('#ref');bien=bien&&await large();if(OUT)await page.screenshot({path:`${OUT}_${name}_merci.png`,fullPage:true});
    const [dl]=await Promise.all([page.waitForEvent('download'),page.click('#garder')]),recu=fs.readFileSync(await dl.path(),'utf8');ok(/Prochain paiement le/.test(recu)&&/vente\/resiliation/.test(recu)&&recu.includes(code)&&/Droit de rétractation/.test(recu)&&/Camille Test EI/.test(recu),'code livré ; reçu à garder avec les conditions');
    await page.goto(SITE+'/vente/conditions/');bien=bien&&await large();if(OUT)await page.screenshot({path:`${OUT}_${name}_conditions.png`,fullPage:true});await page.goto(SITE+'/vente/mentions/');bien=bien&&await large();
    // dans l'application
    await T.open(DIST,600);ok(await page.evaluate(async c=>{await activer400(c);return !!cfg.key;},code),'le code acheté active l’IA');await page.evaluate(()=>settings51('#ia400'));await w(600);ok(/Abonnement renouvelé le/.test(await page.innerText('#mbox')),'Paramètres : date de renouvellement');await page.evaluate(()=>closeModal());
    await page.evaluate(()=>{localStorage.removeItem('scanly_ia_relay_token');code400();});ok(await page.locator('#mbox a[href="/vente/"]').isVisible(),'fenêtre du code : lien vers l’offre');
    await page.evaluate(async()=>{closeModal();await settings51('.droits410');});ok(await page.locator('.droits410 a[href="/vente/retractation/"]').isVisible()&&await page.locator('.droits410 a[href="/vente/resiliation/"]').isVisible(),'Paramètres : résilier, renoncer au contrat');if(OUT)await page.screenshot({path:`${OUT}_${name}_app.png`});
    ok(await page.evaluate(()=>/Stripe/.test(privacyHTML325(false))&&/Stripe/.test(privacyHTML325(true))&&!/pas encore en vente/.test(privacyHTML325(false))),'Confidentialité : achat décrit');
    // résiliation : deux étapes
    await page.goto(SITE+'/vente/resiliation/');await page.fill('#nom','Camille Client');await page.fill('#commande',ref.toLowerCase());await page.fill('#mail',MAIL);await page.click('#declarer button');
    ok(/Notifier la résiliation/.test(await page.innerText('#confirmer'))&&!S.St.abo.get('sub_'+id).cancel_at_period_end,'résiliation : relire puis notifier');bien=bien&&await large();if(OUT)await page.screenshot({path:`${OUT}_${name}_resiliation.png`,fullPage:true});
    await page.click('#confirmer');await page.waitForSelector('#accuse:not([hidden])');const [d3]=await Promise.all([page.waitForEvent('download'),page.click('#garder')]),conf=fs.readFileSync(await d3.path(),'utf8');
    ok(conf.includes(ref)&&/prend effet le \d+/.test(conf)&&S.St.abo.get('sub_'+id).cancel_at_period_end,'confirmation à garder avec la date de fin',conf.slice(0,200));
    // rétractation : deux étapes
    await page.goto(SITE+'/vente/retractation/');await page.fill('#nom','Camille Client');await page.fill('#commande',ref);await page.fill('#mail',MAIL);await page.click('#declarer button');
    ok(await page.isVisible('#confirmer')&&/Confirmer la rétractation/.test(await page.innerText('#confirmer'))&&!S.St.remb.length,'rétractation : relire puis confirmer');bien=bien&&await large();if(OUT)await page.screenshot({path:`${OUT}_${name}_retractation.png`,fullPage:true});
    await page.click('#confirmer');await page.waitForSelector('#accuse:not([hidden])');const [d2]=await Promise.all([page.waitForEvent('download'),page.click('#garder')]),acc=fs.readFileSync(await d2.path(),'utf8');
    ok(acc.includes(ref)&&/\d{2}:\d{2}:\d{2}/.test(acc)&&/remboursement total/.test(acc)&&S.St.remb.length===1,'accusé daté à garder, remboursement lancé',acc.slice(0,220));
    await page.goto(SITE+'/vente/merci/?s='+id);await w(400);ok(/annulée/.test(await page.innerText('#msg'))&&!await page.isVisible('#recu'),'commande annulée : code non remontré');
    ok(bien,'pages : pas de débordement, boutons d’au moins 44 px');ok(!T.errors.length,'aucune erreur',T.errors.slice(0,3).join(' | '));await T.close();
  }));
  {const T=await start();await T.open(APP,500);check(await T.page.evaluate(()=>!pret400()&&!/vente\/|Stripe/.test(privacyHTML325(false))),'Bêta : aucun lien de vente');await T.page.evaluate(()=>openSettings());check(!await T.page.locator('.droits410').count()&&!T.errors.length,'Bêta : Paramètres inchangés');await T.close();}
  fs.rmSync(T0,{recursive:true,force:true});
  console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
