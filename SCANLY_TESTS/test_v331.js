// V3.31 – Listes de choix par ordre alphabétique (type, genre, format, statut, auteur, meuble…), entrées spéciales à leur place.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{
 for(const [name,opt] of [['PC',{viewport:{width:1440,height:900}}],['iPhone',{viewport:{width:393,height:852},ctxOpts:{isMobile:true,hasTouch:true}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,800);
  const r=await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const w=ms=>new Promise(x=>setTimeout(x,ms));
   const c1=await newCase('Salon',3),c2=await newCase('Bureau',2),c3=await newCase('Atelier',2);curCase=c1.id;
   const L=[newBook({id:'A1',title:'Olympus',author:'Zola',type:'Roman',genre:'Policier',caseId:c1.id,row:1,position:1}),
     newBook({id:'A2',title:'Spes',author:'Émile Ajar',type:'BD',genre:'Aventure',caseId:c1.id,row:1,position:2}),
     newBook({id:'A3',title:'Tome',author:'bernard',type:'Manga',genre:'Écologie',caseId:c1.id,row:1,position:3})];
   books.push(...L);await DB.putMany('books',L);renderAll();await w(300);
   const txt=s=>[...document.querySelectorAll(s+' option')].map(o=>o.textContent.trim());
   const o={ver:VERSION,fAuthor:txt('#fAuthor'),fGenre:txt('#fGenre'),fStatus:txt('#fStatus'),fSort0:txt('#fSort').join('|')};
   openBook('A1');await w(900);
   o.eType=txt('#eType');o.eTypeV=(document.querySelector('#eType')||{}).value;o.eGenre=txt('#eGenre');o.eGenreV=(document.querySelector('#eGenre')||{}).value;
   o.eCase=txt('#eCase');o.eCaseV=(document.querySelector('#eCase')||{}).value;o.eFmt=txt('#eFmt').join('|');o.eFormat=txt('#eFormat323');
   o.n=TRI331.n;o.help=themes51().flatMap(t=>t.topics).filter(p=>p.k331).length;
   // une liste remplie plus tard (innerHTML) est triée aussi, valeur conservée
   const s=document.createElement('select');s.id='u34Case';s.innerHTML='<option value="z">Zèbre</option><option value="b" selected>éléphant</option><option value="a">Autruche</option><option value="__new">Nouveau meuble…</option>';document.body.appendChild(s);await w(50);
   o.dyn=txt('#u34Case');o.dynV=s.value;s.remove();
   return o;});
  const sorted=a=>a.every((x,i)=>!i||a[i-1].replace(/^[^\p{L}\p{N}]+/u,'').localeCompare(x.replace(/^[^\p{L}\p{N}]+/u,''),'fr',{sensitivity:'base',numeric:true})<=0);
  check(r.ver>='3.31','version ≥ 3.31',r.ver);
  check(r.fAuthor[0]==='Tous auteurs'&&sorted(r.fAuthor.slice(1)),'filtre Auteur : « Tous auteurs » puis A→Z sans accents/majuscules',r.fAuthor.join(', '));
  check(r.fGenre[0]==='Tous genres'&&r.fGenre.slice(1).join()==='Aventure,Écologie,Policier','filtre Genre : Aventure, Écologie, Policier',r.fGenre.join(', '));
  check(r.fStatus[0]==='Tous statuts'&&sorted(r.fStatus.slice(1,5))&&/Souhaits|identifier/.test(r.fStatus.slice(-1)[0]),'filtre Statut : trié, vues spéciales en bas',r.fStatus.join(', '));
  const ty=r.eType.filter(x=>!/^[＋+]/.test(x));check(sorted(ty.slice(0,-1))&&ty.slice(-1)[0]==='Autre'&&ty.length>5,'fiche : types A→Z, « Autre » puis « ＋ Nouveau type… » en dernier',r.eType.join(', '));
  check(r.eTypeV==='Roman','fiche : le type du livre reste choisi après le tri',r.eTypeV);
  check(r.eGenre[0]==='—'&&/Nouveau genre/.test(r.eGenre.slice(-1)[0])&&sorted(r.eGenre.slice(1,-1)),'fiche : genres A→Z, « — » en haut, « ＋ Nouveau genre… » en bas',r.eGenre.slice(0,6).join(', ')+'…');
  check(r.eGenreV==='Policier','fiche : le genre du livre reste choisi',r.eGenreV);
  check(/Non rang/.test(r.eCase[0])&&r.eCase.slice(1).filter(x=>!/^[＋+]/.test(x)).join()==='Atelier,Bureau,Salon'&&r.eCaseV,'fiche : meubles A→Z, « Non rangé » en haut, meuble conservé',r.eCase.join(', ')+' / '+r.eCaseV);
  check(/^Auto/.test(r.eFmt)&&/Grand format/.test(r.eFmt.split('|').pop()),'taille du livre : ordre logique conservé',r.eFmt);
  check(r.eFormat.length===3&&sorted(r.eFormat),'fiche : formats A→Z',r.eFormat.join(', '));
  check(r.dyn.join()==='Autruche,éléphant,Zèbre,Nouveau meuble…'&&r.dynV==='b','liste ajoutée plus tard : triée, choix conservé',r.dyn.join(', ')+' / '+r.dynV);
  check(r.help===1,'aide : sujet « Listes de choix par ordre alphabétique »');
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | ').slice(0,300));
  await T.close();}
 process.exit(failures()?1:0);
})();
