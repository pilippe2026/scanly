// V4.71 : annuler un souhait depuis l'onglet Séries (tome doré) et depuis la fiche ; ↶, corbeille, tous les souhaits d'une série, langues, aide.
// PHOTO=prefixe : captures d'écran.
const {start,check,failures}=require('./harness');const APP=process.argv[2],wait=n=>new Promise(r=>setTimeout(r,n));
const shot=(p,n)=>process.env.PHOTO?p.screenshot({path:process.env.PHOTO+n}):null;
(async()=>{await Promise.all([['iPhone',{width:390,height:844},{hasTouch:true,isMobile:true,deviceScaleFactor:2}],['PC',{width:1440,height:900},{}]].map(async([nom,vp,ctx])=>{
 const ok=(c,n,d)=>check(c,nom+' : '+n,d),S=await start({viewport:vp,ctxOpts:ctx});const {page}=S;await S.open(APP,300);
 const tap=s=>ctx.hasTouch?page.tap(s):page.click(s),ev=(f,a)=>page.evaluate(f,a);
 await ev(async()=>{localStorage.setItem('scanly_read327','1');const c=await newCase('Essai',3);curCase=c.id;for(const v of [1,2,6]){const b=newBook({title:'Blake et Mortimer – Tome '+v,author:'E. P. Jacobs',series:'Blake et Mortimer',volume:v,type:'BD',caseId:c.id,row:1,position:v});await DB.put('books',b);books.push(b);}renderAll();setView('series');});
 await wait(700);const V=v=>`#v-series .vols .vol:nth-child(${v})`,cls=v=>ev(s=>document.querySelector(s).className,V(v)),W=()=>ev(()=>books.filter(b=>b.wish).map(b=>+b.volume).sort().join());
 const base=async()=>ev(async()=>(await DB.all('books')).filter(b=>b.wish).length);
 await tap(V(3));await wait(500);ok(/wish/.test(await cls(3))&&await W()==='3','tome manquant touché : souhait',await W());ok(/Touchez-le de nouveau/.test(await ev(()=>$('#toast').textContent)),'le message dit comment revenir en arrière');
 await wait(900);const u=await ev(()=>{const a=$('#undo70').getBoundingClientRect(),t=$('#toast').getBoundingClientRect(),on=$('#undo70').classList.contains('on')&&$('#toast').classList.contains('on');return {on,l:$('#fUndo70').textContent,cache:a.left<t.right&&a.right>t.left&&a.top<t.bottom&&a.bottom>t.top};});ok(u.on&&!u.cache&&/Souhait ajouté/.test(u.l),'pastille ↶ : nommée, et ne couvre pas le message',JSON.stringify(u));
 const pts=()=>ev(async()=>{const d=await safetyDB18();return new Promise(r=>{const q=d.transaction('points').objectStore('points').count();q.onsuccess=()=>r(q.result);});}),p0=await pts();
 await tap(V(3));await wait(400);const m=await ev(()=>({on:$('#modal').classList.contains('on'),t:[...document.querySelectorAll('#m471 button')].map(b=>b.textContent),h:Math.min(...[...document.querySelectorAll('#m471 button')].map(b=>b.getBoundingClientRect().height))}));
 ok(m.on&&m.t.join('|')==="Retirer des souhaits|Voir la fiche|Je l'ai acheté"&&m.h>=44&&m.h<70,'souhait touché : choix clairs, boutons de 44 px',JSON.stringify(m));await shot(page,nom+'_serie.png');
 await tap('[data-a471=moins]');await wait(700);ok(/miss/.test(await cls(3))&&!await W()&&!await base(),'retiré : le tome redevient manquant, base à jour');ok(await pts()===p0,'aucun point de restauration consommé');
 ok(await ev(async()=>(await DB.all('trash')).length)===1,'le souhait est dans la corbeille');
 await ev(()=>undo());await wait(900);ok(await W()==='3'&&await base()===1,'↶ remet le souhait',await W());
 await tap(V(4));await wait(400);await tap(V(5));await wait(400);await tap(V(4));await wait(400);ok(/Retirer les 3 souhaits/.test(await ev(()=>$('#m471').textContent)),'plusieurs souhaits : tout retirer proposé');await shot(page,nom+'_plusieurs.png');
 await tap('[data-a471=fiche]');await wait(1200);const f=await ev(()=>{const r=document.querySelector('#bUnwish471')?.getBoundingClientRect();return {vu:!!r&&r.width>0&&r.right<=innerWidth&&r.bottom<=innerHeight,t:$('#bUnwish471')?.textContent,del:!!$('#bDel'),got:!!$('#bGot'),titre:$('#dBody h2').textContent};});
 ok(f.vu&&f.got&&!f.del&&/Tome 4/.test(f.titre),'fiche du souhait : « Retirer des souhaits », sans doublon « Supprimer »',JSON.stringify(f));await shot(page,nom+'_fiche.png');
 await tap('#bUnwish471');await wait(900);ok(await W()==='3,5'&&!await ev(()=>$('#drawer').classList.contains('on')),'retiré depuis la fiche, fiche refermée',await W());
 await tap(V(3));await wait(400);await tap('[data-a471=serie]');await wait(900);ok(!await W()&&!await base(),'tous les souhaits de la série retirés');ok(await ev(()=>books.length)===3,'les livres possédés ne bougent pas');
 await tap(V(1));await wait(900);ok(await ev(()=>!!$('#bDel')&&!$('#bUnwish471')),'livre possédé : la fiche garde « Supprimer »');await ev(()=>closeDrawer());
 const a=await ev(()=>({h:helpCoverage61().filter(x=>!x.ok).map(x=>x.v).join(),t:JSON.stringify(themes51()).includes('Annuler un souhait'),v:+VERSION>=4.71,n:JSON.stringify(steps41()).includes('Un souhait se retire')}));ok(!a.h&&a.t&&a.v&&a.n,'aide et visite à jour',JSON.stringify(a));
 ok(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();}));
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
