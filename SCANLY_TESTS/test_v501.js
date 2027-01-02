// V5.01 : QR code sur la carte d'identité, étiquette à imprimer, page du livre (livre.html) lue sur un autre téléphone.
const {start,check,failures}=require('./harness');const fs=require('fs'),path=require('path'),os=require('os');const APP=process.argv[2],OUT=process.argv[3]||'';
const IPH={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}},SE={viewport:{width:320,height:568},ctxOpts:{isMobile:true,hasTouch:true}},PC={viewport:{width:1440,height:900}};
async function run(name,opt){
  const ok=(c,l,x)=>check(c,name+' · '+l,x),T=await start(opt),{page,ctx}=T,ev=(f,a)=>page.evaluate(f,a),shot=async(n,p=page)=>{if(OUT)await p.screenshot({path:`${OUT}_${name}_${n}.png`});};
  await T.open(APP,500);
  await ev(async()=>{const c=await newCase('Salon',3);await DB.putMany('books',[
    newBook({id:'a',title:'Les Misérables',author:'Victor Hugo',publisher:'Gallimard',year:1997,isbn:'9782070409228',genre:'Roman',caseId:c.id,row:1,position:1,status:'Prêté',loanTo:'Bob',rating:5,ed338:{first:true,prov:'offert par Anna'}}),
    newBook({id:'l',title:'Un titre vraiment très long qui n’en finit pas, ou les mémoires imaginaires d’un bibliothécaire de province',author:'Une autrice au nom interminable, et un second auteur, et un troisième',publisher:'Éditions de la très longue rue',year:2001,isbn:'9782070409228',genre:'Roman historique',caseId:c.id,row:1,position:2,carte433:{m:'é'.repeat(100)}}),
    newBook({id:'k',title:'채식주의자를 읽는 시간과 그 밖의 아주 긴 이야기들',author:'한강',publisher:'창비',year:2007,caseId:c.id,row:1,position:3,carte433:{m:'책'.repeat(100)}}),newBook({id:'w',title:'Rêvé',wish:true})]);await load();renderAll();openCarte433('a');});
  await page.waitForSelector('#qr501 img');const over=()=>ev(()=>{const m=$('#mbox');return m.scrollWidth-m.clientWidth;});ok(await over()<=0,'QR code au recto, sans débordement');ok(await ev(()=>{const q=$('#qr501').getBoundingClientRect(),c=$('.c433').getBoundingClientRect();return q.right<=c.right&&q.bottom<=c.bottom;}),'QR code dans la carte');await page.waitForTimeout(200);await shot('carte');
  await page.click('#qr501');await page.waitForFunction(()=>Q501.file);await page.fill('#mot501','Lu trois fois. Prends ton temps avec lui.');ok(await ev(()=>$('#garde501').disabled),'pas d’ancienne étiquette pendant la frappe');await page.waitForFunction(()=>Q501.file);ok(await over()<=0,'étiquette sans débordement');
  ok(await ev(()=>books.find(x=>x.id==='a').carte433.m)==='Lu trois fois. Prends ton temps avec lui.','mot enregistré');await page.waitForTimeout(150);await shot('etiquette');
  // lecture de l'image elle-même, entière puis réduite à 300 points par pouce
  const lu=await ev(async()=>{const im=new Image();im.src=Q501.url;await im.decode();const c=document.createElement('canvas');c.width=1004;c.height=638;c.getContext('2d').drawImage(im,0,0,1004,638);const r=[];for(const s of [im,c])r.push(((await zxDecode79(s,{formats:['qr_code'],max:1600}))[0]||{}).rawValue||'');return {r,l:lien501(books.find(x=>x.id==='a')),d:im.naturalWidth+'x'+im.naturalHeight};});
  ok(lu.r.every(x=>x===lu.l)&&lu.d==='2008x1276','QR code relu sur l’étiquette (600 et 300 points par pouce)',lu.l.length+' caractères');
  const brut=Buffer.from(lu.l.split('#')[1],'base64url').toString();ok(!/Bob|Anna|Prêt/.test(brut)&&/Gallimard/.test(brut),'ni prêt ni provenance dans le QR code',brut);
  if(OUT)fs.writeFileSync(`${OUT}_${name}_etiquette_seule.png`,Buffer.from(await ev(async()=>[...new Uint8Array(await Q501.file.arrayBuffer())])));
  // impression : l'étiquette seule
  await ev(()=>{window.print=()=>{window.IMP=(window.IMP||0)+1;};});await page.click('#imprime501');await page.waitForFunction(()=>window.IMP);await page.emulateMedia({media:'print'});
  const im=await ev(()=>({vus:[...document.body.children].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.id),w:$('#feuille501 img').getBoundingClientRect().width/96*25.4,h:$('#feuille501 img').getBoundingClientRect().height/96*25.4}));ok(im.vus.join()==='feuille501'&&Math.abs(im.w-85)<.5&&Math.abs(im.h-54)<.5,'impression : étiquette seule, 85 × 54 mm',JSON.stringify(im));
  if(name==='PC'){const pdf=await page.pdf();ok((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length===1,'une seule page');}
  await page.emulateMedia({media:null});await ev(()=>dispatchEvent(new Event('afterprint')));ok(await ev(()=>!$('#feuille501')&&!document.documentElement.classList.contains('imp501')),'écran remis après l’impression');
  await page.click('#ret433');ok(await page.isVisible('#carte433 .c433'),'retour à la carte');
  // titres longs et coréen : lien court, mot gardé entier
  const long=await ev(async()=>{const L={};for(const i of ['l','k']){const b=books.find(x=>x.id===i),u=lien501(b);L[i]={n:u.length,ok:await lisible346((await qr501(u)).src,u),u};}return L;});
  ok(long.l.n<=560&&long.k.n<=560&&long.l.ok&&long.k.ok&&Buffer.from(long.l.u.split('#')[1],'base64url').toString().includes('é'.repeat(100)),'titre très long et coréen : QR code lisible, mot entier',long.l.n+' / '+long.k.n);
  // autre téléphone : la page du livre
  const P=await ctx.newPage(),er=[],ext=[];P.on('pageerror',e=>er.push(e.message));P.on('console',m=>{if(m.type()==='error')er.push(m.text());});P.on('request',r=>{if(!r.url().startsWith('https://scanly.test/'))ext.push(r.url());});
  const ouvre=async h=>{await P.goto('about:blank');await P.goto('https://scanly.test/livre.html#'+h);return P.evaluate(()=>document.body.innerText);},enc=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
  await P.addInitScript(()=>Object.defineProperty(navigator,'language',{value:window.name||'fr-FR'}));
  let t=await ouvre(lu.l.split('#')[1]);ok(/Les Misérables/.test(t)&&/Victor Hugo/.test(t)&&/Né en 1997 chez Gallimard/.test(t)&&/Prends ton temps/.test(t)&&/Roman/.test(t),'page du livre',t.replace(/\n+/g,' | '));ok(await P.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page sans débordement');
  ok(await P.evaluate(()=>[...document.querySelectorAll('.b a')].map(a=>a.getAttribute('href')).join())==='./,./?exemple'&&/Créer ma bibliothèque/.test(t),'la page propose LibraID');if(OUT)await P.screenshot({path:`${OUT}_${name}_page.png`,fullPage:true});
  t=await ouvre(enc([1,'<img src=x onerror=alert(1)>','<b>x</b>','','','javascript:1','','<a href=//x>y</a>']));ok(/<img src=x/.test(t)&&await P.evaluate(()=>!document.querySelector('#carte img,#carte a,#carte b')),'contenu forgé : texte simple');
  for(const h of ['','abc',enc([2,'x']),enc({})])ok(/étiquette est incomplète/.test(await ouvre(h)),'étiquette illisible : message clair',h);
  for(const [l,m] of [['en','Born in 1997 at Gallimard'],['es','Nacido en 1997'],['ko','1997년'],['de','Geboren 1997']]){await P.evaluate(l=>{window.name=l;},l);t=await ouvre(lu.l.split('#')[1]);ok(t.includes(m)&&!/Créer|Né en|undefined/.test(t),'page en '+l);}
  ok(!er.length&&!ext.length,'page : aucune erreur, aucune adresse extérieure',[...er,...ext].join(' | '));await P.close();
  // souhait, enfant, sans accord ; adresse publique depuis un ordinateur à la maison
  ok(await ev(()=>{openCarte433('w');const a=!$('#qr501');MODE337.set('kid');document.documentElement.classList.add('kid337');openCarte433('a');const b=!$('#qr501');MODE337.set('full');document.documentElement.classList.remove('kid337');return a&&b;}),'ni pour un souhait, ni en mode enfant');
  ok(await ev(()=>base501())==='https://scanly.test/','adresse du site');
  ok(await ev(()=>{const a=books.find(x=>x.id==='a');return ecrire433(a,{m:''}).then(()=>!a.carte433);}),'mot effacé');
  ok(await ev(()=>helpCoverage61().every(x=>x.ok)&&+VERSION>=5.01),'version et aide');
  const textes=[...fs.readFileSync(APP+'/js/185_v501.js','utf8').matchAll(/(?:t433|e433|tete433)\((?:[^()']*\? )?'([^']+)'(?: : '([^']+)')?/g)].flatMap(x=>[x[1],x[2]]).filter(Boolean);
  const tu=await ev(K=>K.map(tuTexte378).filter(s=>/\b(vous|votre|vos)\b|[^ ]ez\b/i.test(s)),textes);ok(!tu.length,'tutoiement',tu.join(' | '));
  if(name==='PC')for(const l of ['en','es','ko','de']){await ev(l=>localStorage.setItem('scanly_language',l),l);await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db);await page.waitForTimeout(300);
    const ko=await ev(K=>[...K,...themes51().flatMap(x=>x.topics).filter(p=>p.k501).flatMap(p=>[p.t,p.s,...p.steps.map(s=>s.x)])].filter(s=>T28(s)===s),textes);ok(!ko.length,textes.length+' textes traduits ('+l+')',ko.join(' | '));}
  ok(!T.errors.length,'aucune erreur',T.errors.join(' | '));await T.close();
}
(async()=>{for(const [n,o] of [['iPhone',IPH],['SE',SE],['PC',PC]])await run(n,o);
  const D=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'v501-')),'dist');await require(path.resolve(APP,'outils','edition_vendue.js')).fabriquer(D);check(fs.existsSync(D+'/livre.html')&&fs.existsSync(D+'/js/livre.js'),'édition vendue : page du livre présente');
  process.exit(failures()?1:0);})().catch(e=>{console.error(e);process.exit(1);});
