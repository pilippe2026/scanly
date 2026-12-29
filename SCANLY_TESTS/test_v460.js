// V4.60 : pastille « IA tranches » : compte les tranches lues, pas celles envoyées. L'IA est simulée (identifyMany49).
const {start,check,failures}=require('./harness');const path=require('path');const APP=process.argv[2];
(async()=>{
 const S=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=S;await S.open(APP,300);
 const jeu=panne=>page.evaluate(async panne=>{localStorage.setItem('scanly_key','k');cfg.key='k';localStorage.setItem('scanly_auto84','1');localStorage.setItem('scanly_auto84_gap','50');
  const c=await newCase('T'+panne,3),L=[];for(let i=0;i<6;i++){const k=document.createElement('canvas');k.width=60;k.height=600;L.push(newBook({id:'t'+panne+i,title:'',unknown:true,caseId:c.id,row:1,position:i*9,spineImg:k.toDataURL(),confidence:0,scanConfidence:0,addedAt:1}));}
  books.push(...L);await DB.putMany('books',L);let n=0;const vus=[],pb=bgPill;bgPill=t=>{const m=/(\d+)\/(\d+) · (\d+)/.exec(t||'');if(m)vus.push({p:m[1]+'/'+m[2],rep:n});return pb(t);};
  const im=identifyMany49;identifyMany49=async L=>{await new Promise(r=>setTimeout(r,500));n+=L.length;if(panne)throw new Error('panne');return new Map(L.map(b=>[b.id,{titre:'Titre '+b.id,auteur:'A',lu:'Titre '+b.id,confiance:.95,conf:.95,title:'Titre '+b.id,author:'A'}]));};
  const b0=better365;better365=async(b,r)=>r;queue84(L.map(b=>b.id),10);const t=Date.now();while((!n||AUTO84.running)&&Date.now()-t<20000)await new Promise(r=>setTimeout(r,50));
  bgPill=pb;identifyMany49=im;better365=b0;return vus;},panne);
 for(const p of [0,1]){const v=await jeu(p);check(v.length>2&&v[0].p==='0/6','envoi : 0 tranche lue'+(p?' (IA en panne)':''),v[0]&&v[0].p);
  check(v.every(x=>+x.p.split('/')[0]<=x.rep),'jamais plus que les réponses reçues',v.map(x=>x.p).join(' '));check(v.some(x=>x.p==='6/6'),'6/6 quand tout est lu',v[v.length-1].p);}
 /* liste de Google avec Gemini 4 : les modèles légers restent, les anciens noms redirigés partent, le choix de l'utilisateur est gardé */
 const M=await page.evaluate(()=>{const L=['gemini-3.8-flash','gemini-4-argon','gemini-4-hydrogen','gemini-4-neon','gemini-4-carbon','gemini-3.7-flash','gemini-3.6-flash','gemini-3.5-flash','gemini-3.5-flash-lite','gemini-3.1-flash-lite','gemini-3-flash-preview','gemini-2.5-flash'];localStorage.setItem('scanly_model','gemini-3.8-flash');apply81(L);const a={eco:IA.ecoModel(),second:IA.second(),file:IA.file('etagere').slice(0,3).join(),alias:MODELS.includes('gemini-3.7-flash')};IA.noteQuota('gemini-3.8-flash',false,'');a.fond=IA.modelFor('tranche.auto');a.user=IA.modelFor('tranche');a.libre=IA.file('etagere').includes('gemini-3.8-flash');return a;});
 check(M.eco==='gemini-3.5-flash-lite'&&M.second===M.eco&&M.file==='gemini-3.5-flash-lite,gemini-3.8-flash,gemini-3.1-flash-lite'&&!M.alias,'le modèle léger reste dans la liste',JSON.stringify(M));
 check(M.fond===M.eco&&M.user==='gemini-3.8-flash'&&!M.libre,'formule gratuite : le fond prend le léger, un modèle épuisé n’est plus demandé');
 const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length,'aide à jour',h.join());
 global.window={};require(path.resolve(APP,'i18n_extra.js'));const D=window.SCANLY_I18N_EXTRA,k=Object.keys(D).find(x=>/^Dans la pastille, le premier nombre/.test(x));check(k&&D[k].length===4&&await page.evaluate(k=>JSON.stringify(themes51()).includes(k),k),'aide traduite');
 check(!S.errors.length,'aucune erreur JavaScript',S.errors.join(' | '));
 await S.close();console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
