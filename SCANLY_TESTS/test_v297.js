// V2.97 : onglet Profil → Paramètres rangés par thèmes, sans doublon (Tableau de bord, À vérifier, Assistant IA),
// « Dernière sauvegarde » sans « Invalid Date », rien d'inaccessible. PC, iPhone, iPad.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
const IDS=['#pLanguage','#pTheme','#pHoldDelay','#pPerf52','#pSafety','#pBnfAuto','#pBiblioClear','#pKey','#pModel','#pTest','#pGbKey69','#pCases','#pNewCase','#syOwner','#syToken','#syPush','#syPull','#pExp','#pImp','#pImport27','#pReaders27','#pNotif27','#pRel27','#pCsv','#pImg','#pPdf','#pTrash','#pStraight','#pBib84','#pCov','#pEnr','#pInfo','#pWipe','#mbox .mode29'];
async function run(name,opt,phone){
 console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,300);
 await page.evaluate(()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','1');localStorage.setItem('scanly_auto84','0');localStorage.setItem('scanly_lastsave','2026-12-03T10:00:00.000Z');});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db);await page.waitForTimeout(900);
 check(await page.evaluate(()=>VERSION)>='2.97','version 2.97');
 const tabs=await page.evaluate(()=>!!vis41('#tabs29'));
 if(tabs){
  const tb=await page.evaluate(()=>{const b=$('#tabs29 [data-tab="more"]');return b&&b.textContent.trim();});
  check(tb==='Plus','onglet du bas « Plus » (V3.29) › Paramètres',tb);
  await page.tap('#tabs29 [data-tab="more"]');await page.waitForTimeout(300);await page.tap('#mo325Set');
 } else await page.click('#hSet');
 await page.waitForTimeout(600);
 const r=await page.evaluate(IDS=>{const body=$('#mbox .mbody');const secs=[...body.children];
  return {h:$('#mbox .dhead h3').textContent.trim(),all:secs.every(c=>c.tagName==='DETAILS'||/^(rech493|pFam493|pRet493)$/.test(c.id)||c.className==='g493'),n:$$('#mbox details.sec97').length,titles:$$('#mbox details.sec97 summary .step').map(s=>s.textContent),
   open:$$('#mbox details[open]').length,miss:IDS.filter(i=>!$(i)||!$(i).closest('details.sec97')),
   dup:['#me29Dash','#me29Rev','#me29AI','#pReview','#pWish','.me29'].filter(s=>$(s)),
   save:$('#s97save').textContent,inv:/Invalid/.test(body.textContent),ver:$('#s97about').textContent.includes(VERSION)};},IDS);
 check(r.h==='Paramètres'&&r.all&&r.n>=10,'Paramètres : 10 thèmes ou plus, tout est rangé dans un thème',JSON.stringify(r.titles));
 check(r.open===0,'au départ, tous les thèmes sont repliés (vue d’ensemble)');
 check(!r.miss.length,'chaque réglage existant reste accessible dans un thème',r.miss.join(','));
 check(!r.dup.length,'plus de Tableau de bord / À vérifier / Assistant IA / Souhaits / compteurs en double',r.dup.join(','));
 check(/Dernière sauvegarde : 3 décembre 2026/.test(r.save)&&!r.inv,'dernière sauvegarde lisible (plus de « Invalid Date »)',r.save);
 check(r.ver,'version dans « Aide et à propos »');
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_themes.png'});
 const act=opt.ctxOpts&&opt.ctxOpts.hasTouch?'tap':'click';
 await page[act]('#mbox details[data-k="v97save"] summary');await page.waitForTimeout(300);
 await page[act]('#mbox details[data-k="v97ai"] summary');await page.waitForTimeout(300);
 const o=await page.evaluate(()=>$$('#mbox details[open]').map(d=>d.dataset.k));
 check(o.length===1&&o[0]==='v97ai','un seul thème ouvert à la fois',o.join());
 const vis=await page.evaluate(()=>{const r=$('#pKey').getBoundingClientRect();return r.width>100&&r.height>20;});
 check(vis,'le champ de la clé Gemini est visible dans « Intelligence artificielle »');
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_ia.png'});
 await page.evaluate(()=>closeModal());await page.waitForTimeout(200);
 await page.evaluate(()=>settings51('#pPerf52'));await page.waitForTimeout(700);
 check(await page.evaluate(()=>$('#pPerf52').closest('details').open&&$('#pPerf52').closest('details').dataset.k==='v97look'),'l’aide ouvre « Apparence et langue » pour l’affichage 3D');
 check(await page.evaluate(()=>themes51().some(t=>t.topics.some(p=>p.k97))),'rubrique d’aide « Les Paramètres »');
 check(await page.evaluate(()=>steps41().some(s=>s.t==='Paramètres')),'visite guidée : étape « Paramètres »');
 await page.evaluate(()=>closeModal());await page.waitForTimeout(200);
 const alt=await page.evaluate(()=>{const v=e=>{if(!e)return false;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none';};
   return {dash:v($('#viewSeg [data-v="dash"]'))||v($('#viewSeg [data-n355="more"]'))||v($('#viewCompact19'))||v($('#tabs29 [data-tab="more"]')),ai:v($('#hAI'))};});
 check(alt.dash&&alt.ai,'Tableau de bord / À vérifier (sélecteur de vue) et Assistant IA (✦) restent visibles',JSON.stringify(alt));
 if(tabs){await page.evaluate(()=>setView('dash'));check(await page.evaluate(()=>!($('#tabs29 [data-tab="me"]')?.classList.contains('on'))),'le Tableau de bord n’allume plus l’onglet Paramètres');await page.evaluate(()=>setView('lib'));}
 check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();
}
(async()=>{
 await run('PC',{viewport:{width:1280,height:850}},false);
 await run('iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}},true);
 await run('iPad',{viewport:{width:820,height:1180},ctxOpts:{isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}},false);
 console.log(failures()?failures()+' échec(s)':'Tout est OK');process.exit(failures()?1:0);
})();
