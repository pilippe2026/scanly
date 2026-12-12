const {start}=require('./harness');const APP=process.argv[2];
(async()=>{const T=await start({viewport:{width:800,height:800}});const {page}=T;await T.open(APP,600);
const r=await page.evaluate(async()=>{const out={};for(const deg of [5,10]){const W=1600,H=1100,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);
 x.translate(W/2,H/2);x.rotate(deg*Math.PI/180);x.fillStyle='#000';for(let i=-30;i<30;i++)x.fillRect(i*40,-1200,14,2400);
 const img=await srcToImg(c.toDataURL('image/png'));out[deg]=measureLevel36(img).roll;
 const g=levelCanvas36((()=>{const c2=document.createElement('canvas');c2.width=W;c2.height=H;const y=c2.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,W,H);y.fillStyle='#000';for(let i=0;i<40;i++)y.fillRect(i*40,0,14,H);return c2;})(),deg,0);
 out['gen'+deg]=measureLevel36(await srcToImg(g.toDataURL('image/png'))).roll;}return out;});
console.log(JSON.stringify(r));await T.close();})();
