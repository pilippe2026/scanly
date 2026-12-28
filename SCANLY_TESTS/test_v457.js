// V4.57 : carte d'identité, genre sous l'auteur (recto), résumé sous les étoiles (verso, 4 lignes puis « Lire la suite »), jamais sur l'image partagée.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const tel=(width,height)=>({viewport:{width,height},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:3}});
async function run(nom,opt,taille=''){const T=await start(opt),{page}=T,ev=(f,a)=>page.evaluate(f,a),w=ms=>page.waitForTimeout(ms),ok=(c,l,x)=>check(c,nom+' · '+l,x);
 const shot=async n=>{if(OUT)await page.screenshot({path:`${OUT}_${nom.replace(/\W+/g,'_')}_${n}.png`});},over=()=>ev(()=>{const m=$('#mbox');return m.scrollWidth-m.clientWidth;});
 await T.ctx.addInitScript(t=>{for(const k of ['scanly_zoomtip29','scanly_cov69_offer','scanly_read327','scanly_a2hs'])localStorage.setItem(k,'1');if(t)localStorage.setItem('scanly_txt336',t);},taille);
 await T.open(APP,600);
 await ev(async()=>{const c=await newCase('Salon',3),L='Libéré du bagne après dix-neuf ans, Jean Valjean tente de refaire sa vie, poursuivi sans relâche par l’inspecteur Javert. Autour de lui, tout un peuple se débat avec la misère et l’espoir : Fantine, qui sacrifie tout pour sa fille, la petite Cosette, les Thénardier, Marius et Gavroche, jusqu’aux barricades de Paris. ';
  await DB.putMany('books',[newBook({id:'a',title:'Les Misérables',author:'Victor Hugo',genre:'Roman historique',publisher:'Gallimard',year:1997,isbn:'9782070409228',pages:900,description:L+L,caseId:c.id,row:1,position:1,status:'Lu',readDate:'2026-11-02',rating:5,carte433:{h:'bouleversant'},quotes338:[{t:'Aimer, c’est agir.',p:1}]}),
  newBook({id:'c',title:'Court',author:'A',genre:'Essai',description:'Un résumé <b>court</b>.',caseId:c.id,row:1,position:2}),newBook({id:'v',title:'Vide',author:'B',genre:'',description:'',caseId:c.id,row:1,position:3}),newBook({id:'w',title:'Rêvé',author:'C',genre:'Essai',description:L,wish:true})]);await load();renderAll();});
 const verso=()=>ev(()=>{const r=$('#re433'),b=$('#ls433'),n=$('#carte433 .n433'),h=$('#hum433');if(!r)return null;const R=r.getBoundingClientRect();return {txt:r.textContent,h:R.height,lh:parseFloat(getComputedStyle(r).lineHeight),coupe:r.scrollHeight-r.clientHeight,bouton:b&&b.textContent,bh:b&&b.getBoundingClientRect().height,ordre:(!n||n.getBoundingClientRect().bottom<=R.top+1)&&(!h||h.getBoundingClientRect().top>=R.bottom)};});
 await ev(()=>openCarte433('a'));await w(200);
 ok(await ev(()=>{const g=$('#carte433 .g433');return g&&g.textContent==='Roman historique'&&g.previousElementSibling.textContent==='Victor Hugo';}),'genre sous l’auteur');ok(await over()<=0,'recto sans débordement');await shot('recto');
 await page.locator('#tour433').click();await w(150);let r=await verso();ok(await ev(()=>{const e=$('#carte433 .n433').getBoundingClientRect(),x=document.elementFromPoint(e.left+20,e.top+e.height/2);return !!x&&!!x.closest('.n433');}),'carte retournée : elle s’affiche depuis le haut');
 ok(r&&r.ordre&&/^Libéré du bagne/.test(r.txt),'résumé sous les étoiles, avant l’humeur',JSON.stringify(r));ok(r&&r.coupe>0&&r.h<=4*r.lh+2&&r.bouton==='Lire la suite'&&r.bh>=44,'long résumé : quatre lignes et « Lire la suite »',JSON.stringify(r));ok(await over()<=0,'verso sans débordement');await shot('verso');
 await page.locator('#ls433').click();await w(100);r=await verso();ok(r.coupe<=1&&r.bouton==='Replier','« Lire la suite » ouvre tout le résumé',JSON.stringify(r));await shot('verso_entier');
 await page.locator('#ls433').click();await w(100);ok((await verso()).bouton==='Lire la suite','« Replier » le referme');
 ok(await ev(()=>$('#hum433').value==='bouleversant'&&document.querySelectorAll('[data-q433]').length===1),'humeur et citations toujours là');
 const dit=await ev(async()=>{const D=[],f=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s){D.push(String(s));return f.apply(this,arguments);};for(const story of [false,true])await dessin433(books.find(x=>x.id==='a'),{story,avis:true});CanvasRenderingContext2D.prototype.fillText=f;return D.join(' ');});
 ok(/Hugo/.test(dit)&&!/bagne|historique/.test(dit),'ni résumé ni genre sur l’image partagée');
 const ouvre=async id=>{await ev(i=>{openCarte433(i);C433.verso=true;dessine433();},id);return verso();};
 r=await ouvre('c');ok(r.txt==='Un résumé <b>court</b>.'&&!r.bouton,'résumé court : entier, sans bouton, texte brut',JSON.stringify(r));
 ok(await ouvre('v')===null&&await ev(()=>!$('#ls433')&&!/Résumé/.test($('#carte433').textContent)),'sans résumé : rien');await ev(()=>openCarte433('v'));ok(await ev(()=>!$('#carte433 .g433')),'sans genre : rien');
 r=await ouvre('w');ok(r&&/bagne/.test(r.txt)&&await ev(()=>!$('#carte433 .n433')&&!$('#hum433')),'souhait : résumé sans étoiles ni humeur');
 await ev(async()=>{const b=books.find(x=>x.id==='a');b.descTr99={h:hash99(b.description),en:'Freed from prison…'};b.descLang99={h:hash99(b.description),l:'fr'};document.documentElement.lang='en';localStorage.setItem('scanly_language','en');});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await w(500);
 await ev(()=>{const b=books.find(x=>x.id==='a');b.descTr99={h:hash99(b.description),en:'Freed from prison…'};b.descLang99={h:hash99(b.description),l:'fr'};openCarte433('a');});ok(await ev(()=>$('#carte433 .g433').textContent)==='Historical novel','genre traduit');
 r=await ouvre('a');ok(r.txt==='Freed from prison…','résumé déjà traduit repris',r.txt);
 ok(!T.errors.length,'aucune erreur',T.errors.join(' | '));await T.close();}
(async()=>{await Promise.all([run('iPhone',tel(390,844)),run('petit iPhone très grand texte',tel(320,568),'2'),run('iPhone couché',tel(844,390)),run('iPad',tel(820,1180)),run('ordinateur',{viewport:{width:1440,height:900}})]);process.exit(failures()?1:0);})();
