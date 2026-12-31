import test from 'node:test';
import assert from 'node:assert/strict';
import {downloadBlob} from '../native-export.js';
test('Android export streams exact bytes, waits for picker and uses bounded chunks',async()=>{
  let b=Buffer.alloc(600_213);for(let n=0;n<b.length;n++)b[n]=n%251;
  const messages=[],pieces=[];
  const bridge={postMessage(text){const m=JSON.parse(text);messages.push(m);if(m.operation==='chunk')pieces.push(Buffer.from(m.base64,'base64'));
    // Match the origin-scoped Native API's asynchronous one-ack-per-chunk protocol.
    queueMicrotask(()=>this.onmessage({data:JSON.stringify({id:m.id,ok:true})}));
  }};
  await downloadBlob(new Blob([b],{type:'application/zip'}),'test.zip',bridge);
  assert.equal(messages[0].operation,'begin');assert.equal(messages[0].size,b.length);assert.equal(messages.at(-1).operation,'finish');
  assert.equal(pieces.length,4);assert.ok(messages.filter(x=>x.operation==='chunk').every(x=>x.base64.length<=262144));
  assert.deepEqual(Buffer.concat(pieces),b);
});
test('failed Android chunk aborts and never finishes',async()=>{
  const ops=[];const bridge={postMessage(text){const m=JSON.parse(text);ops.push(m.operation);queueMicrotask(()=>this.onmessage({data:JSON.stringify({id:m.id,ok:m.operation!=='chunk',error:'Disk full'})}));}};
  await assert.rejects(()=>downloadBlob(new Blob(['x'],{type:'image/png'}),'test.png',bridge),/Disk full/);
  assert.deepEqual(ops,['begin','chunk','cancel']);
});
