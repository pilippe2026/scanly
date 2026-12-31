// V4.70 : tomes d'une série à plusieurs cycles (« La Guerre des Clans ») : titre, numéro, ISBN et couverture ne se mélangent plus ;
// titre sous chaque couverture proposée ; Séries › « Vérifier cette série ». IA et bases simulées. ECRANS=dossier : captures.
const {start,check,failures}=require('./harness');const path=require('path');const APP=process.argv[2],DIR=process.env.ECRANS;const wait=ms=>new Promise(r=>setTimeout(r,ms));
const SER='La Guerre des Clans',AU='Erin Hunter';
const T=[["Retour à l'état sauvage",1,1],['À feu et à sang',1,2],['Les Mystères de la forêt',1,3],['Avant la tempête',1,4],['Sur le sentier de la guerre',1,5],['Une sombre prophétie',1,6],['Minuit',2,1],['Clair de lune',2,2],['Aurore',2,3],['Nuit étoilée',2,4]];
const c13=s=>{let n=0;for(let i=0;i<12;i++)n+=+s[i]*(i%2?3:1);return s+((10-n%10)%10);},IS=T.map((_,i)=>c13('97822660010'+i));
(async()=>{
 const S=await start({viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:DIR?2:1}});const {page,st}=S;st.mock={};const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 const js=(r,o)=>r.fulfill({status:200,contentType:'application/json',headers:H,body:JSON.stringify(o)}).catch(()=>{});
 for(const h of ['www.wikidata.org','query.wikidata.org','data.bnf.fr','www.sudoc.fr','www.loc.gov','archive.org','api.crossref.org','api.europeana.eu','openlibrary.org'])st.mock[h]=r=>js(r,{});
 st.mock['catalogue.bnf.fr']=r=>r.fulfill({status:200,contentType:'text/xml',headers:H,body:'<r/>'});
 /* Google Books simulé : les tomes du cycle II arrivent TOUJOURS en premier, comme quand la recherche ne connaît que le numéro */
 const it=i=>({id:'g'+i,volumeInfo:{title:`${SER}, cycle ${T[i][1]===1?'I':'II'} - tome ${T[i][2]} : ${T[i][0]}`,authors:[AU],publisher:'Pocket Jeunesse',publishedDate:'20'+(10+i),language:'fr',description:'Résumé de '+T[i][0],industryIdentifiers:[{type:'ISBN_13',identifier:IS[i]}],imageLinks:{thumbnail:`https://img.test/c${i}.jpg`}}});
 st.mock['www.googleapis.com']=(r,u)=>{const q=u.searchParams.get('q')||'',m=/isbn:(\d{13})/.exec(q);const L=m?T.map((_,i)=>i).filter(i=>IS[i]===m[1]):[6,7,8,9,0,1,2,3,4,5];return js(r,{totalItems:L.length,items:L.map(it)});};
 const cov={};st.mock['img.test']=(r,u)=>r.fulfill({status:200,contentType:'image/jpeg',headers:H,body:cov[u.pathname.slice(1)]});
 await S.open(APP,300);
 Object.assign(cov,Object.fromEntries((await page.evaluate(T=>T.map((t,i)=>{const c=document.createElement('canvas');c.width=300;c.height=450;const x=c.getContext('2d');x.fillStyle=`hsl(${i*36} 50% 30%)`;x.fillRect(0,0,300,450);x.fillStyle='#fff';x.font='bold 26px Georgia';x.textAlign='center';x.fillText('LA GUERRE',150,60);x.fillText('DES CLANS',150,92);x.font='19px Georgia';x.fillText(t[0].slice(0,27),150,390);return ['c'+i+'.jpg',c.toDataURL('image/jpeg',.9)];}),T)).map(([k,v])=>[k,Buffer.from(v.split(',')[1],'base64')])));
 /* 1. règles */
 const u=await page.evaluate(({SER,AU})=>{const b=(title,volume,series=SER)=>({title,volume,series,author:AU}),m=(x,t,s='')=>titleMatch21(x,t,s,AU);const feu=b('À feu et à sang',2);return {
  autre:m(feu,SER+', cycle II - tome 2 : Clair de lune'),voisin:m(feu,SER+' - tome 3 : Les Mystères de la forêt'),bon:m(feu,SER+', cycle I - tome 2 : À feu et à sang'),bon2:m(feu,SER,'À feu et à sang'),seul:m(feu,'À feu et à sang'),complet:m(b(SER+' - Tome 2 - À feu et à sang',2),SER+' T.02 À feu et à sang'),
  muet:m(feu,SER),num:m(b(SER+' Tome 3',3),SER+' tome 5'),numOk:m(b(SER+' Tome 3',3),SER+' tome 3 : Les Mystères de la forêt'),cyc:volMatch(SER+' cycle 2 tome 3',2),cyc3:volMatch(SER+' cycle II, tome 3',3),nu:volMatch('Astérix 3',3),plage:tomes470('Tomes 1 à 3').join(),
  dbl:sameEdition18(b('Minuit',1),b("Retour à l'état sauvage",1)),memes:sameEdition18(b('Minuit',1),b(SER+' : Minuit',1)),ident:match305(b('Minuit',1),{titre:"Retour à l'état sauvage",serie:SER,tome:1,auteur:AU})};},{SER,AU});
 check(!u.autre&&!u.voisin&&!u.num&&!u.ident,'notice d’un autre cycle ou d’un autre tome refusée',JSON.stringify(u));check(u.bon&&u.bon2&&u.seul&&u.complet&&u.numOk,'les bonnes notices restent acceptées');check(!u.cyc&&u.cyc3&&u.nu&&u.plage==='1,2,3','« cycle 2 » n’est pas le tome 2');check(!u.dbl&&u.memes,'tome 1 de deux cycles : pas des doublons ; même livre : toujours un doublon');
 /* 2. photo d'étagère : la lecture d'ensemble décale les titres d'un livre ; l'IA de près recopie un titre soufflé s'il y en a un */
 await page.evaluate(async({T,SER,AU})=>{localStorage.setItem('scanly_key','k');cfg.key='k';localStorage.setItem('scanly_auto84','0');localStorage.setItem('scanly_isbn319on','0');localStorage.setItem('scanly_mode','fast');
  const c=document.createElement('canvas');c.width=4032;c.height=3024;const x=c.getContext('2d');x.fillStyle='#d9cdb8';x.fillRect(0,0,4032,3024);x.fillStyle='#6b4a2b';x.fillRect(0,2420,4032,120);const G=[];let X=300;const C=['#7a1f2b','#1f3d7a','#2b6b3f','#c98a1b','#3a3a44'];
  T.forEach((t,i)=>{const w=300,h=1600+i%3*30,y=2420-h;x.fillStyle=C[i%5];x.fillRect(X,y,w,h);x.fillStyle='rgba(0,0,0,.6)';x.fillRect(X+w-6,y,6,h);x.save();x.translate(X+w/2,y+h/2);x.rotate(Math.PI/2);x.fillStyle='#fff';x.font='bold 90px Arial';x.textAlign='center';x.fillText(t[0]+' '+t[2],0,0);x.restore();G.push([y/3.024,X/4.032,2420/3.024,(X+w)/4.032].map(Math.round));X+=w+2;});
  window.PH=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));window.DEC=0;window.SOUF=0;
  gemini=async(parts,o={})=>{const txt=parts.filter(p=>p.text).map(p=>p.text).join('\n');
   if(/Tu es un expert bibliothécaire/.test(txt))return {livres:G.map((g,i)=>{const t=T[Math.min(T.length-1,i+1)];return {titre:t[0],auteur:AU,serie:SER,tome:t[2],confiance:.9,boite:g};})};
   if(/tranches de livres découpées/.test(txt))return [...txt.matchAll(/^Tranche k=(\d+).*$/gm)].map(m=>{const k=+m[1]-1,s=/titre probable : « (.+?)(?: \(tome (\d+)\))? »/.exec(m[0]);if(s)SOUF++;return {k:k+1-DEC,titre:s?s[1]:T[k][0],auteur:AU,serie:SER,tome:s?+s[2]:T[k][2],type:'Jeunesse',confiance:.9};});
   return [];};},{T,SER,AU});
 const scan=dec=>page.evaluate(async dec=>{DEC=dec;SOUF=0;try{closeModal();}catch(e){}openScan();shots.length=0;await addFiles([new File([PH],'e.jpg',{type:'image/jpeg'})]);await analyze();return {L:detected.map(d=>d.title+'|'+d.volume),souf:SOUF};},dec);
 const ok=T.map(t=>t[0]+'|'+t[2]).join();
 const s1=await scan(0);check(s1.L.join()===ok&&!s1.souf,'10 tomes lus chacun sur sa tranche, sans titre soufflé',s1.L.join(' ; '));
 const s2=await scan(1);check(s2.L.join()===ok,'réponse comptée à partir de 0 : aucun décalage',s2.L.join(' ; '));
 /* 3. rangement et fiches : chaque tome garde sa couverture et son ISBN */
 await page.evaluate(async()=>{const v=document.querySelector('#rCase');v.value='__new';detected.forEach(d=>d._sel=true);await addDetected();});
 await page.waitForFunction(()=>books.length>=10&&!BG.running&&!BG.queue.length,null,{timeout:60000});await wait(500);
 const lire=()=>page.evaluate(()=>books.filter(b=>b.importId).sort((a,b)=>a.position-b.position).map(b=>({id:b.id,t:b.title,v:b.volume,i:b.isbn,c:String(b.coverUrl75||b.cover||''),d:b.description||''})));
 let B=await lire();const faux=L=>L.filter((b,i)=>b.t!==T[i][0]||b.v!==T[i][2]||b.i!==IS[i]||!b.c.includes('/c'+i+'.jpg'));
 check(B.length===10&&!faux(B).length,'titre, tome, ISBN et couverture du même livre pour les 10',JSON.stringify(faux(B)));
 /* 4. photo refaite : aucun livre pris pour un autre */
 const re=await page.evaluate(async()=>{openScan();shots.length=0;await addFiles([new File([PH],'e.jpg',{type:'image/jpeg'})]);DEC=0;await analyze();document.querySelector('#rCase').value=books[0].caseId;const m=plan93(books[0].caseId);const r=[...m].filter(([d,b])=>d.title!==b.title).length+'/'+m.size;closeModal();return r;});check(re==='0/10','étagère photographiée de nouveau : chaque livre est rapproché du sien',re);
 /* 5. onglet Séries, puis réparation d'une série déjà mélangée */
 await page.evaluate(()=>{setView('series');renderSeries();});const nt=await page.evaluate(()=>document.querySelectorAll('#v-series .vol.own').length);check(nt===10,'Séries : les 10 livres sont visibles, même à numéro égal',nt);
 await page.evaluate(async IS=>{const L=books.filter(b=>b.importId).sort((a,b)=>a.position-b.position);for(const [i,j] of [[0,6],[1,7],[2,8]]){const b=L[i];Object.assign(b,{isbn:IS[j],cover:`https://img.test/c${j}.jpg`,description:'faux'});delete b.coverUrl75;delete b.coverPick87;await DB.put('books',b);}
  const p=L[3];p.cover='https://img.test/c4.jpg';p.coverPick87=1;delete p.coverUrl75;await DB.put('books',p);},IS);
 await page.evaluate(()=>document.querySelector('[data-ver470]').click());await page.waitForSelector('#rep470');await wait(300);
 check(await page.evaluate(()=>document.querySelectorAll('#ver470 .b470').length)===10,'vérification : tranche et couverture de chaque tome');
 await page.evaluate(()=>document.querySelector('#rep470').click());await page.waitForFunction(()=>/remplacée/.test(document.querySelector('#msg470')?.textContent||''),null,{timeout:60000});await wait(400);
 B=await lire();check(B[3].c.includes('/c4.jpg'),'une couverture choisie à la main n’est jamais remplacée',B[3].c);check(!faux(B.map((b,i)=>i===3?{...b,c:'/c3.jpg'}:b)).length&&!B.some(b=>b.d==='faux'),'série réparée : ISBN, résumé et couverture',await page.evaluate(()=>document.querySelector('#msg470').textContent)+JSON.stringify(faux(B)));
 const large=()=>page.evaluate(()=>{const b=document.querySelector('#mbox');return [b.scrollWidth-b.clientWidth,[...b.querySelectorAll('button')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43.5).map(e=>e.id||e.className).join()].join('|');});
 const l1=await large();check(l1.startsWith('0|'),'fenêtre de vérification : rien ne dépasse sur iPhone',l1);if(DIR){await wait(500);await page.screenshot({path:DIR+'/serie.png'});}
 /* 6. propositions de couverture : un titre sous chacune */
 await page.evaluate(id=>{closeModal();const b=books.find(x=>x.id===id);b.title='La Guerre des Clans';b.volume=null;b.isbn='';b.cover=null;open87(b);},B[9].id);await page.waitForFunction(()=>document.querySelectorAll('#g87 .c87-t').length>=4&&!document.querySelector('#st87 .spin'),null,{timeout:30000}).catch(()=>{});
 const P=await page.evaluate(()=>[...document.querySelectorAll('#g87 .c87-t')].map(x=>({t:x.querySelector('.t470').textContent,n:/c(\d+)\.jpg/.exec(x.querySelector('img').src)[1],s:x.querySelector('.s470').textContent,d:x.querySelectorAll('span')[0].textContent})));
 check(P.length>=1&&P.every(p=>p.t.includes(T[p.n][0])&&p.t.includes('tome '+T[p.n][2])&&p.s&&/Pocket/.test(p.d)),'chaque proposition porte le titre et le tome de SA couverture',JSON.stringify(P));
 const l2=await large();check(l2.startsWith('0|'),'propositions : rien ne dépasse sur iPhone',l2);if(DIR){await wait(500);await page.screenshot({path:DIR+'/propositions.png'});}
 const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length&&await page.evaluate(()=>+VERSION>=4.7),'aide à jour',h.join());
 global.window={};require(path.resolve(APP,'i18n_extra.js'));const D=window.SCANLY_I18N_EXTRA,src=require('fs').readFileSync(path.join(APP,'js/164_v470.js'),'utf8'),K=[...src.matchAll(/(?:t470|T28)\('([^']+)'\)|\b(?:x|t|s): '([^']+)'/g)].map(m=>m[1]||m[2]).concat(['Vérifier cette série']).filter(x=>!['Tome','Couverture','Tranche'].includes(x)&&(!D[x]||D[x].length!==4));check(!K.length,'traductions',K.join(' | '));
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));
 await S.close();console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})().catch(e=>{console.error(e);process.exit(1);});
