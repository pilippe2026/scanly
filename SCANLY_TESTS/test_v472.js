// V4.72 : un livre conseillé (ou sa carte) part avec sa vraie couverture ; réglage, lien de secours, story et édition vendue dessinées.
const {start,check,failures}=require('./harness');const fs=require('fs');const APP=process.argv[2],OUT=process.argv[3]||'';
async function run(name,opt){
  const ok=(c,l,x)=>check(c,name+' · '+l,x),T=await start(opt),{page}=T,ev=(f,a)=>page.evaluate(f,a),w=ms=>page.waitForTimeout(ms),shot=async n=>{if(OUT)await page.screenshot({path:`${OUT}_${name}_${n}.png`});};
  await T.ctx.addInitScript(()=>{for(const k of ['scanly_zoomtip29','scanly_cov69_offer','scanly_read327'])localStorage.setItem(k,'1');
    window.ENV=[];window.LIENS=[];navigator.canShare=()=>true;navigator.share=async d=>{ENV.push(d);};
    const ck=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(/^(sms|mailto):/.test(this.href)){LIENS.push(decodeURIComponent(this.href));return;}return ck.apply(this,arguments);};});
  // site qui refuse la copie de l'image (en-tête CORS pour un autre site : sans en-tête, Playwright 1.63 autorise la copie de lui-même)
  T.st.mock={'img.test':r=>r.fulfill({status:200,headers:{'access-control-allow-origin':'https://autre.test'},contentType:'image/png',body:fs.readFileSync(APP+'/assets/icon-64.png')})};
  await T.open(APP,600);ok(await ev(()=>+VERSION>=4.72),'version ≥ 4.72');
  await ev(async()=>{const c=await newCase('Salon',2);const dess=(L,H)=>{const v=document.createElement('canvas');v.width=L;v.height=H;const x=v.getContext('2d');x.fillStyle='#00f';x.fillRect(0,0,L,H);return v.toDataURL('image/jpeg',.95);};
    COV75.paused=true;await DB.putMany('books',[newBook({id:'a',title:'Mon livre',author:'Une autrice',color:'#804020',cover:dess(300,440),caseId:c.id,row:1,position:1,rating:5}),
      newBook({id:'web',title:'Couverture web',author:'B',color:'#804020',cover:'https://img.test/c.png',coverManual:true,caseId:c.id,row:1,position:2}),newBook({id:'sans',title:'Sans image',author:'C',color:'#804020',caseId:c.id,row:1,position:3})]);await load();renderAll();});
  const bleu=()=>ev(async()=>{const e=ENV[ENV.length-1],f=e&&e.files&&e.files[0];if(!f)return -1;const i=await createImageBitmap(f),c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let n=0;for(let k=0;k<d.length;k+=40)if(d[k]<70&&d[k+1]<70&&d[k+2]>190)n++;return n;});
  const conseille=async id=>{await ev(()=>{ENV.length=0;closeModal();});await ev(id=>openBook(id),id);await w(500);await page.click('#dBody #reco85');await page.waitForFunction(()=>ENV.length>0,null,{timeout:9000});await w(100);return ev(()=>ENV[0].text);};
  // 1. sans aucun réglage : vraie couverture
  let t=await conseille('a'),n=await bleu();ok(n>2000,'« Conseiller » : vraie couverture dans l’image',n);ok(!/ouverture :/.test(t),'pas de lien inutile');
  if(OUT)fs.writeFileSync(`${OUT}_${name}_envoi.jpg`,Buffer.from(await ev(async()=>[...new Uint8Array(await ENV[0].files[0].arrayBuffer())])));
  // l'ancien réglage remis à « non » (listes) ne coupe pas l'envoi à un proche, et réciproquement
  ok(await ev(()=>{localStorage.setItem('scanly_partage379','0');const r=envoi472()&&!partage379();localStorage.removeItem('scanly_partage379');return r;}),'réglages séparés');
  // 2. image impossible à copier : lien dans le message ; sans couverture : rien de faux
  t=await conseille('web');ok(/ouverture : https:\/\/img\.test\/c\.png/.test(t),'couverture non copiable : lien dans le message',t.slice(-120));
  t=await conseille('sans');ok(!/ouverture :/.test(t)&&await bleu()===0,'livre sans couverture : dessin, pas de lien');
  // 3. sans partage (SMS / e-mail) : lien aussi
  await ev(()=>{window.S0=navigator.share;navigator.share=undefined;LIENS.length=0;return quick92(books.find(b=>b.id==='web'));});ok(/ouverture : https:\/\/img\.test\/c\.png/.test(await ev(()=>LIENS[0]||'')),'SMS ou e-mail : lien de la couverture');await ev(()=>{navigator.share=S0;});
  // 4. mode « sources autorisées » : pas de lien vers un autre site
  ok(await ev(async()=>{localStorage.setItem('scanly_sources379','1');ENV.length=0;await quick92(books.find(b=>b.id==='web'));localStorage.removeItem('scanly_sources379');return !/img\.test/.test(ENV[0].text);}),'sources autorisées seulement : pas de lien');
  // 5. carte d'identité : carrée vraie, story dessinée, case
  await ev(()=>{closeModal();closeDrawer();openBook('a');});await w(400);await ev(()=>{openCarte433('a');});await page.click('#part433');await page.waitForFunction(()=>C433.file);
  const carte=async()=>{await ev(()=>{ENV.length=0;});await page.click('#go433');await page.waitForFunction(()=>ENV.length);return bleu();},attend=async f=>{await ev(()=>{C433.file=null;});await f();await page.waitForFunction(()=>C433.file);await w(80);};
  n=await carte();ok(n>1000&&await page.isChecked('#vrai472'),'carte carrée : vraie couverture',n);await shot('carte');
  await attend(()=>page.click('[data-f433="1"]'));n=await carte();ok(n===0&&!await page.isChecked('#vrai472'),'story : couverture dessinée',n);
  await attend(()=>page.click('#vrai472'));n=await carte();ok(n>1000&&await ev(()=>!partage379()),'story : vraie sur demande, sans toucher aux listes',n);
  await attend(()=>page.click('[data-f433="0"]'));await attend(()=>page.click('#vrai472'));n=await carte();ok(n===0&&await ev(()=>localStorage.getItem('scanly_envoi472'))==='0','case décochée : dessinée, choix retenu',n);
  ok(await ev(()=>{const m=$('#mbox');return m.scrollWidth-m.clientWidth;})<=0,'sans débordement');
  // 6. le choix vaut pour « Conseiller » ; Paramètres
  await conseille('a');ok(await bleu()===0,'« Conseiller » suit le choix');
  await ev(()=>{closeDrawer();openSettings();});await w(500);await ev(()=>{const e=$('#pEnv472');e.closest('details').open=true;e.scrollIntoView({block:'center'});});await w(200);ok(!await page.isChecked('#pEnv472'),'Paramètres : état repris');await page.click('#pEnv472');await shot('reglage');
  ok(await ev(()=>envoi472()&&!partage379()),'Paramètres : vraie couverture remise');
  await conseille('a');ok(await bleu()>2000,'« Conseiller » : de nouveau la vraie');
  // 7. textes
  ok(await ev(()=>themes51().flatMap(t=>t.topics).some(p=>p.k92&&p.steps.some(s=>/vraie couverture/.test(s.x)))),'aide « Conseiller » à jour');
  if(name==='PC')for(const l of ['en','es','ko','de']){await ev(l=>localStorage.setItem('scanly_language',l),l);await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db);await w(400);
    ok(await ev(()=>{const d=document.createElement('div');d.innerHTML=reglages379();return !/couverture|Envoyer|proche/.test(d.textContent);}),'réglages traduits ('+l+')');}
  ok(!T.errors.length,'aucune erreur',T.errors.join(' | '));await T.close();
}
(async()=>{await Promise.all([run('iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}),run('couche',{viewport:{width:844,height:390},ctxOpts:{isMobile:true,hasTouch:true}}),run('PC',{viewport:{width:1440,height:900}})]);process.exit(failures()?1:0);})();
