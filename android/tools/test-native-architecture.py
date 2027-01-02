#!/usr/bin/env python3
"""Static contract: native activity is sole launcher, advanced workspace remains private."""
import pathlib
import re
import xml.etree.ElementTree as ET

ROOT=pathlib.Path(__file__).resolve().parents[1]
manifest=ET.parse(ROOT/"app/src/main/AndroidManifest.xml").getroot()
android="{http://schemas.android.com/apk/res/android}"
app=manifest.find("application")
activities={a.get(android+"name"):a for a in app.findall("activity")}
launchers=[a for a in activities.values() if any(c.get(android+"name")=="android.intent.category.LAUNCHER" for c in a.findall("intent-filter/category"))]
assert len(launchers)==1 and launchers[0].get(android+"name")==".NativeReaderActivity"
assert launchers[0].get(android+"exported")=="true"
assert activities[".MainActivity"].get(android+"exported")=="false"
assert not activities[".MainActivity"].findall("intent-filter")
service=next(s for s in app.findall("service") if s.get(android+"name")==".NativeReaderJobService")
assert service.get(android+"permission")=="android.permission.BIND_JOB_SERVICE"
permissions={p.get(android+"name") for p in manifest.findall("uses-permission")}
assert {"android.permission.INTERNET", "android.permission.RECEIVE_BOOT_COMPLETED", "android.permission.ACCESS_NETWORK_STATE"} <= permissions
java=ROOT/"app/src/main/java/com/olorh/studio/NativeReaderActivity.java"
source=java.read_text()
assert not re.search(r"\b(?:WebView|WebViewClient|loadUrl|loadDataWithBaseURL)\b", re.sub(r"//[^\n]*|/\*.*?\*/", "", source, flags=re.S)), "Launcher must not instantiate/use WebView"
assert "MainActivity.class" in source
print("Native launcher, private Advanced Create compatibility activity and scheduled content permission contracts passed.")
