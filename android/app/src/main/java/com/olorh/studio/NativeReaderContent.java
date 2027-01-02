package com.olorh.studio;

import org.json.*;
import java.io.*;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import java.util.zip.*;

/** Native reader data only. No scripts, HTML, APKs or arbitrary URLs are accepted. */
final class NativeReaderContent {
    static final String REPO = "fugthmanagement/OlOrh-Stories-Scans";
    static final String RELEASES = "https://github.com/" + REPO + "/releases";
    static final String API = "https://api.github.com/repos/" + REPO + "/releases?per_page=30";
    static final String FEED = "native-catalog.json";
    static final long MAX_CATALOG = 8L * 1024 * 1024;
    static final long MAX_ARCHIVE = 512L * 1024 * 1024;
    static final long MAX_UNPACKED = 768L * 1024 * 1024;
    static final long MAX_PAGE = 32L * 1024 * 1024;
    static final long MAX_TEXT = 8L * 1024 * 1024;
    static final int MAX_PAGES = 2400;
    interface Fetcher { byte[] fetch(String url, long max, boolean asset) throws Exception; }
    interface Cancel { boolean stopped(); }
    interface Progress { void changed(int percent); }

    static IOException invalid(String msg) { return new IOException(msg); }
    static boolean id(String value) {
        return value != null && value.matches("[A-Za-z0-9][A-Za-z0-9._-]{0,79}") && !value.contains("..");
    }
    static boolean sha(String value) { return value != null && value.matches("[0-9a-f]{64}"); }
    static String chapterPrefix(String story, String chapter) { return "stories/" + story + "/chapters/" + chapter + "/"; }
    static boolean safePath(String p) {
        if (p == null || p.length() > 360 || p.startsWith("/") || p.contains("\\") || !p.matches("[A-Za-z0-9._/-]+")) return false;
        for (String piece : p.split("/", -1)) if (!id(piece)) return false;
        return true;
    }
    static boolean safeTag(String tag){return tag != null && tag.matches("(?:android-preview|native-content)-[0-9a-f]{7,40}");}
    static long size(JSONObject item, long max) throws IOException {
        Object n=item.opt("bytes");
        if(!(n instanceof Number))throw invalid("Missing content byte count.");
        long bytes=((Number)n).longValue();
        if(bytes<1||bytes>max||((Number)n).doubleValue()!=bytes)throw invalid("Content byte count is out of range.");
        return bytes;
    }
    static String string(JSONObject object,String key,int max)throws IOException{
        Object value=object.opt(key);
        if(!(value instanceof String)||((String)value).isEmpty()||((String)value).length()>max)throw invalid("Invalid content "+key+".");
        return (String)value;
    }
    static boolean allowedUrl(URI uri,boolean asset,boolean initial) {
        if(uri==null || !"https".equals(uri.getScheme()) || uri.getHost()==null || uri.getUserInfo()!=null ||
           (uri.getPort()!=-1 && uri.getPort()!=443) || uri.getFragment()!=null) return false;
        if(!asset) return API.equals(uri.toString());
        if(initial) {
            String prefix="/"+REPO+"/releases/download/";
            String path=uri.getRawPath();
            if(!"github.com".equals(uri.getHost())||uri.getQuery()!=null||path==null||!path.startsWith(prefix))return false;
            String rest=path.substring(prefix.length());String[] parts=rest.split("/",-1);
            if(parts.length!=2||!safeTag(parts[0]))return false;
            return FEED.equals(parts[1])||parts[1].matches("chapter-[A-Za-z0-9][A-Za-z0-9._-]{1,180}\\.zip")&&!parts[1].contains("..");
        }
        return "release-assets.githubusercontent.com".equals(uri.getHost())||"objects.githubusercontent.com".equals(uri.getHost());
    }
    static JSONObject find(JSONArray array,String field,String id){
        if(array==null)return null;
        for(int i=0;i<array.length();i++){JSONObject item=array.optJSONObject(i);if(item!=null&&id.equals(item.optString(field)))return item;}
        return null;
    }
    static JSONObject story(JSONObject catalog,String id){return catalog==null?null:find(catalog.optJSONArray("stories"),"id",id);}
    static JSONObject chapter(JSONObject catalog,String story,String id){JSONObject st=story(catalog,story);return st==null?null:find(st.optJSONArray("chapters"),"id",id);}
    static String fileHash(File file) throws Exception {
        try(InputStream in=new BufferedInputStream(new FileInputStream(file))){return streamHash(in);}
    }
    static String streamHash(InputStream in)throws Exception{
        MessageDigest digest=MessageDigest.getInstance("SHA-256");byte[] buf=new byte[32768];int n;
        while((n=in.read(buf))!=-1)digest.update(buf,0,n);
        return hex(digest.digest());
    }
    static String bytesHash(byte[] bytes)throws Exception {return hex(MessageDigest.getInstance("SHA-256").digest(bytes));}
    static String hex(byte[] raw){StringBuilder b=new StringBuilder(raw.length*2);for(byte v:raw)b.append(String.format(Locale.ROOT,"%02x",v&255));return b.toString();}
    static boolean cancelled(Cancel cancel){return cancel!=null&&cancel.stopped()||Thread.currentThread().isInterrupted();}
    static void requireRunning(Cancel cancel)throws InterruptedIOException{if(cancelled(cancel))throw new InterruptedIOException("Download paused.");}

    static JSONObject parseCatalog(byte[] bytes,boolean online)throws Exception{
        if(bytes.length==0||bytes.length>MAX_CATALOG)throw invalid("Invalid reader feed size.");
        JSONObject root=new JSONObject(new String(bytes,StandardCharsets.UTF_8));
        if(root.optInt("schemaVersion",0)!=1)throw invalid("Unsupported native reader catalog.");
        String version=string(root,"version",64);
        if(!version.matches("[A-Za-z0-9._-]{1,64}")||version.contains(".."))throw invalid("Invalid reader catalog version.");
        JSONArray stories=root.optJSONArray("stories");
        if(stories==null||stories.length()>100)throw invalid("Invalid story list.");
        Set<String> storyIds=new HashSet<>();
        for(int i=0;i<stories.length();i++){
            JSONObject story=stories.getJSONObject(i);
            String st=string(story,"id",80);
            if(!id(st)||!storyIds.add(st))throw invalid("Duplicate or invalid story identifier.");
            string(story,"title",250);
            if(story.optString("description","").length()>24000)throw invalid("Story description is too large.");
            JSONArray chapters=story.optJSONArray("chapters");
            if(chapters==null||chapters.length()>1200)throw invalid("Invalid chapter list.");
            Set<String> chapterIds=new HashSet<>();
            for(int j=0;j<chapters.length();j++) {
                JSONObject chapter=chapters.getJSONObject(j);String ch=string(chapter,"id",80);
                if(!id(ch)||!chapterIds.add(ch))throw invalid("Duplicate or invalid chapter identifier.");
                string(chapter,"title",250);
                LinkedHashMap<String,JSONObject> files=files(st,ch,chapter);
                if(files.isEmpty())throw invalid("Chapter has no published content.");
                JSONObject archive=chapter.optJSONObject("archive");
                if(archive!=null){
                    String url=string(archive,"url",500);
                    if(!allowedUrl(URI.create(url),true,true)||!url.endsWith(".zip"))throw invalid("Unexpected chapter archive URL.");
                    size(archive,MAX_ARCHIVE);if(!sha(archive.optString("sha256")))throw invalid("Invalid chapter archive checksum.");
                }else if(online)throw invalid("Online chapter is missing its download archive.");
                // A server cannot mark content as bundled on this device.
                if(online)chapter.put("bundled",false);
            }
        }
        return root;
    }
    static LinkedHashMap<String,JSONObject> files(String story,String chapter,JSONObject meta)throws Exception{
        if(!id(story)||!id(chapter))throw invalid("Invalid chapter key.");
        LinkedHashMap<String,JSONObject> files=new LinkedHashMap<>();
        String prefix=chapterPrefix(story,chapter);
        JSONArray pages=meta.optJSONArray("pages");if(pages==null||pages.length()>MAX_PAGES)throw invalid("Invalid page list.");
        Set<String> ids=new HashSet<>();long total=0;
        for(int i=0;i<pages.length();i++){
            JSONObject p=pages.getJSONObject(i);String page=string(p,"id",80),path=string(p,"path",360);
            if(!id(page)||!ids.add(page)||!safePath(path)||!path.startsWith(prefix)||!path.toLowerCase(Locale.ROOT).matches(".+\\.(webp|png|jpe?g)"))throw invalid("Invalid illustrated page path.");
            if(!sha(p.optString("sha256"))||files.put(path,p)!=null)throw invalid("Invalid or duplicate page checksum.");
            total+=size(p,MAX_PAGE);
            int w=p.optInt("width",0),h=p.optInt("height",0);
            if(w<0||h<0||w>16000||h>50000||(long)w*h>120000000L)throw invalid("Invalid page dimensions.");
        }
        JSONObject text=meta.optJSONObject("text");
        if(text!=null){
            String path=string(text,"path",360);
            if(!safePath(path)||!path.startsWith(prefix)||!path.toLowerCase(Locale.ROOT).endsWith(".txt")||!sha(text.optString("sha256"))||files.put(path,text)!=null)throw invalid("Invalid chapter text file.");
            total+=size(text,MAX_TEXT);
        }
        if(total>MAX_UNPACKED)throw invalid("Chapter exceeds safe local storage limit.");
        return files;
    }
    static String fingerprint(String story,String chapter,JSONObject meta)throws Exception {
        MessageDigest d=MessageDigest.getInstance("SHA-256");
        for(Map.Entry<String,JSONObject> e:files(story,chapter,meta).entrySet()){
            d.update((e.getKey()+"\n"+e.getValue().getString("sha256")+"\n"+e.getValue().getLong("bytes")+"\n").getBytes(StandardCharsets.UTF_8));
        }
        return hex(d.digest());
    }
    static boolean sameContent(String story,String chapter,JSONObject a,JSONObject b){
        try{return a!=null&&b!=null&&fingerprint(story,chapter,a).equals(fingerprint(story,chapter,b));}
        catch(Exception e){return false;}
    }
    static boolean checkedReleaseAsset(JSONObject a, String name, String prefix, long max){
        return a!=null&&name.equals(a.optString("name"))&&prefix.concat(name).equals(a.optString("browser_download_url"))&&a.optLong("size",-1)>0&&a.optLong("size",-1)<=max;
    }
    static void checkDigest(JSONObject asset,byte[] content)throws Exception{
        if(asset.optLong("size",-1)!=content.length)throw invalid("GitHub asset size changed.");
        String digest=asset.optString("digest","");
        if(!digest.isEmpty()&&!digest.equals("null")){
            if(!digest.matches("sha256:[0-9a-f]{64}")||!digest.substring(7).equals(bytesHash(content)))throw invalid("GitHub asset checksum mismatch.");
        }
    }
    static JSONObject fetchFeed(Fetcher fetcher)throws Exception{
        byte[] list=fetcher.fetch(API,MAX_CATALOG,false);
        JSONArray releases=new JSONArray(new String(list,StandardCharsets.UTF_8));
        JSONObject best=null;String bestTime="";
        for(int i=0;i<releases.length();i++){
            JSONObject r=releases.optJSONObject(i);if(r==null||r.optBoolean("draft",true))continue;
            String tag=r.optString("tag_name"),published=r.optString("published_at");
            if(!safeTag(tag)||!published.matches("\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z"))continue;
            String prefix=RELEASES+"/download/"+tag+"/";
            JSONObject asset=find(r.optJSONArray("assets"),"name",FEED);
            if(!checkedReleaseAsset(asset,FEED,prefix,MAX_CATALOG))continue;
            if(best==null||published.compareTo(bestTime)>0){best=r;bestTime=published;}
        }
        if(best==null)throw invalid("No published native reader content feed is available yet.");
        String tag=best.getString("tag_name"),prefix=RELEASES+"/download/"+tag+"/";
        JSONArray assets=best.getJSONArray("assets");JSONObject asset=find(assets,"name",FEED);
        byte[] feed=fetcher.fetch(prefix+FEED,MAX_CATALOG,true);checkDigest(asset,feed);
        JSONObject root=parseCatalog(feed,true);String version=root.getString("version");
        String commit=tag.substring(tag.lastIndexOf('-')+1);
        String target=best.optString("target_commitish");
        if(!version.matches("[0-9a-f]{40}")||!version.startsWith(commit)||!version.equals(target))throw invalid("Reader feed revision does not match release tag and commit.");
        JSONArray stories=root.getJSONArray("stories");
        for(int i=0;i<stories.length();i++){
            JSONArray chapters=stories.getJSONObject(i).getJSONArray("chapters");
            for(int j=0;j<chapters.length();j++){
                JSONObject archive=chapters.getJSONObject(j).getJSONObject("archive");
                String url=archive.getString("url");
                if(!url.startsWith(prefix))throw invalid("Chapter archive belongs to a different release.");
                String name=url.substring(prefix.length());JSONObject zip=find(assets,"name",name);
                if(!checkedReleaseAsset(zip,name,prefix,MAX_ARCHIVE)||zip.optLong("size",-1)!=archive.getLong("bytes"))throw invalid("Chapter archive is missing from the GitHub release.");
                String digest=zip.optString("digest","");
                if(!digest.isEmpty()&&!digest.equals("null")&&!digest.equals("sha256:"+archive.getString("sha256")))throw invalid("Chapter archive publisher checksum changed.");
            }
        }
        return root;
    }
    static File child(File root,String path)throws IOException {
        if(!safePath(path))throw invalid("Refused unsafe file path.");
        File base=root.getCanonicalFile(),file=new File(base,path).getCanonicalFile();
        if(!file.getPath().startsWith(base.getPath()+File.separator))throw invalid("File is outside reader storage.");
        return file;
    }
    static void mkdir(File dir)throws IOException {if(!dir.isDirectory()&&!dir.mkdirs())throw invalid("Could not create reader storage.");}
    static void deleteTree(File root){
        if(root==null||!root.exists())return;
        File[] children=root.listFiles();if(children!=null)for(File f:children)deleteTree(f); root.delete();
    }
    static void writeFile(File file,byte[] bytes)throws IOException{
        mkdir(file.getParentFile());try(FileOutputStream out=new FileOutputStream(file)){out.write(bytes);out.getFD().sync();}
    }
    static byte[] read(InputStream in,long max)throws IOException{
        ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buf=new byte[16384];int n;
        while((n=in.read(buf))!=-1){if(out.size()+n>max)throw invalid("Reader response exceeds its limit.");out.write(buf,0,n);}return out.toByteArray();
    }
    /** Read-only verification of a previously installed revision, including its exact file manifest. */
    static void verifyInstalledDirectory(File directory,String story,String chapter,JSONObject meta,Cancel cancel)throws Exception {
        requireRunning(cancel);
        JSONObject saved;
        try(InputStream in=new FileInputStream(new File(directory,"metadata.json"))){
            saved=new JSONObject(new String(read(in,MAX_CATALOG),StandardCharsets.UTF_8));
        }
        JSONObject old=saved.getJSONObject("chapter");
        if(!story.equals(saved.getJSONObject("story").optString("id"))||!chapter.equals(old.optString("id"))||
           !sameContent(story,chapter,old,meta)||!meta.getJSONObject("archive").getString("sha256").equals(old.getJSONObject("archive").optString("sha256")))
            throw invalid("Stored revision index does not match the verified archive.");
        byte[] buf=new byte[32768];
        for(Map.Entry<String,JSONObject> e:files(story,chapter,meta).entrySet()){
            requireRunning(cancel);File f=child(directory,e.getKey());long bytes=e.getValue().getLong("bytes"),count=0;
            if(!f.isFile()||f.length()!=bytes)throw invalid("Stored revision is incomplete.");
            MessageDigest d=MessageDigest.getInstance("SHA-256");
            try(InputStream in=new BufferedInputStream(new FileInputStream(f))){
                int n;while((n=in.read(buf))!=-1){requireRunning(cancel);count+=n;if(count>bytes)throw invalid("Stored revision file changed.");d.update(buf,0,n);}
            }
            if(count!=bytes||!hex(d.digest()).equals(e.getValue().getString("sha256")))throw invalid("Stored revision checksum mismatch.");
        }
    }
    /** Validate all bytes in disposable staging; only then may caller atomically publish the directory. */
    static void unpackVerified(File zip,File stage,String story,String chapter,JSONObject meta,Cancel cancel,Progress progress)throws Exception{
        JSONObject archive=meta.getJSONObject("archive");
        if(zip.length()!=size(archive,MAX_ARCHIVE)||!fileHash(zip).equals(archive.getString("sha256")))throw invalid("Chapter archive checksum mismatch.");
        requireRunning(cancel);
        LinkedHashMap<String,JSONObject> expected=files(story,chapter,meta);
        Set<String> seen=new HashSet<>();deleteTree(stage);mkdir(stage);boolean success=false;
        long total=0;for(JSONObject f:expected.values())total+=f.getLong("bytes");long complete=0;
        try(ZipInputStream in=new ZipInputStream(new BufferedInputStream(new FileInputStream(zip)))){
            ZipEntry entry;byte[] buf=new byte[32768];
            int entries=0;
            while((entry=in.getNextEntry())!=null){
                requireRunning(cancel);if(++entries>MAX_PAGES+100)throw invalid("Too many chapter archive entries.");
                String name=entry.getName();
                if(entry.isDirectory()){
                    String dir=name.endsWith("/")?name.substring(0,name.length()-1):name;
                    if(!safePath(dir)||expected.keySet().stream().noneMatch(p->p.startsWith(dir+"/")))throw invalid("Unexpected archive directory.");
                    in.closeEntry();continue;
                }
                if(!safePath(name)||!seen.add(name)||!expected.containsKey(name))throw invalid("Unexpected archive file.");
                JSONObject file=expected.get(name);long bytes=file.getLong("bytes"),nTotal=0;MessageDigest hash=MessageDigest.getInstance("SHA-256");
                File dest=child(stage,name);mkdir(dest.getParentFile());
                try(FileOutputStream out=new FileOutputStream(dest)){
                    int n;while((n=in.read(buf))!=-1){requireRunning(cancel);nTotal+=n;if(nTotal>bytes)throw invalid("Page exceeds published size.");
                        out.write(buf,0,n);hash.update(buf,0,n);
                        if(progress!=null)progress.changed(75+(int)Math.min(24,24*(complete+nTotal)/Math.max(total,1)));
                    }out.getFD().sync();
                }
                if(nTotal!=bytes||!hex(hash.digest()).equals(file.getString("sha256")))throw invalid("Page checksum or size mismatch.");
                complete+=bytes;in.closeEntry();
            }
            if(seen.size()!=expected.size())throw invalid("Chapter archive is incomplete.");
            requireRunning(cancel);success=true;
        }finally{if(!success)deleteTree(stage);}
    }
}
