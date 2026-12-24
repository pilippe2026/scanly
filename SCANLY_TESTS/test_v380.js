// V3.80 : « Écouter le résumé » — bouton discret dans le coin du résumé, voix naturelle Gemini au fil de l'eau (simulée),
// son gardé sur l'appareil, retour à la voix de l'appareil (échec, sans clé, mineur, réglage).
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const LONG='Une rétrospective exhaustive de l’ensemble des peintures et des dessins de Léonard de Vinci, enrichie d’analyses détaillées.';
(async()=>{
 await Promise.all([['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}],['PC',{viewport:{width:1440,height:900}}]].map(async([W,o])=>{
  const T=await start(o),{page}=T,ok=(c,l,d)=>check(c,W+' : '+l,d),w=ms=>page.waitForTimeout(ms);
  await T.ctx.addInitScript(()=>{['scanly_zoomtip29','scanly_read327'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('scanly_cov69_offer','x');localStorage.setItem('scanly_key','AIzaTEST123456');localStorage.setItem('scanly_voix380','Sulafat');
   window.SAID=[];Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'fr-FR',name:'Eddy (français (France))',localService:true,default:true},{lang:'fr-CA',name:'Amélie',localService:true,default:true},{lang:'fr-FR',name:'Thomas',localService:true,default:true}],speak:u=>SAID.push(u),cancel(){}}});
   window.SpeechSynthesisUtterance=function(t){this.text=t;};});
  const Q=[];let mode='ok';
  // 0,9 s de son, coupé au milieu d'un échantillon (octets impairs)
  const pcm=Buffer.alloc(43200);for(let i=0;i<21600;i++)pcm.writeInt16LE(Math.round(6000*Math.sin(i/12)),i*2);
  const ev=(b,u)=>'data: '+JSON.stringify({candidates:[{content:{parts:[{inlineData:{mimeType:'audio/l16;rate=24000',data:b.toString('base64')}}]}}],...(u?{usageMetadata:{promptTokenCount:30,candidatesTokenCount:23}}:{})})+'\r\n\r\n';
  T.st.mock={'generativelanguage.googleapis.com':async(r,u)=>{if(!/tts/.test(u.pathname))return r.abort();const b=JSON.parse(r.request().postData());Q.push({p:u.pathname,b,s:u.search});const H={'access-control-allow-origin':'*'};
   if(mode==='style'&&b.contents[0].parts[0].speechMetadata)return r.fulfill({status:400,headers:H,contentType:'application/json',body:'{"error":{"message":"Unknown name speechMetadata"}}'});
   if(mode==='quota'&&!/lite/.test(u.pathname))return r.fulfill({status:429,headers:H,contentType:'application/json',body:'{"error":{"message":"per day"}}'});
   if(mode==='ko')return r.fulfill({status:500,headers:H,contentType:'application/json',body:'{}'});
   if(mode==='lent')await new Promise(x=>setTimeout(x,900));
   return r.fulfill({status:200,headers:H,contentType:'text/event-stream',body:ev(pcm.subarray(0,20001))+ev(pcm.subarray(20001),1)}).catch(()=>{});}};
  await T.open(APP,500);
  await page.evaluate(async L=>{const c=await newCase('Salon',2);curCase=c.id;await DB.putMany('books',[...Array(6)].map((_,i)=>newBook({id:'b'+i,title:'Tout l’œuvre peint et graphique',author:'Léonard de Vinci',year:2011,pages:704,rating:5,descLang99:{l:'fr'},caseId:c.id,row:1,position:i+1,price:175,color:'#223',type:'Beau livre',description:L+' '+i})));await load();renderAll();},LONG);
  const open=async i=>{await page.evaluate(i=>openBook('b'+i),i);await w(900);},st=()=>page.evaluate(()=>{const b=$('#lire367');return {on:b.classList.contains('on'),busy:b.getAttribute('aria-busy'),t:b.textContent,src:NAT380.src.size};}),tap=()=>o.ctxOpts?page.tap('#lire367'):page.click('#lire367');
  const fini=()=>page.waitForFunction(()=>!VOIX367.id,null,{timeout:6000});
  // 1. Bouton
  await open(0);
  const G=await page.evaluate(()=>{const b=$('#lire367').getBoundingClientRect(),i=$('#lire367 i').getBoundingClientRect(),d=$('#drawer .det-top .desc').getBoundingClientRect(),p=$('#lire367').previousElementSibling.getBoundingClientRect(),s=$('#lire367 span').getBoundingClientRect();
   return {hit:[b.width,b.height],vu:i.width,dedans:b.top>=d.top-1&&b.right<=d.right+1&&b.left>d.left+d.width*.5,ecart:Math.round(d.top-p.bottom),mot:s.width,svg:!!$('#lire367 svg'),emoji:/\p{Extended_Pictographic}/u.test($('#lire367').textContent)};});
  ok(G.hit[0]>=44&&G.hit[1]>=44&&G.vu<=32&&G.dedans&&G.ecart<=14&&G.mot<=2&&G.svg&&!G.emoji,'petit haut-parleur au trait dans le coin du résumé, 44 px à toucher, aucune ligne en plus',JSON.stringify(G));
  if(OUT)await page.screenshot({path:`${OUT}_${W}_fiche.png`});
  // 2. Voix naturelle
  mode='lent';await tap();await w(250);let s=await st();ok(s.on&&s.busy==='true'&&!s.src,'attente visible',JSON.stringify(s));
  await page.waitForFunction(()=>NAT380.src.size>0);s=await st();ok(s.on&&s.busy!=='true'&&/Arrêter/.test(s.t),'lecture en cours : bouton « Arrêter »',JSON.stringify(s));if(OUT)await page.screenshot({path:`${OUT}_${W}_lecture.png`});
  await fini();const q=Q[0];ok(Q.length===1&&/gemini-3\.8-flash-tts:streamGenerateContent/.test(q.p)&&/alt=sse/.test(q.s)&&q.b.contents[0].parts[0].text===LONG+' 0'&&q.b.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName==='Sulafat'&&!q.b.systemInstruction,'texte exact envoyé, une seule demande');
  ok(await page.evaluate(()=>!SAID.length&&IA.last.task==='voix'&&IA.last.o===23&&IA.last.c>0),'voix de l’appareil muette, coût compté');
  mode='ko';await tap();await page.waitForFunction(()=>NAT380.src.size>0);await fini();ok(Q.length===1,'réécoute : aucune nouvelle demande');
  const len=await page.evaluate(()=>new Promise(r=>{const q=NAT380.db.transaction('s').objectStore('s').getAll();q.onsuccess=()=>r(q.result.map(x=>x.pcm.byteLength));}));ok(len.length===1&&len[0]===43200,'son gardé en entier',len.join());
  // arrêt pendant l'attente, puis fermeture pendant la lecture
  mode='lent';await open(1);await tap();await w(200);await tap();await w(1200);s=await st();ok(!s.on&&!s.src,'arrêt pendant l’attente : aucun son ensuite');
  mode='ok';await tap();await page.waitForFunction(()=>NAT380.src.size>0);await page.evaluate(()=>closeDrawer());await w(200);ok(await page.evaluate(()=>!NAT380.src.size&&!VOIX367.id&&NAT380.ctx.state!=='running'),'fiche fermée : le son s’arrête');
  // consigne de ton refusée, quota atteint
  mode='style';await open(2);Q.length=0;await tap();await fini();ok(Q.length===2&&!Q[1].b.contents[0].parts[0].speechMetadata,'consigne de ton refusée : reprise sans elle');
  mode='quota';await open(3);Q.length=0;await tap();await fini();ok(Q.length===2&&/lite/.test(Q[1].p),'quota atteint : modèle léger');
  // échec : le toucher suivant prend la voix de l'appareil
  mode='ko';await open(4);await tap();await fini();ok(await page.evaluate(()=>/ne répond pas/.test($('#toast').textContent)&&!SAID.length),'échec dit clairement');
  Q.length=0;await tap();await w(200);ok(await page.evaluate(()=>SAID.length>0&&SAID[0].voice.name==='Thomas')&&!Q.length,'toucher suivant : voix de l’appareil, la moins robotique');await tap();
  // réglage
  await page.evaluate(()=>{closeDrawer();openSettings();});await w(400);await page.evaluate(()=>{const e=$('#pVoix380');e.closest('details').open=true;e.scrollIntoView({block:'center'});});await w(200);
  const opt=await page.evaluate(()=>[...$('#pVoix380').options].map(o=>o.textContent));ok(opt.length===5&&opt.join()===[...opt].sort((a,b)=>a.localeCompare(b)).join(),'choix de la voix, trié A→Z',opt.join(' | '));if(OUT)await page.screenshot({path:`${OUT}_${W}_reglage.png`});
  await page.selectOption('#pVoix380','app');await page.evaluate(()=>closeModal());mode='ok';await open(5);Q.length=0;await page.evaluate(()=>{SAID.length=0;});await tap();await w(200);ok(!Q.length&&await page.evaluate(()=>SAID.length>0),'réglage « Voix de l’appareil » : rien n’est envoyé');await tap();
  await page.evaluate(()=>localStorage.setItem('scanly_voix380','Sulafat'));
  // mineur, sans clé
  ok(await page.evaluate(()=>{localStorage.setItem('scanly_age340','teen');const a=naturelle380();localStorage.setItem('scanly_age340','adult');const k=localStorage.getItem('scanly_key');localStorage.removeItem('scanly_key');const b=naturelle380();localStorage.setItem('scanly_key',k);return !a&&!b&&naturelle380();}),'moins de 18 ans ou sans clé : voix de l’appareil');
  // aide et textes
  ok(await page.evaluate(()=>themes51().flatMap(t=>t.topics).some(p=>(p.v||[]).includes('3.80'))&&!helpCoverage61().some(x=>!x.ok)&&/envoyé à Google Gemini/.test(privacyHTML325(false))),'aide et page Confidentialité à jour');
  if(W==='iPhone'){await page.evaluate(()=>{closeDrawer();MODE337.set('kid');});await open(0);const k=await page.evaluate(()=>{const b=$('#lire367'),r=b.getBoundingClientRect(),d=$('#drawer .det-top .desc').getBoundingClientRect();return b.textContent==='Écoute le résumé'&&r.height>=44&&r.bottom<=d.top&&b.querySelector('span').getBoundingClientRect().width>60;});ok(k,'mode enfant : bouton avec son texte');if(OUT)await page.screenshot({path:`${OUT}_enfant.png`});}
  ok(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 }));
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est bon');process.exit(failures()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
