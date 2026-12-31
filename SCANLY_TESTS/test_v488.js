// V4.88 : le site d'essai (édition vendue, vente pas prête) garde l'IA avec la clé Gemini de chacun ; l'édition vendue et l'application iPhone, jamais.
const {start,check,failures}=require('./harness');const fs=require('fs'),os=require('os'),path=require('path'),cp=require('child_process');
const APP=path.resolve(process.argv[2]||'.'),OUT=process.argv[3]||'';
(async()=>{
  const T0=fs.mkdtempSync(path.join(os.tmpdir(),'v488-')),D=path.join(T0,'dist'),{fabriquer}=require(path.join(APP,'outils','edition_vendue.js')),lu=d=>/EDITION400\s*=\s*(\{[^;]*\});/.exec(fs.readFileSync(path.join(d,'js','scanibook.js'),'utf8'))[1];
  cp.execFileSync('node',[path.join(APP,'outils','edition_vendue.js'),D]);check(/"?gemini"?:\s*(true|!0)/.test(lu(D)),'commande de Cloudflare : clé Gemini sur le site d’essai');
  const E=JSON.parse(fs.readFileSync(path.join(APP,'vente','edition.json'),'utf8')),plein={...E,gemini:true,editeur:'A',contact:'a@b.fr',telephone:'1',adresse:'x',immatriculation:'y',mediateur:'m',mediateur_site:'https://m.fr',prix:3};
  await fabriquer(path.join(T0,'p'),plein,{essai:true});check(!/"?gemini"?:\s*(true|!0)/.test(lu(path.join(T0,'p'))),'renseignements de vente remplis : plus de clé Gemini');
  await fabriquer(path.join(T0,'m'),{...E,gemini:true});check(!/"?gemini"?:\s*(true|!0)/.test(lu(path.join(T0,'m'))),'application iPhone et édition vendue : jamais');
  const S=await start({viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}}),{page,st}=S,R=[];st.mock=st.mock||{};
  st.mock['generativelanguage.googleapis.com']=(r,u)=>{R.push({u:u.pathname,h:r.request().headers()});return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:JSON.stringify(/models$/.test(u.pathname)?{models:[]}:{candidates:[{content:{parts:[{text:'OK'}]}}],usageMetadata:{promptTokenCount:1,candidatesTokenCount:1}})}).catch(()=>{});};
  let ia=0;S.ctx.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/ia/'))ia++;});
  await S.open(D,500);await page.evaluate(()=>document.querySelectorAll('#welcome.on').forEach(e=>e.classList.remove('on')));
  check(await page.evaluate(()=>VENTE379&&!VENTEIA488&&src379()&&IA.provider()==='gemini'&&!IA.relay()&&!cfg.key),'site d’essai : Gemini, sources autorisées, pas de clé au départ');
  // première photo : la clé, puis la photo reprend
  await page.evaluate(()=>{window.__s=0;askKey344(()=>{window.__s++;});});await page.waitForSelector('#k344');await page.waitForTimeout(300);if(OUT)await page.screenshot({path:OUT+'_photo.png'});
  check(/Gemini/.test(await page.textContent('#mbox .k344'))&&!/code d’accès/i.test(await page.textContent('#mbox .k344')),'première photo : la clé Gemini est demandée, pas un code');await page.evaluate(()=>closeModal());
  // Paramètres
  await page.evaluate(()=>settings51('#pKey'));await page.waitForTimeout(500);check(await page.isVisible('#pKey')&&!await page.$('#ia400'),'Paramètres : champ de la clé visible');if(OUT)await page.screenshot({path:OUT+'_reglages.png'});
  await page.fill('#pKey','AIzaCleDeTest488');await page.click('#pTest');await page.waitForFunction(()=>!/spin/.test(document.querySelector('#pMsg').innerHTML)&&document.querySelector('#pMsg').textContent.length>2,null,{timeout:15000}).catch(()=>{});
  const m=await page.textContent('#pMsg');check(R.some(x=>/generateContent/.test(x.u)&&(x.h['x-goog-api-key']==='AIzaCleDeTest488'))&&!ia,'« Tester la connexion » : Google directement, rien par le serveur de LibraID',m+' '+JSON.stringify(R.map(x=>x.u)));if(OUT)await page.screenshot({path:OUT+'_teste.png'});
  await page.click('#pSave');await page.waitForTimeout(300);check(await page.evaluate(()=>!!cfg.key&&cfg.gkey==='AIzaCleDeTest488'),'clé enregistrée sur l’appareil : l’IA est active');
  // la clé ne part ni vers la famille, ni dans la sauvegarde
  check(!await page.evaluate(async()=>JSON.stringify((await snapshot()).core).includes('CleDeTest488')),'bibliothèque partagée : sans la clé');
  const pv=await page.evaluate(()=>{closeModal();openPrivacy325();return document.querySelector('#mbox').textContent;});check(/avec VOTRE clé/.test(pv)&&/Google Gemini/.test(pv)&&/API Gemini/.test(pv),'Confidentialité : dit que les photos vont chez Google avec sa clé');
  const h=await page.evaluate(()=>themes51().flatMap(t=>t.topics).map(p=>[p.t,...p.steps.map(s=>s.x)].join(' ')).join(' '));check(/clé Gemini/i.test(h)&&!/Google Books|Leclerc/.test(h),'aide : la clé Gemini, toujours ni Google Books ni sites marchands');
  check(await page.evaluate(()=>IA.accord()!==''&&/Google/.test(chez463())),'accord demandé pour Google');
  check(!S.errors.length,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
