// V4.33 : carte d'identité du livre (recto, verso, image carrée et story), par lecteur, et textes de la marque.
const {start,check,failures}=require('./harness');const fs=require('fs');const APP=process.argv[2],OUT=process.argv[3]||'';
const IPH={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}},SE={viewport:{width:320,height:568},ctxOpts:{isMobile:true,hasTouch:true}},PC={viewport:{width:1440,height:900}};
async function run(name,opt){
  const ok=(c,l,x)=>check(c,name+' · '+l,x),T=await start(opt),{page}=T,ev=(f,a)=>page.evaluate(f,a),w=ms=>page.waitForTimeout(ms),shot=async n=>{if(OUT)await page.screenshot({path:`${OUT}_${name}_${n}.png`});};
  await T.ctx.addInitScript(()=>{for(const k of ['scanly_zoomtip29','scanly_cov69_offer','scanly_read327'])localStorage.setItem(k,'1');});
  await T.open(APP,800);ok(await ev(()=>+VERSION>=4.33),'version ≥ 4.33');
  await ev(async()=>{const c=await newCase('Salon',3);await DB.putMany('books',[
    newBook({id:'a',title:'Les Misérables',author:'Victor Hugo',publisher:'Gallimard',year:1997,isbn:'9782070409228',pages:900,caseId:c.id,row:1,position:1,status:'Lu',readDate:'2026-11-02',rating:5,ed338:{ded:'À Zoé, secret',first:true,prov:'offert par Anna'},
      quotes338:[1,2,3,4].map(i=>({t:'Citation numéro '+i+' qui parle de la lumière et des hommes',p:i})),reads338:[{s:null,e:'2020-01-01',r:4}],addedAt:new Date(2026,2,3,12).getTime()}),
    newBook({id:'b',title:'Un titre vraiment très long qui n’en finit pas, ou les mémoires imaginaires d’un bibliothécaire de province',author:'A',caseId:c.id,row:1,position:2,status:'Prêté',loanTo:'Bob'}),newBook({id:'w',title:'Rêvé',wish:true})]);await load();renderAll();});
  await ev(()=>openBook('a'));await w(500);await ev(()=>$('#id433').scrollIntoView({block:'center'}));await shot('fiche');await page.click('#id433');await w(250);
  const txt=()=>ev(()=>$('#carte433').innerText),over=()=>ev(()=>{const m=$('#mbox');return m.scrollWidth-m.clientWidth;});let t=await txt();
  ok(/Né en 1997 chez Gallimard/.test(t)&&/Dédicacé, première édition, lu 2 fois, 900 pages/i.test(t)&&/Adoré/.test(t)&&/9782070409228/.test(t)&&/3 mars 2026/.test(t)&&/2 novembre 2026/.test(t),'recto (et ses dates, V4.57)',t.replace(/\n/g,' | '));ok(await over()<=0,'recto sans débordement');await shot('recto');
  await page.click('#tour433');t=await txt();ok(/offert par Anna/.test(t)&&await page.locator('[data-q433]').count()===4,'verso : provenance, citations');
  await page.fill('#hum433','bouleversant');await page.locator('#hum433').blur();for(const i of [1,2,3])await page.click(`[data-q433="${i}"]`);await w(100);await page.click('[data-q433="0"]');await w(150);
  let b=await ev(()=>books.find(x=>x.id==='a').carte433);ok(b.h==='bouleversant'&&b.q.length===3&&/numéro 2/.test(b.q[0]),'humeur et 3 citations au plus',JSON.stringify(b));ok(await over()<=0,'verso sans débordement');await shot('verso');
  // image
  await ev(()=>{window.DIT=[];const f=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s){DIT.push(String(s));return f.apply(this,arguments);};});
  await page.click('#part433');await page.waitForSelector('#img433');await w(150);const dim=()=>ev(async()=>{const i=$('#img433');await i.decode();return [i.naturalWidth,i.naturalHeight].join('x');});
  const save=async n=>{if(OUT)fs.writeFileSync(`${OUT}_${name}_${n}.jpg`,Buffer.from(await ev(async()=>[...new Uint8Array(await C433.file.arrayBuffer())])));};
  ok(await dim()==='1080x1080','image carrée');let d=await ev(()=>DIT.join(' '));ok(/bouleversant/.test(d)&&/numéro 2/.test(d)&&/LibraID/.test(d)&&/une identité/.test(d),'avis, nom et slogan sur l’image');ok(!/Anna|Zoé|Bob/.test(d),'aucun nom de personne');await shot('partage');await save('carree');
  await ev(()=>{DIT=[];C433.file=null;});await page.click('#avis433');await page.waitForFunction(()=>C433.file);d=await ev(()=>DIT.join(' '));ok(!/bouleversant|numéro|★/.test(d),'avis retiré de l’image');
  await ev(()=>{C433.file=null;});await page.click('#avis433');await page.waitForFunction(()=>C433.file);await ev(()=>{C433.file=null;});await page.click('[data-f433="1"]');await page.waitForFunction(()=>C433.file);await w(100);ok(await dim()==='1080x1920','story');await save('story');ok(await over()<=0,'partage sans débordement');
  await ev(()=>{Object.defineProperty(navigator,'canShare',{value:()=>true,configurable:true});Object.defineProperty(navigator,'share',{value:async o=>{window.ENV=o.files[0].name;},configurable:true});});await page.click('#go433');ok(await ev(()=>window.ENV)==='libraid_carte_Les-Miserables.jpg','envoi par la feuille de partage',await ev(()=>window.ENV));
  await page.click('#ret433');ok(await page.isVisible('#carte433 .c433'),'retour à la carte');
  // titre long, prêt absent de l'image, souhait
  await ev(()=>{DIT=[];openCarte433('b');C433.verso=true;dessine433();});ok(/Bob/.test(await txt()),'prêt au verso seulement');for(const s of [false,true]){await ev(s=>dessin433(books.find(x=>x.id==='b'),{story:s,avis:true}).then(async f=>{C433.file=f;}),s);await save('long'+(s?'_story':''));}ok(!/Bob/.test(await ev(()=>DIT.join(' '))),'… jamais sur l’image');
  await ev(()=>openCarte433('w'));ok(/Souhait/.test(await txt()),'souhait');
  // mode enfant : pas de partage
  await ev(()=>{closeModal();document.documentElement.classList.add('kid337');MODE337.set('kid');openCarte433('a');});ok(!(await page.locator('#part433').count()),'mode enfant : carte sans partage');await ev(()=>{closeModal();MODE337.set('full');});
  // par lecteur
  ok(await ev(async()=>{V27.readers=['Philippe','Anna'];FAM339.who='Anna';const x=books.find(y=>y.id==='a');const vide=!lire433(x).humeur&&!lire433(x).note;await ecrire433(x,{h:'trop long'});const r=vide&&x.carte433.h==='bouleversant'&&x.perso419.Anna.carte433.h==='trop long';FAM339.who='Philippe';return r&&lire433(x).humeur==='bouleversant';}),'humeur propre à chaque lecteur');
  // textes
  const m=await ev(()=>{const a=books.find(x=>x.id==='a'),r={};r.deja=deja433(a);r.but=but433(52);DIT433.id='a';DIT433.pret='';DIT433.ok=true;r.pret=dit433({...a,loanTo:'Zoé',loanDue:'2027-01-25'},false);r.rien=dit433(a,false);const B=books;books=[a];r.un=dit433(a,true);books=B;r.tu=[r.deja,r.but,r.un].map(tuTexte378);return r;});
  ok(/^Celui-ci vous suivait déjà\. Vous l’aviez identifié le 3 mars 2026\. Il est ici : Salon/.test(m.deja),'doublon',m.deja);ok(/^52 livres, 52 identités/.test(m.but)&&/Bon voyage à lui\. Retour prévu le 25 janvier 2027\./.test(m.pret)&&/Premier livre/.test(m.un)&&m.rien==='','objectif, prêt, premier livre',JSON.stringify(m));
  ok(!m.tu.some(s=>/vous|votre/i.test(s)),'tutoiement des moins de 18 ans',m.tu.join(' | '));
  // vrai enregistrement d'un prêt depuis la fiche
  await ev(()=>{localStorage.setItem('scanly_read327','0');openBook('a');});await w(400);await ev(()=>{$('#eLoan').value='Zoé';return $('#bSave').onclick();});await w(200);ok(await ev(()=>/Bon voyage à lui/.test($('#toast').textContent)),'message au prêt',await ev(()=>$('#toast').textContent));
  ok(await ev(()=>themes51().some(x=>x.topics.some(p=>p.k433))),'aide');
  if(name==='PC')for(const l of ['en','es','ko','de']){await ev(l=>localStorage.setItem('scanly_language',l),l);await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db);await w(500);
    const src=fs.readFileSync(APP+'/js/140_v433.js','utf8'),K=[...src.matchAll(/(?:t433|e433|rang433|tete433)\('([^']+)'/g)].map(x=>x[1]).filter(s=>!['ISBN','Story','Provenance'].includes(s));
    const ko=await ev(K=>K.filter(s=>T28(s)===s),K);ok(!ko.length,'textes traduits ('+l+')',ko.join(' | '));}
  ok(!T.errors.length,'aucune erreur',T.errors.join(' | '));await T.close();
}
(async()=>{await Promise.all([run('iPhone',IPH),run('SE',SE),run('PC',PC)]);process.exit(failures()?1:0);})();
