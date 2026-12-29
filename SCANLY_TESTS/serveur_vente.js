// V4.0 / V4.1 : serveur de l'édition vendue pour les tests (utilisé par test_v400.js et test_v410.js).
const path=require('path'),{pathToFileURL}=require('url');const APP=path.resolve(process.argv[2]||'.'),GEST='gestion-de-test-0123456789';
/* serveur réel (vente/serveur.mjs), avec un rangement en mémoire et un faux Claude */
let N=0;const VRAI=globalThis.fetch,FAUX=new Map();globalThis.fetch=(u,o)=>(FAUX.get(String(u))||[...FAUX].filter(([k])=>k.endsWith('*')&&String(u).startsWith(k.slice(0,-1))).map(x=>x[1])[0]||VRAI)(u,o);
async function serveur(vars={}){
  const M=await import(pathToFileURL(path.join(APP,'vente','serveur.mjs')).href),cl=o=>o==null?o:structuredClone(o);
  const ranger=D=>({get:async k=>cl(D.get(k)),put:async(k,v)=>{D.set(k,cl(v));},delete:async k=>D.delete(k),list:async({prefix})=>new Map([...D].filter(([k])=>k.startsWith(prefix)).map(([k,v])=>[k,cl(v)])),deleteAll:async()=>D.clear()});const D=new Map(),storage=ranger(D);
  const unParUn=obj=>{let file=Promise.resolve();return {fetch:(u,o)=>{const r=file.then(()=>obj.fetch(new Request(u,o)));file=r.catch(()=>{});return r;}};};   // une demande à la fois, comme l'objet durable
  const obj=new M.Comptes({storage}),guichet=unParUn(obj),FAM=new Map(),famille=id=>{if(!FAM.has(id)){const D=new Map(),o=new M.Famille({storage:ranger(D)});FAM.set(id,{D,o,...unParUn(o)});}return FAM.get(id);},env={ANTHROPIC_KEY:'cle-secrete-de-test',GESTION_CODE:GEST,ANTHROPIC_URL:`https://claude${++N}.test/v1/messages`,ASSETS:{fetch:async()=>new Response('app')},
    COMPTES:{idFromName:()=>'x',get:()=>guichet},FAMILLES:{idFromName:n=>n,get:famille},...vars};
  const S={M,D,FAM,env,recu:[],rep:()=>({status:200,body:{content:[{type:'text',text:'OK'}],stop_reason:'end_turn',usage:{input_tokens:1000,output_tokens:1000}}})};
  FAUX.set(env.ANTHROPIC_URL,async(u,o)=>{S.recu.push({h:o.headers,b:JSON.parse(o.body)});const r=await S.rep();return new Response(JSON.stringify(r.body),{status:r.status});});
  S.brut=(p,{method='POST',h={},b}={})=>M.default.fetch(new Request('https://vente.test'+p,{method,headers:h,...(method==='POST'||method==='PATCH'?{body:b==null?'{}':typeof b==='string'?b:JSON.stringify(b)}:{})}),env,{waitUntil(){}});
  const J=async r=>({s:r.status,d:await r.json().catch(()=>({}))});
  S.ges=async(op,b,h)=>J(await S.brut('/ia/gestion/'+op,{h:{'x-scanibook-gestion':GEST,...h},b}));
  S.ia=async(code,b,h)=>J(await S.brut('/ia/anthropic/v1/messages',{h:{'x-scanibook-relais':code,...h},b:b||{model:'claude-haiku-5-5',max_tokens:500,messages:[{role:'user',content:'Bonjour'}]}}));
  S.fam=async(id,passe,reste='',method='GET',b,h)=>J(await S.brut('/ia/famille/'+id+reste,{method,b,h:{authorization:'Bearer '+passe,...h}}));   // V4.64
  S.compte=async code=>J(await S.brut('/ia/compte',{h:{'x-scanibook-relais':code}}));
  return S;
}
module.exports={serveur,GEST,FAUX};
