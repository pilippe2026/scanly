const {start}=require('./harness');(async()=>{const T=await start({viewport:{width:393,height:793},ctxOpts:{hasTouch:true,isMobile:true}});const {page}=T;await T.open(process.argv[2],1500);
const r=await page.evaluate(()=>{document.documentElement.style.setProperty('--gap31','59px');const t=$('#tabs29').getBoundingClientRect(),m=$('main').getBoundingClientRect();return {tabTop:t.top,tabBottom:t.bottom,mainBottom:m.bottom};});
console.log(JSON.stringify(r),T.errors.join('|')||'no errors');await T.close();})();
