// V4.29 : icônes de l'en-tête – centrées dans leur bouton et dorées (menu ☰ compris), iPhone couché et debout, iPad, Mac/PC.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const M={isMobile:true,hasTouch:true,deviceScaleFactor:3};
(async()=>{
 for(const [name,opt] of [['iPhone couché',{viewport:{width:852,height:393},ctxOpts:M,safe:{left:59,right:59,top:0,bottom:21}}],['iPhone debout',{viewport:{width:393,height:852},ctxOpts:M}],
   ['iPad',{viewport:{width:1024,height:768},ctxOpts:{...M,deviceScaleFactor:2}}],['PC',{viewport:{width:1500,height:900}}]]){
  const T=await start(opt),{page}=T,ok=(c,l,x)=>check(c,name+' · '+l,x);await T.open(APP,300);
  await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_welcome','1');const c=await newCase('Salon',3);c.theme='printemps';await DB.put('cases',c);
   await DB.putMany('books',Array.from({length:44},(_,i)=>newBook({title:'Livre '+i,author:'A',caseId:c.id,row:i<4?1:2+i%2*(i<8),position:i})));localStorage.setItem('scanly_case',c.id);});
  await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>0);await page.waitForTimeout(900);
  const r=await page.evaluate(()=>{for(const k of ['owner','repo','token'])localStorage.setItem('scanly_gh_'+k,'x');localStorage.setItem('scanly_sync_auto','0');SY.busy=false;SY.err='';SY.dirty=false;syncPill();
   const mid=e=>{const b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2,b.width];};
   const o={ver:VERSION,gold:getComputedStyle(document.documentElement).getPropertyValue('--gold').trim(),b:[]};
   for(const b of document.querySelectorAll('header button.hbtn')){const s=b.querySelector('svg'),B=mid(b);if(!B[2]||!s)continue;const S=mid(s);if(!S[2])continue;
    const seul=![...b.children].some(c=>c!==s&&!c.contains(s)&&c.getBoundingClientRect().width);
    o.b.push({id:b.id,seul,dx:+(S[0]-B[0]).toFixed(2),dy:+(S[1]-B[1]).toFixed(2),c:getComputedStyle(s).color});}
   o.cam=[...document.querySelectorAll('#camBar button')].filter(b=>b.offsetWidth&&b.querySelector('svg')).map(b=>[b.id||b.title,+(mid(b.querySelector('svg'))[1]-mid(b)[1]).toFixed(2)]);
   document.querySelector('#unit').insertAdjacentHTML('beforeend','<div class="decor" id="t429" style="width:104px;height:132px"><i class="frame" style="inset:0"><img src="assets/symbole.png" style="height:60px" alt=""></i></div>'); // le décor réel est tiré au sort
   const f=document.querySelector('#t429 .frame'),fi=f&&f.querySelector('img');o.fr=f?[f.clientWidth/2+f.clientLeft-(fi.offsetLeft+f.clientLeft+fi.offsetWidth/2),f.clientHeight/2-(fi.offsetTop+fi.offsetHeight/2)]:null;
   const m=document.querySelector('#hMenu');document.querySelector('#t429').remove();o.menu=m.offsetWidth?m.innerHTML.slice(0,40):'';return o;});
  console.log(JSON.stringify(r));
  ok(r.ver>='4.29','version',r.ver);
  ok(r.b.some(b=>b.id==='hSync'),'nuage affiché');
  const off=r.b.filter(b=>Math.abs(b.dy)>.75||(b.seul&&Math.abs(b.dx)>.75));ok(!off.length,'icônes centrées dans leur bouton',JSON.stringify(off));
  ok(r.cam.length>=4&&(name==='iPhone debout'||r.cam.every(c=>Math.abs(c[1])<=.75)),'barre du bas : icônes centrées',JSON.stringify(r.cam));
  ok(r.fr&&Math.abs(r.fr[0])<=1.5&&Math.abs(r.fr[1])<=1.5,'cadre photo de l’étagère : logo centré',JSON.stringify(r.fr));
  if(name==='iPhone couché'){ok(r.b.some(b=>b.id==='hMenu'&&b.c==='rgb(212, 175, 124)'),'menu ☰ : icône dorée',r.menu);
   await page.tap('#hMenu');await page.waitForTimeout(200);ok(await page.evaluate(()=>!!document.querySelector('.hmenu .dd button')?.offsetWidth),'le menu s’ouvre');await page.keyboard.press('Escape');}
  if(OUT)await page.screenshot({path:`${OUT}_${name.replace(/ /g,'_')}.png`});
  ok(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 }
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);
})();
