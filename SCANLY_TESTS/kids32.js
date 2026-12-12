const {start}=require('./harness');const APP=process.argv[2];
(async()=>{const T=await start({viewport:{width:390,height:844},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;await T.open(APP,1200);
console.log(JSON.stringify(await page.evaluate(()=>[...document.body.children].map(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();return [e.tagName+(e.id?'#'+e.id:'')+(e.className&&typeof e.className=='string'?'.'+e.className.split(' ').join('.'):''),c.position,c.display,Math.round(r.top),Math.round(r.height)]}).filter(x=>x[2]!=='none'&&!/fixed|absolute/.test(x[1]))),null,0));
await T.close();})();
