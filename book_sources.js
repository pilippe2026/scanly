/* SCANIBOOK V2.16: cached bibliographic requests and conservative BnF supplement. V2.69: options.extra (ex. &key=…) ajouté à l’URL au moment de l’appel seulement, jamais dans le cache. */
(function(){
'use strict';
const KEY='scanly_biblio_cache_v1',TTL=30*86400000,NEG=86400000,MAX=150;
let cache={};try{cache=JSON.parse(localStorage.getItem(KEY)||'{}');}catch(e){}
const pending=new Map(),failures=new Map();let lastOL=0;
/* V3.71 : Open Library, une demande toutes les 1,1 s ; la plus récente passe d'abord (le livre que l'utilisateur regarde n'attend plus la file du fond) */
const olWait=[];let olBusy=false;
async function olNext(){if(olBusy)return;olBusy=true;try{while(olWait.length){const wait=Math.max(0,1100-(Date.now()-lastOL));if(wait)await new Promise(r=>setTimeout(r,wait));const j=olWait.pop();lastOL=Date.now();const p=j.run();p.then(j.ok,j.ko);await p.catch(()=>{});}}finally{olBusy=false;}}

/* V5.06 : la BnF refuse (HTTP 429) qui demande trop vite. Vérifier une série entière partait en rafale : refus, et plus aucune couverture trouvée, alors qu'un livre seul
   passait. Désormais un seul guichet pour ses notices et ses images : 2 demandes d'affilée, puis une toutes les 1,5 s ; après un refus, pause puis nouvel essai. */
const debit={pas:1500,rafale:2,pause:8000,test:false,refus:0},BNF=/^https:\/\/catalogue\.bnf\.fr\//,libre=()=>navigator.webdriver&&!debit.test;let jetons=2,tJ=Date.now(),bloc=0,bnfBusy=false;const bnfWait=[];
async function bnfNext(){if(bnfBusy)return;bnfBusy=true;try{while(bnfWait.length){const now=Date.now(),pas=now-debit.refus<120000?2*debit.pas:debit.pas;jetons=Math.min(debit.rafale,jetons+(now-tJ)/pas);tJ=now;const w=Math.max(bloc-now,jetons<1?(1-jetons)*pas:0);if(w>0){await new Promise(r=>setTimeout(r,Math.min(w,500)));continue;}jetons--;bnfWait.pop()();}}finally{bnfBusy=false;}}
function place(url){return !BNF.test(url)||libre()?Promise.resolve():new Promise(ok=>{bnfWait.push(ok);bnfNext();});}
function refuse(n=0){debit.refus=Date.now();bloc=Date.now()+(libre()?30:debit.pause*(n+1));jetons=0;}
/* un refus de la BnF peut aussi arriver sans code (réponse sans en-têtes CORS : « Failed to fetch ») */
async function bnfRun(url,run){for(let n=0;;n++){await place(url);try{return await run();}catch(e){const lent=e.name==='AbortError';if(e.http!==429&&!lent&&!(e instanceof TypeError)||navigator.onLine===false||n>=(e.http===429?2:1))throw e;if(!lent)refuse(n);if(libre())await new Promise(r=>setTimeout(r,30));}}}
function store(k,value){cache[k]={at:Date.now(),value};const entries=Object.entries(cache).sort((a,b)=>b[1].at-a[1].at).slice(0,MAX);cache=Object.fromEntries(entries);try{localStorage.setItem(KEY,JSON.stringify(cache));}catch(e){cache=Object.fromEntries(entries.slice(0,30));try{localStorage.setItem(KEY,JSON.stringify(cache));}catch(e){}}}
async function request(url,kind='json',options={}){
 const key=kind+':'+url,old=cache[key];if(!options.force&&old&&Date.now()-old.at<((old.value==null||old.value?.totalItems===0||Array.isArray(old.value?.docs)&&!old.value.docs.length||typeof old.value==='object'&&!Object.keys(old.value||{}).length)?NEG:TTL))return old.value;
 if(!options.force&&failures.has(key)&&Date.now()-failures.get(key)<(BNF.test(url)?30000:300000))throw Object.assign(new Error('Service temporairement inaccessible ; réessayer dans quelques minutes'),{passe:true});
 if(pending.has(key))return pending.get(key);
 const task=(async()=>{const run=async()=>{const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),options.ms||(BNF.test(url)?12000:8000)),h332=typeof act332==='function'&&typeof host332==='function'&&host332(url)?act332(host332(url)):null;try{const r=await fetch(url+(options.extra||""),{signal:ctrl.signal});if(!r.ok)throw Object.assign(new Error('HTTP '+r.status),{http:r.status});const value=kind==='json'?await r.json():await r.text();if(!options.sansCache)store(key,value);return value;}finally{clearTimeout(timer);if(h332)h332.end();}};
 if(url.startsWith('https://openlibrary.org/'))return new Promise((ok,ko)=>{olWait.push({run,ok,ko});olNext();});return BNF.test(url)?bnfRun(url,run):run();})();
 pending.set(key,task);try{return await task;}catch(e){failures.set(key,Date.now());throw e;}finally{pending.delete(key);}
}
const clean=s=>String(s||'').replace(/[^0-9X]/gi,'').toUpperCase();
function validISBN(s){s=clean(s);if(s.length===13){let n=0;for(let i=0;i<13;i++)n+=Number(s[i])*(i%2?3:1);return /^\d{13}$/.test(s)&&n%10===0;}if(s.length===10){let n=0;for(let i=0;i<10;i++)n+=(s[i]==='X'?10:Number(s[i]))*(10-i);return /^\d{9}[\dX]$/.test(s)&&n%11===0;}return false;}
function isbn13(s){s=clean(s);if(s.length===10&&validISBN(s)){const a='978'+s.slice(0,9);let n=0;for(let i=0;i<12;i++)n+=Number(a[i])*(i%2?3:1);return a+((10-n%10)%10);}return s;}
/* V4.69 : la BnF classe les livres d'avant 2007 sous leur ISBN à 10 chiffres : on demande toujours les deux formes */
function isbn10(s){s=isbn13(s);if(!/^978\d{10}$/.test(s))return '';const a=s.slice(3,12);let n=0;for(let i=0;i<9;i++)n+=Number(a[i])*(10-i);const c=(11-n%11)%11;return a+(c===10?'X':c);}
const formes=s=>[...new Set([isbn13(s),isbn10(s)])].filter(Boolean);
const children=(el,name)=>Array.from(el.getElementsByTagNameNS('*',name));
function parseXML(text){const xml=new DOMParser().parseFromString(text,'application/xml');if(xml.getElementsByTagName('parsererror').length)throw new Error('Réponse XML BnF invalide');if(children(xml,'diagnostic').length)throw new Error('Requête BnF refusée');
 const records=children(xml,'record').filter(r=>r.hasAttribute('format')||children(r,'datafield').length>0&&!children(r,'recordData').length);
 return records.map(r=>{const fields=children(r,'datafield'),get=(tag,code)=>fields.filter(f=>f.getAttribute('tag')===tag).flatMap(f=>children(f,'subfield').filter(s=>s.getAttribute('code')===code).map(s=>s.textContent.trim()));
 const title=[...get('200','a'),...get('200','h'),...get('200','i')].join(' ').trim(),subtitle=get('200','e').join(' ');
 const names=['700','701'].flatMap(t=>fields.filter(f=>f.getAttribute('tag')===t).map(f=>{const g=c=>children(f,'subfield').filter(s=>s.getAttribute('code')===c).map(s=>s.textContent.trim()).join(' ');return [g('b'),g('a')].filter(Boolean).join(' ');}));
 const ids=get('010','a').map(clean).filter(validISBN),dates=get('210','d').concat(get('214','d')),year=dates.join(' ').match(/\b(1[5-9]\d{2}|20\d{2})\b/),pages=get('215','a').join(' ').match(/(\d+)\s*p\b/i);
 const identifier=r.getAttribute('id')||children(r,'controlfield').filter(f=>f.getAttribute('tag')==='003').map(f=>f.textContent).join('');let url='';const m=identifier.match(/ark:\/12148\/cb[\w]+/);if(m)url='https://catalogue.bnf.fr/'+m[0];
 return {title,subtitle,author:names.join(', '),publisher:get('210','c').concat(get('214','c'))[0]||'',year:year?+year[0]:null,pages:pages?+pages[1]:null,isbn:ids.find(s=>s.length===13)||ids[0]||'',isbns:ids,url,source:'BnF',bd:BD500.test(get('200','f').concat(get('200','g')).join(' ')),audio:sonore(r),ser:serV503(fields),serie:get('461','t')[0]||'',tome:+((get('461','v').concat(get('225','v')).join(' ').match(/\d+/)||[])[0]||0)||null};}).filter(r=>r.title);
}
/* V5.03 : ensembles (461) et collections (225) de la notice : nom, nom du cycle ($i), numéro tel qu'imprimé ($v) */
/* V5.10 : 461 $t répété : le premier est la série, le suivant est l'auteur de la série (« À la recherche de l'esprit renard », « Alix Naudot Guillerm ») */
function serV503(fields){return fields.filter(f=>['461','225'].includes(f.getAttribute('tag'))).map(f=>{const tag=f.getAttribute('tag'),g=c=>children(f,'subfield').filter(s=>s.getAttribute('code')===c).map(s=>s.textContent.trim()).join(' ');const t1=children(f,'subfield').find(s=>s.getAttribute('code')==='t'&&s.textContent.trim());return {tag,name:(tag==='225'?g('a'):t1&&t1.textContent.trim())||g('a'),i:g('i'),v:g('v')};}).filter(s=>s.name);}
/* V5.06 : la notice d'un enregistrement (livre audio, CD) : même titre, même auteur, même tome, mais une autre couverture */
const sonore=r=>/^.{6}[ij]/.test((children(r,'leader')[0]||{}).textContent||'')||children(r,'datafield').some(f=>f.getAttribute('tag')==='200'&&children(f,'subfield').some(s=>s.getAttribute('code')==='b'&&/sonore/i.test(s.textContent)));
const BD500=/\b(dessins?|sc[ée]nario|mise en couleurs?)\b/i;   // V5.00 : mentions d'une bande dessinée dans une notice
function queryURL(b){const q=s=>String(s||'').replace(/["\\]/g,' ').replace(/\s+/g,' ').trim().slice(0,180);const isbn=clean(b.isbn);let query;if(validISBN(isbn))query='bib.isbn any "'+formes(isbn).join(' ')+'"';else{query='bib.title all "'+q(typeof cherche500==='function'?cherche500(b):b.title)+'"';if(!b.author&&b.series&&typeof propre470==='function'&&propre470(b.title,b.series).length)query='bib.title all "'+q(b.title+' '+b.series)+'"';if(b.author)query+=' and bib.author all "'+q(b.author.split(',')[0])+'"';}return 'https://catalogue.bnf.fr/api/SRU?'+new URLSearchParams({version:'1.2',operation:'searchRetrieve',query,recordSchema:'unimarcXchange',maximumRecords:'5'});}
async function lookup(b,options={}){if(!validISBN(b.isbn)&&!String(b.title||'').trim())return [];const L=parseXML(await request(queryURL(b),'text',options));return validISBN(b.isbn)||b.format323==='audio'?L:L.filter(r=>!r.audio);}
function exact(b,r){return validISBN(b.isbn)&&r.isbns.some(i=>isbn13(i)===isbn13(b.isbn));}
function fill(b,r){const changed=[];for(const k of ['title','author','publisher','year','pages','isbn'])if((b[k]==null||b[k]==='')&&r[k]){b[k]=r[k];changed.push(k);}if(changed.length){b.bnfRef={url:r.url,checkedAt:new Date().toISOString(),isbn:r.isbn,fields:changed};if(b.title)b.unknown=false;}return changed;}
async function supplement(b){if(localStorage.getItem('scanly_bnf_auto')==='0'||!validISBN(b.isbn)||b.author&&b.publisher&&b.year&&b.pages)return [];
 try{const rows=await lookup(b),r=rows.find(r=>exact(b,r));return r?fill(b,r):[];}catch(e){console.warn('LibraID BnF:',e.message);return [];}}
/* V5.02 : la notice d'où vient une couverture de la BnF */
async function parArk(ark,options={}){return parseXML(await request('https://catalogue.bnf.fr/api/SRU?'+new URLSearchParams({version:'1.2',operation:'searchRetrieve',query:'bib.persistentid all "'+ark+'"',recordSchema:'unimarcXchange',maximumRecords:'1'}),'text',options));}
window.SCANLY_SOURCES={parArk,place,debit,sonore,serV503,BD500,request,lookup,exact,fill,supplement,parseXML,queryURL,validISBN,isbn13,formes,clear:()=>{cache={};failures.clear();localStorage.removeItem(KEY);}};
})();
