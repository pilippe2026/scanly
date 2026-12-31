// V4.83 : dans l'application iPhone, aucun texte ne parle du navigateur ; dans le navigateur, rien ne change
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const CAP=()=>{window.Capacitor={isNativePlatform:()=>true,Plugins:{}};};
const WEB=/navigateur|écran d.accueil|Safari|Explorateur|Windows/i;
async function parcours(natif){
 const nom=natif?'application':'navigateur',ok=(c,l,x)=>check(c,nom+' : '+l,x),T=await start({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'}),{page}=T;
 if(natif)await T.ctx.addInitScript(CAP);await T.open(APP,600);
 await page.evaluate(()=>settings51('#pStore25'));await page.waitForTimeout(900);
 const t=await page.evaluate(async()=>{await renderStore25();const p=document.querySelector('#pStore25'),e=document.querySelector('#pExp').parentElement,n=document.querySelector('#pNotif27'),bloc=[...document.querySelectorAll('.hint')].map(x=>x.textContent);
  return {stock:p.textContent,sauv:bloc.find(x=>/Dernière sauvegarde/.test(x))||'',rappel:bloc.find(x=>/rappels apparaissent/.test(x))||'',case:getComputedStyle(n.closest('label')).display,proteger:!!document.querySelector('#pPersist25'),aide:themes51().flatMap(x=>x.topics).some(x=>/Installer sur l’écran/.test(x.t))};});
 if(natif){ok(/restent dans l’application/.test(t.stock)&&!WEB.test(t.stock)&&!t.proteger,'le stockage est expliqué pour une application',t.stock);ok(/iCloud Drive/.test(t.sauv)&&!WEB.test(t.sauv),'la sauvegarde aussi',t.sauv);ok(t.rappel&&!WEB.test(t.rappel)&&t.case==='none','rappels : pas de réglage impossible',t.rappel);ok(!t.aide,'aide : pas d’« Installer sur l’écran d’accueil »');}
 else{ok(/tockage/.test(t.stock)&&/navigateur/.test(t.sauv)&&/écran d.accueil/.test(t.rappel)&&t.case!=='none'&&t.aide,'textes inchangés',JSON.stringify(t));}
 check(!T.errors||!T.errors.length,nom+' : aucune erreur',JSON.stringify(T.errors));await T.br.close();}
(async()=>{await Promise.all([parcours(true),parcours(false)]);process.exit(failures()?1:0);})();
