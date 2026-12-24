// V2.85 : conseiller un livre par SMS ou e-mail, adapté à l'appareil.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const slug=s=>s.replace(/[^A-Za-z0-9]+/g,'_');
const UA={iphone:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
 android:'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36',
 pc:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
 mac:'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15'};
async function run(name,opt,safe,dev){
 console.log('— '+name);const T=await start({...opt,safe});const {page}=T;await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_partage379','1');localStorage.setItem('scanly_reco92',JSON.stringify({direct:false}));}); // V2.92 : appui = envoi direct ; ce test vérifie la fenêtre
 T.st.root=APP;await page.goto('https://scanly.test/');
 await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db,null,{timeout:20000});
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_readers27',JSON.stringify(['Moi','Léa']));
  const c=await newCase('Salon',3);
  await DB.putMany('books',[newBook({title:'Le Petit Prince',author:'Antoine de Saint-Exupéry',isbn:'9782070612758',publisher:'Gallimard',year:'1999',desc:'Un aviateur tombé en panne dans le désert rencontre un petit prince venu d’une autre planète. Un conte poétique et philosophique.',caseId:c.id,row:1,position:1,cover:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='}),
   newBook({title:'Matilda',author:'Roald Dahl',loanTo:'Hugo',status:'Prêté',loanDate:'2026-11-01',caseId:c.id,row:1,position:2})]);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>1);await page.waitForTimeout(500);
 await page.evaluate(()=>{document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="sms:"],a[href^="mailto:"]');if(a){e.preventDefault();window.__href85=a.getAttribute('href');}},true);});
 await page.evaluate(()=>openBook(books.find(b=>b.title==='Le Petit Prince').id));await page.waitForTimeout(600);
 const vb=await page.evaluate(()=>{const v=$('#reco85');if(!v)return null;const r=v.getBoundingClientRect();return {w:r.width,h:r.height,top:r.top,bot:r.bottom,ih:innerHeight,hidden:!!$('#dBody #bReco85')};});
 check(vb&&vb.w>0&&vb.h>=26&&vb.bot<=vb.ih&&vb.hidden,'bouton « Conseiller » visible sous le livre de la fiche',JSON.stringify(vb));
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_fiche.png'});
 await page.click('#reco85');await page.waitForTimeout(400);
 const m=await page.evaluate(()=>({chips:[...document.querySelectorAll('#mbox .c85')].map(x=>x.textContent),btn:[...document.querySelectorAll('#b85 .btn')].map(x=>x.id+(x.classList.contains('p')?'*':''))}));
 check(m.chips.includes('Léa')&&m.chips.includes('Hugo')&&!m.chips.includes('Moi'),'liste : lecteurs et emprunteurs (sans « Moi »)',JSON.stringify(m));
 const order=m.btn.join(',');
 if(dev==='pc')check(/^em85\*/.test(order)&&!/sms85/.test(order),'PC : e-mail en premier, pas de SMS',order);
 else if(dev==='mac')check(/^em85\*,sms85/.test(order),'Mac : e-mail en premier, SMS (Messages) ensuite',order);
 else check(/^sms85\*/.test(order)&&/em85/.test(order),dev+' : SMS en premier, e-mail ensuite',order);
 // envoi sans personne : refusé
 await page.click('#b85 .btn.p');await page.waitForTimeout(200);check(!(await page.evaluate(()=>window.__href85)),'sans destinataire : rien ne s’ouvre');
 await page.click('#mbox .c85[data-p85="Léa"]');await page.fill('#tel85','06 12 34 56 78');await page.fill('#mail85','lea@exemple.fr');await page.fill('#note85','Il va te plaire !');
 const txt=await page.inputValue('#txt85');
 check(/Bonjour Léa/.test(txt)&&/Je te conseille « Le Petit Prince » d’Antoine de Saint-Exupéry/.test(txt)&&/Il va te plaire/.test(txt)&&/ISBN 9782070612758/.test(txt)&&/books\.google\.com\/books\?vid=ISBN9782070612758/.test(txt)&&/aviateur/.test(txt),'message complet (titre, auteur, mot, résumé, ISBN, lien)',txt.replace(/\n/g,' ⏎ '));
 await page.check('#vous85');check(/Je vous conseille/.test(await page.inputValue('#txt85')),'vouvoiement');
 if(OUT)await page.screenshot({path:OUT+'_'+slug(name)+'_conseiller.png'});
 const first=dev==='pc'?'#em85':'#sms85';await page.click(first);await page.waitForTimeout(400);
 const h=await page.evaluate(()=>window.__href85||'');
 if(dev==='pc')check(/^mailto:lea@exemple\.fr\?subject=.+&body=.*Petit%20Prince/.test(h),'PC : mailto avec adresse, objet et texte',h.slice(0,90));
 else if(dev==='android')check(/^sms:0612345678\?body=Bonjour/.test(h),'Android : sms:num?body=',h.slice(0,60));
 else check(/^sms:0612345678&body=Bonjour/.test(h),dev+' : sms:num&body= (Messages)',h.slice(0,60));
 const saved=await page.evaluate(()=>({c:JSON.parse(localStorage.getItem('scanly_contacts85')||'{}'),r:books.find(b=>b.title==='Le Petit Prince').reco85}));
 check(saved.c['Léa']&&saved.c['Léa'].tel==='06 12 34 56 78'&&saved.c['Léa'].mail==='lea@exemple.fr'&&saved.c['Léa'].vous&&saved.r&&saved.r[0].to==='Léa','coordonnées et historique enregistrés',JSON.stringify(saved));
 // réouverture : coordonnées préremplies + « déjà conseillé »
 await page.evaluate(()=>{closeModal();openReco85(books.find(b=>b.title==='Le Petit Prince'));});await page.waitForTimeout(300);
 await page.click('#mbox .c85[data-p85="Léa"]');
 const re=await page.evaluate(()=>({tel:$('#tel85').value,mail:$('#mail85').value,vous:$('#vous85').checked,h:$('#mbox .h85')?.textContent||''}));
 check(re.tel&&re.mail&&re.vous&&/Léa/.test(re.h),'la fois suivante : téléphone, e-mail, vouvoiement préremplis, « Déjà conseillé à Léa »',JSON.stringify(re));
 // nouvelle personne tapée
 await page.fill('#who85','Paul');check(/Bonjour Paul/.test(await page.inputValue('#txt85')),'autre personne tapée à la main');
 await page.evaluate(()=>closeModal());
 // livre 3D › Notice
 await page.evaluate(()=>openZoom55());await page.waitForTimeout(500);
 await page.click('#zoom55 .z60-tab[data-grp60="notice"]');await page.waitForTimeout(250);
 const it=await page.$('#zoom55 .z60-item[data-t58="bReco85"]');check(!!it,'livre 3D › Notice : « Conseiller à quelqu’un »');
 if(it){await it.click();await page.waitForTimeout(600);check(await page.evaluate(()=>!!$('#mbox #txt85')&&$('#modal').classList.contains('on')),'ouvre la fenêtre Conseiller depuis le livre 3D');}
 const hp=await page.evaluate(()=>themes51().flatMap(x=>x.topics||[]).filter(p=>(p.v||[]).includes('2.85')).map(p=>p.t));check(hp.length>=1,'aide : sujet V2.85',hp.join(' | '));
 check(parseFloat(await page.evaluate(()=>VERSION))>=2.85,'version ≥ 2.85');
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
}
(async()=>{
 await run('iPhone portrait',{viewport:{width:393,height:852},ctxOpts:{hasTouch:true,isMobile:true,userAgent:UA.iphone}},{top:59,bottom:34},'iphone');
 await run('iPhone SE',{viewport:{width:375,height:667},ctxOpts:{hasTouch:true,isMobile:true,userAgent:UA.iphone}},{top:20,bottom:0},'iphone');
 await run('Android',{viewport:{width:412,height:915},ctxOpts:{hasTouch:true,isMobile:true,userAgent:UA.android}},{top:24,bottom:0},'android');
 await run('Mac',{viewport:{width:1440,height:900},ctxOpts:{userAgent:UA.mac}},{top:0,bottom:0},'mac');
 await run('PC',{viewport:{width:1366,height:768},ctxOpts:{userAgent:UA.pc}},{top:0,bottom:0},'pc');
 console.log(failures()?failures()+' échec(s)':'Tout est vert');process.exit(failures()?1:0);})();
