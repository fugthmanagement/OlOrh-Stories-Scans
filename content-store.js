// Offline content updates: fixed repository, data only, atomically activated in
// their own IndexedDB database. This module never updates executable code or drafts.
import{validManifest}from './reader-scroll-core.js?v=1.17';
export const CONTENT_BASE='https://fugthmanagement.github.io/OlOrh-Stories-Scans/';
export const INDEX_PATH='content-update.json';
const MAX_BYTES=64*1024*1024,MAX_FILE=8*1024*1024,MAX_INDEX=512*1024,MAX_FILES=600;
const textEncoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
const hashPattern=/^[0-9a-f]{64}$/;
export function allowedContentPath(path){
 return typeof path==='string'&&path.length<180&&(/^(?:story-guide|catalog|stories|cheonmah)\.json$/.test(path)||/^adaptation(?:-long)?\/(?:manifest|character-blueprints|chapter[0-9]+(?:\.[0-9]+)?(?:-part[0-9]+|-project|-outline)?)\.json$/.test(path)||/^(?:beginning|worlds_after|constellations_daily_life)\/chap[0-9]+\/arc[0-9]+\.json$/.test(path))
}
export async function digest(value){const bytes=typeof value==='string'?textEncoder.encode(value):value;return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')}
export function canonicalFiles(files){return files.map(x=>[x.path,x.bytes,x.sha256]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0)}
export function parseJSON(text){const data=JSON.parse(text);let seen=0;function check(v,depth){if(!v||typeof v!=='object')return;if(depth>60||++seen>1_200_000)throw Error('Story data is too complex');for(const [k,x] of Object.entries(v)){if(['__proto__','prototype','constructor'].includes(k))throw Error('Unsafe data key');if(k==='src'&&typeof x==='string'&&x&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(x))throw Error('External artwork is not part of the download');check(x,depth+1)}}check(data,0);return data}
export async function validateUpdate(raw){
 if(raw?.schema!==1||raw.project!=='fugthmanagement/OlOrh-Stories-Scans'||!Number.isInteger(raw.sequence)||raw.sequence<1||raw.sequence>1e9||!hashPattern.test(raw.revision||'')||!Array.isArray(raw.files)||!raw.files.length||raw.files.length>MAX_FILES)throw Error('Invalid content release manifest');
 let sum=0,paths=new Set();
 for(const f of raw.files){if(!allowedContentPath(f?.path)||paths.has(f.path)||!Number.isInteger(f.bytes)||f.bytes<2||f.bytes>MAX_FILE||!hashPattern.test(f.sha256||''))throw Error('Invalid content file listing');paths.add(f.path);sum+=f.bytes}
 if(sum>MAX_BYTES||sum!==raw.totalBytes||!paths.has('adaptation-long/manifest.json')||!paths.has('story-guide.json'))throw Error('Incomplete or oversized content release');
 if(await digest(JSON.stringify(canonicalFiles(raw.files)))!==raw.revision)throw Error('Content index checksum mismatch');
 return {schema:1,project:raw.project,sequence:raw.sequence,revision:raw.revision,totalBytes:sum,files:raw.files.map(({path,bytes,sha256})=>({path,bytes,sha256}))}
}
export function ensureNewer(remote,existing){
 if(!existing)return;if(remote.revision===existing.revision)return;
 if(remote.sequence<=existing.sequence)throw Error('Older or conflicting release; previous download kept.')
}
export function validateBundle(manifest,files){
 const rows=new Map(files);if(rows.size!==manifest.files.length||manifest.files.some(f=>!rows.has(f.path)))throw Error('Downloaded files are incomplete');
 const get=path=>{if(!rows.has(path))throw Error('Missing referenced file: '+path);return parseJSON(rows.get(path))};
 const m=validManifest(get('adaptation-long/manifest.json'));
 if(m.story!=='maelstory')throw Error('Unexpected story catalog');
 if(m.characterFile)get('adaptation-long/'+m.characterFile);
 for(const c of m.chapters){
  const novel=get('adaptation-long/'+c.novelFile);
  if(String(novel.chapter)!==String(c.chapter)||!Array.isArray(novel.content)||novel.content.length!==c.paragraphCount||novel.content.some(x=>typeof x!=='string'))throw Error('Novel and chapter index mismatch');
  const manuscript=novel.content.join('\n\n');
  if(c.outlineFile)get('adaptation-long/'+c.outlineFile);
  for(const p of c.parts||[]){const part=get('adaptation-long/'+p.file);
   if(part.version!==1||String(part.chapter)!==String(c.chapter)||part.firstPage!==p.firstPage||part.lastPage!==p.lastPage||!Array.isArray(part.pages)||part.pages.length!==p.pageCount)throw Error('Incomplete storyboard batch');
   for(const page of part.pages){
    if(!Array.isArray(page.panels)||!page.panels.length||page.panels.length>30)throw Error('Incomplete illustration page');
    for(const s of page.sourceSpans||[]){if(!Number.isInteger(s.start)||!Number.isInteger(s.end)||s.start<0||s.end<s.start||manuscript.slice(s.start,s.end)!==s.text)throw Error('Storyboard source passage mismatch')}
    for(const p of page.panels){if(p.sourceKind==='source passage'&&p.sourceText&&manuscript.slice(p.sourceStart,p.sourceEnd)!==p.sourceText)throw Error('Storyboard dialogue source mismatch')}
   }
  }
 }
 const guide=get('story-guide.json');if(guide.story!==m.story||!Array.isArray(guide.chapters)||!Array.isArray(guide.characters)||!Array.isArray(guide.locations))throw Error('Invalid story guide');
 let extra=0;if(rows.has('cheonmah.json')){const p=get('cheonmah.json');if(p.format!=='olorh-visual-story-v1'||p.title!=='Cheon-Mah'||!Array.isArray(p.pages)||!p.pages.length||p.pages.length>60||p.pages.some(x=>!Array.isArray(x.scenes)||!x.scenes.length||x.scenes.length>30))throw Error('Invalid visual story');extra=p.pages.length}
 return {chapters:m.chapters.length+(extra?1:0),pages:m.chapters.reduce((n,c)=>n+(Number(c.pageCount)||0),0)+extra}
}

async function boundedFetch(fetcher,url,cap,signal){
 const response=await fetcher(url,{method:'GET',credentials:'omit',cache:'no-store',redirect:'error',signal});
 if(!response.ok)throw Error('Content request failed ('+response.status+')');
 const type=response.headers?.get?.('content-type')||'';
 if(type&&!/(?:application\/json|text\/plain|application\/octet-stream)/i.test(type))throw Error('Unexpected content response');
 const length=Number(response.headers?.get?.('content-length'));
 if(Number.isFinite(length)&&length>cap)throw Error('Content response too large');
 if(response.body?.getReader){
  const r=response.body.getReader(),parts=[];let count=0;
  try{while(true){const result=await r.read();if(result.done)break;count+=result.value.byteLength;if(count>cap)throw Error('Content response too large');parts.push(result.value)}}
  catch(e){await r.cancel().catch(()=>{});throw e}
  const out=new Uint8Array(count);let offset=0;for(const p of parts){out.set(p,offset);offset+=p.byteLength}return out;
 }
 const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.length>cap)throw Error('Content response too large');return bytes;
}
function onlinePath(path,revision){return CONTENT_BASE+path+'?revision='+encodeURIComponent(revision||Date.now())}
export async function fetchIndex(fetcher=fetch,signal){return validateUpdate(parseJSON(decoder.decode(await boundedFetch(fetcher,onlinePath(INDEX_PATH),MAX_INDEX,signal))))}
export async function fetchBundle(index,{fetcher=fetch,signal,onProgress=()=>{}}={}){
 const manifest=await validateUpdate(index),result=new Array(manifest.files.length);
 let i=0,bytes=0,complete=0,failed=false;
 const workers=Array.from({length:3},async()=>{while(!failed){if(signal?.aborted)throw Error('Download cancelled');const n=i++;if(n>=manifest.files.length)return;const f=manifest.files[n];
 try{const data=await boundedFetch(fetcher,onlinePath(f.path,manifest.revision),f.bytes,signal);
  if(data.length!==f.bytes||await digest(data)!==f.sha256)throw Error('Content checksum mismatch: '+f.path);
  const text=decoder.decode(data);parseJSON(text);result[n]=[f.path,text];bytes+=data.length;onProgress({complete:++complete,total:manifest.files.length,bytes,totalBytes:manifest.totalBytes});
 }catch(e){failed=true;throw e}
 }});
 await Promise.all(workers);if(signal?.aborted)throw Error('Download cancelled');
 const counts=validateBundle(manifest,result);
 return {manifest,files:result,counts,downloadedAt:Date.now()};
}
// IndexedDB commit is a single transaction. If quota/network/process fails at any
// earlier point, no active release is changed. Drafts are not in this database.
function db(){return new Promise((resolve,reject)=>{try{const q=indexedDB.open('olorh-content-v1',1);q.onupgradeneeded=()=>q.result.createObjectStore('releases');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);q.onblocked=()=>reject(Error('Content storage is busy'))}catch(e){reject(e)}})}
async function inspectStore(){const d=await db();try{return await new Promise((resolve,reject)=>{const tx=d.transaction('releases'),s=tx.objectStore('releases'),a=s.get('active'),p=s.get('previous');tx.oncomplete=()=>resolve({active:a.result||null,previous:p.result||null});tx.onerror=()=>reject(tx.error)})}finally{d.close()}}
export async function installSnapshot(snapshot,store=undefined){
 validateBundle(snapshot.manifest,snapshot.files);await validateUpdate(snapshot.manifest);
 if(store)return store.commit(snapshot);
 const d=await db();try{await new Promise((resolve,reject)=>{const tx=d.transaction('releases','readwrite'),s=tx.objectStore('releases'),a=s.get('active');let rejected=false;a.onsuccess=()=>{try{if(a.result){ensureNewer(snapshot.manifest,a.result.manifest);if(a.result.manifest.revision===snapshot.manifest.revision)return;s.put(a.result,'previous')}s.put(snapshot,'active')}catch(e){rejected=true;tx.abort();reject(e)}};tx.oncomplete=resolve;tx.onerror=()=>{if(!rejected)reject(tx.error||Error('Unable to save download'))};tx.onabort=()=>{if(!rejected)reject(tx.error||Error('Unable to save download'))}})}finally{d.close()}
}
export async function usePrevious(){const d=await db();try{await new Promise((resolve,reject)=>{const tx=d.transaction('releases','readwrite'),s=tx.objectStore('releases'),a=s.get('active'),p=s.get('previous');p.onsuccess=()=>{if(!p.result){tx.abort();reject(Error('No previous download'));return}s.put(p.result,'active');if(a.result)s.put(a.result,'previous');else s.delete('previous')};tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Unable to restore previous download'))})}finally{d.close()}}
export async function useBundled(){const d=await db();try{await new Promise((resolve,reject)=>{const tx=d.transaction('releases','readwrite'),s=tx.objectStore('releases'),a=s.get('active');a.onsuccess=()=>{if(a.result)s.put(a.result,'previous');s.delete('active')};tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}finally{d.close()}}
let bundledPromise;
export function bundledIndex(){return bundledPromise??=(async()=>{try{const r=await fetch('./'+INDEX_PATH,{cache:'no-store'});if(!r.ok)return null;return await validateUpdate(await r.json())}catch{return null}})()}
export async function contentStatus(){const bundle=await bundledIndex();try{const s=await inspectStore();return{...s,bundle}}catch{return{active:null,previous:null,bundle,storageUnavailable:true}}}
let sessionPinned;
async function pin(){const{active,bundle}=await contentStatus();if(active?.manifest&&(!bundle||active.manifest.sequence>=bundle.sequence)){try{await validateUpdate(active.manifest);if(!Array.isArray(active.files)||active.files.length!==active.manifest.files.length)throw Error('Incomplete download');return{manifest:active.manifest,rows:new Map(active.files),bundle}}catch{}}return null}
// Pin one edition until an explicit app reload. New data won't mix with a chapter
// already open in a reader, even when another tab installs it.
export async function readStoryJSON(path,query=''){
 if(!allowedContentPath(path))throw Error('Invalid story data path');
 const current=await (sessionPinned??=pin());if(current?.rows.has(path)){const json=parseJSON(current.rows.get(path));
  // Isolate edits against changed source releases rather than silently overlaying
  // old pages on a new edition. Unchanged bundled/downloaded data keeps old keys.
  if(path==='adaptation-long/manifest.json'&&current.manifest.revision!==current.bundle?.revision)json.revision='pack-'+current.manifest.revision.slice(0,24);
  return json
 }
 if(current&&path.startsWith('adaptation-long/'))throw Error('Referenced content is missing from the offline edition');
 const response=await fetch('./'+path+query);if(!response.ok)throw Error('Story data unavailable: '+response.status);
 return response.json()
}
