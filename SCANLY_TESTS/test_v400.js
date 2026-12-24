// V4.0 : édition vendue — serveur (codes d'accès, plafonds, demandes filtrées, gestion), application fabriquée dans un dossier
// temporaire (Claude par /ia seulement, ni Gemini ni Google Books à l'écran), bêta inchangée.
const {start,check,failures}=require('./harness');const fs=require('fs'),os=require('os'),path=require('path'),{pathToFileURL}=require('url');
const APP=path.resolve(process.argv[2]||'.'),OUT=process.argv[3]||'',GEST='gestion-de-test-0123456789';

/* serveur réel (vente/serveur.mjs), avec un rangement en mémoire et un faux Claude */
let N=0;const VRAI=globalThis.fetch,FAUX=new Map();globalThis.fetch=(u,o)=>(FAUX.get(String(u))||VRAI)(u,o);
async function serveur(vars={}){
  const M=await import(pathToFileURL(path.join(APP,'vente','serveur.mjs')).href),D=new Map(),cl=o=>o==null?o:structuredClone(o);
  const storage={get:async k=>cl(D.get(k)),put:async(k,v)=>{D.set(k,cl(v));},delete:async k=>D.delete(k),list:async({prefix})=>new Map([...D].filter(([k])=>k.startsWith(prefix)).map(([k,v])=>[k,cl(v)]))};
  let file=Promise.resolve();const obj=new M.Comptes({storage}),env={ANTHROPIC_KEY:'cle-secrete-de-test',GESTION_CODE:GEST,ANTHROPIC_URL:`https://claude${++N}.test/v1/messages`,ASSETS:{fetch:async()=>new Response('app')},
    COMPTES:{idFromName:()=>'x',get:()=>({fetch:(u,o)=>{const r=file.then(()=>obj.fetch(new Request(u,o)));file=r.catch(()=>{});return r;}})},...vars};   // une demande à la fois, comme l'objet durable
  const S={M,D,env,recu:[],rep:()=>({status:200,body:{content:[{type:'text',text:'OK'}],stop_reason:'end_turn',usage:{input_tokens:1000,output_tokens:1000}}})};
  FAUX.set(env.ANTHROPIC_URL,async(u,o)=>{S.recu.push({h:o.headers,b:JSON.parse(o.body)});const r=await S.rep();return new Response(JSON.stringify(r.body),{status:r.status});});
  S.brut=(p,{method='POST',h={},b}={})=>M.default.fetch(new Request('https://vente.test'+p,{method,headers:h,...(method==='POST'?{body:b==null?'{}':typeof b==='string'?b:JSON.stringify(b)}:{})}),env,{waitUntil(){}});
  const J=async r=>({s:r.status,d:await r.json().catch(()=>({}))});
  S.ges=async(op,b,h)=>J(await S.brut('/ia/gestion/'+op,{h:{'x-scanibook-gestion':GEST,...h},b}));
  S.ia=async(code,b,h)=>J(await S.brut('/ia/anthropic/v1/messages',{h:{'x-scanibook-relais':code,...h},b:b||{model:'claude-haiku-5-5',max_tokens:500,messages:[{role:'user',content:'Bonjour'}]}}));
  S.compte=async code=>J(await S.brut('/ia/compte',{h:{'x-scanibook-relais':code}}));
  return S;
}

async function relais(){
  const ok=(c,l,x)=>check(c,'Serveur : '+l,x),S=await serveur({PLAFOND_CLIENT:'0,02'});

    ok((await S.ges('liste',{},{'x-scanibook-gestion':'faux'})).s===401,'mot de passe de gestion exigé');
    ok((await S.brut('/ia/compte',{method:'GET'})).status===405&&(await S.ges('liste',{},{origin:'https://autre.test'})).s===403,'autre site et lecture directe refusés');
    ok((await S.ges('creer',{nom:' '})).s===400,'un client a un nom');
    const c=(await S.ges('creer',{nom:'Client 1'})).d;ok(/^SB(-[0-9A-HJKMNP-TV-Z]{4}){4}$/.test(c.code),'code créé');
    ok(!JSON.stringify([...S.D]).includes(c.code.replace(/^SB-/,''))&&!JSON.stringify([...S.D]).includes(S.M.normaliser(c.code)),'le code n’est pas enregistré, seulement son empreinte');
    const L=(await S.ges('liste')).d;ok(L.clients.length===1&&L.clients[0].plafond===.02&&!('h' in L.clients[0]),'liste sans empreinte, plafond par défaut');
    ok((await S.ia('SB-0000-0000-0000-0000')).s===401&&(await S.ia('')).s===401&&!S.recu.length,'sans bon code, rien ne part vers Claude');
    const r=await S.ia(c.code.toLowerCase().replace(/-/g,' '));ok(r.s===200&&r.d.content[0].text==='OK','réponse de Claude rendue, code tapé librement',r.s);
    ok(S.recu[0].h['x-api-key']==='cle-secrete-de-test'&&!JSON.stringify(r.d).includes('cle-secrete'),'la clé reste sur le serveur');
    // coût réel : 1000 × 0,10 $ + 1000 × 0,50 $ par million, × 0,92 = 0,000552 €, soit 3 % de 0,02 €
    const k=(await S.compte(c.code)).d;ok(k.utilise===3&&k.demandes===1,'coût réel compté',JSON.stringify(k));
    await S.ia(c.code,{model:'claude-sonnet-5-5',max_tokens:999999,stream:true,metadata:{x:1},system:'S',messages:[{role:'user',content:'a'}],tools:[{type:'web_search_20260318',name:'web_search',max_uses:99},{type:'bash_20250124',name:'bash'}]});
    const b=S.recu[1].b;ok(b.max_tokens===8000&&!('stream' in b)&&!('metadata' in b)&&b.tools.length===1&&b.tools[0].max_uses===5&&b.system==='S','demande reconstruite : longueur, outils et champs limités',JSON.stringify(b).slice(0,200));
    ok((await S.ia(c.code,{model:'claude-opus-5-6',messages:[{role:'user',content:'a'}]})).s===400&&(await S.ia(c.code,'pas du json')).s===400&&S.recu.length===2,'modèle non prévu ou demande abîmée refusés');
    S.rep=()=>({status:200,body:{content:[],usage:{input_tokens:0,output_tokens:40000}}});await S.ia(c.code);
    const e=await S.ia(c.code);ok(e.s===402&&e.d.error.type==='forfait_epuise'&&(await S.compte(c.code)).d.utilise===100,'forfait du client épuisé');
    await S.ges('modifier',{id:c.id,plafond:'5,5'});S.rep=()=>({status:401,body:{error:{type:'authentication_error',message:'invalid x-api-key'}}});
    const a=(await S.compte(c.code)).d.demandes,z=await S.ia(c.code);ok(z.s===503&&!/api-key/.test(z.d.error.message)&&(await S.compte(c.code)).d.demandes===a,'panne de clé : message neutre, rien de facturé au client');
    await S.ges('modifier',{id:c.id,actif:false});ok((await S.ia(c.code)).s===403,'code suspendu');
    await S.ges('modifier',{id:c.id,actif:true,fin:'2020-01-01'});ok((await S.ia(c.code)).d.error.type==='code_expire','code arrivé à sa fin');
    await S.ges('modifier',{id:c.id,fin:''});const n=(await S.ges('renouveler',{id:c.id})).d;ok((await S.compte(c.code)).s===401&&(await S.compte(n.code)).s===200,'nouveau code : l’ancien ne marche plus');
    // demandes simultanées : 6 au plus en cours
    S.rep=async()=>{await new Promise(r=>setTimeout(r,60));return {status:200,body:{content:[],usage:{input_tokens:1,output_tokens:1}}};};
    const P=await Promise.all(Array.from({length:9},()=>S.ia(n.code)));ok(P.filter(x=>x.s===200).length===6&&P.filter(x=>x.s===429).length===3,'six demandes à la fois au plus',P.map(x=>x.s).join());
    S.env.PLAFOND_TOTAL='0.0001';ok((await S.ia(n.code)).d.error.type==='service_en_pause','plafond commun');
    await S.ges('supprimer',{id:c.id});ok((await S.compte(n.code)).s===401&&![...S.D.keys()].some(k=>/^[hcp]:/.test(k)),'client supprimé avec son code');
    let s;for(let i=0;i<11;i++)s=(await S.ges('liste',{},{'x-scanibook-gestion':'x'+i,'cf-connecting-ip':'9.9.9.9'})).s;ok(s===429&&(await S.ges('liste')).s===200,'essais de mot de passe limités par adresse');
    ok(await(await S.brut('/index.html',{method:'GET'})).text()==='app','le reste du site est l’application');
}

const MOTS=/Gemini|Google Books|AIza|console\.cloud|aistudio|Amazon|Leclerc/;
(async()=>{
  await relais();
  const T0=fs.mkdtempSync(path.join(os.tmpdir(),'v400-')),DIST=path.join(T0,'dist'),{fabriquer}=require(path.join(APP,'outils','edition_vendue.js'));
  await fabriquer(DIST);
  check(fs.readFileSync(path.join(APP,'js','scanibook.js'),'utf8').includes('EDITION400={vente:false}'),'Fabrication : le code de la bêta reste celui de la bêta');
  check(!fs.existsSync(path.join(DIST,'outils'))&&!fs.existsSync(path.join(DIST,'vente'))&&!fs.existsSync(path.join(DIST,'SCANLY_TESTS'))&&fs.existsSync(path.join(DIST,'gestion','index.html'))&&fs.existsSync(path.join(DIST,'_headers')),'Fabrication : seulement l’application et la page de gestion');
  {fs.mkdirSync(path.join(T0,'autre'));fs.writeFileSync(path.join(T0,'autre','x'),'1');let e='';await fabriquer(path.join(T0,'autre')).catch(x=>e=x.message);check(/autre chose/.test(e)&&fs.existsSync(path.join(T0,'autre','x')),'Fabrication : un dossier qui contient autre chose n’est pas effacé');}
  await Promise.all([['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]].map(async([name,opt])=>{
    const S=await serveur(),ok=(c,l,x)=>check(c,name+' : '+l,x),code=(await S.ges('creer',{nom:name})).d.code,T=await start(opt),{page}=T,w=ms=>page.waitForTimeout(ms),R=[];
    T.ctx.on('request',r=>{const u=new URL(r.url());if(u.host!=='scanly.test')R.push(u.host);else if(u.pathname.startsWith('/ia/'))R.push(u.pathname);});
    await T.ctx.route('https://scanly.test/ia/**',async r=>{const q=r.request(),h=q.headers(),x=await S.brut(new URL(q.url()).pathname,{h:{'x-scanibook-relais':h['x-scanibook-relais']||''},b:q.postData()||'{}'});await r.fulfill({status:x.status,contentType:'application/json',body:await x.text()});});
    await T.ctx.addInitScript(()=>{if(!localStorage.getItem('scanly_ia_provider')){localStorage.setItem('scanly_ia_provider','gemini');localStorage.setItem('scanly_key','AIzaVieilleCle');localStorage.setItem('scanly_gbkey','AIzaAutre');}});   // restes d'une bêta : ignorés
    await T.open(DIST,700);
    ok(await page.evaluate(()=>VENTE379&&src379()&&!cfg.key&&!cfg.gkey&&IA.provider()==='claude'),'édition vendue : sources autorisées, anciennes clés ignorées');
    // photo d'étagère sans code
    await page.evaluate(()=>{window.__s=0;askKey344(()=>{window.__s++;});});await w(200);
    ok(!MOTS.test(await page.innerText('#mbox'))&&!/clé/i.test(await page.innerText('#mbox')),'première photo : un code, pas de clé');if(OUT)await page.screenshot({path:`${OUT}_${name}_code.png`});
    await page.fill('#k400','SB-12');await page.click('#k400ok');await w(100);ok(/incomplet/.test(await page.innerText('#k400m')),'code incomplet signalé');
    await page.fill('#k400','SB-0000-0000-0000-0000');await page.click('#k400ok');await w(400);ok(/inconnu/.test(await page.innerText('#k400m'))&&!await page.evaluate(()=>IA.code()),'code inconnu refusé et non gardé');
    await page.fill('#k400',code.toLowerCase());await page.press('#k400','Enter');await page.waitForFunction(()=>window.__s===1,null,{timeout:4000}).catch(()=>{});
    ok(await page.evaluate(()=>window.__s===1&&!!cfg.key),'bon code : l’IA s’active et la photo reprend');
    // Paramètres
    await page.evaluate(()=>openSettings());await page.waitForSelector('#f400 .u328row',{state:'attached',timeout:5000});
    // chaque thème s'ouvre seul (les autres se replient) : on lit tout ce qui est visible, thème par thème
    const P=await page.evaluate(async()=>{const S=[...document.querySelectorAll('#mbox details')],t=[document.querySelector('#mbox').innerText];for(const d of S){for(let p=d;p;p=p.parentElement&&p.parentElement.closest('details'))p.open=true;await new Promise(r=>setTimeout(r,30));t.push(d.innerText);}return t.join('\n');});
    await page.evaluate(()=>settings51('#ia400'));await w(3200);
    ok(!MOTS.test(P),'Paramètres sans Gemini, Google Books ni marchand',(P.match(new RegExp('.{0,60}(?:'+MOTS.source+').{0,40}','g'))||[]).join(' | '));
    ok(/Forfait IA du mois/.test(P)&&!await page.isVisible('#pIA328')&&!/€|Plafond/.test(await page.innerText('#ia400')),'forfait du mois affiché, réglages de clé cachés',await page.innerText('#ia400')+' / '+await page.isVisible('#pIA328'));
    ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'pas de débordement');if(OUT)await page.screenshot({path:`${OUT}_${name}_reglages.png`});
    // une demande passe par /ia, avec Claude
    await page.evaluate(()=>closeModal());R.length=0;S.recu.length=0;S.rep=()=>({status:200,body:{content:[{type:'text',text:'Bonjour'}],stop_reason:'end_turn',usage:{input_tokens:100,output_tokens:10}}});
    const t=await page.evaluate(async()=>{const r=await gemini([{text:'Dis bonjour'}],{json:false,task:'assist'}).catch(e=>'ERR '+e.message);return typeof r==='string'?r:JSON.stringify(r);});
    ok(/Bonjour/.test(t)&&S.recu.length===1&&/^claude-/.test(S.recu[0].b.model)&&R.every(x=>x==='/ia/anthropic/v1/messages'),'IA : Claude, par le serveur seulement',t.slice(0,120)+' '+R.join());
    // forfait épuisé : message clair, puis le travail de fond n'insiste plus
    const id=(await S.ges('liste')).d.clients.find(c=>c.nom===name).id;await S.ges('modifier',{id,plafond:0});
    const E=await page.evaluate(async()=>{const f=k=>gemini([{text:'x'}],{json:false,task:k}).then(()=>'',e=>e.message),bg=Object.keys(IA.TASKS).find(k=>IA.isBg(k));return [await f('assist'),await f(bg)];});
    ok(/Forfait IA du mois épuisé/.test(E[0])&&/Forfait IA/.test(E[1])&&R.filter(x=>/messages/.test(x)).length===2,'forfait épuisé : dit clairement, le fond s’arrête',E.join(' | '));
    // Confidentialité et aide
    const C=await page.evaluate(()=>{const d=document.createElement('div');return [false,true].map(en=>{d.innerHTML=privacyHTML325(en);return d.textContent;});});
    ok(C.every(x=>!MOTS.test(x)&&!/b[êe]ta|GitHub Pages/i.test(x)&&/Claude \(Anthropic/.test(x)&&/Cloudflare/.test(x)),'page Confidentialité de l’édition vendue (français, anglais)',C.map(x=>(x.match(new RegExp('.{0,40}(?:'+MOTS.source+'|[Bb][êe]ta|GitHub Pages).{0,30}'))||[''])[0]).join(' | '));
    ok(/à compléter avant la vente/.test(C[0])&&/pas encore en vente/.test(C[0]),'éditeur absent : l’application le dit');
    const H=await page.evaluate(()=>{const T=themes51(),bad=[];let n=0;for(const th of T)for(const p of th.topics){n++;for(const s of [p.t,p.s,...(p.steps||[]).map(s=>s.x)])bad.push(s||'');}return {n,L:bad};});
    const mal=H.L.filter(x=>MOTS.test(x)||/\bclé (IA|API)|votre clé/i.test(x));ok(H.n>30&&!mal.length,'aide : ni Gemini, ni Google Books, ni clé',H.n+' sujets ; '+mal.slice(0,6).join(' | '));
    ok(H.L.some(x=>/Activer l’IA/.test(x)),'aide : comment activer l’IA');
    // autres langues : les textes nouveaux et retouchés sont traduits
    const src=fs.readFileSync(path.join(DIST,'i18n_extra.js'),'utf8'),X=await page.evaluate(src=>{(0,eval)(src);const D=window.SCANLY_I18N_EXTRA,k=Object.keys(D).filter(k=>/code d’accès|forfait IA/i.test(k));return {n:k.length,mal:k.filter(k=>!/Google|aistudio/.test(k)&&D[k].some(v=>/Gemini|API key|clé/.test(v)))};},src);ok(X.n>8&&!X.mal.length,'textes traduits sans Gemini',X.n+' '+X.mal.slice(0,3).join(' | '));
    // retrait du code, puis moins de 18 ans
    await page.evaluate(()=>openSettings());await page.waitForSelector('#x400',{state:'attached'});await page.evaluate(()=>{window.ask312=async()=>true;});
    await page.evaluate(()=>document.querySelector('#x400').click());await w(400);ok(await page.evaluate(()=>!IA.code()&&!cfg.key&&!!document.querySelector('#c400')),'code retiré de l’appareil');
    await page.evaluate(c=>{closeModal();localStorage.setItem('scanly_ia_relay_token',c);localStorage.setItem('scanly_age340','teen');},code);
    ok(await page.evaluate(()=>!cfg.key&&/18 ans/.test(ia400())),'moins de 18 ans : pas d’IA, même avec un code');
    ok(!R.some(h=>/google|amazon|leclerc|gstatic/i.test(h)),'aucune demande à Google ni à un marchand',[...new Set(R)].join());
    ok(!T.errors.length,'aucune erreur',T.errors.slice(0,3).join(' | '));await T.close();
  }));
  // la bêta : réglages de clé comme avant
  {const T=await start();await T.open(APP,500);await T.page.evaluate(()=>openSettings());await T.page.waitForTimeout(400);
   check(await T.page.evaluate(()=>!VENTE379&&!document.querySelector('#ia400')&&!document.querySelector('#pIA328').hidden&&!!document.querySelector('#pKey')&&/Gemini/.test(document.querySelector('#pIA328').textContent)),'Bêta : réglages de clé inchangés');
   check(!T.errors.length,'Bêta : aucune erreur',T.errors.join(' | '));await T.close();}
  fs.rmSync(T0,{recursive:true,force:true});
  console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
