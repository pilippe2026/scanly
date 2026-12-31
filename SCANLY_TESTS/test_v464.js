// V4.64 : la famille sans GitHub (édition vendue) — serveur (accès, rien en clair, envoi dépassé, ménage, place), puis trois appareils :
// créer, rejoindre par QR code ou par code, fusionner, quitter, supprimer. La bêta ne change pas.
const {start,check,failures}=require('./harness');const fs=require('fs'),os=require('os'),path=require('path');
const APP=path.resolve(process.argv[2]||'.'),OUT=process.argv[3]||'';const {serveur}=require('./serveur_vente');
const ID='ab'.repeat(16),PASSE='cd'.repeat(32),X=n=>Buffer.from(String(n).padStart(60,'x')).toString('base64'),F=n=>'scanly-data/enc/'+String(n).padStart(40,'0')+'.txt',JOUR=864e5;

async function cote(){
  const ok=(c,l,x)=>check(c,'Serveur : '+l,x),S=await serveur(),f=(...a)=>S.fam(ID,PASSE,...a),code=(await S.ges('creer',{nom:'A'})).d.code,avec={'x-scanibook-relais':code};
  ok((await f('','POST')).s===401&&(await f('','POST',null,{'x-scanibook-relais':'SB-0000-0000-0000-0000'})).s===401&&(await f()).s===410,'sans code d’accès, pas de création ; bibliothèque inconnue annoncée');
  ok((await f('','POST',null,avec)).s===201&&(await f('','POST')).d.deja===true,'création avec un code d’accès ; demande répétée sans effet');
  ok((await S.fam(ID,'ef'.repeat(32))).s===403&&(await S.fam(ID,'ef'.repeat(32),'','DELETE')).s===403&&(await S.fam(ID,'ef'.repeat(32),'','POST',null,avec)).s===403&&(await S.fam('x','y')).s===401,'mauvais mot de passe : ni lecture, ni suppression, ni reprise');
  const c=JSON.stringify([...S.D]);ok(!c.includes(ID)&&!c.includes(PASSE)&&!JSON.stringify([...S.FAM.get(ID).D]).includes(PASSE),'ni le numéro de la famille chez le client, ni le mot de passe nulle part');
  const tete=async()=>(await f('/git/ref/heads/main')).d.object.sha,arbre=async k=>(await f('/git/commits/'+k)).d.tree.sha,h0=await tete(),t0=await arbre(h0);
  for(const [p,content] of [['scanly-data/core.json',X(1)],['scanly-data/img/'+'a'.repeat(40)+'.txt',X(1)],[F(1),'{"titre":"Mon livre à moi, en clair, pas du tout chiffré"}'],[F(1),'data:image/png;base64,'+X(1)]])
    ok((await f('/git/trees','POST',{base_tree:t0,tree:[{path:p,content}]})).s===400,'refusé, car pas chiffré : '+p.slice(12,30)+' '+content.slice(0,10));
  ok((await f('/git/blobs','POST',{content:'bonjour'})).s===400&&(await f('/git/commits','POST',{message:'SCANLY · iPhone de Zoé · x',tree:t0,parents:[h0]})).s===400,'texte libre refusé (fichier, nom d’appareil)');
  const envoyer=async(base,L,parent)=>{const t=(await f('/git/trees','POST',{base_tree:base,tree:L})).d.sha;return (await f('/git/commits','POST',{message:'SCANLY · LibraID · '+new Date().toISOString()+' · chiffré',tree:t,parents:[parent]})).d.sha;},avancer=(k,h)=>f('/git/refs/heads/main','PATCH',{sha:k},h);
  const gros=X(7).repeat(60000),a=await envoyer(t0,[{path:F(1),content:X(1)},{path:F(2),content:gros}],h0),b=await envoyer(t0,[{path:F(3),content:X(3)}],h0);
  ok((await avancer(a)).s===200,'envoi accepté');const r=await avancer(b);ok(r.s===422&&/fast.?forward/i.test(r.d.message)&&await tete()===a,'envoi parti d’une version dépassée refusé, rien n’est écrasé');
  const L=(await f('/git/trees/'+await arbre(a)+'?recursive=1')).d.tree;ok(L.length===2&&(await f('/git/blobs/'+L.find(x=>x.path===F(2)).sha)).d.texte===gros,'grande photo rendue à l’identique',gros.length);
  // historique : 40 envois, un appareil resté au premier
  await f('/git/ref/heads/main','GET',null,{'x-libraid-appareil':'1'.repeat(16),'x-libraid-base':a});let k=a;for(let i=0;i<40;i++){const n=await envoyer(await arbre(k),[{path:F(10),content:X('v'+i)}],k);await avancer(n);k=n;}
  const O=S.FAM.get(ID),vieillir=(j,p)=>{for(const [q,v] of O.D)if(q.startsWith(p))v.t-=j*JOUR;};const milieu=(await f('/git/commits/'+k)).d;
  const avant=O.D.size;vieillir(4,'o:');await O.o.menage();const M=O.D.get('m');
  ok(O.D.size<avant&&(await f('/git/commits/'+a)).s===200&&(await f('/git/blobs/'+L[1].sha)).s===200&&(await f('/git/commits/'+b)).s===404&&milieu.sha===k,'ménage : anciens envois effacés, la version de l’appareil absent est gardée',avant+' → '+O.D.size);
  ok(M.octets===[...O.D].filter(([q])=>q.startsWith('d:')).reduce((n,[,v])=>n+v.length,0),'place occupée exacte',M.octets);
  vieillir(400,'a:');await O.o.menage();ok((await f('/git/commits/'+a)).s===404&&(await f('/git/trees/'+await arbre(k))).d.tree.length===3,'appareil absent depuis plus d’un an oublié ; la version actuelle reste entière');
  S.env.FAMILLE_MO='0.00001';const p=await f('/git/blobs','POST',{content:X('plein')});ok(p.s===409&&/place/.test(p.d.message),'place limitée par famille');delete S.env.FAMILLE_MO;
  // qui peut créer
  const id=i=>String(i).repeat(32);for(const i of [1,2])await S.fam(id(i),PASSE,'','POST',null,avec);ok((await S.fam(id(3),PASSE,'','POST',null,avec)).s===429,'trois créations par mois et par code');
  S.env.FAMILLES_MAX='3';S.env.FAMILLE_OUVERTE='1';ok((await S.fam(id(4),PASSE,'','POST')).s===503,'nombre de familles limité');S.env.FAMILLES_MAX='9';ok((await S.fam(id(4),PASSE,'','POST')).s===201,'création ouverte à tous, si vous la choisissez');
  ok((await f('','DELETE')).s===200&&O.D.size===0&&(await f('/git/ref/heads/main')).s===410&&S.D.get('fam')===3,'suppression : tout est effacé tout de suite');
  // application iPhone / Android, autres sites
  const q=(o,m)=>S.brut('/ia/famille/'+id(4),{method:m,h:{origin:o,authorization:'Bearer '+PASSE}}),pre=await q('capacitor://localhost','OPTIONS');
  ok(pre.status===204&&/PATCH/.test(pre.headers.get('access-control-allow-methods'))&&/authorization/.test(pre.headers.get('access-control-allow-headers'))&&(await q('capacitor://localhost','GET')).headers.get('access-control-allow-origin')==='capacitor://localhost'&&(await q('https://autre.test','GET')).status===403,'ouvert à l’application iPhone, fermé aux autres sites');
}

const MOTS=/GitHub|jeton\b|dépôt privé|\bdépôt de/i;
(async()=>{
  await cote();
  const T0=fs.mkdtempSync(path.join(os.tmpdir(),'v464-')),DIST=path.join(T0,'dist'),{fabriquer}=require(path.join(APP,'outils','edition_vendue.js'));await fabriquer(DIST);
  const S=await serveur(),acces=(await S.ges('creer',{nom:'Famille'})).d.code,recu=[];let coupe=false;
  const tel={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}},A=await start({viewport:{width:1440,height:900}}),B=await start(tel),D=await start({viewport:{width:844,height:390},ctxOpts:{isMobile:true,hasTouch:true}}),TOUS=[[A,'PC de Paul'],[B,'iPhone de Zoé'],[D,'iPad']];
  for(const [T,nom] of TOUS){
    await T.ctx.route('https://scanly.test/ia/**',async r=>{if(coupe)return r.abort();const q=r.request(),h=q.headers();recu.push(q.method()+' '+q.url()+' '+JSON.stringify(h)+' '+(q.postData()||''));const g={};for(const k of ['authorization','x-libraid-appareil','x-libraid-base','x-scanibook-relais'])if(h[k])g[k]=h[k];
      const x=await S.brut(new URL(q.url()).pathname,{method:q.method(),h:g,b:q.postData()||undefined});await r.fulfill({status:x.status,contentType:'application/json',body:await x.text()});});
    await T.open(DIST,500);await T.page.evaluate(d=>{localStorage.setItem('scanly_device',d);ENV439.ATTENTES=[5,5,5];document.querySelectorAll('#welcome.on').forEach(e=>e.classList.remove('on'));COV75.paused=true;},nom);}
  const shot=async(T,k)=>{if(OUT)await T.page.screenshot({path:`${OUT}_${k}.png`});},calme=T=>T.page.waitForFunction(()=>!SY.busy,null,{timeout:20000}),image=T=>T.page.evaluate(async()=>imgData360(imgKey360(books.find(b=>b.id==='b1'),'spineImg')));
  const manuel=T=>T.page.evaluate(()=>{localStorage.setItem('scanly_sync_auto','0');clearTimeout(SY.timer);}),sync=async T=>{await calme(T);await T.page.evaluate(()=>syncNow());await calme(T);return T.page.evaluate(()=>SY.err);};
  await A.page.evaluate(async()=>{const c=await newCase('Salon',3),cv=document.createElement('canvas');cv.width=60;cv.height=90;const x=cv.getContext('2d');localStorage.setItem('scanly_contacts85',JSON.stringify({Mamie:{tel:'0600000001'}}));
    await DB.putMany('books',[1,2,3].map(i=>{x.fillStyle=`hsl(${i*90},60%,50%)`;x.fillRect(0,0,60,90);x.fillText('n'+i,5,50);return newBook({id:'b'+i,title:'Titre secret '+i,author:'Zoé',caseId:c.id,row:1,position:i,notes:'Avis privé',spineImg:cv.toDataURL('image/png')});}));await load();});
  // Paramètres : aucun mot de GitHub
  for(const [T,n] of TOUS){await T.page.evaluate(()=>settings51('#pJoin346'));await T.page.waitForTimeout(500);const g=await T.page.evaluate(()=>{const v=[...document.querySelectorAll('#pJoin346 .btn')].map(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=0&&r.right<=innerWidth&&r.height>=44;});return {t:document.querySelector('#mbox').textContent,v};});
    check(g.v.length===3&&g.v.every(Boolean)&&!MOTS.test(g.t),'Paramètres '+n+' : créer, rejoindre, taper le code ; plus un mot de GitHub',(MOTS.exec(g.t)||[''])[0]+' '+g.v);await shot(T,n.split(' ')[0]+'_avant');}
  const autres=await A.page.evaluate(()=>{const o=[];themes51().forEach(t=>(t.topics||[]).forEach(p=>[p.t,p.s,...(p.steps||[]).map(s=>s.x)].forEach(x=>o.push(x||''))));steps41().forEach(s=>o.push(s.t||'',s.x||''));return {aide:o.filter(x=>/GitHub|jeton/i.test(x)),k:themes51().some(t=>t.topics.some(p=>p.k464)),p:[privacyHTML325(false),privacyHTML325(true)].map(x=>/GitHub/.test(x))};});
  check(!autres.aide.length&&autres.k&&!autres.p.some(Boolean),'aide, visite et confidentialité : la famille est expliquée, sans GitHub',JSON.stringify(autres).slice(0,300));
  // créer
  await A.page.click('[data-creer464]');const code=await A.page.evaluate(()=>document.querySelector('#code462').textContent);await shot(A,'creer_PC');
  await A.page.click('#ok464');check(await A.page.evaluate(()=>/ne correspondent pas/.test(document.querySelector('#m462').textContent)&&!NU464.v)&&!recu.length,'code non recopié : rien n’est créé');
  await A.page.fill('#fin462',code.slice(-5));await A.page.click('#ok464');await A.page.waitForFunction(()=>/il faut un code/.test(document.querySelector('#m462').textContent),null,{timeout:8000}).catch(()=>{});
  check(await A.page.evaluate(()=>/il faut un code/.test(document.querySelector('#m462').textContent)&&!NU464.v&&!CH462.fam),'sans code d’accès : expliqué, rien de relié');
  await A.page.fill('#ac464',acces);await A.page.click('#ok464');await A.page.waitForFunction(()=>/C’est fait/.test(document.querySelector('#mbox').textContent),null,{timeout:20000}).catch(()=>{});await shot(A,'cree_PC');
  check(await A.page.evaluate(()=>!SY.err&&!SY.dirty&&/C’est fait/.test(document.querySelector('#mbox').textContent)&&!!SY.last),'bibliothèque créée et envoyée',await A.page.evaluate(()=>SY.err));await manuel(A);
  // rejoindre par QR code (lien), puis par code tapé
  const lien=await A.page.evaluate(async()=>{await share346();for(let i=0;i<100&&!document.querySelector('#qrImg346');i++)await sleep(100);let L='';navigator.clipboard.writeText=async t=>{L=t;};document.querySelector('#qrCopy346').click();await sleep(200);const p=document.querySelector('#qrCode346').textContent;return {L,p,t:document.querySelector('#mbox').textContent};});
  check(!MOTS.test(lien.t),'fenêtre du QR code sans GitHub');await B.page.evaluate(l=>{closeModal();join346(l);},lien.L);await B.page.fill('#jnPin346',lien.p.replace(/\D/g,''));await B.page.click('#jnGo346');await B.page.waitForFunction(()=>books.length===3&&!SY.busy,null,{timeout:20000}).catch(()=>{});
  check(await B.page.evaluate(()=>books.length===3&&!SY.err&&!!CH462.fam&&SY.last.device==='PC de Paul')&&await image(B)===await image(A),'iPhone relié par QR code : livres et images identiques, sans code d’accès',await B.page.evaluate(()=>SY.err));await manuel(B);
  await D.page.evaluate(async()=>{closeModal();await DB.putMany('books',[newBook({id:'d1',title:'Livre de l’iPad',author:'X'})]);await load();saisir464();});await shot(D,'saisir_paysage');
  await D.page.fill('#in462','0'.repeat(25));await D.page.click('#go462');await D.page.waitForFunction(()=>/Aucune bibliothèque/.test(document.querySelector('#m462').textContent),null,{timeout:8000}).catch(()=>{});check(await D.page.evaluate(()=>/Aucune bibliothèque/.test(document.querySelector('#m462').textContent)&&!NU464.v),'mauvais code : expliqué, rien de relié');
  // V4.82 : code trop court (nombre lu annoncé, message effacé dès qu'on corrige), puis lettres jumelles d'un autre clavier
  await D.page.fill('#in462',code.slice(0,-1));await D.page.click('#go462');const court=await D.page.textContent('#m462');await D.page.fill('#in462',code);check(/24 lus/.test(court)&&!(await D.page.textContent('#m462')).trim(),'code trop court : 24 lus sur 25, puis message effacé',court);
  check(await D.page.evaluate(()=>net462('ВН9ØР-АСЕ\u00a0ＸＫ – l0')==='BH90PACEXK10'&&net462('')===''),'lettres jumelles (cyrillique, pleine chasse, Ø) comprises');
  await D.page.fill('#in462',code.toLowerCase().replace(/-/g,' '));await D.page.click('#go462');await D.page.waitForFunction(()=>books.length===4&&!SY.busy&&!SY.dirty,null,{timeout:20000}).catch(()=>{});check(await D.page.evaluate(()=>books.length===4&&!SY.err),'iPad relié par le code tapé : ses livres sont réunis avec ceux de la famille',await D.page.evaluate(()=>books.length+' '+SY.err));await manuel(D);
  // modifications des deux côtés, suppression, coupure
  let e=await sync(A);check(!e&&await A.page.evaluate(()=>books.length===4),'le PC reçoit le livre de l’iPad',e);await sync(B);
  await A.page.evaluate(async()=>{const b=books.find(b=>b.id==='b1');b.price=7;await saveBook(b);await DB.del('books','b3');await load();});await B.page.evaluate(async()=>{const b=books.find(b=>b.id==='b1');b.year=1999;await saveBook(b);});
  await sync(A);e=await sync(B);await calme(B);await sync(A);const V=T=>T.page.evaluate(()=>{const b=books.find(b=>b.id==='b1');return [b.price,b.year,books.length,books.some(b=>b.id==='b3')].join();});
  check(!e&&await V(A)==='7,1999,3,false'&&await V(B)==='7,1999,3,false','modifiés en même temps : tout est réuni, le livre supprimé ne revient pas',await V(A)+' | '+await V(B)+' '+e);
  coupe=true;await B.page.evaluate(async()=>{const b=books.find(b=>b.id==='b2');b.price=5;await saveBook(b);await syncPush();});check(await B.page.evaluate(()=>!!SY.err&&SY.dirty&&!/GitHub/.test(SY.err)),'réseau coupé : dit, rien de perdu',await B.page.evaluate(()=>SY.err));coupe=false;e=await sync(B);check(!e&&await B.page.evaluate(()=>!SY.dirty),'réseau revenu : envoyé',e);
  // rien en clair
  const tout=recu.join('\n'),range=JSON.stringify([...S.FAM.values()].map(x=>[...x.D])),nu=code.replace(/-/g,'');check(!/Titre secret|Avis priv|0600000001|Mamie|PC de Paul|Zoé|data:image/.test(tout+range)&&!tout.includes(code)&&!tout.includes(nu)&&!range.includes(nu),'rien en clair, ni en route ni sur le serveur : livres, avis, contacts, appareils, code familial');
  // code oublié : jamais d'envoi en clair
  const n0=recu.length;await B.page.evaluate(async()=>{const f=CH462.fam;CH462.fam=null;CH462.demande=true;const b=books.find(b=>b.id==='b2');b.price=6;await saveBook(b);await syncPush();window.sauve=f;});check(!recu.slice(n0).some(x=>/^(POST|PATCH)/.test(x))&&await B.page.evaluate(()=>/code familial/.test(SY.err)),'sans code familial : rien n’est envoyé, il est demandé');await B.page.evaluate(()=>{CH462.fam=window.sauve;});await sync(B);
  // relié : Paramètres
  for(const [T,n] of TOUS){await T.page.evaluate(async()=>{closeModal();await sleep(200);await settings51('#pJoin346');document.querySelector('.fin464').open=true;});await T.page.waitForTimeout(500);const g=await T.page.evaluate(()=>[...document.querySelectorAll('#pJoin346 .btn')].map(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=0&&r.right<=innerWidth&&r.height>=43.9;}));check(g.length===5&&g.every(Boolean)&&!MOTS.test(await T.page.textContent('#mbox')),'Paramètres '+n+', relié : cinq boutons entiers, sans GitHub',g.join()+(MOTS.exec(await T.page.textContent('#mbox'))||''));await shot(T,n.split(' ')[0]+'_relie');}
  if(OUT){await B.page.evaluate(async()=>{document.documentElement.dataset.mode29='dark';await sleep(200);});await shot(B,'iPhone_relie_sombre');}
  // quitter, supprimer
  await D.page.evaluate(()=>{window.ask312=async()=>true;return quitter464();});check(await D.page.evaluate(()=>!syncOn()&&!CH462.fam&&books.length===4||!syncOn()&&!CH462.fam&&books.length>0),'détacher : les livres restent, plus de synchronisation');
  await A.page.evaluate(async()=>{closeModal();const p=effacer464();for(let i=0;i<50;i++){const b=[...document.querySelectorAll('#ask312 button,.a312 button')].find(b=>/Supprimer/.test(b.textContent));if(b){b.click();break;}await sleep(50);}await p;});check(await A.page.evaluate(()=>!syncOn()&&books.length===3)&&[...S.FAM.values()].every(x=>!x.D.size),'supprimer la copie en ligne : effacée du serveur, les livres restent');
  await B.page.evaluate(()=>{closeModal();SY.err='';});e=await sync(B);check(/n’existe plus en ligne/.test(e)&&await B.page.evaluate(()=>books.length===3),'les autres appareils l’apprennent et gardent leurs livres',e);
  check(!TOUS.some(([T])=>T.errors.length),'aucune erreur JavaScript',TOUS.flatMap(([T])=>T.errors).join(' | '));
  // autre langue
  await D.page.evaluate(async()=>{closeModal();SCANLY_I18N.set('en');await sleep(1200);await settings51('#pJoin346');});await D.page.waitForTimeout(400);const en=await D.page.innerText('#pJoin346');check(/Create the family library/.test(en)&&!/bibliothèque|appareil/i.test(en),'anglais : écran traduit',en.slice(0,120));
  const R=await D.page.evaluate(async()=>{const o={},S=[...Object.values(DIT464),...themes51().flatMap(t=>t.topics.filter(p=>p.k464)).flatMap(p=>[p.t,p.s,...p.steps.map(s=>s.x)])];for(const l of ['en','es','ko','de']){SCANLY_I18N.set(l);await sleep(900);o[l]=S.filter(x=>SCANLY_I18N.t(x)===x);}return o;});check(Object.values(R).every(x=>!x.length),'messages et aide traduits dans les quatre langues',JSON.stringify(R).slice(0,200));
  for(const [T] of TOUS)await T.close();
  // bêta
  {const T=await start();await T.open(APP,400);await T.page.evaluate(()=>{localStorage.setItem('scanly_nuage464','{"i":"x","s":"y"}');openSettings();});await T.page.waitForTimeout(400);check(await T.page.evaluate(()=>!NU464.v&&!document.querySelector('[data-creer464]')&&!!document.querySelector('#su362')&&!!document.querySelector('#syTest')&&document.querySelector('#syOwner').type!=='hidden'&&!themes51().some(t=>t.topics.some(p=>p.k464))),'Bêta : synchronisation GitHub inchangée');check(!T.errors.length,'Bêta : aucune erreur',T.errors.join(' | '));await T.close();}
  console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
