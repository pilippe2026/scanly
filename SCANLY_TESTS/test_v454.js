// V4.54 : quota du jour épuisé chez Google (réponse 429 réelle : le « PerDay » est dans les détails, pas dans le message).
// L'IA est simulée au niveau du RÉSEAU, pour compter les demandes réellement envoyées.
const {start,check,failures}=require('./harness');const path=require('path');const APP=process.argv[2];const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const S=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true}});const {page,st}=S;st.mock={};let hits=[],vides=/./,quota='PerDay';
 const js=(r,o,s=200)=>r.fulfill({status:s,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:JSON.stringify(o)}).catch(()=>{});
 st.mock['generativelanguage.googleapis.com']=async(r,u)=>{const q=r.request();if(q.method()==='OPTIONS')return js(r,{});const m=/models\/([^:]+)/.exec(u.pathname)?.[1];if(!m)return js(r,{models:[]});hits.push(m);await wait(50);
  if(vides.test(m))return js(r,{error:{code:429,status:'RESOURCE_EXHAUSTED',message:'You exceeded your current quota, please check your plan and billing details.',details:[{'@type':'type.googleapis.com/google.rpc.QuotaFailure',violations:[{quotaMetric:'generativelanguage.googleapis.com/generate_content_free_tier_requests',quotaId:`GenerateRequests${quota}PerProjectPerModel-FreeTier`,quotaDimensions:{model:m},quotaValue:'20'}]},{'@type':'type.googleapis.com/google.rpc.RetryInfo',retryDelay:'0.1s'}]}},429);
  return js(r,{candidates:[{content:{parts:[{text:'{"ok":"'+m+'"}'}]}}],usageMetadata:{promptTokenCount:10,candidatesTokenCount:5}});};
 await S.open(APP,300);
 await page.evaluate(()=>{localStorage.setItem('scanly_key','k');cfg.key='k';localStorage.setItem('scanly_isbn319on','0');});
 let n=0;const ask=t=>page.evaluate(({t,n})=>IA.ask(t,{parts:[{text:'essai '+n}],json:true}).then(o=>({ok:o.ok}),e=>({err:e.message})),{t,n:++n});
 /* modèle principal épuisé seulement */
 vides=/^gemini-3\.8-flash$/;let r=await ask('etagere');check(r.ok&&r.ok!=='gemini-3.8-flash'&&hits.length===2,'modèle principal épuisé : un autre prend le relais',JSON.stringify(r)+' '+hits);
 hits=[];r=await ask('etagere');check(r.ok&&hits.length===1,'le modèle épuisé n’est plus demandé',hits.join());
 /* tout épuisé */
 vides=/./;await ask('etagere');hits=[];r=await ask('tranche.auto');check(!hits.length&&/journalier/.test(r.err),'tout épuisé : le fond n’envoie plus rien',r.err);
 r=await ask('etagere');check(hits.length===1&&/se recharge à \d\d:\d\d/.test(r.err),'demande de l’utilisateur : un seul essai, heure de recharge donnée',hits.length+' ; '+r.err);
 const f=await page.evaluate(()=>{const t=Date.UTC(2026,11,28,14,0,0);return [new Date(IA.recharge(t)).toISOString(),new Date(IA.recharge(Date.UTC(2026,6,1,3,0,0))).toISOString()];});check(f[0]==='2026-12-29T08:02:00.000Z'&&f[1]==='2026-07-01T07:02:00.000Z','recharge à minuit, heure du Pacifique, été comme hiver',f.join());
 /* file automatique : pause jusqu'à la recharge, aucun livre écarté ; ceux écartés à tort reviennent */
 hits=[];const q=await page.evaluate(async()=>{const c=await newCase('T',3),L=[];for(let i=0;i<6;i++){const k=document.createElement('canvas');k.width=60;k.height=600;const x=k.getContext('2d');x.fillStyle='#357';x.fillRect(0,0,60,600);x.fillStyle='#fff';x.fillRect(15,20+i*21,30,200);L.push(newBook({id:'f'+i,title:'',unknown:true,caseId:c.id,row:1,position:i*9,spineImg:k.toDataURL(),confidence:0,scanConfidence:0,addedAt:1}));}
  L[0].ai84={at:1,err:'Quota gratuit atteint, réessayez dans une minute.'};L[0].ai84n=3;L[1].ai84={at:1,err:'non lu'};books.push(...L);await DB.putMany('books',L);localStorage.setItem('scanly_auto84','1');const T=todo84().map(b=>b.id);queue84(T,20);
  const t=Date.now();while(!localStorage.getItem(AUTO84.pauseKey)&&Date.now()-t<15000)await new Promise(r=>setTimeout(r,100));await new Promise(r=>setTimeout(r,500));
  return {T:T.join(),file:AUTO84.q.length,ecartes:books.filter(b=>b.ai84&&b.id!=='f1').length,n:books.reduce((s,b)=>s+(b.ai84n||0),0),pause:+localStorage.getItem(AUTO84.pauseKey)===IA.quotaFin()};});
 check(q.T==='f0,f2,f3,f4,f5','livre écarté à cause du quota : de retour dans la file ; tranche illisible : non',q.T);
 check(q.pause&&q.file===5&&!q.ecartes&&!q.n&&!hits.length,'file en pause jusqu’à la recharge, aucun livre perdu, aucune demande',JSON.stringify(q)+' '+hits.length);
 /* rappel avec bouton : il s'efface devant une fiche, puis revient */
 const g=await page.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),on=()=>!!document.querySelector('#toast.on .act443');const at=async(f,ms)=>{const t=Date.now();while(!f()&&Date.now()-t<ms)await w(50);return f();};$('#toast').classList.remove('on');MSG326.tips.length=0;MSG326.gap=0;tip326('Essai de rappel',8000,'',{act:['Enregistrer',()=>{}]});const a=await at(on,8000);openBook('f2');const b=await at(()=>!on(),1500);closeDrawer();return {a,b,c:await at(on,8000)};});check(g.a&&g.b&&g.c,'le rappel s’efface devant une fiche et revient ensuite',JSON.stringify(g));
 /* autre clé : autre quota ; réussite : le modèle redevient disponible */
 vides=/^$/;hits=[];await page.evaluate(()=>localStorage.setItem('scanly_key','k2'));r=await ask('etagere');check(hits.join()==='gemini-3.8-flash'&&r.ok,'nouvelle clé : le modèle principal est redemandé',hits.join());
 /* limite à la minute : ce n'est pas le quota du jour */
 vides=/^gemini-3\.8-flash$/;quota='PerMinute';hits=[];r=await ask('etagere');check(await page.evaluate(()=>!Object.keys(IA.quotas()).length)&&r.ok,'limite à la minute : modèle non écarté',JSON.stringify(r));
 const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length&&await page.evaluate(()=>+VERSION>=4.54&&JSON.stringify(themes51()).includes('Quota gratuit de Google')),'aide à jour',h.join());
 const en=await page.evaluate(async()=>{const o=SCANLY_I18N.get();SCANLY_I18N.set('en');for(let i=0;i<50&&!window.SCANLY_I18N_EXTRA;i++)await new Promise(r=>setTimeout(r,100));await new Promise(r=>setTimeout(r,300));const t=T28(IA.quotaDit());SCANLY_I18N.set(o);return t;});check(/resets at/.test(en),'message traduit',en);
 check(!S.errors.length,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
