// V5.10 : tomes possédés sur tomes parus, nombre vérifié à la BnF (BnF simulée, mêmes champs que la vraie).
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const rec=o=>`<record><recordData><mxc:record xmlns:mxc="info:lc/xmlns/marcxchange-v2"><mxc:leader>     n${o.l||'a'}m  22</mxc:leader>${f('200',{a:o.t,h:o.h})}${f('210',{d:o.y||2010})}${o.s461?f('461',{t:o.s461,v:o.v}):''}${o.s225?f('225',{a:o.s225,v:o.v}):''}${f('700',{a:o.a,b:'X'})}</mxc:record></recordData></record>`;
const f=(t,o)=>`<mxc:datafield tag="${t}" ind1=" " ind2=" ">${Object.entries(o).filter(x=>x[1]).map(([c,v])=>`<mxc:subfield code="${c}">${v}</mxc:subfield>`).join('')}</mxc:datafield>`;
const suite=(s461,a,b,au,o={})=>Array.from({length:b-a+1},(_,i)=>({t:'Titre '+(a+i),s461,v:a+i,a:au,y:2000+a+i,...o}));
const HP=suite('Harry Potter',1,7,'Rowling');
const BNF={
 'rowling':[...HP,...HP,...HP,...HP,{t:"Harry Potter et l'enfant maudit",s225:'Harry Potter',v:'8',a:'Rowling',y:2016}],
 'hunter':[...suite('La guerre des clans',1,6,'Hunter'),...suite('La guerre des clans. La dernière prophétie',1,5,'Hunter'),{t:'x',s461:'La guerre des clans',v:'9',a:'Hunter',l:'i'}],
 'goscinny':[...suite("Une aventure d'Astérix",1,10,'Goscinny'),{t:'Astérix',s461:"Une aventure d'Astérix",v:'1999',a:'Goscinny'}],
 'oda':[...suite('One piece',1,5,'Oda',{y:2024}),{t:'One Piece',h:'6',a:'Oda',y:2026},{t:'One Piece',h:'7',a:'Oda',y:2026}],
 'hamme':suite('Thorgal',1,4,'Van Hamme'),'sente':suite('Thorgal',5,8,'Sente'),'personne':[]};
(async()=>{const T=await start(),{page,st}=T,ev=(g,a)=>page.evaluate(g,a);const Q=[];let coupe=false;
 st.mock={...(st.mock||{}),'catalogue.bnf.fr':(r,u)=>{const q=u.searchParams.get('query')||'',d=+u.searchParams.get('startRecord')||1,n=+u.searchParams.get('maximumRecords')||20;Q.push(q);if(coupe)return r.fulfill({status:500,headers:{'access-control-allow-origin':'*'},body:''});
  const au=(/author all "([^"]+)"/.exec(q)||[])[1],L=au?BNF[au]||[]:/thorgal/.test(q)?BNF.sente.slice(0,1):[];
  return r.fulfill({status:200,contentType:'text/xml',headers:{'access-control-allow-origin':'*'},body:`<searchRetrieveResponse><numberOfRecords>${L.length}</numberOfRecords><records>${L.slice(d-1,d-1+n).map(rec).join('')}${L.length?'<record><recordData><diagnostic>x</diagnostic></recordData></record>':''}</records></searchRetrieveResponse>`});}};
 await T.open(APP,300);
 await ev(async()=>{const c=await newCase('Salon',4);let p=0;const add=(s,a,n,cycle='',type='Roman')=>{for(let v=1;v<=n;v++)books.push(newBook({title:s+' t'+v+cycle,series:s,author:a,volume:v,cycle,type,caseId:c.id,row:1,position:++p}));};
  add('Harry Potter','J. K. Rowling',7);add('La Guerre des clans','Erin Hunter',6);add('La Guerre des clans','Erin Hunter',3,'2 – La dernière prophétie');add('Astérix','René Goscinny',2,'','BD');add('One Piece','Eiichiro Oda',5,'','Manga');add('Thorgal','Van Hamme',2,'','BD');add('Série obscure','Paul Personne',2);add('Ma série','Paul Personne',2);
  for(const b of books)await DB.put('books',b);SCANLY_SOURCES.debit.pas=0;const k=seriesGroups().find(s=>s.name==='Ma série').key;garder489(k,{total:4,m378:1});setView('series');renderSeries();});
 check(/Vérifier le nombre de tomes parus/.test(await page.innerText('#srAI')),'bouton renommé, sans clé IA');
 await ev(()=>tomes510());
 const G=()=>ev(()=>Object.fromEntries(seriesGroups().map(s=>[s.name,[s.n,s.meta.total||0,s.miss.join()]])));let g=await G();const J=JSON.stringify(g);
 check(g['Harry Potter'].join('|')==='7|7|','le hors-série numéroté 8 après coup ne compte pas',J);
 const K=Object.keys(g).filter(k=>/clans/.test(k));check(g[K[0]][1]===6&&g[K[1]][1]===5&&g[K[1]][2]==='4,5','un nombre par cycle, livre audio écarté',J);
 check(g['Astérix'][1]===10,'« Une aventure d’Astérix », numéro isolé écarté',J);check(g['One Piece'][1]===7,'notices récentes sans champ de série',J);
 check(g['Thorgal'][1]===8,'série reprise par un autre auteur',J);check(g['Série obscure'][1]===0&&g['Ma série'][1]===4,'inconnue : rien ; saisie gardée',J);
 const txt=await page.innerText('#v-series');check(/2\/10/.test(txt)&&/\(BnF\)/.test(txt)&&/9\/11 tomes · 2 cycles/.test(txt),'« 2/10 », source BnF, total de la famille',txt.slice(0,900));
 // refaire aussitôt ne redemande rien ; une panne n'efface rien
 let n=Q.length;await ev(()=>verifie510({age:36e5}));check(Q.length===n,'pas de nouvelle demande avant une heure');
 coupe=true;await ev(()=>{SCANLY_SOURCES.debit.pas=0;return verifie510({age:0});});g=await G();check(g['Astérix'][1]===10&&g['Harry Potter'][1]===7,'BnF en panne : les nombres restent');coupe=false;
 // IA : elle ne remplace pas la BnF ; un nombre sans dernier tome nommé est dit, sans manquant
 await ev(()=>{const S=seriesGroups(),t=n=>S.find(s=>s.name===n);apprendre489(t('Astérix'),{nature:'serie',total:3,dernier:'Trois'});apprendre489(t('Série obscure'),{nature:'serie',total:9});renderSeries();});g=await G();
 check(g['Astérix'][1]===10&&g['Série obscure'][1]===0&&g['Série obscure'][2]===''&&/9 tomes d’après l’IA, non vérifié/.test(await page.innerText('#v-series')),'IA : jamais à la place de la BnF, « non vérifié » en toutes lettres',JSON.stringify(g));
 // un tome sort : signalé comme nouveauté
 BNF.goscinny.push({t:'x',s461:"Une aventure d'Astérix",v:11,a:'Goscinny',y:2026});await page.waitForTimeout(31000);await ev(()=>{SCANLY_SOURCES.debit.pas=0;return verifie510({age:0});});
 check(await ev(()=>releases27().some(r=>r.name==='Astérix'&&r.from===10&&r.to===11)),'nouveau tome signalé');
 check(await ev(()=>themes51().some(t=>t.topics.some(x=>x.k510))),'aide');
 check(!T.errors.length,'aucune erreur',T.errors.join('|'));await T.close();process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
