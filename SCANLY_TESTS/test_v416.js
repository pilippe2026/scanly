// V4.16 : Paramètres – une icône dorée au trait par thème (plus d'emoji), clair et sombre, iPhone et PC.
const {start,check,failures}=require('./harness');const APP=process.argv[2],OUT=process.argv[3]||'';
(async()=>{
 for(const [name,opt] of [['iPhone',{viewport:{width:390,height:844},ctxOpts:{isMobile:true,hasTouch:true,deviceScaleFactor:2}}],['PC',{viewport:{width:1440,height:900}}]]){
  console.log('— '+name);const T=await start(opt);const {page}=T;await T.open(APP,800);
  check(await page.evaluate(()=>+VERSION>=4.16),'version ≥ 4.16');
  for(const m of ['light','dark']){
   const r=await page.evaluate(async m=>{MODE29.set(m);openSettings();await new Promise(r=>setTimeout(r,600));
    const L=$$('#mbox details.sec97 .i97'),gold=['--gold','--gold2'].map(v=>{const s=document.createElement('span');s.style.color=`var(${v})`;$('#mbox .mbody').appendChild(s);const c=getComputedStyle(s).color;s.remove();return c;});
    return {n:L.length,themes:$$('#mbox details.sec97').length,txt:L.map(e=>e.textContent.trim()).join(''),
     svg:L.every(e=>{const s=e.querySelector('svg.ico'),c=s&&getComputedStyle(s);return s&&s.children.length&&c.width==='21px'&&c.height==='21px';}),
     gold:L.every(e=>gold.includes(getComputedStyle(e.querySelector('svg')).stroke)),uniq:new Set(L.map(e=>e.innerHTML)).size};},m);
   check(r.n===12&&r.themes===12&&r.svg&&r.uniq===12,m+' : 12 thèmes, 12 dessins différents de 21 px',JSON.stringify(r));
   check(r.txt==='','aucun emoji ni caractère');check(r.gold,'trait doré');
   if(OUT)await page.screenshot({path:`${OUT}_${name}_${m}.png`});
  }
  check(await page.evaluate(()=>themes51().some(t=>(t.topics||[]).some(p=>p.k97&&p.v.includes('4.16')&&p.steps.length===3))),'aide à jour');
  check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));await T.close();
 }
 console.log(failures()?`\n${failures()} échec(s)`:'\nTout est vert');process.exit(failures()?1:0);
})();
