package com.olorh.studio;
import org.junit.Test;
import org.json.*;
import static org.junit.Assert.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.*;
public final class WebWorkspaceUpdateTest {
    final Map<String,byte[]> bytes = new TreeMap<>();
    byte[] manifest(int sequence) throws Exception {
        for(String p: Arrays.asList("index.html","studio.js","reader-app.js","content-update.json","workspace-update.js"))bytes.put(p,("test bytes "+p).getBytes(StandardCharsets.UTF_8));
        JSONArray files=new JSONArray();StringBuilder canonical=new StringBuilder("[");long total=0;
        for(Map.Entry<String,byte[]> entry:bytes.entrySet()){
            String p=entry.getKey(),h=WebWorkspaceUpdate.sha(entry.getValue());int n=entry.getValue().length;
            if(total!=0)canonical.append(',');
            canonical.append("[\"").append(p).append("\",").append(n).append(",\"").append(h).append("\"]");
            files.put(new JSONObject().put("path",p).put("bytes",n).put("sha256",h));total+=n;
        }
        canonical.append(']');
        return new JSONObject().put("schema",1).put("project","fugthmanagement/OlOrh-Stories-Scans").put("sequence",sequence)
            .put("revision",WebWorkspaceUpdate.sha(canonical.toString().getBytes(StandardCharsets.UTF_8))).put("totalBytes",total).put("files",files).toString().getBytes(StandardCharsets.UTF_8);
    }
    @Test public void exactSnapshotInstallsAndVerifies() throws Exception {
        File dir=Files.createTempDirectory("olorh-unit").toFile();
        try{WebWorkspaceUpdate.Edition release=WebWorkspaceUpdate.parse(manifest(2));
            File installed=WebWorkspaceUpdate.install(dir,release,(done,total)->{},(p,n,r)->bytes.get(p));
            assertEquals(release.revision,WebWorkspaceUpdate.verifyDirectory(installed).revision);
            assertEquals(installed,WebWorkspaceUpdate.install(dir,release,(d,t)->{},(p,n,r)->{throw new IOException("offline");}));
        }finally{WebWorkspaceUpdate.remove(dir);}
    }
    @Test public void corruptDownloadDoesNotPublish() throws Exception {
        File dir=Files.createTempDirectory("olorh-bad").toFile();
        try{WebWorkspaceUpdate.Edition release=WebWorkspaceUpdate.parse(manifest(3));
            try{WebWorkspaceUpdate.install(dir,release,(d,t)->{},(p,n,r)->p.equals("studio.js")?new byte[n]:bytes.get(p));fail("Checksum should fail");}
            catch(IOException expected){assertTrue(expected.getMessage().contains("checksum"));}
            assertEquals(0,Objects.requireNonNull(dir.list()).length);
        }finally{WebWorkspaceUpdate.remove(dir);}
    }
    @Test public void invalidPathsRejected() throws Exception {
        assertFalse(WebWorkspaceUpdate.allowed("../evil.js"));
        assertFalse(WebWorkspaceUpdate.allowed("assets/../../evil.json"));
        assertFalse(WebWorkspaceUpdate.allowed("secrets/secret.json"));
        assertFalse(WebWorkspaceUpdate.allowed("package.json"));
        assertFalse(WebWorkspaceUpdate.allowed("workspace-update.json"));
        assertTrue(WebWorkspaceUpdate.allowed("cheonmah.html"));
        assertTrue(WebWorkspaceUpdate.allowed("assets/scene.webp"));
        JSONObject j=new JSONObject(new String(manifest(4),StandardCharsets.UTF_8));
        j.getJSONArray("files").getJSONObject(0).put("path","../bad.js");
        try{WebWorkspaceUpdate.parse(j.toString().getBytes(StandardCharsets.UTF_8));fail("Traversal rejected");}catch(IOException expected){}
    }
}
