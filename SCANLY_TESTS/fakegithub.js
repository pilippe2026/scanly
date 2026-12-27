// Minimal in-memory imitation of the GitHub git-data API used by SCANLY's sync.
const crypto=require('crypto');
module.exports=function(){const objs=new Map();let ref=null;const id=()=>crypto.randomBytes(20).toString('hex');
 const tree0=id();objs.set(tree0,{tree:[]});
 const h=async r=>{const req=r.request(),u=new URL(req.url()),m=req.method(),p=u.pathname.replace(/^\/repos\/[^/]+\/[^/]+/,'');const body=req.postData()?JSON.parse(req.postData()):null;
  const ok=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});
  if(p===''&&m==='GET')return ok({default_branch:'main',private:true});
  if(p==='/git/ref/heads/main')return ref?ok({object:{sha:ref}}):ok({message:'Git Repository is empty.'},409);
  if(p.startsWith('/git/commits/')&&m==='GET')return ok(objs.get(p.split('/').pop()));
  if(p.startsWith('/git/trees/')&&m==='GET'){const t=objs.get(p.split('/').pop().split('?')[0]);if(!t)return ok({message:'Not Found'},404);return ok({tree:t.tree.map(e=>({...e,size:String(objs.get(e.sha)||'').length}))});}
  if(p.startsWith('/git/blobs/')&&m==='GET'){const b=objs.get(p.split('/').pop());return ok({content:Buffer.from(b,'utf8').toString('base64'),encoding:'base64'});}
  if(p==='/git/blobs'&&m==='POST'){const s=id();objs.set(s,body.encoding==='base64'?Buffer.from(body.content,'base64').toString('utf8'):body.content);return ok({sha:s},201);}
  if(p==='/git/trees'&&m==='POST'){const base=objs.get(body.base_tree)||{tree:[]};const map=new Map(base.tree.map(e=>[e.path,e]));if(body.tree.some(e=>e.sha===null&&!map.has(e.path)))return ok({message:'GitRPC::BadObjectState'},422);body.tree.forEach(e=>{if(e.content!==undefined){const b=id();objs.set(b,e.content);e.sha=b;delete e.content;}});body.tree.forEach(e=>e.sha===null?map.delete(e.path):map.set(e.path,e));const s=id();objs.set(s,{tree:[...map.values()]});return ok({sha:s},201);}
  if(p==='/git/commits'&&m==='POST'){const s=id();objs.set(s,{message:body.message,tree:{sha:body.tree},committer:{date:new Date().toISOString()}});return ok({sha:s},201);}
  if(p==='/git/refs/heads/main'&&m==='PATCH'){ref=body.sha;return ok({object:{sha:ref}});}
  if(p.startsWith('/contents/')&&m==='PUT'){const b=id();objs.set(b,Buffer.from(body.content,'base64').toString('utf8'));const t=id();objs.set(t,{tree:[{path:p.slice(10),sha:b,type:'blob',mode:'100644'}]});const c=id();objs.set(c,{message:body.message,tree:{sha:t},committer:{date:new Date().toISOString()}});ref=c;return ok({commit:{sha:c}},201);}
  return ok({message:'not mocked '+m+' '+p},404);};
 h.reset=()=>{ref=null;};return h;};
