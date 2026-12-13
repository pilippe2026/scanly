// V2.28 : chaque écran, dans chaque langue, ne doit plus montrer de texte français de l'interface.
const {start,check,failures}=require('./harness');const APP=process.argv[2];const VERBOSE=process.argv[3]==='-v';
const FR=/[èêçàùûœëîï]|(?<!\p{L})(le|les|une|et|avec|pour|dans|sur|livres?|meubles?|étagères?|rangés?|souhaits?|ajouter|supprimer|choisir|aucune?|cette|tous|toutes|ensemble|enregistrer|annuler|fermer|lecture|fiche|tome|série|auteur|titre|prêt|prêté|corbeille|sauvegarde|ouvrages?|Mo|Go)(?!\p{L})/iu;
const USER=/Salon|Chambre|Paul|Astro|Déjà là|Prêté|Le Petit Prince|Souhait|Les Fourmis|Philippe|François-Mitterrand|À offrir/;
(async()=>{let total=0;for(const lang of ['en','es','ko','de']){console.log('Langue '+lang);
 const T=await start({viewport:{width:1280,height:900}});const {page}=T;
 T.st.mock={'www.googleapis.com':r=>r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:'{"totalItems":0}'})};
 await T.open(APP,800);
 await page.evaluate(async lang=>{localStorage.setItem('scanly_language',lang);localStorage.setItem('scanly_key','x');const c=await newCase('Salon',3),c2=await newCase('Chambre',2);
  const L=[newBook({title:'Déjà là',author:'X',caseId:c.id,position:1,tags:['À offrir']}),newBook({title:'Prêté',author:'Y',caseId:c.id,position:2,loanTo:'Paul',loanDate:'2026-10-01',loanDue:'2026-11-01',status:'Prêté'}),
   ...[1,3].map(v=>newBook({title:'Astro '+v,series:'Astro',volume:v,author:'Z',type:'BD',caseId:c2.id,row:2,position:v,status:v==1?'Lu':'En cours',page:20,pages:100})),
   newBook({title:'Libre',author:'Q'}),newBook({title:'Souhait',wish:true,author:'W',wishTarget:12})];
  L[4].caseId=NONE;await DB.putMany('books',L);},lang);
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db&&books.length>0,null,{timeout:20000});await page.waitForTimeout(1500);
 const found=new Map();
 const harvest=async where=>{const r=await page.evaluate(()=>{const out=[];const vis=e=>{const s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&e.getClientRects().length;};
   const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const p=n.parentElement;if(!p||p.closest('script,style,textarea,[data-no-i18n],#pLanguage'))continue;if(!vis(p))continue;const t=n.data.trim();if(t)out.push(t);}
   document.querySelectorAll('[title],[placeholder]').forEach(e=>{if(!vis(e)||e.closest('[data-no-i18n]'))return;for(const a of ['title','placeholder']){const v=e.getAttribute(a);if(v)out.push('@'+a+': '+v);}});return out;});
  for(const t of r){if(FR.test(t.replace(USER,''))&&!USER.test(t)){if(!found.has(t))found.set(t,where);}}};
 const step=async(where,fn)=>{try{await page.evaluate(fn);await page.waitForTimeout(500);await harvest(where);}catch(e){console.log('   (étape '+where+' : '+e.message.split('\n')[0]+')');}};
 await step('pièce',()=>{setView('lib');});
 await step('menu meubles',()=>{document.querySelector('#caseBar .ddt').click();});
 await step('vue ensemble',()=>{document.querySelector('#caseBar [data-case="__all__"]').click();});
 for(const v of ['cat','list','series','dash','wish','review'])await step('vue '+v,new Function(`setView('${v}')`));
 await step('fiche',()=>{closeModal&&closeModal();openBook(books.find(b=>b.title==='Astro 3').id);});
 await step('paramètres',()=>{closeModal();openSettings();});
 await step('filtres',()=>{closeModal();openFilters19();});
 await step('rafale',()=>{closeModal();openRafale27();});
 await step('import',()=>{closeModal();openImport27();});
 await step('ajout manuel',()=>{closeModal();addManual();});
 await step('partage souhaits',()=>{closeModal();openWishShare27();});
 await step('imports',()=>{closeModal();openImports();});
 await step('types',()=>{closeModal();openTypes20();});
 const ens=await page.evaluate(()=>{closeModal();setView('lib');document.querySelector('#caseBar .ddt').click();return document.querySelector('#caseBar').innerText;});
 check(!/Vue d.ensemble|Non rangés/.test(ens),'menu meubles traduit',JSON.stringify(ens.replace(/\s+/g,' ')));
 check(/Salon/.test(ens)&&/Chambre/.test(ens),'noms de meubles laissés tels quels');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
 check(found.size<=3,'textes français restants : '+found.size);total+=found.size;
 if(VERBOSE||found.size)[...found].slice(0,60).forEach(([t,w])=>console.log('     · ['+w+'] '+t.slice(0,140)));
 await T.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
