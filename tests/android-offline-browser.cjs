const { chromium } = require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), {execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..'), assets=path.join(root,'android/app/build/generated/olorh-assets');
const origin='https://appassets.androidplatform.net';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
(async()=>{
  execFileSync('node',['android/tools/bundle-site.mjs'],{cwd:root,stdio:'inherit'});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']});
  try{
    const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
    const network=[],errors=[];
    // Supply exactly the bytes embedded in the APK from the secure local asset origin;
    // abort every real network request. This verifies the bundled web app without an
    // Internet connection, but is not a physical Android/WebView instrumentation test.
    await c.route('**/*',async r=>{
      const u=new URL(r.request().url());
      if(u.origin!==origin){network.push(u.href);return r.abort()}
      const rel=u.pathname==='/'?'index.html':u.pathname.slice(1);
      if(rel.includes('..'))return r.abort();
      const f=path.join(assets,rel);
      if(!fs.existsSync(f))return r.fulfill({status:404,body:'Not Found'});
      return r.fulfill({status:200,contentType:types[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)});
    });
    await c.addInitScript(()=>{
      window.mockNative={ops:[],buffers:[],output:null};
      window.OlOrhApkUpdate={postMessage(text){const m=JSON.parse(text);window.mockNative.update=m.operation;queueMicrotask(()=>this.onmessage({data:JSON.stringify({id:m.id,ok:true,available:false,message:'Already on the latest signed preview.'})}));}};
      window.OlOrhNativeExport={postMessage(text){
        const m=JSON.parse(text), n=window.mockNative;
        n.ops.push(m.operation);
        if(m.operation==='begin'){n.buffers=[];n.name=m.name;n.mime=m.mime;n.size=m.size}
        if(m.operation==='chunk')n.buffers.push(atob(m.base64));
        if(m.operation==='finish'){n.output=n.buffers.join('');n.bytes=n.output.length;}
        queueMicrotask(()=>this.onmessage({data:JSON.stringify({id:m.id,ok:true})}));
      }};
    });
    let p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
    await p.goto(origin+'/index.html');await p.locator('#reader-app:not([hidden]) .ra-hero').waitFor();assert.equal(await p.locator('.top').isVisible(),false);
    await p.locator('[data-tab="account"]').click();await p.getByRole('button',{name:/Check for APK update/}).click();await p.waitForFunction(()=>document.querySelector('#ra-update-status').textContent.includes('latest signed preview'));assert.equal(await p.evaluate(()=>window.mockNative.update),'check');
    await p.getByRole('button',{name:/Interface mode/}).click();await p.waitForSelector('#paper svg [data-layer]');
    assert.ok(await p.evaluate(()=>location.origin==='https://appassets.androidplatform.net'&&isSecureContext));
    await p.locator('#title').fill('Offline Android draft');await p.locator('#title').blur();
    await p.locator('#novel').fill('A private offline draft remains available.');await p.locator('#novel').blur();await p.locator('#save').click();
    await p.waitForFunction(()=>document.querySelector('#save-status').textContent.includes('Saved'));
    await p.reload();await p.waitForFunction(()=>document.querySelector('#novel').value==='A private offline draft remains available.');
    await p.locator('[data-command=export-project]').click();await p.waitForFunction(()=>window.mockNative.ops.includes('finish'));
    let draft=await p.evaluate(()=>JSON.parse(new TextDecoder().decode(Uint8Array.from(window.mockNative.output,s=>s.charCodeAt(0)))));
    assert.equal(draft.title,'Offline Android draft');assert.equal(draft.novel,'A private offline draft remains available.');
    await p.locator('#project-file').setInputFiles({name:'offline-draft.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...draft,title:'Imported local draft'}))});
    await p.waitForFunction(()=>document.querySelector('#title').value==='Imported local draft');
    await p.locator('.top nav [data-view=blueprints]').click();await p.waitForSelector('.blueprint-card svg');
    assert.match(await p.locator('#blueprint-count').textContent(),/230 total/);
    await p.locator('#goal-prompt').fill('Medieval blonde knight with a sword');await p.locator('#plan-goal').click();await p.waitForSelector('#goal-result [data-prop=sheathed-sword]');
    await p.locator('.top nav [data-view=story]').click();await p.waitForSelector('#story-reader-content svg');
    assert.equal(await p.locator('.story-comic-frame').count(),117);assert.ok(await p.locator('#story-reader-content svg').count()<=7);
    await p.locator('#story-chapter').selectOption('3');await p.waitForFunction(()=>document.querySelectorAll('.story-comic-frame').length===118);
    await p.locator('#story-chapter').selectOption('11');await p.waitForFunction(()=>document.querySelector('#story-reader-content h2')?.textContent.includes('Rain Over Another World'));
    assert.equal(await p.locator('#story-comic').isDisabled(),true);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await p.locator('.top nav [data-view=compiler]').click();await p.waitForSelector('#compile-text');
    await p.locator('#compile-text').fill('An old knight arrived at the castle gate. He lowered his sword. "We are home," the knight said. His friend waved.');
    await p.locator('#compile-run').click();await p.waitForSelector('#compile-preview svg');
    assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
    // Now simulate the owner's published repository serving a verified new content
    // revision through the same HTTPS origin/CSP allowlist that the APK uses.
    const hash=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
    const built=JSON.parse(fs.readFileSync(path.join(assets,'content-update.json')));
    const rows=new Map(built.files.map(f=>[f.path,fs.readFileSync(path.join(assets,f.path))]));
    const m=JSON.parse(rows.get('adaptation-long/manifest.json'));
    m.chapters.at(-1).title+=' · DEVICE DOWNLOAD TEST';
    rows.set('adaptation-long/manifest.json',Buffer.from(JSON.stringify(m)));
    const files=built.files.map(f=>({...f,bytes:rows.get(f.path).length,sha256:hash(rows.get(f.path))}));
    const revision=hash(JSON.stringify(files.map(f=>[f.path,f.bytes,f.sha256]).sort((a,b)=>a[0]<b[0]?-1:1)));
    const remote={...built,sequence:built.sequence+1,revision,files,totalBytes:files.reduce((n,f)=>n+f.bytes,0)};
    const remoteBase='https://fugthmanagement.github.io/OlOrh-Stories-Scans/';
    let offline=false,remoteHits=0;
    await c.route(remoteBase+'**',r=>{
      if(offline)return r.abort();
      const u=new URL(r.request().url()),key=u.pathname.slice(new URL(remoteBase).pathname.length);
      const bytes=key==='content-update.json'?Buffer.from(JSON.stringify(remote)):rows.get(key);
      remoteHits++;return bytes?r.fulfill({headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:bytes}):r.fulfill({status:404,body:'not found'});
    });
    await p.goto(origin+'/index.html?view=downloads');
    await p.waitForFunction(()=>document.querySelector('#download-edition').textContent.startsWith('Content release'));
    await p.locator('#download-check').click();await p.waitForFunction(()=>!document.querySelector('#download-install').disabled);
    await p.locator('#download-install').click();await p.locator('#download-restart:not([hidden])').waitFor({timeout:60000});
    assert.equal(remoteHits,remote.files.length+1);
    offline=true;
    await c.route(origin+'/adaptation-long/**',r=>r.abort());
    await p.locator('#download-restart').click();
    await p.waitForFunction(()=>document.querySelector('#download-storage').textContent.includes('Downloaded edition'));
    await p.locator('.top nav [data-view=studio]').click();assert.equal(await p.locator('#title').inputValue(),'Imported local draft');
    await p.locator('.top nav [data-view=story]').click();await p.locator('#story-chapter').selectOption('11');
    await p.waitForFunction(()=>document.querySelector('#story-reader-content h2')?.textContent.includes('DEVICE DOWNLOAD TEST'));
    await p.locator('#story-chapter').selectOption('1');await p.waitForSelector('#story-reader-content svg');
    await p.locator('#story-tools-toggle').click();await p.locator('#story-edit-part').click();await p.waitForSelector('#studio:not([hidden])');
    await p.locator('#title').fill('Downloaded edition private edit');await p.locator('#title').blur();await p.locator('#save').click();
    await p.waitForFunction(()=>document.querySelector('#save-status').textContent.includes('Saved'));
    const keys=await p.evaluate(()=>new Promise((res,rej)=>{let req=indexedDB.open('olorh-panel-studio',1);req.onsuccess=()=>{let d=req.result,q=d.transaction('projects').objectStore('projects').getAllKeys();q.onsuccess=()=>{res(q.result);d.close()};q.onerror=()=>rej(q.error)}}));
    assert.ok(keys.includes('adaptation:1:1:pack-'+revision.slice(0,24)),JSON.stringify(keys));
    assert.equal(remoteHits,remote.files.length+1);assert.deepEqual(errors,[]);
    console.log('PASS bundled secure asset origin: full studio, local draft save/reopen, native-bridge export bytes, file import, all blueprints/GOAP, storyboard and novel, compiler, all verified content files downloaded, offline updated chapter read with bundled chapter requests blocked, revision-specific draft saved.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
