// V4.32 : page de vente illustrée – images, vidéo à la demande, tableau des offres, questions, aperçu du lien, aucune promesse sans réserve, bêta inchangée.
const {start,check,failures}=require('./harness');const fs=require('fs'),os=require('os'),path=require('path');
const APP=path.resolve(process.argv[2]||'.'),OUT=process.argv[3]||'',SITE='https://scanly.test';
const {fabriquer}=require(path.join(APP,'outils','edition_vendue.js')),REEL=JSON.parse(fs.readFileSync(path.join(APP,'vente','edition.json'),'utf8'));
const PLEINE={...REEL,site:'https://libraid.test',editeur:'Camille Test EI',contact:'a@exemple.test',telephone:'01',adresse:'Paris',immatriculation:'RNE 0',mediateur:'M',mediateur_site:'https://m.test/',prix:4.9};
const MIME={'.css':'text/css','.js':'application/javascript','.html':'text/html; charset=utf-8','.webp':'image/webp','.mp4':'video/mp4','.png':'image/png','.woff2':'font/woff2'};
(async()=>{
  const T0=fs.mkdtempSync(path.join(os.tmpdir(),'v432-')),DIST=path.join(T0,'dist'),NU=path.join(T0,'nu');await fabriquer(DIST,{...PLEINE});await fabriquer(NU,{...REEL});
  const h=fs.readFileSync(path.join(DIST,'vente','index.html'),'utf8'),v=fs.readFileSync(path.join(NU,'vente','index.html'),'utf8');
  check(/og:image" content="https:\/\/libraid\.test\/assets\/apercu\.jpg"/.test(h)&&/name="description"/.test(h)&&!/<!--/.test(h),'aperçu du lien et description');
  check(!/og:image/.test(v)&&/<button disabled>Commander/.test(v)&&/prix à compléter/.test(v),'sans adresse ni prix : pas d’aperçu, vente fermée');
  const ko=fs.readdirSync(path.join(DIST,'vente','img')).reduce((s,f)=>s+(/mp4$/.test(f)?0:fs.statSync(path.join(DIST,'vente','img',f)).size),0)/1024;check(ko<450,'images légères',Math.round(ko)+' Ko');
  await Promise.all([['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}],['petit iPhone',{viewport:{width:320,height:568},ctxOpts:{isMobile:true,hasTouch:true}}],['PC',{viewport:{width:1440,height:900}}]].map(async([name,opt])=>{
    const T=await start(opt),{page}=T,ok=(c,l,x)=>check(c,name+' : '+l,x),csp=[],film=[];T.st.root=DIST;page.on('console',m=>{if(/Content Security|Refused/.test(m.text()))csp.push(m.text().slice(0,160));});
    await T.ctx.route(SITE+'/**',r=>{const u=new URL(r.request().url()),f=path.join(DIST,u.pathname,u.pathname.endsWith('/')?'index.html':'');if(/mp4$/.test(f))film.push(1);if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({status:200,body:fs.readFileSync(f),contentType:MIME[path.extname(f)]||'text/plain'});});
    await page.goto(SITE+'/vente/');await page.waitForTimeout(400);
    await page.evaluate(async()=>{for(const i of document.images){i.loading='eager';i.scrollIntoView();await i.decode().catch(()=>{});}scrollTo(0,0);});
    const d=await page.evaluate(()=>({img:[...document.querySelectorAll('main img')].filter(i=>!i.naturalWidth||!i.alt||Math.abs(i.naturalWidth/i.naturalHeight-i.width/i.height)>.03).map(i=>i.src),n:document.querySelectorAll('main img').length,over:document.documentElement.scrollWidth-innerWidth,
      bas:[...document.querySelectorAll('button,.bouton,summary,footer a')].filter(e=>e.getBoundingClientRect().height<44).map(e=>e.textContent),h1:document.querySelectorAll('h1').length,ia:[...document.querySelectorAll('tbody tr')].filter(r=>r.children[1].textContent==='Non').length,t:document.querySelector('.defile').scrollWidth-document.querySelector('.defile').clientWidth,
      essai:document.querySelector('.bouton').getBoundingClientRect().bottom<innerHeight,q:document.querySelectorAll('details').length,texte:document.body.innerText}));
    ok(d.n===5&&!d.img.length,'images chargées, décrites, sans déformation',d.img.join());ok(d.over<=0&&d.t<=0&&!d.bas.length,'aucun débordement, boutons d’au moins 44 px',JSON.stringify([d.over,d.t,d.bas]));
    ok(d.h1===1&&d.ia===4&&d.q===5&&d.essai,'offre lisible, essai visible sans défiler');
    ok(/mise en scène/.test(d.texte)&&/livres inventés/.test(d.texte)&&/peut se tromper/.test(d.texte)&&/18 ans/.test(d.texte)&&/14 jours/.test(d.texte)&&/4,90 €/.test(d.texte),'réserves et prix affichés');
    if(OUT)await page.screenshot({path:`${OUT}_${name.replace(' ','')}.png`,fullPage:true});
    ok(!film.length,'vidéo non chargée d’office');await page.click('#voir');await page.waitForTimeout(1200);
    const f=await page.evaluate(()=>{const v=document.querySelector('#film');return {src:v.src.slice(0,5),e:v.error&&v.error.code,m:document.querySelector('#mfilm').textContent,c:v.controls,h264:!!v.canPlayType('video/mp4; codecs="avc1.42E01E"')};});
    ok(film.length===1&&f.src==='blob:'&&f.c&&(!f.h264||(!f.e&&!f.m)),'vidéo chargée à la demande',JSON.stringify(f));
    await page.click('summary');ok(await page.isVisible('details p'),'questions dépliables');ok(!csp.length&&!T.errors.length,'aucune erreur',[...csp,...T.errors].join(' | '));await T.close();
  }));
  check(!/vente\/img/.test(fs.readFileSync(path.join(APP,'index.html'),'utf8')+fs.readFileSync(path.join(APP,'sw.js'),'utf8')),'bêta : rien de plus à charger');
  fs.rmSync(T0,{recursive:true,force:true});console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
