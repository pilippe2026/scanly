// V3.81 : en-tête et messages lisibles en mode sombre + contraste élevé ; livres loin de l'écran masqués sans jamais manquer à l'écran ;
// déplacement au doigt sans recalcul de la mise en page.
const {start,check,failures}=require('./harness');const APP=process.argv[2];
const IP={viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2,colorScheme:'dark',userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}};
(async()=>{const T=await start(IP);const {page}=T;await T.open(APP,300);const w=ms=>page.waitForTimeout(ms);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_a2hs','1');localStorage.setItem('scanly_hc336','on');localStorage.setItem('scanly_mode29','dark');
  const c=await newCase('Salon',5),c2=await newCase('Bureau',2),L=[];for(let i=0;i<400;i++)L.push(newBook({title:'Livre '+i,caseId:c.id,row:1+Math.floor(i/80),position:i,wU:24}));for(let i=0;i<6;i++)L.push(newBook({title:'B '+i,caseId:c2.id,row:1,position:i,wU:24}));
  await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>books.length>=406&&document.querySelectorAll('#unit .book').length>=400);await w(1200);
 check(await page.evaluate(()=>+VERSION.replace(/^3\./,'3.')>=3.81),'version ≥ 3.81');
 const contrast=sel=>page.evaluate(sel=>{const e=document.querySelector(sel),P=c=>c.match(/[\d.]+/g).map(Number),L=c=>{const [r,g,b]=P(c).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*b;};const s=getComputedStyle(e),a=L(s.color),b=L(s.backgroundColor);return +((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(1);},sel);
 for(const hc of ['on','off'])for(const mode of ['dark','light']){await page.evaluate(([h,m])=>{document.documentElement.classList.toggle('hc336',h==='on');document.documentElement.dataset.mode29=m;toast('Message d’essai',300);},[hc,mode]);
  const a=await contrast('header'),b=await contrast('.toast');check(a>=7&&b>=7,`en-tête et messages lisibles — ${mode}, contraste ${hc}`,a+' / '+b);}
 await page.evaluate(()=>{document.documentElement.classList.add('hc336');document.documentElement.dataset.mode29='dark';});
 const nav=await page.evaluate(()=>getComputedStyle(document.querySelector('main')).getPropertyValue('--navy').trim());check(nav==='#fff','contraste élevé sombre : les textes des vues restent blancs',nav);
 // aucun livre à l'écran ne doit être masqué
 const st=()=>page.evaluate(()=>{const V=VP.getBoundingClientRect(),L=[...document.querySelectorAll('#unit .book')];let on=0,miss=0,far=0;for(const e of L){const r=e.getBoundingClientRect(),f=getComputedStyle(e).visibility==='hidden';if(f)far++;if(r.right>V.left&&r.left<V.right&&r.bottom>V.top&&r.top<V.bottom){on++;if(f)miss++;}}return {on,miss,far,n:L.length};});
 const ok=async(lbl,min)=>{const s=await st();check(s.on>0&&s.miss===0&&s.far>=min,lbl,JSON.stringify(s));};
 await page.evaluate(()=>{VIEW.z=3.4;applyView();});await w(700);await ok('zoom 340 % : livres à l’écran visibles, les autres masqués',100);
 const c=await page.context().newCDPSession(page);await c.send('Performance.enable');const lay=async()=>(await c.send('Performance.getMetrics')).metrics.find(m=>m.name==='LayoutCount').value;
 const tp=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
 const drag=async(x0,y0,dx,dy,n)=>{await tp('touchStart',[{x:x0,y:y0}]);let miss=0;const l0=await lay();for(let i=1;i<=n;i++)await tp('touchMove',[{x:x0+dx*i/n,y:y0+dy*i/n}]);const l=await lay()-l0;await w(40);miss=(await st()).miss;await tp('touchEnd',[]);return {l,miss};};
 const p0=await page.evaluate(()=>[VIEW.px,VIEW.py]);const d=await drag(350,500,-300,0,30);const p1=await page.evaluate(()=>[VIEW.px,VIEW.py]);
 check(Math.abs(p1[0]-p0[0]+300)<2,'la pièce suit le doigt',JSON.stringify([p0,p1]));check(d.l<=2,'30 mouvements : mise en page non recalculée',d.l);
 let miss=0;for(let i=0;i<4;i++)miss+=(await drag(350,400+i*10,-320,i%2?-160:160,8)).miss;for(let i=0;i<4;i++)miss+=(await drag(30,400,330,0,4)).miss;
 check(miss===0,'8 grands déplacements : aucun trou à l’écran',miss);await w(700);await ok('après le geste',100);
 const z0=await page.evaluate(()=>VIEW.z);await tp('touchStart',[{x:150,y:450},{x:250,y:450}]);for(let i=1;i<=10;i++)await tp('touchMove',[{x:150+i*4,y:450},{x:250-i*4,y:450}]);await w(60);const z1=await page.evaluate(()=>VIEW.z);await tp('touchEnd',[]);
 check(Math.abs(z1/z0-.2)<.03,'pincement : le zoom suit les doigts',(z1/z0).toFixed(2)+' attendu 0,20');await ok('après le pincement',0);
 for(const v of ['left','right']){await page.evaluate(v=>{VIEW.z=3;applyView();CAM.view=v;$('#scene').style.transition='none';applyCam();},v);await w(600);await ok('3D '+v,100);}
 await page.evaluate(()=>{CAM.view='front';applyCam();applyView('all');});await w(300);await ok('Tout voir',0);
 await page.evaluate(()=>{VIEW.z=3.4;applyView();});await w(400);await page.evaluate(()=>{const e=document.querySelector('#unit .book.far381');zoomBook(e.dataset.id);});await w(400);await ok('aller à un livre éloigné',200);
 await page.evaluate(()=>{curCase=ALL;renderRoom(true);});await w(500);const all=await page.evaluate(()=>document.querySelectorAll('.far381').length);check(all===0,'vue d’ensemble : rien de masqué',all);
 check(T.errors.length===0,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 const P=await start({viewport:{width:1440,height:900}});await P.open(APP,500);await P.page.evaluate(async()=>{const c=await newCase('Salon',3);const L=[];for(let i=0;i<60;i++)L.push(newBook({title:'L '+i,caseId:c.id,row:1+i%3,position:i}));await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
 await P.page.reload();await P.page.waitForFunction(()=>document.querySelectorAll('#unit .book').length>=60);await P.page.waitForTimeout(900);await P.page.evaluate(()=>{VIEW.z=2.5;applyView();});await P.page.waitForTimeout(300);
 const a=await P.page.evaluate(()=>VIEW.px);await P.page.evaluate(()=>{const o=(t,x)=>new MouseEvent(t,{bubbles:true,cancelable:true,button:0,clientX:x,clientY:400});VP.dispatchEvent(o('mousedown',700));window.dispatchEvent(o('mousemove',760));});await P.page.waitForTimeout(80);
 const b=await P.page.evaluate(()=>{window.dispatchEvent(new MouseEvent('mouseup',{bubbles:true}));return VIEW.px;});check(Math.abs(b-a-60)<2,'PC : glisser à la souris',(b-a).toFixed(0));
 check(P.errors.length===0,'PC : aucune erreur JavaScript',P.errors.join(' | '));await P.close();
 console.log(failures()?`✘ ${failures()} échec(s)`:'✔ tout est bon');process.exit(failures()?1:0);})();
