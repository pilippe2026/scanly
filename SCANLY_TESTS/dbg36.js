const {start}=require('./harness');const fs=require('fs');const APP=process.argv[2];
(async()=>{const T=await start({viewport:{width:800,height:800}});const {page}=T;await T.open(APP,600);
const src=fs.readFileSync('test_level36.js','utf8').match(/window\.shelf36=[\s\S]*?return c;\};/)[0];
await page.evaluate(src);
const r=await page.evaluate(async()=>{let code=measureLevel36.toString().replace("let roll = vRoll;","window.__dbg={vRoll,hm,P:P.map(p=>[Math.round(p.x),+(Math.atan(p.t)*180/Math.PI).toFixed(2)])};let roll = vRoll;");eval('window.m2='+code);
 const c=levelCanvas36(shelf36(),5,0);const img=await srcToImg(c.toDataURL('image/jpeg',.92));m2(img);return window.__dbg;});
console.log(JSON.stringify(r));await T.close();})();
