// Browser downloads remain unchanged. Android uses an origin-scoped WebMessage bridge
// to stream the existing Blob to the user's chosen Android document destination.
const CHUNK=192*1024, LIMIT=256*1024*1024;
let pending=new Map(), seq=0, attached=null, active=false;
function token(){return globalThis.crypto?.randomUUID?.()||'export-'+Date.now()+'-'+(++seq)}
function attach(bridge){
  if(attached===bridge)return;
  attached=bridge;
  bridge.onmessage=e=>{
    try{let m=JSON.parse(e.data),p=pending.get(m.id);if(!p)return;pending.delete(m.id);clearTimeout(p.timer);m.ok?p.resolve():p.reject(Error(m.error||'Android export failed.'))}catch{}
  };
}
function request(bridge,operation,key,payload={},timeout=45000){
  attach(bridge);
  const id=token();
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pending.delete(id);reject(Error('Android export timed out.'))},timeout);
    pending.set(id,{resolve,reject,timer});
    try{bridge.postMessage(JSON.stringify({operation,id,token:key,...payload}))}
    catch(e){clearTimeout(timer);pending.delete(id);reject(e)}
  });
}
function b64(bytes){let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(binary)}
function fallback(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
export async function downloadBlob(blob,name,bridge=globalThis.OlOrhNativeExport){
  if(!bridge?.postMessage){if(globalThis.location?.hostname==='appassets.androidplatform.net')throw Error('Update Android System WebView to enable document exports.');fallback(blob,name);return}
  if(active)throw Error('Another Android export is open.');
  if(!blob?.size||blob.size>LIMIT)throw Error('Android export exceeds 256 MB. Export a smaller batch.');
  active=true;const key=token();let began=false;
  try{
    await request(bridge,'begin',key,{name,mime:blob.type,size:blob.size});began=true;
    for(let i=0;i<blob.size;i+=CHUNK){
      let bytes=new Uint8Array(await blob.slice(i,i+CHUNK).arrayBuffer());
      await request(bridge,'chunk',key,{base64:b64(bytes)});
    }
    await request(bridge,'finish',key,{},10*60*1000);
  }catch(e){if(began)await request(bridge,'cancel',key,{},3000).catch(()=>{});throw e}
  finally{active=false}
}
