// V3.10 : socle — la carte du code est à jour, chaque version est couverte par l'aide, version >= 3.10.
const {start,check,failures}=require('./harness');const {execFileSync}=require('child_process');const fs=require('fs'),path=require('path');
const APP=path.resolve(process.argv[2]);
(async()=>{
 const before=fs.readFileSync(path.join(APP,'CARTE_DU_CODE.md'),'utf8');const tmp=fs.mkdtempSync('/tmp/carte');
 fs.cpSync(path.join(APP,'js'),path.join(tmp,'js'),{recursive:true});fs.mkdirSync(path.join(tmp,'outils'));fs.copyFileSync(path.join(APP,'outils/carte_du_code.js'),path.join(tmp,'outils/carte_du_code.js'));
 execFileSync(process.execPath,[path.join(tmp,'outils/carte_du_code.js')]);
 check(fs.readFileSync(path.join(tmp,'CARTE_DU_CODE.md'),'utf8')===before,'CARTE_DU_CODE.md à jour (node outils/carte_du_code.js)');
 const T=await start();await T.open(APP,500);const {page}=T;
 check(await page.evaluate(()=>VERSION)>='3.10','version 3.10');
 const cov=await page.evaluate(()=>helpCoverage61().filter(x=>!x.ok).map(x=>x.v));check(!cov.length,'chaque version est couverte par l’aide',cov.join());
 check(!T.errors.length,'aucune erreur JavaScript',T.errors.join(' | '));
 await T.close();console.log(failures()?`\n${failures()} échec(s)`:'\nV3.10 : tout est OK');process.exit(failures()?1:0);
})();
