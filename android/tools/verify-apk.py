import sys, zipfile, json, hashlib
with zipfile.ZipFile(sys.argv[1]) as apk:
    inv=json.loads(apk.read('assets/bundled-inventory.json'))
    names=set(apk.namelist())
    for rel, info in inv['files'].items():
        b=apk.read('assets/'+rel)
        assert len(b)==info['bytes'], f"Wrong bundled size: {rel}"
        assert hashlib.sha256(b).hexdigest()==info['sha256'], f"Wrong bundled hash: {rel}"
    assert inv['chapters']>=12 and inv['illustratedPages']>=366
    for rel in ['index.html','apk-update.js','native-export.js','workspace-update.json','workspace-update.js','content-update.json','content-store.js','downloads-ui.js','adaptation-long/manifest.json']:
        assert 'assets/'+rel in names, f"Missing offline entry {rel}"
    assert 'classes.dex' in names
    html=apk.read('assets/index.html').decode()
    assert 'Content-Security-Policy' in html
    assert 'script-src' in html and 'frame-src' in html
print(f"APK offline inventory: {len(inv['files'])} exact files, {inv['chapters']} chapters, {inv['illustratedPages']} illustrated pages verified.")
