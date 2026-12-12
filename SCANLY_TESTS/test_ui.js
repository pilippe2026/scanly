// Parcours de l'interface : chaque vue et chaque fenêtre principale s'ouvre sans erreur JavaScript.
// Usage : node test_ui.js <dossier app> [<dossier de référence>]  (avec référence : compare les textes affichés)
const {start,check,failures}=require('./harness');
const APP=process.argv[2],REF=process.argv[3];
async function tour(root,viewport){const T=await start({viewport});const {page}=T;await T.open(root);
 await page.evaluate(async()=>{const c=await newCase('Salon test',3);const L=[];for(let i=0;i<12;i++)L.push(newBook({title:'Tome '+(i+1),author:'Auteur Test',series:i<6?'Série A':'',volume:i<6?i+1:null,type:i%3?'BD':'Roman',caseId:c.id,row:1+i%3,position:i+1,isbn:i===0?'9782070612758':''}));L.push(newBook({title:'Souhait',wish:true,caseId:null}));await DB.putMany('books',L);await load();renderAll();renderRoom(true);});
 await page.waitForTimeout(800);const out={};
 for(const v of ['lib','cat','list','series','dash','review','wish']){await page.evaluate(v=>setView(v),v);await page.waitForTimeout(400);out['vue '+v]=await page.evaluate(()=>document.querySelector('main')?.innerText.replace(/\d{1,2}[:/]\d{2}([:/]\d{2,4})?/g,'').slice(0,3000)||document.body.innerText.slice(0,3000));}
 const modals={'fiche livre':()=>openBook(books.find(b=>b.title==='Tome 1').id),'paramètres':()=>openSettings(),'ajout manuel':()=>addManual(),'scanner':()=>openScan(null,'imp'),'imports':()=>openImports(),'points de restauration':()=>openSafety18(),'filtres':()=>openFilters19(),'étagères':()=>openShelves21?.(),'assistant IA':()=>openAI()};
 for(const [k,f] of Object.entries(modals)){try{await page.evaluate(`(${f.toString()})()`);}catch(e){T.errors.push(k+': '+e.message);}await page.waitForTimeout(700);
  out[k]=await page.evaluate(()=>[...document.querySelectorAll('#mbox,#editor.on,.drawer.on')].map(e=>e.innerText).join('|').replace(/\d{1,2}[:/]\d{2}([:/]\d{2,4})?/g,'').slice(0,2000));
  await page.keyboard.press('Escape');await page.evaluate(()=>{try{closeModal();}catch(e){}try{$('#editor').classList.remove('on');}catch(e){}});await page.waitForTimeout(200);}
 // fiche : enregistrer une modification
 await page.evaluate(()=>openBook(books.find(b=>b.title==='Tome 2').id));await page.waitForTimeout(500);
 const saved=await page.evaluate(async()=>{const f=document.querySelector('#eTitle');if(!f)return 'champ titre absent';f.value='Tome 2 modifié';const btn=document.querySelector('#bSave');if(!btn)return 'bouton absent';btn.click();await new Promise(r=>setTimeout(r,800));return (await DB.all('books')).some(b=>b.title==='Tome 2 modifié');});
 const errs=[...T.errors];await T.close();return {out,errs,saved};}
(async()=>{for(const vp of [{width:1280,height:900},{width:390,height:844}]){console.log(`Écran ${vp.width}×${vp.height}`);
 const a=await tour(APP,vp);check(a.errs.length===0,'aucune erreur JavaScript',a.errs.join(' | '));check(a.saved===true,'modification de fiche enregistrée',a.saved);
 for(const k of Object.keys(a.out))check(a.out[k].length>20,'affichage : '+k,a.out[k].length+' caractères');
 if(REF){const b=await tour(REF,vp);const diff=Object.keys(a.out).filter(k=>a.out[k]!==b.out[k]);check(diff.length===0,'mêmes textes affichés que la version de référence',diff.join(', '));
  if(diff.length)for(const k of diff){const x=a.out[k],y=b.out[k];let i=0;while(x[i]===y[i])i++;console.log('    '+k+' :\n      ici  : '+JSON.stringify(x.slice(Math.max(0,i-60),i+80))+'\n      réf. : '+JSON.stringify(y.slice(Math.max(0,i-60),i+80)));}}}
 console.log(failures()?`ÉCHEC : ${failures()} vérification(s)`:'TOUT EST OK');process.exit(failures()?1:0);})();
