// V3.03 : Tableau de bord lisible — chaque texte (libellés des graphiques compris) contraste ≥ 4,5:1 en clair et en sombre.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
const MODES=['light','dark'];
async function run(name,opt){
 console.log('— '+name);const T=await start(opt);const {page}=T;
 await T.open(APP,300);
 await page.evaluate(async()=>{localStorage.setItem('scanly_zoomtip29','1');localStorage.setItem('scanly_cov69_offer','x');
  const c=await newCase('Salon',3);const types=['BD','Pratique','Essai','Roman','Jeunesse','Comics','Beau livre'],aut=['Morvan - Buchet','Mr Tan','Collectif','Arleston & Mourier','Shannon Messenger','Molière'];
  const L=[];for(let i=0;i<40;i++)L.push(newBook({id:'b'+i,title:'Livre '+i,author:aut[i%6],type:types[i%7],genre:['Aventure','Humour','Histoire'][i%3],year:1960+i*1.5|0,price:5+i,
   status:i%3?'':'Lu',readDate:i%3?'':(2020+i%6)+'-03-01',loanTo:i===4?'Paul':'',loanDate:i===4?'2026-11-01':'',loanDue:i===4?'2026-11-20':'',caseId:c.id,row:1+(i%3),position:i}));
  await DB.putMany('books',L);localStorage.setItem('scanly_case',c.id);});
 await page.reload();await page.waitForFunction(()=>typeof books!=='undefined'&&books.length>=40,null,{timeout:20000});
 for(const m of MODES){
  await page.evaluate(m=>{MODE29.set(m);setView('dash');},m);await page.waitForTimeout(500);
  const R=await page.evaluate(()=>{
   const P=s=>{const v=(s.match(/[\d.]+/g)||[]).map(Number);return v.length?{r:v[0],g:v[1],b:v[2],a:v.length>3?v[3]:1}:null;};
   const L=c=>{const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4);};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b);};
   const mix=(t,b)=>({r:t.r*t.a+b.r*(1-t.a),g:t.g*t.a+b.g*(1-t.a),b:t.b*t.a+b.b*(1-t.a),a:1});
   const bgOf=el=>{const st=[];for(let e=el;e&&e.nodeType===1;e=e.parentElement){const c=P(getComputedStyle(e).backgroundColor);if(c&&c.a>0){st.push(c);if(c.a>=1)break;}}
    let b={r:255,g:255,b:255,a:1};for(let i=st.length-1;i>=0;i--)b=mix(st[i],b);return b;};
   const out=[];const root=document.querySelector('#v-dash');
   root.querySelectorAll('*').forEach(el=>{const own=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!own)return;
    const r=el.getBoundingClientRect();if(!r.width||!r.height)return;const cs=getComputedStyle(el);if(cs.visibility==='hidden')return;
    const svg=el instanceof SVGElement;let fg=P(svg?cs.fill:cs.color);if(!fg)return;let op=1;for(let e=el;e;e=e.parentElement)op*=+getComputedStyle(e).opacity;fg={...fg,a:fg.a*op};
    const bg=bgOf(el),f=mix(fg,bg),l1=L(f),l2=L(bg),cr=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);
    out.push({t:el.textContent.trim().slice(0,30),tag:el.tagName,cls:el.getAttribute('class')||'',cr:Math.round(cr*10)/10,svg});});
   const bars=[...root.querySelectorAll('svg rect')].map(r=>{const fg=P(getComputedStyle(r).fill),bg=bgOf(r.closest('.dcard'));const l1=L(fg),l2=L(bg);return (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);});
   return {out,minBar:Math.min(...bars)};});
  const bad=R.out.filter(x=>x.cr<4.5),svgT=R.out.filter(x=>x.svg);
  check(svgT.length>=20&&!svgT.filter(x=>x.cr<4.5).length,`${m} : libellés et valeurs des graphiques lisibles (${svgT.length} textes, min ${Math.min(...svgT.map(x=>x.cr))}:1)`,JSON.stringify(svgT.filter(x=>x.cr<4.5).slice(0,6)));
  check(!bad.length,`${m} : tous les textes du tableau de bord ≥ 4,5:1 (${R.out.length} textes)`,JSON.stringify(bad.slice(0,8)));
  check(R.minBar>=1.5,`${m} : barres visibles sur la carte (min ${R.minBar.toFixed(1)}:1)`);
  if(OUT){await page.evaluate(()=>{const h=[...document.querySelectorAll('#v-dash .dcard h3')].find(x=>/Valeur estimée/.test(x.textContent));h&&h.scrollIntoView({block:'start'});});await page.waitForTimeout(300);await page.screenshot({path:OUT+'/tableau_'+m+'_'+name+'.png'});}
 }
 check(await page.evaluate(()=>themes51().flatMap(t=>t.topics).some(p=>/Tableau de bord/.test(p.t)&&(p.v||[]).includes('3.03'))),'aide mise à jour (3.03)');
 check(await page.evaluate(()=>VERSION)>='3.03','version 3.03');
 check(!T.errors.length,'aucune erreur JS',T.errors.join(' | '));
 await T.close();
}
(async()=>{
 const ONLY=process.env.ONLY;const R=(n,o)=>!ONLY||ONLY.split(',').includes(n)?run(n,o):null;
 await R('pc',{viewport:{width:1280,height:900}});
 await R('iphone',{viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true,deviceScaleFactor:2},safe:{top:47,bottom:34}});
 console.log(failures()?'ÉCHECS : '+failures():'TOUT OK');process.exit(failures()?1:0);
})();
