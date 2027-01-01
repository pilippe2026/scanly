// V4.93 : « Ma famille » réunie (Plus), Paramètres en groupes, recherche d'un réglage. Bêta et édition vendue, iPhone et PC.
const {start,check,failures}=require('./harness');const fs=require('fs'),os=require('os'),path=require('path');
const APP=path.resolve(process.argv[2]||'.'),OUT=process.argv[3]||'';
async function essai(root,nom,o){
  const T=await start(o),P=T.page,ok=(c,l,x)=>check(c,nom+' : '+l,x);await T.open(root,500);const shot=async k=>{if(OUT)await P.screenshot({path:`${OUT}_${nom.replace(/\W+/g,'_')}_${k}.png`});},att=ms=>P.waitForTimeout(ms);
  await P.evaluate(async()=>{document.querySelectorAll('#welcome.on').forEach(e=>e.classList.remove('on'));COV75.paused=true;const c=await newCase('Salon',3);await DB.putMany('books',[1,2,3].map(i=>newBook({id:'b'+i,title:'Titre '+i,author:'Zoé',caseId:c.id,row:1,position:i})));await load();V27.readers=['Paul','Léa'];openMore325();});
  await att(300);await shot('plus');
  const vis=s=>P.evaluate(s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length).map(e=>(e.dataset.k||e.id||e.textContent).trim()),s);
  ok((await vis('#mbox .sheet29-b')).join()==='mo341Sug,mo325Wish,mo325Dash,mo325Rev,mo484Fam,mo325Save,mo325Set'&&(await vis('#mbox .g493')).length===2,'Plus : deux groupes, une seule porte « Ma famille »');
  await P.click('#mo484Fam');await att(400);await shot('famille');
  ok((await vis('#mbox details.sec97')).join()==='v97mode,v97kids,v97share'&&/Ma famille/.test(await P.textContent('#mbox .dhead h3')),'Ma famille : trois thèmes, rien d’autre');
  const ou=await P.evaluate(()=>Object.fromEntries(['#pFam339','#pAge340','#ouvR491','#pMode337','#pCode342','#pCache491','#pJoin346','#syAuto','#pPerf52','#pBnfAuto','#pSrc379','#pShop325','#pGbKey69','#pWipe','#pKey','#pHoldDelay','#pEnv472','#pBack300','#pCov','#pStraight','#pExp','#pSafety','#pCsv','#pNotif27'].map(s=>[s,(document.querySelectorAll('#mbox '+s).length>1?'x2 ':'')+(document.querySelector('#mbox '+s)?.closest('.sec97')?.dataset.k||'')])));
  const V=nom.startsWith('vendue'),A={'#pFam339':'mode','#pAge340':'mode','#ouvR491':'mode','#pMode337':'kids','#pCode342':'kids','#pCache491':'kids','#pJoin346':'share','#syAuto':'share','#pPerf52':'look','#pHoldDelay':'look','#pBnfAuto':'tools','#pBack300':'tools','#pCov':'tools','#pStraight':'tools','#pWipe':'trash','#pKey':'ai','#pEnv472':'priv','#pExp':'save','#pSafety':'save','#pCsv':'io','#pNotif27':'lib',...(V?{}:{'#pSrc379':'tools','#pShop325':'tools','#pGbKey69':'tools'})};
  const faux=Object.entries(A).filter(([s,k])=>ou[s]!=='v97'+k);ok(!faux.length,'chaque réglage à sa place, une seule fois',faux.map(([s])=>s+'='+ou[s]).join());
  ok(await P.evaluate(()=>document.querySelectorAll('#mbox [data-effacer377]').length===1),'« Tout effacer » n’est plus en double');
  for(const k of ['mode','kids','share']){await P.click(`#mbox details[data-k=v97${k}]>summary`);await att(250);await shot('fam_'+k);const d=await P.evaluate(()=>{const m=document.querySelector('#mbox .mbody');return m.scrollWidth-m.clientWidth;});ok(d<=1&&(await vis('#mbox details.sec97[open]')).join()==='v97'+k,k+' s’ouvre seul, sans dépasser',d);}
  await P.evaluate(()=>{closeModal();openSettings();});await att(400);await shot('parametres');
  ok((await vis('#mbox details.sec97')).join()==='v97look,v97lib,v97tools,v97io,v97trash,v97ai,v97save,v97priv,v97about'&&(await vis('#pFam493')).length===1&&!(await vis('#mbox details[open]')).length,'Paramètres : neuf thèmes, tous repliés, et la porte « Ma famille »');
  await P.click('#pFam493');await att(200);ok((await vis('#mbox details.sec97')).length===3&&(await vis('#pRet493')).length===1,'la porte mène à « Ma famille »');
  await P.click('#pRet493');await att(200);ok((await vis('#mbox details.sec97')).length===9&&await P.textContent('#mbox .dhead h3')==='Paramètres','« ‹ Paramètres » ramène');
  await P.click('#mbox details[data-k=v97tools]>summary');await att(300);await shot('couvertures');ok((await vis('#mbox [data-k=v97tools] .sub97')).slice(0,5).join()==='Couvertures,Fiches,Tranches,Dos et ISBN,Sources','Couvertures et fiches : rangé par sujet',(await vis('#mbox [data-k=v97tools] .sub97')).join());
  // recherche
  const cherche=async m=>{await P.evaluate(()=>{document.querySelector('#mbox .mbody').scrollTop=0;});await P.fill('#rq493',m);await att(100);return P.evaluate(()=>[...document.querySelectorAll('.res493')].map(b=>b.textContent));};
  for(const [m,re] of [['sombre',/Sombre/],['corbeille',/^Corbeille/],['github',/Partager entre appareils/],['code parent',/code parent/i],['rédemarre',null],['pret',/Bibliothèque/],['lecteurs',/Lecteurs et âges/]]){const r=await cherche(m);ok(re?r.some(x=>re.test(x)):!r.length,`recherche « ${m} »`,r.slice(0,4).join(' / '));if(m==='code parent')await shot('recherche');}
  await cherche('masquer');await P.click('.res493');await att(300);await shot('trouve');ok((await vis('#mbox details[open].sec97')).join()==='v97kids','un résultat de « Ma famille » ouvre le bon écran et le bon thème');
  // Sauvegarde → partage ; aide
  await P.evaluate(async()=>{closeModal();await settings51('#pVers493');});await P.click('#pVers493');await att(300);ok((await vis('#mbox details[open].sec97')).join()==='v97share','Sauvegarde mène au partage');
  await P.evaluate(async()=>{closeModal();await settings51('#pJoin346');});ok((await vis('#pJoin346')).length===1,'l’aide montre le partage');await P.evaluate(async()=>{await settings51('#pTxt336');});ok((await vis('#pTxt336')).length===1&&(await vis('#pJoin346')).length===0,'puis un réglage des Paramètres, dans la même fenêtre');
  // sources : les réglages déplacés marchent encore
  if(!V){await P.evaluate(async()=>{await settings51('#pSrc379');});await P.click('#pSrc379');await att(200);ok(await P.evaluate(()=>src379()&&document.querySelector('#pShop325').disabled),'« Sources autorisées seulement » coupe toujours les sites marchands');}
  // appareil vide : rejoindre d'abord ; mode enfant : pas de « Ma famille »
  if(V)ok(await P.evaluate(()=>{const b=books;books=[];const h=pane464(false);books=b;return h.indexOf('jn346')<h.indexOf('data-partager484')&&pane464(false).indexOf('data-partager484')<pane464(false).indexOf('jn346');}),'appareil vide : « Rejoindre » d’abord');
  await P.evaluate(()=>{closeModal();MODE337.set('kid');openMore325();});await att(200);await shot('enfant');ok(!(await vis('#mo484Fam')).length&&(await vis('#mbox .g493')).length===1,'mode enfant : ni « Ma famille » ni réglages');
  ok(!T.errors.length,'aucune erreur',T.errors.join(' | '));await T.close();
}
(async()=>{
  const tel={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true}},DIST=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'v493-')),'dist');await require(path.join(APP,'outils','edition_vendue.js')).fabriquer(DIST);
  check(+/VERSION = '([\d.]+)'/.exec(fs.readFileSync(APP+'/js/01_base.js','utf8'))[1]>=4.93,'version');
  await essai(APP,'bêta iPhone',tel);await essai(DIST,'vendue iPhone',tel);await essai(APP,'bêta PC',{viewport:{width:1280,height:800}});
  console.log(failures()?`${failures()} échec(s)`:'TOUT EST BON');process.exit(failures()?1:0);
})();
