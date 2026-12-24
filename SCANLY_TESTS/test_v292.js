// V2.92 : « Conseiller » en un appui (feuille de partage avec image 3D en perspective), appui long = fenêtre de réglages.
const {start,check,failures}=require('./harness');const fs=require('fs');const APP=process.argv[2],OUT=process.argv[3]||'';
const UA_IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const UA_IPAD='Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
let run=async function(name,opt){
 console.log('— '+name);const touch=!!opt.ctxOpts?.hasTouch;
 const T=await start(opt);const {page}=T;
 await T.ctx.addInitScript(()=>{localStorage.setItem('scanly_partage379','1');window.__sh=[];window.__shMode='ok';window.__href=[];
  const rd=f=>new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f);});
  navigator.canShare=d=>true;
  navigator.share=async d=>{if(window.__shMode==='deny'){window.__shMode='ok';throw new DOMException('geste perdu','NotAllowedError');}
   const e={title:d.title,text:d.text,files:[]};for(const f of d.files||[])e.files.push({name:f.name,type:f.type,size:f.size,url:await rd(f)});window.__sh.push(e);};
  const ck=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(/^(sms|mailto):/.test(this.href)){window.__href.push(this.href);return;}return ck.apply(this,arguments);};});
 T.st.mock={'img.test':r=>r.fulfill({status:200,contentType:'image/png',body:fs.readFileSync(require('path').join(APP,'assets/icon-64.png'))})};
 await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',2);
  const sp=document.createElement('canvas');sp.width=70;sp.height=420;let g=sp.getContext('2d');g.fillStyle='#7d2a33';g.fillRect(0,0,70,420);g.fillStyle='#f3d27a';g.font='bold 30px serif';g.save();g.translate(35,210);g.rotate(Math.PI/2);g.textAlign='center';g.fillText('LE PETIT PRINCE',0,10);g.restore();
  const cv=document.createElement('canvas');cv.width=300;cv.height=440;g=cv.getContext('2d');const gr=g.createLinearGradient(0,0,300,440);gr.addColorStop(0,'#f4efe2');gr.addColorStop(1,'#d8cdb4');g.fillStyle=gr;g.fillRect(0,0,300,440);
  g.fillStyle='#1d3a73';g.font='bold 34px serif';g.textAlign='center';g.fillText('Le Petit',150,90);g.fillText('Prince',150,132);g.fillStyle='#c9a227';g.beginPath();g.arc(150,280,70,0,7);g.fill();g.fillStyle='#333';g.font='20px sans-serif';g.fillText('Saint-Exupéry',150,410);
  await DB.putMany('books',[newBook({title:'Le Petit Prince',author:'Antoine de Saint-Exupéry',publisher:'Gallimard',year:'1946',isbn:'9782070612758',desc:'Un aviateur tombé en panne dans le désert rencontre un petit prince venu d’une autre planète. Une fable poétique sur l’amitié et l’enfance.',caseId:c.id,row:1,position:1,spineImg:sp.toDataURL('image/jpeg',.9),cover:cv.toDataURL('image/jpeg',.9)}),
   newBook({title:'Sans images',author:'B',caseId:c.id,row:1,position:2}),newBook({title:'Couverture web',author:'C',caseId:c.id,row:1,position:3,cover:'https://img.test/c.png'})]);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>2);await page.waitForTimeout(900);
 await page.evaluate(()=>{window.confirm=()=>false;window.prompt=()=>null;});
 const tapXY=async(x,y)=>{if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);};
 const pos=sel=>page.evaluate(s=>{const el=$(s);if(!el)return null;el.scrollIntoView({block:'nearest'});const e=el.getBoundingClientRect();return {x:e.left+e.width/2,y:e.top+e.height/2};},sel);
 const tap=async sel=>{const r=await pos(sel);if(r)await tapXY(r.x,r.y);return !!r;};
 const longPress=async sel=>{const r=await pos(sel);if(!r)return false;
  if(touch){const c=await T.ctx.newCDPSession(page);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y}]});await page.waitForTimeout(800);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  else{await page.mouse.move(r.x,r.y);await page.mouse.down();await page.waitForTimeout(800);await page.mouse.up();}return true;};
 const fiche=async t=>{await page.evaluate(t=>{try{closeModal()}catch(e){};try{closeZoom55()}catch(e){};openBook(books.find(b=>b.title===t).id,false,true);},t);await page.waitForTimeout(400);};
 const sh=()=>page.evaluate(()=>window.__sh.length);const modal=()=>page.evaluate(()=>$('#modal').classList.contains('on')&&!!$('#mbox .r85'));
 // 1. appui = partage direct avec l'image 3D
 await fiche('Le Petit Prince');await page.waitForTimeout(1500);
 const pre=await page.evaluate(()=>{const c=R92.cache.get(books.find(b=>b.title==='Le Petit Prince').id);return !!c;});check(pre,'image 3D préparée dès l’ouverture de la fiche');
 await tap('#dBody #reco85');await page.waitForTimeout(900);
 let L=await page.evaluate(()=>window.__sh.slice(-1)[0]);
 check(L&&!await modal(),'un appui sur « Conseiller » ouvre directement le partage (pas de fenêtre)',JSON.stringify(L&&{t:L.title}));
 check(L&&L.files.length===1&&L.files[0].type==='image/jpeg'&&L.files[0].size>30000,'image 3D jointe (JPEG)',L&&JSON.stringify(L.files.map(f=>({n:f.name,s:f.size}))));
 check(L&&/Bonjour,/.test(L.text)&&/aviateur/.test(L.text)&&/Gallimard/.test(L.text),'texte : salutation, résumé, éditeur',L&&L.text.slice(0,120));
 if(L&&OUT)fs.writeFileSync(OUT+'/conseil_3d_'+name+'.jpg',Buffer.from(L.files[0].url.split(',')[1],'base64'));
 // l'image est en perspective : couverture claire à droite du centre, tranche bordeaux à gauche
 const px=await page.evaluate(async u=>{const im=new Image();im.src=u;await im.decode();const c=document.createElement('canvas');c.width=c.height=1080;const g=c.getContext('2d');g.drawImage(im,0,0);
  let cover=0,spine=0;for(let y=300;y<700;y+=10)for(let x=150;x<930;x+=6){const [r,gg,b]=g.getImageData(x,y,1,1).data;if(r>200&&gg>190&&b>160)cover++;if(r>90&&r<160&&gg<70&&b<80)spine++;}return {cover,spine};},L.files[0].url);
 check(px.cover>800&&px.spine>20,'couverture et tranche visibles dans l’image',JSON.stringify(px));
 const hs=await page.evaluate(()=>(books.find(b=>b.title==='Le Petit Prince').reco85||[]).slice(-1)[0]);check(hs&&hs.via==='share','envoi noté dans l’historique du livre',JSON.stringify(hs));
 // 2. appui long = fenêtre de réglages
 const n0=await sh();await longPress('#dBody #reco85');await page.waitForTimeout(700);
 check(await modal()&&await sh()===n0,'appui long : fenêtre (choisir, petit mot), sans partager');
 await page.waitForTimeout(800);const pv=await page.evaluate(()=>{const i=$('#mbox #pv92');return i?i.naturalWidth:-1;});check(pv>100,'aperçu de l’image 3D dans la fenêtre',pv);
 const hist=await page.evaluate(()=>$('#mbox .h85')?.textContent||'');check(/Envois directs : 1/.test(hist)&&!/\(\)/.test(hist),'« Déjà conseillé » : envoi direct compté, pas de nom vide',hist);
 await page.fill('#mbox #note85','Tu vas adorer !');await page.waitForTimeout(200);
 if(OUT)await page.screenshot({path:OUT+'/conseil_fenetre_'+name+'.png'});
 await page.evaluate(()=>closeModal());await page.waitForTimeout(1200);
 await fiche('Le Petit Prince');await tap('#dBody #reco85');await page.waitForTimeout(900);L=await page.evaluate(()=>window.__sh.slice(-1)[0]);
 check(/Tu vas adorer !/.test(L.text),'le petit mot de la fenêtre est repris dans l’envoi direct',L.text.slice(0,90));
 // 3. Notice du livre 3D : envoi direct + « Conseiller… »
 await page.evaluate(()=>openZoom55());await page.waitForTimeout(300);await tap('#zoom55 .z60-tab[data-grp60="notice"]');await page.waitForTimeout(250);
 const items=await page.evaluate(()=>[...document.querySelectorAll('#zoom55 .z60-item')].map(i=>i.dataset.t58));check(items.includes('bReco85')&&items.includes('bReco92'),'Notice : « Conseiller (envoi direct) » et « Conseiller… »',items.join(','));
 await tap('#zoom55 .z60-item[data-t58="bReco92"]');await page.waitForTimeout(800);check(await modal(),'Notice › « Conseiller… » ouvre la fenêtre');
 // 4. envoi direct décoché -> l'appui ouvre la fenêtre
 await page.evaluate(()=>{const d=$('#mbox #dir92');d.checked=false;d.dispatchEvent(new Event('change',{bubbles:true}));});await page.evaluate(()=>closeModal());await page.waitForTimeout(1200);
 await fiche('Le Petit Prince');const n1=await sh();await tap('#dBody #reco85');await page.waitForTimeout(600);check(await modal()&&await sh()===n1,'« Envoi direct » décoché : l’appui ouvre la fenêtre');
 await page.evaluate(()=>{R92.set('direct',true);closeModal();});await page.waitForTimeout(1200);
 // 5. livre sans photo, couverture Internet sans CORS : image dessinée
 for(const t of ['Sans images','Couverture web']){await fiche(t);await page.evaluate(()=>window.__sh.length=0);await tap('#dBody #reco85');await page.waitForTimeout(1500);L=await page.evaluate(()=>window.__sh[0]);
  check(L&&L.files.length===1&&L.files[0].size>15000,'image 3D aussi pour « '+t+' »',L&&L.files[0]?.size);}
 // 6. geste perdu -> bouton « Envoyer… »
 await page.evaluate(()=>{window.__shMode='deny';window.__sh.length=0;});await tap('#dBody #reco85');await page.waitForTimeout(800);
 const c92=await page.evaluate(()=>!!$('#mbox #go92'));check(c92,'partage refusé (geste perdu) : bouton « Envoyer… »');
 if(c92){await tap('#mbox #go92');await page.waitForTimeout(700);check(await sh()===1,'« Envoyer… » partage l’image');}
 await page.evaluate(()=>{try{closeModal()}catch(e){}});await page.waitForTimeout(1200);
 // 7. pas de partage : repli SMS (téléphone) ou e-mail (ordinateur), seul contact prérempli
 await page.evaluate(()=>{CT85.put('Thibault',{tel:'06 23 94 01 70',mail:'t@exemple.fr'});navigator.share=undefined;window.__href.length=0;});
 await fiche('Le Petit Prince');await tap('#dBody #reco85');await page.waitForTimeout(600);const hr=await page.evaluate(()=>window.__href[0]||'');
 const phone=/iPhone|iPad/.test(opt.ctxOpts?.userAgent||'');
 check(phone?/^sms:0623940170&body=[\s\S]*aviateur/.test(decodeURIComponent(hr)):/^mailto:t@exemple\.fr\?subject=/.test(hr),'sans partage : '+(phone?'SMS':'e-mail')+' prêt, seul contact prérempli',hr.slice(0,60));
 // 8. aide, visite, version
 const tp=await page.evaluate(()=>{const p=themes51().flatMap(t=>t.topics).find(x=>x.k85);return p&&p.v.includes('2.92')&&p.steps.some(s=>/appui long/i.test(s.x));});check(tp,'aide « Conseiller » mise à jour (2.92)');
 check(await page.evaluate(()=>steps41().some(s=>/Conseiller/.test(s.x||''))),'visite guidée mise à jour');
 check(parseFloat(await page.evaluate(()=>VERSION))>=2.92,'version ≥ 2.92');
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
};
(async()=>{
const ONLY=process.env.ONLY;const R0=run;run=(n,o)=>!ONLY||ONLY.split(',').includes(n)?R0(n,o):null;
 await run('pc',{viewport:{width:1280,height:900}});
 await run('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2,userAgent:UA_IPHONE},safe:{top:47,bottom:34}});
 await run('iphone_couche',{viewport:{width:844,height:390},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2,userAgent:UA_IPHONE},safe:{left:47,right:47,bottom:21}});
 await run('ipad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2,userAgent:UA_IPAD},safe:{top:24,bottom:20}});
 console.log(failures()?'ÉCHECS : '+failures():'TOUT OK');process.exit(failures()?1:0);
})();
