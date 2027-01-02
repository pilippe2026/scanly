// V5.07 : sur Mac et PC, glisser SUR le livre agrandi le fait tourner (le navigateur emportait l'image de couverture,
// et la fenêtre « Scanner des tranches » s'ouvrait avec elle). Une image de LibraID n'est jamais prise pour une photo à importer.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
(async()=>{
 const T=await start({viewport:{width:1440,height:860}});const {page}=T,w=ms=>page.waitForTimeout(ms);await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');const c=await newCase('Salon',3);localStorage.setItem('scanly_case',c.id);
  const im=t=>{const v=document.createElement('canvas');v.width=300;v.height=450;const g=v.getContext('2d');g.fillStyle=t;g.fillRect(0,0,300,450);return v.toDataURL('image/jpeg');};
  await DB.putMany('books',[newBook({title:'Avec images',author:'A',caseId:c.id,row:1,position:1,cover:im('#a22'),backCover:im('#2a2'),coverManual:true,description:'Un résumé.'}),newBook({title:'Autre',author:'B',caseId:c.id,row:1,position:2,cover:im('#22a'),coverManual:true})]);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>1);await w(1200);
 const scan=()=>page.evaluate(()=>({modal:$('#modal').classList.contains('on'),voile:$('#dropall').classList.contains('on'),photos:typeof shots!=='undefined'?shots.length:0}));
 const rien=s=>!s.modal&&!s.voile&&!s.photos;
 const glisse=async(x,y,dx,dy=0)=>{await page.mouse.move(x,y);await page.mouse.down();for(let i=1;i<=16;i++){await page.mouse.move(x+dx*i/16,y+dy*i/16);await w(8);}await page.mouse.up();await w(250);};
 const ry=()=>page.evaluate(()=>{const o=$('#zoom55.on');return o?[Z56.rx,Z56.ry]:null;});
 await page.evaluate(()=>openBook(books.find(b=>b.backCover).id));await w(1500);
 // le petit livre de la fiche
 const p=await page.evaluate(()=>{const r=$('#b3v').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,$('#b3v .bx').style.transform];});
 await glisse(p[0],p[1],60);check(await page.evaluate(t=>$('#b3v .bx').style.transform!==t,p[2])&&rien(await scan()),'petit livre de la fiche : tourne, rien ne s’ouvre');
 await page.evaluate(()=>openZoom55());await w(400);
 const g=await page.evaluate(()=>{const r=$('#zoom55 .z56-stage').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,h:r.height,l:r.left};});
 // même geste à côté, puis en plusieurs points du livre : même rotation (0,5° par pixel)
 for(const [nom,x,y] of [['à côté du livre',g.l-150,g.y],['au milieu de la couverture',g.x,g.y],['en haut du livre',g.x,g.y-g.h*.35],['en bas du livre',g.x,g.y+g.h*.35]]){
  await page.evaluate(()=>{Z56.rx=4;Z56.ry=28;setT56($('#zoom55'));});await w(50);
  const sur=await page.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e?e.tagName:'';},[x,y]);
  await glisse(x,y,160);const r=await ry(),s=await scan();
  check(r&&Math.abs(r[1]-108)<1&&rien(s),`glisser ${nom} (${sur}) : tourne de tout le geste, aucun scan`,JSON.stringify([r,s]));if(!r||!rien(s))break;}
 await page.evaluate(()=>{const z=$('#zoom55');if(!z.classList.contains('on'))openZoom55();Z56.rx=4;Z56.ry=180;setT56(z);});await w(400);
 await glisse(g.x,g.y,100,60);let r=await ry();check(r&&Math.abs(r[1]-230)<1&&Math.abs(r[0]+17)<1&&rien(await scan()),'dos du livre, geste en biais : tourne dans les deux sens',JSON.stringify(r));
 await page.mouse.click(g.x,g.y);await w(300);check(!(await ry()),'un simple clic sur le livre ramène toujours à la fiche');
 // ailleurs : glisser une image de l'application vers la page ne lance pas l'import
 await page.evaluate(()=>{closeModal();closeDrawer();shots.length=0;setView('cat');});await w(900);
 const c=await page.evaluate(()=>{const i=[...document.querySelectorAll('#v-cat img')].find(i=>i.offsetWidth>30);if(!i)return null;const r=i.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];});
 check(!!c,'catalogue : couverture affichée');if(c){await glisse(c[0],c[1],200,120);check(rien(await scan()),'catalogue : glisser une couverture n’ouvre pas le scan',JSON.stringify(await scan()));}
 // les images à garder (fenêtres de partage) peuvent sortir, sans jamais revenir comme photo
 const m=await page.evaluate(()=>{openModal('<div class="mbody"><img id="essai" style="width:80px;height:80px"></div>');const i=$('#essai'),d=new DataTransfer(),e=new DragEvent('dragstart',{bubbles:true,cancelable:true,dataTransfer:d});i.dispatchEvent(e);
  d.items.add(new File([new Uint8Array(9)],'a.jpg',{type:'image/jpeg'}));closeModal();for(const t of ['dragenter','drop'])document.body.dispatchEvent(new DragEvent(t,{bubbles:true,cancelable:true,dataTransfer:d}));
  return {bloque:e.defaultPrevented,modal:$('#modal').classList.contains('on'),voile:$('#dropall').classList.contains('on')};});
 check(!m.bloque&&!m.modal&&!m.voile,'image d’une fenêtre de partage : peut sortir, jamais importée',JSON.stringify(m));
 // une vraie photo venue de l'ordinateur : toujours importée
 const f=await page.evaluate(async()=>{const v=document.createElement('canvas');v.width=v.height=40;const b=await new Promise(r=>v.toBlob(r,'image/jpeg')),d=new DataTransfer();d.items.add(new File([b],'etagere.jpg',{type:'image/jpeg'}));
  const ev=t=>document.body.dispatchEvent(new DragEvent(t,{bubbles:true,cancelable:true,dataTransfer:d}));ev('dragenter');const voile=$('#dropall').classList.contains('on');ev('drop');await new Promise(r=>setTimeout(r,900));return {voile,modal:$('#modal').classList.contains('on'),n:shots.length};});
 check(f.voile&&f.modal&&f.n===1,'photo déposée depuis l’ordinateur : toujours importée',JSON.stringify(f));
 check(await page.evaluate(()=>helpCoverage61().every(x=>x.ok)&&+VERSION>=5.07),'version et aide');check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
