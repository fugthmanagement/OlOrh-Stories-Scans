import test from 'node:test';
import assert from 'node:assert/strict';
import {checkApkUpdate} from '../apk-update.js';
test('native APK check uses the read-only fixed-source command and reports status',async()=>{
  const messages=[],reported=[];
  const bridge={postMessage(raw){const request=JSON.parse(raw);messages.push(request);queueMicrotask(()=>{
    this.onmessage({data:JSON.stringify({id:'wrong-id',ok:true,message:'Wrong response'})});
    this.onmessage({data:JSON.stringify({id:request.id,ok:true,available:true,installedVersion:'2.0.1-preview',newVersion:'2.0.2-preview',signerCompatible:false,message:'New APK available; signing key differs.'})});
  })}};
  const result=await checkApkUpdate(text=>reported.push(text),{bridge});
  assert.equal(messages.length,1);
  assert.deepEqual(Object.keys(messages[0]).sort(),['id','operation']);
  assert.equal(messages[0].operation,'check');
  assert.equal(result.newVersion,'2.0.2-preview');
  assert.equal(result.signerCompatible,false);
  assert.equal(reported.length,2);
  assert.match(reported[0],/Checking GitHub/);
  assert.match(reported[1],/signing key differs/);
});
test('failed or unavailable native update check preserves current offline content',async()=>{
  const bridge={postMessage(){throw Error('offline')}};
  const result=await checkApkUpdate(()=>{},{bridge});
  assert.equal(result.ok,false);
  assert.match(result.message,/offline app is unchanged/);
});
test('web edition links to exact official releases only',async()=>{
  const opened=[];
  const result=await checkApkUpdate(()=>{},{bridge:{},open:url=>opened.push(url)});
  assert.equal(result.ok,true);
  assert.deepEqual(opened,['https://github.com/fugthmanagement/OlOrh-Stories-Scans/releases']);
});
test('timed out request is discarded and cannot leave update checker locked',async()=>{
  const bridge={postMessage(){}};
  const failed=await checkApkUpdate(()=>{},{bridge,timeout:1});
  assert.equal(failed.ok,false);
  assert.match(failed.message,/timed out/);
  assert.equal(bridge.onmessage,null);
  const opened=[];
  await checkApkUpdate(()=>{},{bridge:{},open:url=>opened.push(url)});
  assert.equal(opened.length,1);
});
