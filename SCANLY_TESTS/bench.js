const {start}=require('./harness');const fs=require('fs');
const FIX=fs.readFileSync('test_storage.js','utf8').match(/const FIX=(async\(\)=>\{[\s\S]*?return \{exp,photo:await sha\(photo\)\};\})/)[1];
(async()=>{for(const root of process.argv.slice(2)){const T=await start();await T.open(root);
 const u=await T.page.evaluate(`(async()=>{await (${FIX})();for(let i=0;i<3;i++)await safetyPoint18('p'+i,false);if(window.gcImgs26)await gcImgs26();return (await navigator.storage.estimate()).usage;})()`);
 console.log(root.split('/').pop(),Math.round(u/1024),'Ko');await T.close();}})();
