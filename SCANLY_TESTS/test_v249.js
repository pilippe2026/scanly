// V2.49 : « Identifier avec l'IA » sur une tranche fine (tome de série entre deux tomes reconnus).
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const seed=async page=>page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_key','k');localStorage.setItem('scanly_auto84','0');/* V2.84 : la reconnaissance automatique est testée à part */const c=await newCase('Salon',3);
  // photo d'origine : étagère de tranches fines
  const W=1200,H=800,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.fillStyle='#ccc';x.fillRect(0,0,W,H);
  for(let i=0;i<30;i++){x.fillStyle=['#5a3a4a','#2a5a7a','#4a2a3a'][i%3];x.fillRect(100+i*30,150,26,520);x.fillStyle='#e8d070';x.fillRect(108+i*30,300,10,200);}
  const hd=cv.toDataURL('image/jpeg',.9),imp={id:'imp_t49',date:new Date().toISOString(),caseId:c.id,count:3,photos:[hd],hd:[hd]};await DB.put('imports',imp);imports.push(imp);
  const sp=document.createElement('canvas');sp.width=14;sp.height=260;sp.getContext('2d').fillStyle='#5a3a4a';sp.getContext('2d').fillRect(0,0,14,260);
  const q=[[700/W,150/H],[726/W,150/H],[726/W,670/H],[700/W,670/H]];
  const L=[newBook({title:'Les maléfices de la thaumaturge',author:'Arleston',series:'Trolls de Troy',volume:8,publisher:'Soleil',type:'BD',caseId:c.id,row:2,position:26}),
    newBook({title:'',unknown:true,type:'BD',caseId:c.id,row:2,position:27,spineImg:sp.toDataURL('image/jpeg',.9),quad:q,srcRef:{imp:'imp_t49',pi:0},importId:'imp_t49'}),
    newBook({title:'Rock’n Troll Attitude',author:'Arleston',series:'Trolls de Troy',volume:10,publisher:'Soleil',type:'BD',caseId:c.id,row:2,position:28}),
    newBook({title:'',unknown:true,type:'BD',caseId:c.id,row:3,position:1,spineImg:sp.toDataURL('image/jpeg',.9)})];
  await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
const reload=async page=>{await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(1200);};
const run=async(page,row,answer)=>page.evaluate(async([row,answer])=>{const b=books.find(x=>x.unknown&&x.row===row);window._p49=null;
  window.gemini=async parts=>{window._p49=parts;return answer;};openBook(b.id);await new Promise(r=>setTimeout(r,400));
  $('#bIdent').click();for(let i=0;i<60&&!(window._p49&&!$('#bIdent').disabled);i++)await new Promise(r=>setTimeout(r,100));await new Promise(r=>setTimeout(r,200));
  const P=window._p49||[],imgs=P.filter(p=>p.inlineData),dims=[];for(const p of imgs){const im=await srcToImg('data:image/jpeg;base64,'+p.inlineData.data);dims.push([im.naturalWidth,im.naturalHeight]);}
  return {n:imgs.length,dims,txt:(P[0]&&P[0].text)||'',title:$('#eTitle').value,series:$('#eSeries').value,vol:$('#eVol').value,box:$('#ident49')?$('#ident49').innerText:'',btn:$('#bIdent').textContent,g:!!$('#ident49 [data-i49="g"]')};},[row,answer]);
(async()=>{for(const [nom,vp,touch] of [['iPhone',{width:390,height:844},true],['iPad',{width:820,height:1180},true],['Mac',{width:1440,height:900},false],['PC',{width:1280,height:800},false]]){
 console.log(` Écran ${nom} ${vp.width}×${vp.height}`);
 const T=await start({viewport:vp,ctxOpts:touch?{hasTouch:true,isMobile:true}:{}});const {page}=T;await T.open(APP,300);await seed(page);await reload(page);
 // A. réponse inventée (comme sur la capture) : non appliquée, proposition d'après les voisins
 const a=await run(page,2,{lu:'',titre:'Terre de Fureur',auteur:'David Gemmell',serie:'Jon Shannow',tome:2,editeur:'Mnémos',type:'Roman',confiance:.85});
 check(a.n===3&&a.dims[0][0]>=75&&a.dims[1][0]>a.dims[1][1]&&a.dims[2][0]>a.dims[0][0],'IA : tranche agrandie depuis la photo d\'origine, tournée, et vue en contexte',JSON.stringify(a.dims));
 check(/Trolls de Troy/.test(a.txt)&&/ENCADRÉE EN ROUGE/.test(a.txt)&&/N'invente rien/.test(a.txt),'les voisins identifiés sont donnés en indice');
 check(a.title===''&&a.series===''&&/Terre de Fureur/.test(a.box)&&a.g,'proposition incohérente (« Terre de Fureur ») non appliquée, choix proposé',JSON.stringify({t:a.title,box:a.box}));
 check(/Trolls de Troy – tome 9/.test(a.box),'tome manquant déduit des voisins : Trolls de Troy tome 9',a.box);
 const g=await page.evaluate(async()=>{$('#ident49 [data-i49="g"]').click();await new Promise(r=>setTimeout(r,200));return {t:$('#eTitle').value,s:$('#eSeries').value,v:$('#eVol').value,a:$('#eAuthor').value,p:$('#ePub').value,box:!!$('#ident49')};});
 check(g.s==='Trolls de Troy'&&g.v==='9'&&g.a==='Arleston'&&g.p==='Soleil'&&!g.box,'« Utiliser » : série, tome 9, auteur et éditeur pré-remplis',JSON.stringify(g));
 // B. lecture réelle cohérente : appliquée directement
 const b=await run(page,2,{lu:'TROLLS DE TROY 9 ARLESTON MOURIER',titre:'Les Prisonnières du Darshan',auteur:'Arleston, Mourier',serie:'Trolls de Troy',tome:9,editeur:'Soleil',type:'BD',confiance:.9});
 check(b.title==='Les Prisonnières du Darshan'&&b.vol==='9'&&/90 %/.test(b.btn)&&/TROLLS DE TROY 9/.test(b.box),'lecture cohérente : champs remplis, texte lu affiché',JSON.stringify({t:b.title,btn:b.btn,box:b.box}));
 // C. sans photo d'origine ni voisins : vignette agrandie seulement ; illisible -> message
 const c=await run(page,3,{lu:'',titre:null,confiance:0});
 check(c.n===2&&c.dims[0][0]>=75&&c.title===''&&/ne parvient pas/.test(c.box),'sans photo d\'origine : vignette agrandie, illisible signalé',JSON.stringify({n:c.n,d:c.dims,box:c.box}));
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();}
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);})();
