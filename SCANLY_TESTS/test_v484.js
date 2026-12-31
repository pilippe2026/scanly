// V4.84 : partager en famille par invitation (édition vendue) — serveur (accès, 10 minutes, rien en clair), puis le parcours : partager, QR code
// lu sur un téléphone neuf (premier lancement compris), code de secours, invitation expirée, menu Plus.
const {start,check,failures}=require('./harness');const fs=require('fs'),os=require('os'),path=require('path');
const APP=path.resolve(process.argv[2]||'.'),OUT=process.argv[3]||'';const {serveur}=require('./serveur_vente');
const ID='ab'.repeat(16),PASSE='cd'.repeat(32),I='12'.repeat(16),C=Buffer.from('x'.repeat(90)).toString('base64');
async function cote(){
  const ok=(c,l,x)=>check(c,'Serveur : '+l,x),S=await serveur({FAMILLE_OUVERTE:'1'}),f=(...a)=>S.fam(ID,PASSE,...a),lire=async i=>{const r=await S.brut('/ia/famille/'+ID+'/invitation/'+i,{method:'GET'});return {s:r.status,d:await r.json()};};
  ok((await lire(I)).s===410,'bibliothèque inconnue');await f('','POST');
  ok((await S.fam(ID,'ef'.repeat(32),'/invitation','POST',{i:I,c:C})).s===403&&(await S.brut('/ia/famille/'+ID+'/invitation',{b:{i:I,c:C}})).status===401,'inviter demande le mot de passe de la bibliothèque');
  ok((await f('/invitation','POST',{i:I,c:'{"k":"en clair, mais assez long pour passer la limite"}'})).s===400&&(await f('/invitation','POST',{i:'x',c:C})).s===400&&(await f('/invitation','POST',{i:I,c:C.repeat(20)})).s===400,'contenu en clair, numéro faux ou trop long : refusés');
  ok((await f('/invitation','POST',{i:I,c:C})).s===201,'invitation déposée');const r=await lire(I);ok(r.s===200&&r.d.c===C&&(await lire(I)).s===200,'lue sans mot de passe, autant de fois que nécessaire');
  ok((await lire('34'.repeat(16))).s===404&&(await S.brut('/ia/famille/'+ID,{method:'GET'})).status===401&&(await S.brut('/ia/famille/'+ID+'/git/ref/heads/main',{method:'GET'})).status===401,'le reste de la bibliothèque demande toujours le mot de passe');
  const O=S.FAM.get(ID);O.D.get('i:'+I).t-=11*60000;ok((await lire(I)).s===404&&!O.D.has('i:'+I),'après 10 minutes : refusée et effacée');
  for(let i=0;i<20;i++)await f('/invitation','POST',{i:String(10+i).repeat(16),c:C});ok((await f('/invitation','POST',{i:I,c:C})).s===429,'vingt invitations à la fois au plus');
}
(async()=>{
  await cote();
  const DIST=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'v484-')),'dist'),{fabriquer}=require(path.join(APP,'outils','edition_vendue.js'));await fabriquer(DIST);
  const S=await serveur({FAMILLE_OUVERTE:'1'}),recu=[],tel={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}},A=await start(tel),B=await start(tel),D=await start({viewport:{width:1280,height:800}});
  for(const T of [A,B,D])await T.ctx.route('https://scanly.test/ia/**',async r=>{const q=r.request(),h=q.headers(),g={};recu.push(q.method()+' '+q.url()+' '+(q.postData()||''));for(const k of ['authorization','x-libraid-appareil','x-libraid-base','x-scanibook-relais','content-type'])if(h[k])g[k]=h[k];
    const x=await S.brut(new URL(q.url()).pathname,{method:q.method(),h:g,b:q.postData()||undefined});await r.fulfill({status:x.status,contentType:'application/json',body:await x.text()});});
  const shot=async(T,k)=>{if(OUT)await T.page.screenshot({path:`${OUT}_${k}.png`});},tient=T=>T.page.evaluate(()=>[...document.querySelectorAll('#mbox .btn')].filter(e=>e.offsetParent).every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.height>=43.9;}));
  for(const T of [A,D]){await T.open(DIST,500);await T.page.evaluate(()=>{ENV439.ATTENTES=[5,5,5];document.querySelectorAll('#welcome.on').forEach(e=>e.classList.remove('on'));COV75.paused=true;});}
  await A.page.evaluate(async()=>{const c=await newCase('Salon',3);await DB.putMany('books',[1,2,3].map(i=>newBook({id:'b'+i,title:'Titre '+i,author:'Zoé',caseId:c.id,row:1,position:i})));await load();openMore325();});
  // menu Plus → Ma famille → Partager
  await A.page.waitForSelector('#mo484Fam');await shot(A,'plus');await A.page.click('#mo484Fam');await shot(A,'ma_famille');check(await tient(A)&&await A.page.evaluate(()=>document.querySelectorAll('#mbox .ch484 .btn').length===2),'Plus › Ma famille : partager ou rejoindre');
  await A.page.click('#mbox [data-partager484]');await shot(A,'partager');check(await A.page.evaluate(()=>!document.querySelector('#fin462')&&document.querySelector('#acc464').hidden)&&!recu.length,'rien à noter ni à retaper ; rien ne part avant l’accord');
  await A.page.click('#ok464');await A.page.waitForSelector('#qrImg346',{timeout:20000});await A.page.waitForTimeout(200);await shot(A,'qr');check(await tient(A)&&/10 minutes/.test(await A.page.textContent('#reste484')),'un seul toucher : le QR code est affiché',await A.page.textContent('#reste484'));
  const lien=await A.page.evaluate(async()=>{let L='';navigator.clipboard.writeText=async t=>{L=t;};document.querySelector('#qrCopy346').click();await sleep(100);const img=document.querySelector('#qrImg346'),lu=(await detect79(img,{photo:true,formats:['qr_code']})).map(x=>x.rawValue);return {L,lu,code:CH462.fam.c,auto:localStorage.setItem('scanly_sync_auto','0')};});
  check(lien.lu.includes(lien.L)&&invLong(lien.L)&&!lien.L.includes(lien.code),'QR code relu, court, sans le code familial',lien.L.length);
  check(!recu.some(x=>x.includes(lien.code)||x.includes(lien.L.split('#j484=')[1])),'ni le code familial ni le secret du QR code ne vont au serveur');
  // code de secours
  await A.page.click('#fin484');await shot(A,'secours');check(await A.page.evaluate(()=>/code de secours/.test(document.querySelector('#mbox').textContent)&&net462(document.querySelector('#code462').textContent)===CH462.fam.c),'puis le code de secours');
  await A.page.click('#mbox .btn[data-close]');await A.page.evaluate(()=>settings51('#pJoin346'));await A.page.waitForTimeout(500);await shot(A,'reglages');check(!!await A.page.$('.sec484')&&await tient(A),'« Plus tard » : rappelé dans les Paramètres');
  await A.page.click('[data-secours484]');await A.page.click('#note484');await A.page.evaluate(()=>settings51('#pJoin346'));await A.page.waitForTimeout(300);check(!await A.page.$('.sec484'),'« C’est noté » : plus de rappel');
  // téléphone neuf : lien ouvert par l'appareil photo, premier lancement compris
  await B.open(DIST,400);await B.ctx.addInitScript(()=>{try{if(sessionStorage.getItem('neuf')==='1'){localStorage.clear();sessionStorage.setItem('neuf','2');}}catch(e){}});
  await B.page.evaluate(()=>sessionStorage.setItem('neuf','1'));await B.page.goto('about:blank');await B.page.goto(lien.L);await B.page.waitForFunction(()=>typeof DB!=='undefined'&&DB.db,null,{timeout:20000});
  await B.page.waitForSelector('#who342',{timeout:8000}).catch(()=>{});await shot(B,'neuf_1');const q=await B.page.evaluate(()=>[(document.querySelector('#who342')||{}).textContent||'',location.hash,!!document.querySelector('#ok484')]);
  check(/invité/.test(q[0])&&!q[1]&&!q[2],'téléphone neuf : la question d’âge d’abord, l’invitation est annoncée');
  await B.page.click('[data-wk342="me"]');await B.page.click('[data-wa342="adult"]');await B.page.waitForTimeout(200);for(let i=0;i<4&&await B.page.$('#who342 [data-wn342]');i++){await B.page.click('#who342 [data-wn342]');await B.page.waitForTimeout(250);}
  await B.page.waitForSelector('#ok484',{timeout:8000}).catch(()=>{});await B.page.waitForTimeout(300);await shot(B,'neuf_2');check(!!await B.page.$('#ok484')&&await tient(B),'puis « Rejoindre », sans aucun code');
  await B.page.click('#ok484');await B.page.waitForFunction(()=>books.length===3&&!SY.busy,null,{timeout:20000}).catch(()=>{});await B.page.waitForTimeout(500);await shot(B,'neuf_3');check(await B.page.evaluate(()=>books.length===3&&!SY.err&&!!CH462.fam&&!document.querySelector('#modal.on')),'la bibliothèque est là',await B.page.evaluate(()=>books.length+' '+SY.err));
  await B.page.evaluate(l=>join346(l),lien.L);await B.page.waitForTimeout(200);check(!await B.page.$('#modal.on')&&/déjà partie/.test(await B.page.textContent('body')),'déjà membre : simplement dit');
  // invitation expirée, appareil avec des livres
  for(const F of S.FAM.values())for(const [k,v] of F.D)if(k.startsWith('i:'))v.t-=11*60000;await A.page.evaluate(()=>{INV484.garde=null;});
  await D.page.evaluate(async l=>{await DB.putMany('books',[newBook({id:'d1',title:'Livre du PC',author:'X'})]);await load();join346(l);},lien.L);check(/Rien n’est effacé/.test(await D.page.textContent('#mbox')),'appareil avec des livres : la réunion est annoncée');
  await D.page.click('#ok484');await D.page.waitForFunction(()=>/plus valable/.test(document.querySelector('#m462').textContent),null,{timeout:8000}).catch(()=>{});await shot(D,'expiree');check(await D.page.evaluate(()=>/plus valable/.test(document.querySelector('#m462').textContent)&&!NU464.v&&books.length===1),'invitation expirée : expliqué, rien de changé');
  // QR code lu depuis LibraID (lien collé) sur un appareil relié ailleurs : nouveau QR code
  await A.page.evaluate(()=>{closeModal();openMore325();});await A.page.click('#mo484Fam');await A.page.click('#mbox [data-partager484]');await A.page.waitForSelector('#qrImg346',{timeout:20000});const l2=await A.page.evaluate(async()=>{let L='';navigator.clipboard.writeText=async t=>{L=t;};document.querySelector('#qrCopy346').click();await sleep(100);return L;});
  await D.page.evaluate(()=>{closeModal();join346();});check(/Partager avec ma famille/.test(await D.page.textContent('#mbox')),'Rejoindre : dit où trouver le QR code');await D.page.fill('#jnLink346',l2);await D.page.waitForSelector('#ok484');await D.page.click('#ok484');await D.page.waitForFunction(()=>books.length===4&&!SY.busy,null,{timeout:20000}).catch(()=>{});check(await D.page.evaluate(()=>books.length===4&&!SY.err),'nouveau QR code : les livres sont réunis');
  // V4.87 : appareil vide qui touche « Partager » par erreur, puis déjà relié ailleurs : « Rejoindre » reste proposé partout
  await B.page.evaluate(async()=>{tutoSet41('off');document.querySelector('#tuto41')?.remove();closeModal();oublier464();await DB.clear('books');await load();openMore325();});await B.page.click('#mo484Fam');await B.page.waitForTimeout(300);await shot(B,'vide');
  check(await tient(B)&&await B.page.evaluate(()=>books.length===0&&document.querySelector('.ch484 .btn').id==='jn346'),'appareil vide : « Rejoindre » est proposé en premier');
  await B.page.click('#mbox [data-partager484]');check(!!await B.page.$('#mbox .warn346')&&!!await B.page.$('#mbox #jn346'),'« Partager » sans aucun livre : prévenu, « Rejoindre » proposé');await shot(B,'partager_vide');
  await B.page.click('#ok464');await B.page.waitForSelector('#qrImg346',{timeout:20000});const autre=await B.page.evaluate(()=>NU464.v.i);check(await tient(B)&&!!await B.page.$('#mbox #jn346'),'écran du QR code : lien pour viser plutôt l’autre appareil');await shot(B,'qr_relie');
  await B.page.evaluate(()=>settings51('#pJoin346'));await B.page.waitForTimeout(300);check(!!await B.page.$('#pJoin346 #jn346')&&await tient(B),'Paramètres d’un appareil relié : « Rejoindre une autre bibliothèque »');await shot(B,'reglages_relie');
  await B.page.evaluate(()=>{closeModal();openMore325();});await B.page.click('#mo484Fam');await B.page.waitForTimeout(300);await shot(B,'relie');check(/est relié/.test(await B.page.textContent('#mbox')),'Ma famille : l’appareil relié le dit');
  await B.page.click('#mbox #jn346');await B.page.fill('#jnLink346',l2);await B.page.waitForSelector('#ok484');check(/quittera/.test(await B.page.textContent('#mbox')),'changer de bibliothèque : annoncé');await B.page.click('#ok484');
  await B.page.waitForFunction(()=>books.length===4&&!SY.busy,null,{timeout:20000}).catch(()=>{});check(await B.page.evaluate(a=>books.length===4&&!SY.err&&NU464.v.i!==a,autre),'relié à la bonne bibliothèque, livres reçus',await B.page.evaluate(()=>books.length+' '+SY.err));
  check(![A,B,D].some(T=>T.errors.length),'aucune erreur JavaScript',[A,B,D].flatMap(T=>T.errors).join(' | '));
  for(const T of [A,B,D])await T.close();console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
function invLong(l){return /#j484=[A-Za-z0-9_-]{43}$/.test(l);}
