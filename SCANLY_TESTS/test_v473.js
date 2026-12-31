// V4.73 : assistant IA au fil de l'eau. Gemini est simulé dans la page (SSE). BANC=1 : durées seulement (compare deux versions). ECRANS=dossier : captures.
const {start,check,failures}=require('./harness');const path=require('path');const APP=process.argv[2],BANC=!!process.env.BANC,DIR=process.env.ECRANS;const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const S=await start({viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:DIR?2:1}});const {page}=S;await S.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_key','k');cfg.key='k';localStorage.setItem('scanly_model','gemini-3.8-flash');localStorage.setItem('scanly_auto84','0');
  const c=await newCase('Salon',6),L=[];for(let i=0;i<600;i++)L.push(newBook({title:'Livre '+i,author:'Auteur '+i%40,type:'BD',genre:'Aventure',series:'Série '+i%50,volume:1+i%12,year:2000,publisher:'Dargaud',price:10,caseId:c.id,row:1+i%6,position:1+(i/6|0),addedAt:1}));books.push(...L);
  window.HITS=[];window.REG={};const f0=window.fetch;
  window.fetch=async(u,o={})=>{u=String(u.url||u);const M=/generativelanguage.*models\/([^:?]+):(\w+)/.exec(u);if(!M)return f0(u,o);
   const R=window.REG,m=M[1],sse=/^stream/.test(M[2]),b=JSON.parse(o.body),lite=/lite/.test(m);HITS.push({m,taille:b.systemInstruction.parts[0].text.length,sys:b.systemInstruction.parts[0].text});
   const pause=ms=>new Promise((k,e)=>{const t=setTimeout(k,ms);if(o.signal)o.signal.addEventListener('abort',()=>{clearTimeout(t);e(new DOMException('x','AbortError'));});});
   const rep=(s,o)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json'}});
   const X=lite?R.lite||{}:R.main||{};if(X.s){await pause(300);return rep(X.s,{error:{code:X.s,message:'overloaded'}});}
   await pause(X.pense==null?(lite?1500:3000):X.pense);
   const n=(/\[(\d+)\]Livre 7\|/.exec(b.systemInstruction.parts[0].text)||[])[1]||books.find(x=>x.title==='Livre 7').id;
   const s='Réponse de '+(lite?'léger':'principal')+'. '+Array.from({length:R.long||8},(_,i)=>'\n- **Livre '+i+'** se trouve au Salon, étagère '+i).join('')+'\nSCANLY_IDS: '+n;
   if(!sse){await pause(s.length*8);return rep(200,{candidates:[{content:{parts:[{text:s}]}}]});}
   const enc=new TextEncoder();let i=0,arret=false;return new Response(new ReadableStream({async pull(c){if(arret)return;await new Promise(k=>setTimeout(k,200));if(arret)return;
     if(X.coupe&&i>s.length*.4)return c.error(new TypeError('network'));if(X.fige&&i>s.length*.4){await new Promise(k=>setTimeout(k,4e5));return;}
     c.enqueue(enc.encode('data: '+JSON.stringify({candidates:[{content:{parts:[{text:s.slice(i,i+25)}]}}]})+'\r\n\r\n'));i+=25;if(i>=s.length)c.close();},cancel(){arret=true;}}),{status:200,headers:{'content-type':'text/event-stream'}});};});
 const pose=async(reg,extra={})=>page.evaluate(async({reg,extra})=>{window.REG=reg;HITS.length=0;IA.lentAt=0;localStorage.removeItem('scanly_gratuit460');localStorage.removeItem('scanly_ia_quota454');if(extra.gratuit)localStorage.setItem('scanly_gratuit460','1');
   chatHist=[];chatHTML='';openAI();if(typeof REP473!=='undefined'&&extra.rep)Object.assign(REP473,extra.rep);$('#aiQ').value='Où est Livre 7 ?';const t=performance.now();$('#aiSend').click();let vu=0,fin=0,brut=false,lent=false;
   while(performance.now()-t<(extra.max||60000)){await new Promise(r=>setTimeout(r,40));const x=$('#chat').textContent;if(!vu&&/Réponse de/.test(x))vu=performance.now()-t;if(/SCANLY|\[\d+\]/.test(x))brut=true;if(/plus lente/.test(x))lent=true;if(!$('#pend')){fin=performance.now()-t;break;}}
   const x=$('#chat').textContent,h=$('#chat [data-hl]');return {vu,fin,brut,lent,x,hl:h?books.find(b=>b.id===h.dataset.hl).title:'',hits:HITS.map(h=>h.m),taille:HITS[0].taille};},{reg,extra});
 const sec=x=>x?(x/1000).toFixed(1)+' s':'jamais',R={};
 const CAS={normal:[{}],lent:[{main:{pense:40000}}],sature:[{main:{s:503}}],leger503:[{lite:{s:503}},{gratuit:true}],gratuit:[{main:{pense:40000}},{gratuit:true}],coupe:[{main:{coupe:true}}],fige:[{main:{fige:true}},{rep:{silence:3000}}]};
 for(const k in CAS){if(BANC&&/coupe|fige/.test(k))continue;const r=R[k]=await pose(...CAS[k]);console.log(`  ${k} : premiers mots ${sec(r.vu)}, fin ${sec(r.fin)}, ${r.taille} caractères envoyés, ${r.hits.join(' + ')}`);}
 if(BANC){await S.close();process.exit(0);}
 check(R.normal.vu<4000&&R.normal.fin>R.normal.vu+1000&&/principal/.test(R.normal.x)&&R.normal.hits.length===1,'normal : premiers mots tout de suite, un seul appel');
 check(R.normal.hl==='Livre 7'&&!Object.values(R).some(r=>r.brut),'numéros traduits en livres, jamais affichés',R.normal.hl);
 check(R.lent.vu<7000&&/léger/.test(R.lent.x),'principal lent : le léger répond',sec(R.lent.vu));
 check(R.sature.vu<4000&&/léger/.test(R.sature.x),'principal saturé : le léger répond tout de suite',sec(R.sature.vu));
 check(R.gratuit.vu<3000&&R.gratuit.hits.length===1,'formule gratuite : le léger d’abord, un seul appel');
 check(/principal/.test(R.leger503.x)&&R.leger503.vu<5000,'léger refusé : le principal répond');
 check(/léger/.test(R.coupe.x)&&!/interrompue/.test(R.coupe.x)&&R.coupe.hl,'réponse coupée : un autre modèle la reprend en entier',R.coupe.x.slice(-80));
 check(/léger/.test(R.fige.x)&&R.fige.hl,'réponse figée : un autre modèle la reprend');
 const tot=await page.evaluate(()=>HITS[0].sys.match(/TOTAUX EXACTS.*/)[0]);check(/600 ouvrages possédés, 0 souhaits, valeur totale estimée 6000 €/.test(tot),'totaux calculés par LibraID',tot);
 /* tout échoue : message, réessayer */
 const ko=await pose({main:{s:503},lite:{s:503}},{rep:{fin:6000,silence:10000}});check(/n’a pas pu répondre/.test(ko.x)&&/Réessayer/.test(ko.x)&&ko.fin<9000,'aucun modèle : message et « Réessayer »',sec(ko.fin)+' '+ko.x.slice(-90));
 await page.evaluate(()=>{REP473.fin=90000;});
 /* arrêter, avant puis pendant l'écriture */
 const go=(reg)=>page.evaluate(reg=>{window.REG=reg;HITS.length=0;IA.lentAt=0;chatHist=[];chatHTML='';openAI();$('#aiQ').value='Où est Livre 7 ?';$('#aiSend').click();},reg);
 await go({});await wait(600);let b=await page.textContent('#aiSend');check(b==='Arrêter','le bouton devient « Arrêter »',b);if(DIR)await page.screenshot({path:DIR+'/attente.png'});await page.click('#aiSend');await wait(300);
 let x=await page.evaluate(()=>[$('#chat').textContent,$('#aiSend').textContent,chatHist.length]);check(/Question arrêtée/.test(x[0])&&x[1]==='Envoyer'&&x[2]===0,'arrêt avant la réponse',x.join('|').slice(-90));
 await go({long:40});await wait(5500);if(DIR)await page.screenshot({path:DIR+'/ecriture.png'});await page.click('#aiSend');await wait(300);
 x=await page.evaluate(()=>[$('#chat').textContent,RUN473===null]);check(/Réponse de principal/.test(x[0])&&/Réponse arrêtée/.test(x[0])&&x[1],'arrêt pendant la réponse : le début reste');
 /* longue réponse : la question reste en haut, la page ne suit pas la fin */
 await go({long:40});await page.waitForFunction(()=>!$('#pend'),null,{timeout:40000});const y=await page.evaluate(()=>{const d=$('#dBody');return {q:Math.round($('#chat .msg.u').getBoundingClientRect().top-d.getBoundingClientRect().top),reste:d.scrollHeight-d.clientHeight-d.scrollTop};});
 check(y.q>=0&&y.q<30&&y.reste>50,'longue réponse : on la lit depuis le début',JSON.stringify(y));if(DIR)await page.screenshot({path:DIR+'/fin.png'});
 /* refermer, ouvrir une fiche, rouvrir */
 await go({});await wait(500);await page.evaluate(()=>{closeDrawer();openBook(books[3].id);});await wait(500);await page.evaluate(()=>{closeDrawer();openAI();});
 const p1=await page.evaluate(()=>!!$('#pend')&&/Où est Livre 7/.test($('#chat').textContent));await page.evaluate(()=>{closeDrawer();openBook(books[3].id);});await page.waitForFunction(()=>!RUN473,null,{timeout:20000});
 const p2=await page.evaluate(()=>{closeDrawer();openAI();return $('#chat').textContent;});check(p1&&/Réponse de principal/.test(p2)&&p2.match(/Où est Livre 7/g).length===1,'assistant refermé pendant la réponse : elle attend');
 const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length,'aide à jour',h.join());
 const tour=await page.evaluate(()=>JSON.stringify(steps41()).includes('s’écrit au fur et à mesure'));check(tour,'visite guidée à jour');
 global.window={};require(path.resolve(APP,'i18n_extra.js'));const D=window.SCANLY_I18N_EXTRA;check(['Question arrêtée.','L’IA est plus lente que d’habitude, encore un instant…','Assistant IA : réponse sans attendre'].every(k=>D[k]&&D[k].length===4),'textes traduits');
 check(!S.errors.length,'aucune erreur JavaScript',S.errors.join(' | '));
 await S.close();console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
