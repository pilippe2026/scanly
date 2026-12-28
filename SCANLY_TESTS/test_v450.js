// V4.50 : tranches lues sur la photo d'origine (scan et relecture), tranche rephotographiée lue à la place de l'ancienne photo.
// SORTIE=dossier : enregistre les images envoyées à l'IA (comparaison de lisibilité) ; BANC=1 : ne fait que cela.
const {start,check,failures}=require('./harness');const fs=require('fs');const APP=process.argv[2],BANC=!!process.env.BANC,OUT=process.env.SORTIE;
const MOTS='Rivage Tempete Horloge Falaise Lanterne Verger Comete Glacier Moulin Sentier Miroir Orage Fougere Citadelle Marecage Boussole Corsaire Alchimie Pelerin Forteresse Naufrage Labyrinthe Crepuscule Sortilege'.split(' ');
(async()=>{const S=await start();const {page}=S;await S.open(APP,300);
 await page.evaluate(()=>{localStorage.setItem('scanly_key','k');cfg.key='k';localStorage.setItem('scanly_auto84','0');localStorage.setItem('scanly_bib84','0');localStorage.setItem('scanly_isbn319on','0');localStorage.setItem('scanly_mode','fast');});
 /* photo d'iPhone (4032 × 3024) : 24 BD fines, titres en petit */
 const r=await page.evaluate(async MOTS=>{const c=document.createElement('canvas');c.width=4032;c.height=3024;const x=c.getContext('2d');x.fillStyle='#e9e4da';x.fillRect(0,0,4032,3024);x.fillStyle='#15110d';x.fillRect(0,300,4032,2300);window.BOX=[];
  let X=700;MOTS.forEach((m,i)=>{const w=96+(i%3)*8,y0=420+(i%4)*10,y1=2590;x.fillStyle=`hsl(${i*47%360},${35+i%3*10}%,${22+i%4*7}%)`;x.fillRect(X,y0,w-3,y1-y0);x.save();x.translate(X+w/2,y1-160);x.rotate(-Math.PI/2);x.fillStyle='#f4efe2';x.textBaseline='middle';x.font='600 26px Georgia';x.fillText('LE SECRET DU '+m.toUpperCase(),0,0);x.font='20px Georgia';x.fillText('Jeanne Martin',1300,0);x.restore();BOX.push([y0/3024*1000,X/4032*1000,y1/3024*1000,(X+w-3)/4032*1000]);X+=w;});
  const f=await new Promise(r=>c.toBlob(b=>r(new File([b],'etagere.jpg',{type:'image/jpeg'})),'image/jpeg',.93));window.G=[];
  gemini=async(parts,o={})=>{const im=parts.filter(p=>p.inlineData).map(p=>'data:image/jpeg;base64,'+p.inlineData.data),t=parts[0].text||'';G.push({task:o.task,im,t});
   if(/Tu es un expert bibliothécaire/.test(t))return {livres:MOTS.map((m,i)=>({titre:null,illisible:true,rangee:1,position:i+1,confiance:.1,image:0,boite:BOX[i]}))};
   if(/tranches de livres découpées/.test(t))return im.map((_,k)=>({k:k+1,livre:true,titre:k%2?null:'Le secret du '+MOTS[k],auteur:'Jeanne Martin',confiance:k%2?0:.9,nb:1}));
   if(/^tranche/.test(o.task))return {lu:'LE SECRET LU',titre:'Le secret lu',auteur:'Jeanne Martin',type:'BD',confiance:.9};return [];};
  openScan();shots.length=0;await addFiles([f]);const {list}=await recognize([shots[0]]);const Ls=G.filter(g=>/tranches de livres découpées/.test(g.t)),L=Ls.length?{im:Ls.flatMap(g=>g.im)}:null;window.LIST=list;
  return {n:list.length,im:L?L.im:[],taille:await Promise.all((L?L.im:[]).slice(0,30).map(async u=>{const i=await srcToImg(u);return [i.naturalWidth,i.naturalHeight];})),ko:L?Math.round(L.im.reduce((a,u)=>a+u.length*.75,0)/1024):0};},MOTS);
 const save=(n,u)=>{if(OUT){fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(`${OUT}/${n}.jpg`,Buffer.from(u.split(',')[1],'base64'));}};r.im.forEach((u,i)=>save('scan_'+i,u));
 console.log(`  scan : ${r.n} livres, tranches envoyées de ${r.taille[0]} px, ${r.ko} Ko en tout`);
 /* ajout : livres enregistrés comme par « Ajouter » */
 const a=await page.evaluate(async()=>{const c=cases[0]||await newCase('Test',1),shot=shots[0],d=await srcToImg(shot),imp={id:'imp_t',date:new Date().toISOString(),caseId:c.id,count:LIST.length,photos:[resize(d,900,.6)],hd:[resize(d,2200,.85)]};
  await DB.put('imports',imp);imports.push(imp);const L=LIST.map((l,i)=>{const sp=spineFromDetection(d,l.boite.map(Number));return newBook({id:'t'+i,title:l.titre||'',unknown:!l.titre,scanConfidence:l.confiance,caseId:c.id,row:1,position:i+1,spineImg:sp.crop,quad:sp.quad,srcRef:{imp:'imp_t',pi:0},addedAt:1});});
  books.push(...L);await DB.putMany('books',L);if(typeof garde450==='function')await garde450(L.map(b=>({b,shot})));closeModal();renderAll();const u=L.find(b=>b.unknown),k=L.find(b=>!b.unknown);const im=(await spineImages49(u)).imgs;
  const e=await srcToImg(im[1]);return {u:u.id,i:L.indexOf(u),k:k&&k.id,im:im[1],w:e.naturalWidth,h:e.naturalHeight,net:typeof nette450==='function'&&!!await nette450(u),netK:typeof nette450==='function'&&k?!!await nette450(k):false};});
 save('relecture_'+a.i,a.im);console.log(`  relecture : ${a.w} × ${a.h} px`);
 if(BANC){await S.close();process.exit(0);}
 check(r.n>=22,'découpage inchangé : les livres sont trouvés',r.n);check(r.taille.length>=22&&r.taille.every(t=>t[1]>=1000),'scan : tranches envoyées à l’IA à 1000 px de haut au moins (avant : 460)',JSON.stringify(r.taille[0]));check(r.ko<4000,'poids raisonnable',r.ko+' Ko');
 check(a.net&&!a.netK,'zone d’origine gardée pour les livres à identifier seulement');
 /* contenu : la zone gardée montre bien CE livre (couleur du dos) */
 const c=await page.evaluate(async({u})=>{const b=books.find(x=>x.id===u),n=await nette450(b),A=extractQuad(n.im,n.Q,600).color,d=await srcToImg(imports.find(i=>i.id==='imp_t').hd[0]),B=extractQuad(d,quadPx(b.quad,d),600).color;const p=s=>s.match(/\w\w/g).map(v=>parseInt(v,16));const x=p(A),y=p(B);return Math.max(...x.map((v,i)=>Math.abs(v-y[i])));},a);check(c<30,'même livre que sur la photo de l’import',c);
 /* cadre refait hors de la zone : retour à la photo de l'import */
 check(await page.evaluate(async({u})=>{const b=books.find(x=>x.id===u),q=b.quad;b.quad=q.map(p=>[p[0]+.2,p[1]]);const n=await nette450(b);b.quad=q;return n===null;},a),'cadre déplacé ailleurs : la zone gardée n’est pas utilisée');
 /* fiche : Photographier la tranche, puis lecture de la nouvelle photo */
 await page.evaluate(({u})=>openBook(u),a);await page.waitForTimeout(400);check(await page.evaluate(()=>!!document.querySelector('#dBody #bSpine321')&&ids60('spine').includes('#bSpine321')),'« Photographier la tranche » dans la liste Tranche d’un livre à identifier');
 await page.evaluate(()=>{G.length=0;const c=document.createElement('canvas');c.width=200;c.height=1600;const x=c.getContext('2d');x.fillStyle='#e00000';x.fillRect(0,0,200,1600);window.NEUVE=c.toDataURL('image/jpeg',.95);openRectCrop=o=>{window.CROP=o;};document.querySelector('#bSpine321').click();});await page.waitForTimeout(400);
 await page.evaluate(async()=>{const f=await (async()=>{const b=Uint8Array.from(atob(NEUVE.split(',')[1]),c=>c.charCodeAt(0));return new File([b],'t.jpg',{type:'image/jpeg'});})();await document.querySelector('#sp321Pick').onchange({target:{files:[f],value:''}});await CROP.onApply({src:NEUVE});});
 await page.waitForFunction(()=>G.some(g=>g.task==='tranche')&&document.querySelector('#eTitle').value!=='',null,{timeout:8000}).catch(()=>{});
 const p=await page.evaluate(async()=>{const g=G.find(x=>x.task==='tranche');if(!g)return null;const i=await srcToImg(g.im[1]),c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.drawImage(i,0,0,1,1);return {n:g.im.length,px:[...x.getImageData(0,0,1,1).data].slice(0,3),w:i.naturalWidth,t:eTitle.value};});
 check(p&&p.px[0]>180&&p.px[1]<60&&p.n===2&&p.w>=1600&&p.t==='Le secret lu','nouvelle photo lue aussitôt, seule, sans l’ancienne',JSON.stringify(p));
 /* ménage */
 const m=await page.evaluate(async({u})=>{const n0=(await tr450('readonly',st=>st.getAllKeys())).length;const b=books.find(x=>x.id===u);b.title='Trouvé';b.unknown=false;b.scanConfidence=.9;const d=await menage450();return {n0,d,n1:(await tr450('readonly',st=>st.getAllKeys())).length};},a);check(m.d>=1&&m.n1===m.n0-m.d,'livre identifié : sa zone est supprimée de l’appareil',JSON.stringify(m));
 const h=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!h.length&&await page.evaluate(()=>+VERSION>=4.5),'aide à jour',h.join());
 check(S.errors.length===0,'aucune erreur JavaScript',S.errors.join(' | '));await S.close();console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
