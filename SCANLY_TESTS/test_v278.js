// V2.78 : texte sous le livre de la fiche, bouton « Notice » dans le livre 3D (outils de notice retirés de la fiche), informations regroupées.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
let run=async function(name,opt){
 console.log('— '+name);const touch=!!opt.ctxOpts?.hasTouch;
 const T=await start(opt);const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',2);
  const cv=document.createElement('canvas');cv.width=300;cv.height=450;const g=cv.getContext('2d');g.fillStyle='#c9c2b0';g.fillRect(0,0,300,450);
  await DB.putMany('books',[newBook({title:'Premier livre',author:'A',isbn:'9782401054554',caseId:c.id,row:1,position:1,cover:cv.toDataURL('image/jpeg'),bnfRef:{url:'https://catalogue.bnf.fr/x'}}),
   newBook({title:'Deuxième livre',author:'B',caseId:c.id,row:1,position:2})]);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>1);await page.waitForTimeout(900);
 await page.evaluate(()=>{NAV.list=books.slice().sort((a,b)=>a.position-b.position).map(b=>b.id);openBook(NAV.list[0],false,true);});await page.waitForTimeout(900);
 const f=await page.evaluate(()=>{const v=$('#b3v .bx').getBoundingClientRect(),h=$('#tap78');const r=h&&h.getBoundingClientRect();
  const vis=s=>{const e=$(s);return !!(e&&e.offsetParent);};const N=['#bScanIsbn','#bIsbnUpd','#bGB','#bEdition','#bBnf','#bAI'];
  return {hint:h&&h.textContent,below:r?Math.round(r.top-v.bottom):null,hintVis:vis('#tap78'),
   hidden:N.filter(vis),exists:N.every(s=>$('#dBody '+s)),
   secs:[...$$('#dBody details.fsec20')].filter(d=>d.offsetParent).map(d=>d.dataset.sec+':'+d.querySelector('summary').textContent),
   inSec:Object.fromEntries(['eTitle','eAuthor','eSeries','eIsbn','eType','ePub','ePrice','ePages','eStatus','eRead','eCase','eFmt','eColor'].map(id=>[id,$('#'+id).closest('details').dataset.sec])),
   ref:!!$('#dBody .ref78'),noticeTitle:[...$$('#dBody b')].some(b=>b.offsetParent&&/Compléter ou vérifier/.test(b.textContent))};});
 check(f.hintVis&&/livre pour ses outils/.test(f.hint),'texte sous le livre',f.hint);
 check(f.below!==null&&f.below>-30&&f.below<60,'texte juste sous le livre (écart px)',f.below);
 check(f.exists&&!f.hidden.length&&!f.noticeTitle,'outils de notice retirés de la fiche (gardés invisibles)',JSON.stringify(f.hidden));
 const S=f.secs.map(s=>s.split(':')[0]);
 check(S.filter(s=>s!=='edit78').slice(0,3).join()==='info,reading27,place','ordre des rubriques (V3.12 : « Édition et classement » rangée dans la fiche simple)',f.secs.join(' | '));
 const I=f.inSec;check(I.eTitle==='info'&&I.eIsbn==='info'&&I.eSeries==='info'&&I.eType==='edit78'&&I.ePub==='edit78'&&I.ePrice==='edit78'&&I.eStatus==='reading27'&&I.eRead==='reading27'&&I.eCase==='place'&&I.eFmt==='place','champs dans la bonne rubrique',JSON.stringify(I));
 check(f.ref,'lien Notice BnF gardé');
 if(OUT)await page.screenshot({path:OUT+'/fiche_'+name+'.png'});
 const tap=async(sel)=>{const r=await page.evaluate(s=>{const el=$(s);el.scrollIntoView({block:el.closest('#zoom55')?'nearest':'center'});const e=el.getBoundingClientRect();return {x:e.left+e.width/2,y:e.top+e.height/2};},sel);if(touch)await page.touchscreen.tap(r.x,r.y);else await page.mouse.click(r.x,r.y);await page.waitForTimeout(500);};
 await tap('#b3v');
 const z=await page.evaluate(()=>{const o=$('#zoom55.on');if(!o)return null;const st=o.querySelector('.z56-stage').getBoundingClientRect();
  return {tabs:[...o.querySelectorAll('.z60-tab')].map(t=>t.dataset.grp60),clip:[...o.querySelectorAll('.z60-tab span')].filter(s=>s.scrollWidth>s.clientWidth+1).map(s=>s.textContent),
   stageH:Math.round(st.height),vh:innerHeight,bar:Math.round(o.querySelector('.z60-tabs').getBoundingClientRect().height),over:o.querySelector('.z60-tabs').getBoundingClientRect().right>innerWidth+1};});
 check(z&&z.tabs.join()==='spine,cover,notice','3 boutons Tranche / Couverture / Notice',z&&z.tabs.join());
 check(z&&!z.clip.length&&!z.over,'libellés entiers, rien ne déborde',JSON.stringify(z));
 check(z&&z.bar<=62,'barre pas plus haute (px)',z&&z.bar);
 if(OUT)await page.screenshot({path:OUT+'/zoom_'+name+'.png'});
 await tap('#zoom55 .z60-tab[data-grp60="notice"]');
 const m=await page.evaluate(()=>{const m=$('#zoom55 .z60-menu');return m&&!m.hidden?{t:m.querySelector('.z60-mt').textContent,items:[...m.querySelectorAll('.z60-item')].map(i=>i.dataset.t58+'='+i.textContent.trim())}:null;});
 check(m&&m.items.length>=6&&/notice/i.test(m.t),'menu Notice : 6 outils',m&&m.items.join(' | '));
 if(OUT)await page.screenshot({path:OUT+'/notice_'+name+'.png'});
 await page.evaluate(()=>{window.__ed78=0;editionPicker18=function(b){window.__ed78++;openModal('<div class="dhead"><h3>Édition</h3><button class="x" data-close>×</button></div>','sm');};});
 await tap('#zoom55 .z60-item[data-t58="bEdition"]');await page.waitForTimeout(400);
 const e1=await page.evaluate(()=>({ed:window.__ed78,modal:$('#modal').classList.contains('on'),zoom:Z55.open}));
 check(e1.ed===1&&e1.modal&&!e1.zoom,'Choisir une édition lancé depuis le livre 3D',JSON.stringify(e1));
 await page.evaluate(()=>closeModal());await page.waitForTimeout(1300);
 const e2=await page.evaluate(()=>({zoom:Z55.open,drawer:$('#drawer').classList.contains('on')}));
 check(!e2.zoom&&e2.drawer,'après l’outil de notice : on reste sur la fiche',JSON.stringify(e2));
 await tap('#b3v');await tap('#zoom55 .z60-tab[data-grp60="cover"]');await tap('#zoom55 .z60-item[data-t58="bCoverOpen"]');await page.waitForTimeout(500);
 await page.evaluate(()=>closeModal());await page.waitForTimeout(1300);
 check(await page.evaluate(()=>!Z55.open&&$('#drawer').classList.contains('on')),'outil de couverture : retour à la fiche (V2.91)');
 await page.evaluate(()=>closeZoom55());await page.waitForTimeout(200);
 await page.evaluate(()=>{const t=$('#toast');if(t)t.classList.remove('on');});await tap('#tap78');if(!await page.evaluate(()=>Z55.open)){await page.waitForTimeout(800);await tap('#tap78');}check(await page.evaluate(()=>Z55.open),'toucher le texte ouvre le livre 3D');
 await page.evaluate(()=>closeZoom55());
 await page.evaluate(()=>{$('#eTitle').value='Titre modifié';$('#eStatus').value='Lu';$('#ePrice').value='12.5';$('#eGenre').value='Essai';$('#eRow').value='2';});
 await page.evaluate(()=>$('#bSave').click());await page.waitForTimeout(700);
 const b=await page.evaluate(()=>{const b=books.find(x=>x.title==='Titre modifié');return b&&{s:b.status,p:b.price,g:b.genre,r:b.row,d:!!b.readDate};});
 check(b&&b.s==='Lu'&&b.p===12.5&&b.g==='Essai'&&b.r===2&&b.d,'enregistrement des champs inchangé',JSON.stringify(b));
 const h=await page.evaluate(()=>{const all=themes51().flatMap(t=>t.topics||[]);const p=all.find(x=>x.k78);return p&&{v:p.v,n:p.steps.length};});
 check(h&&h.v.includes('2.78')&&h.n>=3,'sujet d’aide V2.78',JSON.stringify(h));
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
};
(async()=>{
ONLY=process.env.ONLY;const R0=run;run=(n,o)=>!ONLY||ONLY.split(',').includes(n)?R0(n,o):null;
 await run('pc',{viewport:{width:1280,height:900}});
 await run('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:47,bottom:34}});
 await run('iphone_se',{viewport:{width:320,height:568},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2}});
 await run('iphone_couche',{viewport:{width:844,height:390},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{left:47,right:47,bottom:21}});
 await run('ipad',{viewport:{width:820,height:1180},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:24,bottom:20}});
 console.log(failures()?'ÉCHECS : '+failures():'TOUT OK');process.exit(failures()?1:0);
})();
