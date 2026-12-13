// V2.38 : une seule numérotation d'étagère (1 = en haut) entre le scan, la mise à jour d'étagère et la pièce 3D.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{for(const [nom,vp,touch] of [['iPhone',{width:390,height:844},true],['PC',{width:1280,height:900},false]]){
 console.log(` Écran ${nom} ${vp.width}×${vp.height}`);
 const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{}});const {page}=T;await T.open(APP,800);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','t');localStorage.setItem('scanly_level36','0');
  const c=await newCase('Salon',4);await DB.putMany('books',[newBook({title:'Déjà là',author:'X',caseId:c.id,row:2,position:1})]);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(800);
 // l'IA compte une étagère vide (bord du haut de la photo) : les livres arrivent en « rangées 2 et 3 » de la photo
 const r=await page.evaluate(async()=>{checkPhotos18=async()=>true;const rec=recognize;
  recognize=async()=>({list:[['Haut A',2,1],['Haut B',2,2],['Bas A',3,1]].map(([t,rg,p],i)=>({titre:t,auteur:'Auteur',rangee:rg,position:p,confiance:.9,image:0,boite:[100+rg*200,50+i*100,250+rg*200,130+i*100]}))});
  openScan();const c=document.createElement('canvas');c.width=800;c.height=600;c.getContext('2d').fillRect(0,0,800,600);shots.length=0;shots.push(c.toDataURL('image/jpeg',.8));
  await analyze();const out={};const col=()=>$$('#review tr[data-i] [data-k=row]').map(i=>+i.value);
  out.initial=col();out.head=$('#review table th:nth-child(8)').innerText;
  const r0=$('#rRow0');r0.value='2';r0.dispatchEvent(new Event('input',{bubbles:true}));out.after2=col();
  r0.value='3';r0.dispatchEvent(new Event('input',{bubbles:true}));out.after3=col();
  r0.value='2';r0.dispatchEvent(new Event('input',{bubbles:true}));
  // décocher la rangée du haut : la rangée suivante devient la première
  const cb=$$('#review tr[data-i] [data-k=_sel]');cb[0].click();cb[1].click();out.desel=col();cb[0].click();cb[1].click();out.resel=col();
  // saisie manuelle conservée
  const inp=$$('#review tr[data-i] [data-k=row]')[2];inp.value='4';inp.dispatchEvent(new Event('input',{bubbles:true}));r0.value='1';r0.dispatchEvent(new Event('input',{bubbles:true}));out.manual=col();
  r0.value='2';r0.dispatchEvent(new Event('input',{bubbles:true}));inp.value='3';inp.dispatchEvent(new Event('input',{bubbles:true}));out.shown=col();
  $('#rGB').checked=false;$('#rAI').checked=false;await addDetected();await new Promise(r=>setTimeout(r,500));
  const L=await DB.all('books');out.saved=['Haut A','Haut B','Bas A'].map(t=>L.find(b=>b.title===t).row);
  out.pos=L.filter(b=>b.row===2&&b.caseId===curCase).sort((a,b)=>a.position-b.position).map(b=>b.title);
  // la pièce 3D affiche le même numéro
  out.room=['Haut A','Bas A'].map(t=>{const b=books.find(x=>x.title===t),el=$(`#unit .book[data-id="${b.id}"]`),g=el.closest('.rowgrp');return {rg:+g.dataset.rg,tag:g.querySelector('.rowtag37').innerText.replace(/\D/g,''),grip:g.querySelector('.shgrip')?.innerText.trim()};});
  recognize=rec;return out;});
 check(JSON.stringify(r.initial)==='[1,1,2]','numérotation de départ : la rangée du haut où un livre est lu = étagère 1',JSON.stringify(r.initial));
 check(/Étagère/.test(r.head),'colonne « Étagère »',r.head);
 check(JSON.stringify(r.after2)==='[2,2,3]'&&JSON.stringify(r.after3)==='[3,3,4]','choix de l\'étagère de départ : colonne mise à jour aussitôt',JSON.stringify([r.after2,r.after3]));
 check(JSON.stringify(r.desel)==='[1,1,2]'&&JSON.stringify(r.resel)==='[2,2,3]','rangée du haut décochée : la suivante prend l\'étagère choisie',JSON.stringify([r.desel,r.resel]));
 check(JSON.stringify(r.manual)==='[1,1,4]','étagère saisie à la main conservée',JSON.stringify(r.manual));
 check(JSON.stringify(r.saved)===JSON.stringify(r.shown)&&JSON.stringify(r.saved)==='[2,2,3]','livres rangés exactement sur l\'étagère affichée (2 et 3, pas 3 et 4)',JSON.stringify([r.shown,r.saved]));
 check(JSON.stringify(r.pos)==='["Déjà là","Haut A","Haut B"]','à la suite des livres déjà présents',JSON.stringify(r.pos));
 check(r.room.every((x,i)=>x.rg===[2,3][i]&&x.tag===String(x.rg)&&x.grip===String(x.rg)),'pièce 3D : même numéro (plaquette et rond)',JSON.stringify(r.room));
 // mise à jour d'étagère : même règle
 const u=await page.evaluate(async()=>{const rec=recognize;checkPhotos18=async()=>true;
  recognize=async()=>({list:[['Haut A',2,1],['Haut B',2,2],['Nouveau',2,3],['Bas A',3,1]].map(([t,rg,p],i)=>({titre:t,auteur:'Auteur',rangee:rg,position:p,confiance:.9,image:0,boite:[100,50+i*100,300,130+i*100]}))});
  openShelfUpdate34();$('#u34Row').value='2';$('#u34Row').dispatchEvent(new Event('change'));const c=document.createElement('canvas');c.width=600;c.height=400;UPD34.shots=[c.toDataURL('image/jpeg',.8)];shots34();await analyse34();
  const R=UPD34.res;recognize=rec;const o={rows:R.rows,fresh:R.fresh.map(d=>d.title+':'+d.row),txt:$('.u34-target')?.innerText||''};closeModal();return o;});
 check(JSON.stringify(u.rows)==='[2,3]'&&JSON.stringify(u.fresh)==='["Nouveau:2"]','mise à jour d\'étagère : rangée du haut de la photo = étagère choisie',JSON.stringify(u));
 if(!touch){await page.evaluate(()=>localStorage.setItem('scanly_language','ko'));await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(900);
  const ko=await page.evaluate(async()=>{checkPhotos18=async()=>true;recognize=async()=>({list:[{titre:'Z',auteur:'A',rangee:1,position:1,confiance:.9,image:0,boite:[100,50,300,130]}]});
   openScan();const c=document.createElement('canvas');c.width=400;c.height=300;shots.length=0;shots.push(c.toDataURL('image/jpeg',.8));await analyze();await new Promise(r=>setTimeout(r,500));const t=$('#review').innerText;closeModal();return t;});
  check(/사진의 맨 위 줄/.test(ko)&&/선반/.test(ko)&&!/rangée du haut|Étagère|étagère du haut/.test(ko),'tableau de vérification traduit (coréen)',ko.replace(/\n/g,' ~ ').slice(0,300));
  await page.evaluate(()=>localStorage.setItem('scanly_language','fr'));}
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
