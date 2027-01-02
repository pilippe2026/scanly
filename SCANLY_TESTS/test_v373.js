// V3.73 : « À vérifier » allégé, bouton « Conseiller » entier, alerte de prêt vers l'onglet Prêts, vouvoiement, export CSV complet.
const fs=require('fs'),path=require('path');const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{
 // textes : plus de tutoiement dans les messages (hors modes enfant / ado, consignes à l'IA et commentaires)
 const tu=/Tu (as|peux|choisis|pourras|vérifieras|possèdes)|(?<!il |sont |« |\p{L})(réessaie|vérifie|clique|coche|tape|choisis|touche) (puis|sur|tout|un |une |dans)|Reçois une|ferme et rouvre|Ta liste|ta clé/u;
 const bad=fs.readdirSync(path.join(APP,'js')).filter(f=>/^\d/.test(f)&&!/^(98|99|10[0-9]|117)_/.test(f)).flatMap(f=>fs.readFileSync(path.join(APP,'js',f),'utf8').split('\n').map((l,i)=>[f+':'+(i+1),l.replace(/\/\*.*?(\*\/|$)|\/\/ .*$|^(?=[^'"`<]*$).*$/g,'')]).filter(([,l])=>tu.test(l)&&!/Tu es|tu ne sais pas/.test(l)));
 check(!bad.length,'messages : vouvoiement partout',bad.map(([k,l])=>k+' '+(l.match(tu)||[''])[0]).join(' | '));
 const T=await start({viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}});const {page}=T,w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
 await T.ctx.addInitScript(()=>{for(const k of ['scanly_zoomtip29','scanly_read327'])localStorage.setItem(k,'1');localStorage.setItem('scanly_cov69_offer','x');});await T.open(APP,400);
 await ev(async()=>{const c=await newCase('Salon',4);localStorage.setItem('scanly_case',c.id);const cv=document.createElement('canvas');cv.width=60;cv.height=90;const im=i=>{const x=cv.getContext('2d');x.fillStyle=`hsl(${i*7} 50% 50%)`;x.fillRect(0,0,60,90);x.fillText(i,5,20);return cv.toDataURL('image/jpeg');};
  const L=[{title:'Nana',author:'Émile Zola',status:'Prêté',prevStatus:'Lu',loanTo:'Léa',loanDate:'2020-01-01',loanDue:'2020-02-01',tags:['Classique','À offrir'],quotes338:[{t:'Une "belle" phrase ; courte',p:12},{t:'Sans page'}],price:7.5,cover:im(99)},{title:'Emprunt',author:'X',lib338:{n:'Médiathèque Hugo',d:'2026-01-02',due:'2099-01-23'}},{title:'Souhait',wish:true}];
  for(let i=0;i<40;i++)for(let k=0;k<2;k++)L.push({title:'Livre '+i,author:'Auteur '+i,cover:im(i*2+k)});
  await DB.putMany('books',L.map((o,i)=>newBook({...o,caseId:o.wish||o.lib338?null:c.id,position:i+1})));});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db&&books.length===83,null,{timeout:20000});
 const tip=await page.waitForFunction(()=>{const m=document.body.innerText.match(/1 prêt\(s\) en retard[^\n]*/);return m&&m[0];},null,{timeout:9000}).then(h=>h.jsonValue(),()=>'');
 check(/onglet « Prêts et emprunts »/.test(tip)&&!/Tableau de bord/.test(tip),'alerte de prêt : renvoie vers l’onglet Prêts',tip);
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db&&books.length===83&&document.querySelector('#unit .book'),null,{timeout:20000});await w(600);
 // À vérifier : images à l'approche de l'écran
 await ev(()=>setView('review'));await w(700);
 const R=()=>ev(()=>{const I=[...document.querySelectorAll('#v-review .dup72-pic img')];return {n:I.length,done:I.filter(i=>!i.dataset.h360&&i.naturalWidth).length,first:!!I[0]&&I[0].naturalWidth>0};});
 const a=await R();check(a.n===80&&a.first&&a.done<60,'« À vérifier » : premières couvertures affichées, les autres attendent',JSON.stringify(a));
 await ev(()=>{const L=document.querySelectorAll('#v-review .dup72');L[L.length-1].scrollIntoView();});await w(900);
 check(await ev(()=>{const I=[...document.querySelectorAll('#v-review .dup72-pic img')];return I[I.length-1].naturalWidth>0;}),'la dernière couverture arrive en faisant défiler');
 // recherche dans À vérifier puis action
 check(await ev(()=>{REVIEW18.q='livre 7';renderReviewQueue18();const n=document.querySelectorAll('#v-review .dup72').length;REVIEW18.q='';renderReviewQueue18();return n;})===1,'recherche dans « À vérifier » intacte');
 // bouton Conseiller
 await ev(()=>{setView('lib');openBook(books.find(b=>b.title==='Nana').id);});await w(1200);
 const p=await ev(()=>{const e=document.querySelector('#reco85'),s=e.querySelector('span'),r=e.getBoundingClientRect(),q=s.getBoundingClientRect();return {t:e.innerText.trim(),in:q.left>=r.left&&q.right<=r.right&&s.scrollWidth<=s.clientWidth+1};});
 check(p.t==='Conseiller'&&p.in,'bouton « Conseiller » entier',JSON.stringify(p));await ev(()=>closeFiche89());
 // CSV
 const csv=await ev(async()=>{const o=saveFile;let t='';saveFile=async(n,d)=>{t=d;return '';};await exportCsv();saveFile=o;return t;});
 const [H,...rows]=csv.replace(/^\ufeff/,'').split('\n');const h=H.split(';'),row=n=>(rows.find(r=>r.startsWith('"'+n+'"')).match(/"(?:[^"]|"")*"/g)||[]).map(x=>x.slice(1,-1).replace(/""/g,'"')),c=(n,k)=>row(n)[h.indexOf(k)];
 check(h.indexOf('Notes')===23&&h.slice(24).join()==='Étiquettes,Citations,Lecture,Médiathèque,Emprunté le,À rendre le,Rendu le,Cycle','CSV : anciennes colonnes en place, nouvelles à la suite',H);
 check(c('Nana','Étiquettes')==='Classique, À offrir'&&c('Nana','Citations')==='« Une "belle" phrase ; courte » (p. 12) | « Sans page »'&&c('Nana','Statut')==='Prêté'&&c('Nana','Lecture')==='Lu'&&c('Nana','Prix €')==='7,5','CSV : étiquettes, citations, lecture d’un livre prêté',JSON.stringify(row('Nana')));
 check(c('Emprunt','Médiathèque')==='Médiathèque Hugo'&&c('Emprunt','À rendre le')==='2099-01-23'&&c('Souhait','Lecture')===''&&c('Souhait','Souhait')==='oui','CSV : emprunts et souhaits');
 check(await ev(()=>themes51().flatMap(t=>t.topics).some(p=>(p.v||[]).includes('3.73')&&p.steps.some(s=>/étiquettes/.test(s.x)))),'aide à jour');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.log('✘ PLANTAGE',e);process.exit(1);});
