// V4.63 : accord avant le premier envoi à l'IA, serveur ouvert aux applications iPhone / Android, partage et exports par le téléphone (faux Capacitor).
const {start,check,failures}=require('./harness');const {serveur}=require('./serveur_vente');const fs=require('fs'),os=require('os'),path=require('path');
const APP=process.argv[2],OUT=process.argv[3]||'';
const CLE=()=>{if(!localStorage.getItem('scanly_key'))localStorage.setItem('scanly_key','AIzaTestTestTestTestTestTest');};
async function accord(nom,opt){
 const ok=(c,l,x)=>check(c,nom+' : '+l,x),T=await start({...opt,accord:true}),{page}=T;let n=0;const w=ms=>page.waitForTimeout(ms);
 T.st.mock={'generativelanguage.googleapis.com':r=>{if(r.request().method()==='POST')n++;return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({candidates:[{content:{parts:[{text:'OK'}]}}]})});}};
 await T.ctx.addInitScript(CLE);await T.open(APP,600);
 const lance=(k,t)=>page.evaluate(([k,t])=>{window.R=window.R||{};R[k]=null;gemini([{text:t}],{task:k}).then(x=>R[k]='ok:'+x,e=>R[k]='non:'+e.message);},[k,t]),R=k=>page.evaluate(k=>R[k],k);
 // un travail de fond n'interrompt pas une saisie, puis pose la question ; la demande de la personne partage la même fenêtre
 await page.evaluate(()=>{const i=document.createElement('input');i.id='zz';document.body.appendChild(i);i.focus();});
 await lance('enrichir','fond');await w(900);ok(!await page.$('#ac463')&&!n,'fond : pas de question pendant une saisie, rien n’est envoyé');
 await lance('assistant','moi');await page.waitForSelector('#ac463');await w(200);ok(n===0&&(await page.$$('#ac463')).length===1,'question posée une fois avant tout envoi',n);
 const t=await page.innerText('#ac463');ok(/Gemini, de Google/.test(t)&&/photos/.test(t)&&/emprunteur/.test(t)&&/Refuser/.test(t),'la fenêtre dit quoi et chez qui');
 const g=await page.evaluate(()=>{const R=x=>{const r=x.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(v=>Math.round(v*10)/10);},b=R(document.querySelector('#ac463 .a312-box')),B=[...document.querySelectorAll('#ac463 button')].map(R),D=B.every(x=>x[3]-x[1]>=43.9&&x[3]<=innerHeight);
  return {ok:b[0]>=0&&b[1]>=0&&b[2]<=innerWidth&&b[3]<=innerHeight+1&&D&&Math.abs((B[0][2]-B[0][0])-(B[1][2]-B[1][0]))<2,b,B};});
 ok(g.ok,'fenêtre entière à l’écran, deux boutons de même taille',JSON.stringify([g.b,g.B]));if(OUT){await page.screenshot({path:`${OUT}_${nom}_accord.png`});await page.evaluate(()=>document.documentElement.dataset.mode29='dark');await w(200);await page.screenshot({path:`${OUT}_${nom}_sombre.png`});await page.evaluate(()=>document.documentElement.dataset.mode29='light');}
 await page.keyboard.press('Escape');ok(!!await page.$('#ac463'),'Échap ne répond pas à la place de la personne');
 await page.click('[data-r463="0"]');await w(300);ok(n===0&&/^non:.*refusé/.test(await R('assistant'))&&/^non:/.test(await R('enrichir')),'refus : rien n’est envoyé, le motif est dit',await R('assistant'));
 ok(await page.evaluate(()=>!cfg.key&&!IA.ready()&&/refusé/.test(IA.noKey().message)&&!!localStorage.getItem('scanly_key')),'refus : IA coupée partout, clé gardée');
 await lance('enrichir','fond2');await w(700);ok(!await page.$('#ac463')&&n===0,'refus : le fond ne redemande pas');
 // Paramètres
 await page.evaluate(()=>settings51('#pAc463'));await w(900);ok(/refusé/.test(await page.innerText('#pAc463')),'Paramètres : refus affiché');if(OUT)await page.screenshot({path:`${OUT}_${nom}_reglage.png`});
 await page.click('#pAc463 [data-ac463]');await page.click('[data-r463="1"]');await w(300);ok(/Accord donné/.test(await page.innerText('#pAc463'))&&await page.evaluate(()=>!!cfg.key),'Paramètres : accord donné');
 await lance('assistant','encore');await w(500);ok(n===1&&/^ok:/.test(await R('assistant')),'accord : la demande part, sans nouvelle question',n);
 await page.evaluate(()=>localStorage.setItem('scanly_ia_provider','claude'));ok(await page.evaluate(()=>IA.accord()===''),'autre fournisseur : nouvel accord');await page.evaluate(()=>localStorage.setItem('scanly_ia_provider','gemini'));
 await page.click('#pAc463 [data-ac463]');await w(200);ok(await page.evaluate(()=>IA.refus())&&/refusé/.test(await page.innerText('#pAc463')),'Paramètres : accord retiré');
 // photo d'étagère après un refus : la question revient, puis la photo reprend
 await page.evaluate(()=>{closeModal();window.S1=0;askKey344(()=>{S1++;});});await page.click('[data-r463="1"]');await w(300);ok(await page.evaluate(()=>S1===1),'photo d’étagère : question reposée, puis la photo continue');
 ok(await page.evaluate(()=>{const v=localStorage.getItem('scanly_age340');localStorage.setItem('scanly_age340','teen');const r=accordHTML463()===''&&!IA.refus();localStorage.setItem('scanly_age340',v);return r;}),'moins de 18 ans : l’IA reste coupée, aucun accord proposé');
 ok(await page.evaluate(()=>/sans votre accord/.test(privacyHTML325(false))&&/without your consent/.test(privacyHTML325(true))),'page Confidentialité à jour');
 ok(await page.evaluate(()=>themes51().some(t=>t.topics.some(p=>p.k463))),'aide présente');
 ok(!T.errors.length,'aucune erreur',T.errors.join(' | '));await T.close();
}
(async()=>{
 await Promise.all([accord('PC',{}),accord('iPhone',{viewport:{width:375,height:667},ctxOpts:{isMobile:true,hasTouch:true}}),accord('Paysage',{viewport:{width:667,height:375},ctxOpts:{isMobile:true,hasTouch:true}})]);

 // serveur
 const S=await serveur(),c=(await S.ges('creer',{nom:'App'})).d.code,brut=(p,m,o,h={})=>S.M.default.fetch(new Request('https://vente.test'+p,{method:m,headers:{origin:o,...h},...(m==='POST'?{body:'{}'}:{})}),S.env,{waitUntil(){}}),A=r=>r.headers.get('access-control-allow-origin');
 for(const o of ['capacitor://localhost','https://localhost']){
  const p=await brut('/ia/anthropic/v1/messages','OPTIONS',o);check(p.status===204&&A(p)===o&&/x-scanibook-relais/.test(p.headers.get('access-control-allow-headers')),'Serveur : autorisation préalable, '+o,p.status);
  const r=await brut('/ia/compte','POST',o,{'x-scanibook-relais':c});check(r.status===200&&A(r)===o,'Serveur : forfait lu par l’application, '+o,r.status);
  const z=await brut('/ia/compte','POST',o,{'x-scanibook-relais':'SB-0000-0000-0000-0000'});check(z.status===401&&A(z)===o,'Serveur : mauvais code refusé, motif lisible par l’application');
  const g=await brut('/ia/gestion/liste','POST',o,{'x-scanibook-gestion':'gestion-de-test-0123456789'}),v=await brut('/ia/vente/commander','POST',o);check(g.status===403&&v.status===403&&!A(g),'Serveur : gestion et vente fermées aux applications');}
 const x=await brut('/ia/compte','POST','https://autre.test',{'x-scanibook-relais':c});check(x.status===403&&!A(x),'Serveur : autre site toujours refusé');
 check((await S.ia(c)).s===200,'Serveur : le site lui-même marche comme avant');

 // application fabriquée avec l'adresse du serveur (dossier temporaire du système), dans un faux Capacitor
 const D=fs.mkdtempSync(path.join(os.tmpdir(),'v463-')),{fabriquer}=require(path.join(path.resolve(APP),'outils','edition_vendue.js')),E=JSON.parse(fs.readFileSync(path.join(APP,'vente','edition.json'),'utf8'));
 let err='';await fabriquer(path.join(D,'x'),{...E,serveur:'http://app.test/'}).catch(e=>err=e.message);check(/serveur/.test(err),'Fabrication : adresse de serveur incorrecte refusée');
 await fabriquer(path.join(D,'app'),{...E,serveur:'https://app.test'});
 const T=await start({viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}}),{page}=T;
 await T.ctx.addInitScript(()=>{window.CAP={f:{},s:[],annule:false};window.Capacitor={isNativePlatform:()=>true,Plugins:{Filesystem:{writeFile:async o=>{CAP.f[o.path]=[o.data];return {uri:'file:///cache/'+o.path};},appendFile:async o=>{CAP.f[o.path].push(o.data);}},Share:{share:async o=>{if(CAP.annule)throw new Error('Share canceled');CAP.s.push(o);}}}};});
 await T.open(path.join(D,'app'),500);
 check(await page.evaluate(()=>IA.relay())==='https://app.test/ia','Application : l’IA passe par le serveur indiqué');
 const r=await page.evaluate(async()=>{const u=new Uint8Array(4000001);for(let i=0;i<u.length;i++)u[i]=(i*31)%251;const nom=await saveFile('sauvegarde: a/b.json',new Blob([u]),'application/json','.json','x'),k=Object.keys(CAP.f)[0],p=CAP.f[k],o=new Uint8Array(await new Blob(p.map(b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)))).arrayBuffer());
  return {nom,k,n:p.length,ok:o.length===u.length&&o.every((v,i)=>v===u[i]),uri:CAP.s[0]&&CAP.s[0].files[0]};});
 check(r.ok&&r.n===3&&r.uri==='file:///cache/'+r.k&&!/:/.test(r.k)&&r.k.split('/').length===2,'Application : sauvegarde de 4 Mo rendue à l’identique, en 3 morceaux, au menu de partage',JSON.stringify(r));
 const q=await page.evaluate(async()=>{const f=new File(['abc'],'carte.jpg',{type:'image/jpeg'}),can=navigator.canShare({files:[f]});await navigator.share({files:[f],title:'T',text:'X'});CAP.annule=true;const a=await navigator.share({text:'z'}).catch(e=>e.name),b=await saveFile('a.csv','x','text/csv','.csv','x');return {can,l:CAP.s.slice(-1)[0],a,b};});
 check(q.can&&q.l.title==='T'&&q.l.text==='X'&&q.l.files.length===1,'Application : les écrans de partage existants passent par le téléphone');check(q.a==='AbortError'&&q.b===null,'Application : partage annulé, sans message d’erreur',JSON.stringify([q.a,q.b]));
 check(!T.errors.length,'Application : aucune erreur',T.errors.join(' | '));await T.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
