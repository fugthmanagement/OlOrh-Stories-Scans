package com.olorh.studio;

import org.json.JSONArray;
import org.json.JSONObject;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

// A user-confirmed online snapshot from exactly the owner's GitHub Pages project.
// HTTPS authenticates the publisher; SHA-256 verifies the complete downloaded
// edition against its manifest. No downloaded Android code is executed.
final class WebWorkspaceUpdate {
    static final String BASE="https://fugthmanagement.github.io/OlOrh-Stories-Scans/";
    static final String MANIFEST="workspace-update.json";
    static final int MAX_FILE=16*1024*1024, MAX_INDEX=1024*1024;
    static final long MAX_TOTAL=128L*1024*1024;
    static final String HEX="[a-f0-9]{64}";
    static final String CSP="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https://fugthmanagement.github.io; font-src 'self' data:; worker-src 'self' blob:; object-src 'none'; frame-src 'none'; base-uri 'self'; form-action 'none'";
    static final class Asset {
        final String path,sha; final int bytes;
        Asset(String p,int b,String s){path=p;bytes=b;sha=s;}
    }
    static final class Edition {
        final int sequence; final String revision; final long total; final List<Asset> files; final byte[] manifest;
        Edition(int s,String r,long t,List<Asset> f,byte[] m){sequence=s;revision=r;total=t;files=f;manifest=m;}
    }
    static boolean allowed(String path) {
        if(path==null||path.length()>180||path.contains("..")||path.contains("\\")||path.startsWith("/")||path.contains("//"))return false;
        if(!path.contains("/"))return !path.matches("(?i)package(?:-lock)?\\.json|workspace-update\\.json")
            &&path.matches("(?i)[A-Za-z0-9._-]+\\.(?:js|css|html|json|png|jpe?g|webp|svg)");
        return path.matches("(?i)(?:adaptation|adaptation-long|beginning|worlds_after|constellations_daily_life|cheonmah|assets)/(?:[A-Za-z0-9_-][A-Za-z0-9._-]*/)*[A-Za-z0-9_-][A-Za-z0-9._-]*\\.(?:json|png|jpe?g|webp|svg|txt)");
    }
    static String sha(byte[] bytes) throws Exception {
        byte[] digest=MessageDigest.getInstance("SHA-256").digest(bytes);
        StringBuilder hex=new StringBuilder();for(byte b:digest)hex.append(String.format(Locale.ROOT,"%02x",b&255));return hex.toString();
    }
    static Edition parse(byte[] bytes) throws Exception {
        if(bytes.length>MAX_INDEX)throw new IOException("Workspace index too large.");
        JSONObject j=new JSONObject(new String(bytes,StandardCharsets.UTF_8));
        if(j.getInt("schema")!=1||!"fugthmanagement/OlOrh-Stories-Scans".equals(j.getString("project")))throw new IOException("Unknown workspace publisher or format.");
        int seq=j.getInt("sequence");String rev=j.getString("revision");JSONArray a=j.getJSONArray("files");
        if(seq<1||!rev.matches(HEX)||a.length()<1||a.length()>900)throw new IOException("Invalid workspace release.");
        List<Asset> list=new ArrayList<>();Set<String> seen=new HashSet<>();long total=0;
        StringBuilder canonical=new StringBuilder("[");
        String previous="";
        for(int i=0;i<a.length();i++){
            JSONObject f=a.getJSONObject(i);String p=f.getString("path"),h=f.getString("sha256");int n=f.getInt("bytes");
            if(!allowed(p)||!seen.add(p)||p.compareTo(previous)<=0||!h.matches(HEX)||n<1||n>MAX_FILE)throw new IOException("Invalid workspace asset list.");
            previous=p;total+=n;if(total>MAX_TOTAL)throw new IOException("Workspace exceeds download limit.");
            list.add(new Asset(p,n,h));
            if(i>0)canonical.append(',');
            // Paths and hash characters are ASCII allowlisted, so no JSON escapings required.
            canonical.append("[\"").append(p).append("\",").append(n).append(",\"").append(h).append("\"]");
        }
        canonical.append(']');
        if(total!=j.getLong("totalBytes")||!sha(canonical.toString().getBytes(StandardCharsets.UTF_8)).equals(rev)
            ||!seen.containsAll(Arrays.asList("index.html","studio.js","reader-app.js","content-update.json","workspace-update.js")))throw new IOException("Incomplete or corrupted workspace index.");
        return new Edition(seq,rev,total,list,bytes);
    }
    static byte[] readBounded(InputStream in,int limit) throws IOException {
        ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buf=new byte[32768];int n;
        while((n=in.read(buf))!=-1){if(out.size()+n>limit)throw new IOException("Workspace file exceeds expected size.");out.write(buf,0,n);}
        return out.toByteArray();
    }
    static byte[] fetch(String path,int max,String revision) throws IOException {
        String q=revision==null?Long.toString(System.currentTimeMillis()):revision;
        HttpURLConnection c=(HttpURLConnection)new URL(BASE+path+"?workspace="+q).openConnection();
        c.setRequestMethod("GET");c.setInstanceFollowRedirects(false);c.setConnectTimeout(15000);c.setReadTimeout(15000);
        c.setRequestProperty("Accept-Encoding","identity");c.setUseCaches(false);
        try {
            if(c.getResponseCode()!=200)throw new IOException("GitHub workspace download failed.");
            long size=c.getContentLengthLong();if(size>max)throw new IOException("Unexpected workspace asset size.");
            try(InputStream in=c.getInputStream()){return readBounded(in,max);}
        }finally{c.disconnect();}
    }
    static Edition remote() throws Exception{return parse(fetch(MANIFEST,MAX_INDEX,null));}
    interface Progress { void file(int done,int total); }
    interface Fetcher { byte[] get(String path,int expected,String revision) throws Exception; }
    static File install(File base,Edition release,Progress progress) throws Exception{return install(base,release,progress,WebWorkspaceUpdate::fetch);}
    static File install(File base,Edition release,Progress progress,Fetcher fetcher) throws Exception {
        if(!base.isDirectory()&&!base.mkdirs())throw new IOException("Offline workspace storage unavailable.");
        File dest=new File(base,release.revision);
        if(dest.exists()) {
            try{if(verifyDirectory(dest).revision.equals(release.revision))return dest;}catch(Exception ignored){}
            remove(dest);
        }
        File stage=new File(base,"stage-"+UUID.randomUUID());if(!stage.mkdir())throw new IOException("Cannot stage workspace.");
        try {
            int i=0;for(Asset file:release.files){
                byte[] bytes=fetcher.get(file.path,file.bytes,release.revision);
                if(bytes.length!=file.bytes||!sha(bytes).equals(file.sha))throw new IOException("Workspace checksum mismatch: "+file.path);
                File target=new File(stage,file.path);
                if(!target.getParentFile().isDirectory()&&!target.getParentFile().mkdirs())throw new IOException("Cannot create workspace directory.");
                try(FileOutputStream out=new FileOutputStream(target)){out.write(bytes);out.getFD().sync();}
                progress.file(++i,release.files.size());
            }
            try(FileOutputStream out=new FileOutputStream(new File(stage,MANIFEST))){out.write(release.manifest);out.getFD().sync();}
            if(!stage.renameTo(dest))throw new IOException("Could not activate verified workspace files.");
            return dest;
        }finally{remove(stage);}
    }
    static Edition verifyDirectory(File dest) throws Exception {
        Edition e;try(InputStream in=new FileInputStream(new File(dest,MANIFEST))){e=parse(readBounded(in,MAX_INDEX));}
        for(Asset a:e.files){try(InputStream in=new FileInputStream(new File(dest,a.path))){byte[] b=readBounded(in,a.bytes);if(b.length!=a.bytes||!sha(b).equals(a.sha))throw new IOException("Invalid snapshot bytes.");}}
        return e;
    }
    static void remove(File f){if(f.isDirectory()){File[] children=f.listFiles();if(children!=null)for(File child:children)remove(child);}f.delete();}
}
