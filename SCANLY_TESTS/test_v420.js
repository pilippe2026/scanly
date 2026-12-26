// V4.20 : retouches d'écran – tableau de bord, astuce des prêts en retard, chiffres du catalogue, recherche tolérante, aide traduite, accessibilité, contraste.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const seed=async page=>page.evaluate(async()=>{const c=await newCase('Test');
  const L=[['Harry Potter à l’école des sorciers','J. K. Rowling','Harry Potter',1],['Harry Potter et la chambre des secrets','J. K. Rowling','Harry Potter',2],['L’Étranger','Albert Camus','',''],['Le Seigneur des anneaux','J. R. R. Tolkien','',''],['Astérix le Gaulois','René Goscinny','Astérix',1],['Mary Poppins','P. L. Travers','',''],['Titre inconnu','','','']]
   .map(([title,author,series,volume],i)=>newBook({title,author,series,volume,caseId:c.id,shelf:0,pos:i,price:10,unknown:i===6}));
  Object.assign(L[0],{status:'Prêté',loanTo:'Marguerite-Alexandrine de La Rochefoucauld-Montmorency',loanDate:'2026-01-02',loanDue:'2026-02-02'});
  L.push(newBook({title:'Souhait un',author:'Anne Rice',wish:true}));
  if(!cases.includes(c))cases.push(c);books.push(...L);renderAll();renderRoom(true);});
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}],['petit iPhone',{viewport:{width:320,height:568},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const tel=name!=='PC',T=await start(opt);const {page}=T;await T.open(APP,800);await seed(page);
  const shot=async k=>{if(OUT)await page.screenshot({path:`${OUT}_${name.replace(' ','')}_${k}.png`});};
  check(await page.evaluate(()=>+VERSION>=4.20),'version ≥ 4.20');
  // tableau de bord
  const d=await page.evaluate(async()=>{setView('dash');await new Promise(r=>setTimeout(r,500));const v=$('#v-dash');$('.loans418').scrollIntoView({block:'center'});
    return {out:[...v.querySelectorAll('.dcard,.stat,.loans418 *')].filter(e=>e.getBoundingClientRect().right>innerWidth+.5).length,sw:v.scrollWidth-v.clientWidth,lab:$('#dashYear27').getAttribute('aria-label'),btn:!!$('.loans418 [data-ret]').offsetParent};});
  check(d.out===0&&d.sw<=0&&d.btn,'tableau de bord : rien ne dépasse, « Rendu » visible',JSON.stringify(d));check(!!d.lab,'menu de l’année nommé');await shot('dash');
  // catalogue
  const c=await page.evaluate(async()=>{setView('cat');F.q='';renderAll();await new Promise(r=>setTimeout(r,300));const s=$$('#stats .stat').map(e=>Math.round(e.getBoundingClientRect().top));return {n:s.length,rows:new Set(s).size,h:Math.round($('#stats').getBoundingClientRect().height)};});
  if(tel)check(c.n>=6&&c.rows===1&&c.h<50,'chiffres du catalogue sur une ligne',JSON.stringify(c));else check(c.n>=6,'chiffres du catalogue',JSON.stringify(c));await shot('cat');
  // recherche
  const q=await page.evaluate(()=>{const o={};for(const x of ['rowling','JK Rowling','j.k. rowling','jrr tolkien','rowlling','hary potter','hary potter 2','camus etrangre','goscini','mary','poppins','zzzzqq','xy','Potter 7'])o[x]=books.filter(b=>matchQ(b,x)).map(b=>b.title.slice(0,24));return o;});
  const n=k=>q[k].length;
  check(n('rowling')===2&&n('JK Rowling')===2&&n('j.k. rowling')===2&&n('jrr tolkien')===1,'initiales avec ou sans points');
  check(n('rowlling')===2&&n('hary potter')===2&&n('camus etrangre')===1&&n('goscini')===1,'fautes de frappe tolérées',JSON.stringify(q));
  check(n('hary potter 2')===1&&n('Potter 7')===0,'le numéro du tome reste exact');
  check(n('mary')===1&&n('poppins')===1,'un résultat exact ne ramène pas de voisins');check(n('zzzzqq')===0&&n('xy')===0,'rien d’inventé');
  check(await page.evaluate(()=>{F.q='hary potter';renderAll();const t=$('.res418').textContent;F.q='';renderAll();return /2\s*résultats proches/.test(t);}),'« résultats proches » annoncés');
  // noms et contraste
  const a=await page.evaluate(async()=>{setView('list');await new Promise(r=>setTimeout(r,200));const ck=$$('#tlist [data-chk]').every(e=>/ : .+/.test(e.getAttribute('aria-label')||''));setView('wish');renderWishlist18();const w=['#wishSearch','#wishPriority','#wishSort'].every(s=>$(s).getAttribute('aria-label'));
    const lum=c=>{const v=c.match(/\d+/g).slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4);});return .2126*v[0]+.7152*v[1]+.0722*v[2];},s=document.createElement('i');s.style.cssText='color:var(--slate);background:var(--cream)';document.body.appendChild(s);const g=getComputedStyle(s),x=lum(g.color),y=lum(g.backgroundColor);s.remove();
    return {ck,w,k:+((Math.max(x,y)+.05)/(Math.min(x,y)+.05)).toFixed(2)};});
  check(a.ck,'cases de la liste nommées');check(a.w,'champs des souhaits nommés');check(a.k>=4.5,'contraste du gris ≥ 4,5',a.k);
  // astuce des prêts en retard
  const t=await page.evaluate(async()=>{localStorage.removeItem('scanly_late418');setView('lib');await new Promise(r=>setTimeout(r,500));const late=books.filter(isLate),w=ms=>new Promise(r=>setTimeout(r,ms));
    MSG326.tips=[];MSG326.gap=0;$('#toast').classList.remove('on');$('#undo')?.classList.remove('on');document.activeElement.blur();lateTip418(late);for(let i=0;i<30&&!/en retard/.test($('#toast').textContent);i++)await w(200);await w(400);
    const r=$('#toast').getBoundingClientRect(),b=$('#camBar').getBoundingClientRect(),o={txt:/en retard/.test($('#toast').textContent),libre:r.bottom<=b.top||r.top>=b.bottom||r.left>=b.right};
    MSG326.tips=[];lateTip418(late);o.deux=MSG326.tips.length;lateTip418([...late,{...late[0],id:'autre'}]);o.nouveau=MSG326.tips.length;MSG326.tips=[];return o;});
  await shot('astuce');check(t.txt&&t.libre,'astuce affichée sans couvrir la barre du bas',JSON.stringify(t));check(t.deux===0&&t.nouveau===1,'une fois par jour, sauf nouveau retard');
  // aide traduite
  if(!tel){const h=await page.evaluate(async()=>{const S=new Set();themes51().forEach(t=>{[t.t,t.s].forEach(x=>x&&S.add(x));(t.topics||[]).forEach(p=>{[p.t,p.s,...(p.steps||[]).map(s=>s.x)].forEach(x=>x&&S.add(x));});});steps41().forEach(s=>[s.t,s.x].forEach(x=>x&&S.add(x)));
     const o={};for(const l of ['en','es','ko','de']){SCANLY_I18N.set(l);await new Promise(r=>setTimeout(r,1200));o[l]=[...S].filter(x=>/\p{L}{3}/u.test(x)&&(SCANLY_I18N.t(x)===x&&!/Goodreads|Español/.test(x)||(l==='en'&&/(^|\s)(le|la|les|des|une|dans|votre|livres?)\s/i.test(SCANLY_I18N.t(x))))).map(x=>SCANLY_I18N.t(x).slice(0,90));}
     o.titre=SCANLY_I18N.t('x');SCANLY_I18N.set('en');o.titre=SCANLY_I18N.t('Ouvrir la fiche d’un livre');o.nb=SCANLY_I18N.t('3 livres');SCANLY_I18N.set('fr');return o;});
   for(const l of ['en','es','ko','de'])check(!h[l].length,`aide : aucun texte resté en français (${l})`,JSON.stringify(h[l].slice(0,4)));check(h.titre==='Open a book’s page'&&h.nb==='3 books','titre et nombres traduits',h.titre+' / '+h.nb);}
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 }
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);
})();
