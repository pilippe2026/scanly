// Harness: serves an app folder at https://scanly.test/ by request interception (no server, no network).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
// V3.49 : l'application charge js/scanibook.js, fabriqué à partir des sources js/ : on le refait d'abord s'il est périmé
// (sinon un test verrait l'ancien code). Dossier = 1er argument du test (comme partout dans SCANLY_TESTS).
let regroupe=null;const regrouper=()=>regroupe||(regroupe=(async()=>{const app=process.argv[2],R=app&&path.join(path.resolve(app),'outils','regrouper.js');
  if(R&&fs.existsSync(R))await require(R).assurer();})());
async function start({viewport={width:1280,height:900},ctxOpts={},tuto=false,safe=null,age=false,bars=false,accord=false}={}){
  await regrouper();
  const br=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});const ctx=await br.newContext({viewport,...ctxOpts});
  if(!tuto)await ctx.addInitScript(()=>{try{if(!localStorage.getItem('scanly_tuto41'))localStorage.setItem('scanly_tuto41','off');}catch(e){}}); // V2.41 : le guide ne gêne pas les autres tests
  if(!age)await ctx.addInitScript(()=>{try{if(!localStorage.getItem('scanly_age340'))localStorage.setItem('scanly_age340','adult');}catch(e){}}); // V3.40 : la question d'âge ne gêne pas les autres tests
  if(!bars)await ctx.addInitScript(()=>{try{if(!localStorage.getItem('scanly_bars425'))localStorage.setItem('scanly_bars425','on');}catch(e){}}); // V4.25 : boutons de la pièce toujours visibles pour les autres tests
  if(!accord)await ctx.addInitScript(()=>{try{if(!localStorage.getItem('scanly_accord463'))localStorage.setItem('scanly_accord463','{"gemini":"2026-01-01","claude":"2026-01-01"}');}catch(e){}}); // V4.63 : l'accord pour l'IA ne gêne pas les autres tests
  if(process.env.NODS)await ctx.addInitScript(()=>{delete window.DecompressionStream;});
  const st={root:null,github:null};
  await ctx.route('**/*',async r=>{const u=new URL(r.request().url());
    if(u.host==='scanly.test'){const f=path.join(st.root,decodeURIComponent(u.pathname.slice(1))||'index.html');
      if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});
      let body=fs.readFileSync(f);if(safe&&/\.(css|js|html)$/.test(f))body=body.toString().replace(/env\(safe-area-inset-(top|bottom|left|right)\)/g,(m,k)=>(safe[k]||0)+'px'); // V2.54 : simule l'encoche iPhone (Chromium renvoie 0)
      return r.fulfill({status:200,body,contentType:MIME[path.extname(f)]||'application/octet-stream',headers:{'cache-control':'no-store'}});}
    if(u.host==='api.github.com'&&st.github)return st.github(r);
    if(st.mock&&st.mock[u.host])return st.mock[u.host](r,u);
    return r.abort();});
  const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.accept());
  return {br,ctx,page,errors,st,
    async open(root,wait=2500){st.root=root;await page.goto('https://scanly.test/');await page.waitForFunction(()=>typeof books!=='undefined'&&DB.db,null,{timeout:20000});await page.waitForTimeout(wait);},
    close:()=>br.close()};
}
let fails=0;const check=(ok,label,extra)=>{console.log((ok?'  ✔ ':'  ✘ ')+label+(extra!==undefined?' — '+extra:''));if(!ok)fails++;};
module.exports={start,check,failures:()=>fails};
