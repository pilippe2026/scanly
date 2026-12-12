const {start}=require('./harness');const APP=process.argv[2],OUT=process.argv[3];
(async()=>{for(const [nm,vp,dsf] of [['iphone',{width:375,height:740},2],['mac',{width:1280,height:860},1]]){
 const T=await start({viewport:vp,ctxOpts:nm==='iphone'?{hasTouch:true,isMobile:true,deviceScaleFactor:dsf}:{deviceScaleFactor:dsf}});const {page}=T;await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',3),d=await newCase('Bureau',3);
  await DB.putMany('books',[newBook({title:'Dune',author:'Frank Herbert',isbn:'9782266320481',publisher:'Pocket',year:2021,caseId:c.id,row:1,position:4,rating:4}),
  newBook({title:'Dune',author:'F. Herbert',isbn:'978-2-266-32048-1',publisher:'Robert Laffont',year:2005,notes:'offert par Paul',caseId:d.id,row:2,position:3}),
  newBook({title:'',unknown:true,caseId:c.id,row:3,position:1}),newBook({title:'Le Horla',author:'Maupassant',caseId:c.id,row:1,position:1,confidence:.5})]);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>3);await page.waitForTimeout(900);
 await page.evaluate(()=>{setView('review');});await page.waitForTimeout(400);
 await page.addStyleTag({content:'.toast,#toast{display:none!important}'});
 await page.evaluate(()=>{$('#v-review .rv72-sec').scrollIntoView();});await page.waitForTimeout(200);
 await page.screenshot({path:OUT+'_'+nm+'.png'});await T.close();}})();
