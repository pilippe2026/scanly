// V4.98 : doublons. Chaque paire est ajoutée à la bibliothèque, puis cherchée dans « À vérifier » › « Doublons » ; les livres différents ne doivent pas y être.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const KR='Kalou Rinpotché',S='Reconnaître le sens de la vie',JV='Jules Verne',TM='Le Tour du monde en 80 jours';
const OUI={
 'auteur écrit autrement (signalé)':[{title:S,author:KR},{title:S,author:'Kalou Rinpoché'}],
 'auteur écrit autrement, ISBN différents':[{title:'La Voie du Bouddha',author:KR,isbn:'9782864970538'},{title:'La Voie du Bouddha',author:'Kalou Rinpoche',isbn:'9782070360024'}],
 'transcription':[{title:'Crime et châtiment',author:'Fiodor Dostoïevski'},{title:'Crime et châtiment',author:'Fedor Dostoyevsky'}],
 'nom et prénom inversés':[{title:'Germinal',author:'Émile Zola'},{title:'Germinal',author:'ZOLA Emile'}],
 'initiales':[{title:'Le Hobbit',author:'J.R.R. Tolkien'},{title:'Le Hobbit',author:'JRR Tolkien'}],
 'œ et oe':[{title:'Un cœur simple',author:'Gustave Flaubert'},{title:'Un coeur simple',author:'Gustave Flaubert'}],
 'œ dans une série':[{title:'Le Cœur gelé',series:'Sœurs Grémillet',volume:2,author:'Di Gregorio'},{title:'Le Coeur gelé',series:'Soeurs Grémillet',volume:2,author:'Di Gregorio'}],
 'article absent':[{title:'L’Étranger',author:'Albert Camus'},{title:'Étranger',author:'Albert Camus'}],
 'sous-titre d’un seul côté':[{title:'Sapiens',author:'Yuval Noah Harari'},{title:'Sapiens : Une brève histoire de l’humanité',author:'Yuval Noah Harari'}],
 'sous-titre rangé à part':[{title:'Absolu - Les Mobilisés',author:'Margot Dessenne'},{title:'Absolu',subtitle:'Les Mobilisés',author:'Margot Dessenne'}],
 'nombre en lettres':[{title:'Vingt mille lieues sous les mers',author:JV},{title:'20 000 lieues sous les mers',author:JV}],
 'une lettre mal lue':[{title:'La Conjuration des imbéciles',author:'John Kennedy Toole'},{title:'La Conjuratian des imbéciles',author:'John Kennedy Toole'}],
 'numéro de collection pris pour un tome':[{title:TM,author:JV},{title:TM,author:JV,series:'Classiques & Cie Collège',volume:25}],
 'deux collections':[{title:'Candide',author:'Voltaire',series:'Folio',volume:3889},{title:'Candide',author:'Voltaire',series:'Librio',volume:31}],
 'tome dans le titre':[{title:'One Piece – Tome 5',author:'Eiichiro Oda'},{title:'One Piece',series:'One Piece',volume:5,author:'Oda'}],
 'série dans le titre':[{title:'Okko – Le cycle de la terre',author:'Hub'},{title:'Le cycle de la terre',series:'Okko',volume:3,author:'Hub'}],
 'série écrite autrement':[{title:'Les Légendaires',series:'Les Légendaires',volume:4,author:'Patrick Sobral'},{title:'Légendaires T4',series:'Légendaires',volume:4,author:'Sobral'}],
 'même ISBN, titre de la série seul':[{title:'Blacksad',series:'Blacksad',volume:2,author:'Canales',isbn:'9782205051995'},{title:'Arctic-Nation',series:'Blacksad',volume:2,author:'Juan Díaz Canales',isbn:'2205051997'}],
 'fiches déjà validées par « C’est bon »':[{title:'Dune',author:'Frank Herbert',val:1},{title:'Dune',author:'Frank Herbert',val:1}],
 'auteur absent d’un côté':[{title:'Zadig',author:'Voltaire'},{title:'Zadig',author:''}],
 'titres coréens identiques':[{title:'채식주의자',author:'한강'},{title:'채식주의자',author:'한강'}]};
const NON={
 'même titre, autres auteurs':[{title:'Le Choix',author:'Jean Martin'},{title:'Le Choix',author:'Sophie Bernard'}],
 'deux tomes':[{title:'Naruto',series:'Naruto',volume:1,author:'Kishimoto'},{title:'Naruto',series:'Naruto',volume:2,author:'Kishimoto'}],
 'deux parties':[{title:'Le Waltras (1)',series:'Aria',volume:12,author:'Weyland'},{title:'Le Waltras (2)',series:'Aria',volume:13,author:'Weyland'}],
 'parties en chiffres romains':[{title:'Henry IV I',author:'Shakespeare'},{title:'Henry IV II',author:'Shakespeare'}],
 'sous-titres différents':[{title:'Harry Potter : La Chambre des secrets',author:'J.K. Rowling'},{title:'Harry Potter : La Coupe de feu',author:'J.K. Rowling'}],
 'titre commun de plusieurs volumes':[{title:'Percy',author:'Rick Riordan'},{title:'Percy : Le Voleur de foudre',author:'Rick Riordan'},{title:'Percy : La Mer des monstres',author:'Rick Riordan'}],
 'série seule et un tome':[{title:'Bleach',author:'Tite Kubo'},{title:'Bleach',series:'Bleach',volume:7,author:'Tite Kubo'}],
 'mots proches':[{title:'Martine à la ferme',author:'Gilbert Delahaye'},{title:'Martine à la mer',author:'Gilbert Delahaye'}],
 'années':[{title:'Guide des vins 2023',author:'Michel Bettane'},{title:'Guide des vins 2024',author:'Michel Bettane'}],
 'deux cycles':[{title:'Retour à l’état sauvage',series:'La Guerre des Clans',volume:1,author:'Erin Hunter'},{title:'Minuit',series:'La Guerre des Clans - Cycle 2',volume:1,author:'Erin Hunter'}],
 'même série, même numéro, autre titre':[{title:'Feu et glace',series:'Clans',volume:2,author:'Hunter'},{title:'Clair de lune',series:'Clans',volume:2,author:'Hunter'}],
 'souhait':[{title:'Silo',author:'Hugh Howey'},{title:'Silo',author:'Hugh Howey',wish:true}],
 'emprunté à la bibliothèque':[{title:'Momo',author:'Michael Ende'},{title:'Momo',author:'Michael Ende',lib338:{n:'Médiathèque'}}],
 'deux exemplaires acceptés':[{title:'Ubik',author:'Philip K. Dick',ok:1},{title:'Ubik',author:'Philip K. Dick',ok:1}],
 'titres coréens différents':[{title:'소년이 온다',author:'한강'},{title:'흰',author:'한강'}],
 'une lettre change le sens':[{title:'La Mort',author:'Paul Durand'},{title:'La Mer',author:'Paul Durand'}]};
(async()=>{const T=await start({viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true}}),P=T.page;await T.open(APP,300);
 const R=await P.evaluate(async([OUI,NON])=>{localStorage.setItem('scanly_isbn319on','0');localStorage.setItem('scanly_auto84','0');const c=await newCase('Salon',3),L=[],ids={};let n=0;
  for(const [k,G] of [...Object.entries(OUI),...Object.entries(NON)]){ids[k]=G.map((o,i)=>{const {val,ok,...x}=o,b=newBook({caseId:x.wish?null:c.id,row:1+n%3,position:++n,...x,id:'p'+n});b._v=val;b._o=ok;L.push(b);return b.id;});}
  books.push(...L);for(const G of Object.values(ids)){const M=G.map(i=>L.find(b=>b.id===i));M.forEach(b=>{if(b._o)b.dupOK72=G.filter(i=>i!==b.id);});}
  renderAll();for(const b of L){if(b._v)b.reviewValidated=reviewFingerprint18(b);}for(const b of L){delete b._v;delete b._o;}await DB.putMany('books',L);renderAll();reviewCache18=new Map();const g=dupGroups72(),par={};g.forEach((G,i)=>G.forEach(b=>{par[b.id]=i;}));
  const r={};for(const [k,G] of Object.entries(ids))r[k]=par[G[0]]!=null&&par[G[1]]===par[G[0]]&&G.length===2;for(const [k,G] of Object.entries(ids))if(G.length>2)r[k]=G.some(i=>par[i]!=null);
  return {r,mele:g.filter(G=>new Set(G.map(b=>Object.keys(ids).find(k=>ids[k].includes(b.id)))).size>1).map(G=>G.map(b=>b.title)),ids,n:g.length};},[OUI,NON]);
 let a=0,b=0;for(const k in OUI){if(R.r[k])a++;check(R.r[k],'listé : '+k);}for(const k in NON){if(!R.r[k])b++;check(!R.r[k],'pas listé : '+k);}
 console.log(`BILAN ${a}/${Object.keys(OUI).length} doublons listés, ${Object.keys(NON).length-b}/${Object.keys(NON).length} fausses alertes`);check(!R.mele.length,'aucun groupe ne mélange des livres sans rapport',JSON.stringify(R.mele));
 if(process.env.BANC){await T.close();return;}

 const ev=(f,a)=>P.evaluate(f,a);
 /* « C'est bon » : les autres alertes restent masquées ; depuis la fiche, l'alerte « Doublon » affichée est acceptée, un nouveau doublon revient */
 const v=await ev(async()=>{const b=books.find(x=>x.title==='Dune'),o=books.filter(x=>x.title==='Dune')[1],rs=()=>{reviewCache18=new Map();return reviewReasons18(b).join();},out=[];b.scanConfidence=.3;b.reviewValidated=reviewFingerprint18(b);out.push(rs());
  openReviewBook18(b.id);await sleep(300);document.querySelector('#rev96 [data-r96=ok]').click();await sleep(700);out.push(rs(),(b.dupOK72||[]).join()===o.id);const c=newBook({id:'neuf',title:'Dune',author:'Frank Herbert'});books.push(c);out.push(rs());books.splice(books.indexOf(c),1);closeDrawer();return out;});
 check(v[0]==='duplicate'&&v[1]===''&&v[2]&&v[3]==='duplicate','« C’est bon » : ne cache que ce qui était affiché',JSON.stringify(v));
 /* ajouts : mêmes corrections, sans la ressemblance (un livre repéré n'est pas décoché sur un simple doute) */
 const d=await ev(()=>{const q=o=>!!deja480({author:'',series:'',...o});return [q({title:'Reconnaître le sens de la vie',author:'Kalou Rinpoche'}),q({title:'Un coeur simple',author:'Flaubert'}),q({title:'작별하지 않는다',author:'한강'}),q({title:'채식주의자',author:'한강'}),q({title:'Sapiens : Une histoire',author:'Yuval Noah Harari'})];});
 check(d.join()==='true,true,false,true,false','à l’ajout : auteur écrit autrement reconnu, titres coréens distingués',d.join());
 /* la page */
 await ev(()=>{setView('review');REVIEW18.filter='duplicate';renderReviewQueue18();});await P.waitForTimeout(300);
 const pg=await ev(()=>{const s=[...document.querySelectorAll('.dup72')],f=t=>s.find(x=>x.textContent.includes(t))?.querySelector('.dup72-h .hint').textContent||'';return [f('Rinpotché'),f('Sapiens'),f('Conjuration'),f('Classiques'),document.documentElement.scrollWidth<=393];});
 check(/auteur écrit autrement/.test(pg[0])&&/sous-titre/.test(pg[1])&&/presque identique/.test(pg[2])&&/Même titre et même auteur/.test(pg[3])&&pg[4],'la raison est écrite',JSON.stringify(pg));
 if(OUT){await ev(()=>{const s=[...document.querySelectorAll('.dup72')].find(x=>x.textContent.includes('sens de la vie'));s.scrollIntoView();});await P.waitForTimeout(300);await P.screenshot({path:OUT+'_doublon.png'});}
 /* la réponse ne dépend pas de l'ordre des deux fiches */
 const sy=await ev(()=>{const A=[];for(const title of ['Tintin','Astérix'])for(const series of ['','Tintin','Astérix'])for(const volume of [null,1,2])for(const author of ['','Hergé'])A.push(newBook({title,series,volume,author}));const o=[];for(const a of A)for(const b of A)if(!!doublon498(a,b)!==!!doublon498(b,a))o.push([a.title,a.series,a.volume,b.title,b.series,b.volume].join('|'));return o;});
 check(!sy.length,'même réponse dans les deux sens',sy.slice(0,3).join(' ; '));
 /* grande bibliothèque */
 const t=await ev(()=>{const g=books.splice(0),M='ombre lumière jardin secret maison rivière montagne silence mémoire voyage capitaine dernier'.split(' ');for(let i=0;i<3000;i++)books.push(newBook({id:'g'+i,title:'Le '+M[i%12]+' '+M[(i/12|0)%12]+' '+M[(i/144|0)%12]+(i%7?'':' : récit '+i),author:'Auteur'+String.fromCharCode(97+i%26)+' Nom'+String.fromCharCode(97+i%19,97+i%23),series:i%5?'':'Série '+i%40,volume:i%5?null:i%30+1}));reviewCache18=new Map();const t0=performance.now();books.forEach(b=>reviewReasons18(b));const n=dupGroups72().length,ms=Math.round(performance.now()-t0);reviewCache18=new Map();const t1=performance.now();books.forEach(b=>reviewReasons18(b));const ms2=Math.round(performance.now()-t1);books.length=0;books.push(...g);renderAll();return [ms,n,ms2];});
 check(t[0]<2500&&t[2]<700,'3 000 livres : liste rapide',t[0]+' ms, puis '+t[2]+' ms, '+t[1]+' groupes');
 check(await ev(()=>helpCoverage61().every(x=>x.ok)&&+VERSION>=4.98),'version et aide');
 check(!T.errors.length,'aucune erreur',T.errors.slice(0,3).join(' | '));await T.close();
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})().catch(e=>{console.error(e);process.exit(1);});
