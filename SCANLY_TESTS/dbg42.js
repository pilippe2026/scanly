const {start}=require('./harness');
(async()=>{for(const [vp,t] of [[{width:390,height:844},true],[{width:1280,height:900},false]]){const T=await start({viewport:vp,ctxOpts:t?{hasTouch:true,isMobile:true}:{}});const {page}=T;await T.open(process.argv[2],800);
const r=await page.evaluate(async()=>{localStorage.setItem('scanly_key','k');let sent=null;const g=gemini;gemini=async(parts,o)=>{sent={q:parts[0].text,sys:o.system.length};return 'Réponse test.\nSCANLY_IDS: x';};
const out={};try{openAI();await new Promise(r=>setTimeout(r,400));const d=document.querySelector('#drawer');out.drawer=d&&d.classList.contains('on');out.rect=JSON.stringify(d.getBoundingClientRect());
$('#aiQ').value='Bonjour';$('#aiSend').click();await new Promise(r=>setTimeout(r,500));out.chat=$('#chat').innerText.slice(-120);out.sent=sent;}catch(e){out.err=e.message;}gemini=g;return out;});
console.log(vp.width,JSON.stringify(r),T.errors.join('|'));await T.close();}})();
