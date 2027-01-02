package com.olorh.studio;

import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.PersistableBundle;
import android.util.AtomicFile;

import org.json.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

/** Local reader library. All network and file verification work is queued, never run on UI thread. */
final class NativeReaderStore {
    static final String BUNDLED="BUNDLED",DOWNLOADED="DOWNLOADED",QUEUED="QUEUED",DOWNLOADING="DOWNLOADING",FAILED="FAILED",MISSING="MISSING";
    static final String IDLE="IDLE",REFRESHING="REFRESHING",AVAILABLE="AVAILABLE";
    static final String FEED_JOB="feed", DOWNLOAD_JOB="download", VERIFY_JOB="verify";
    private static final String ASSET_ROOT="native-reader/";
    private static final int FEED_ID=9310, FIRST_CHAPTER_JOB=20000;
    private static final Object LOCK=new Object();
    private static final Set<String> PROCESS_RETAINED=new HashSet<>();
    private static final java.util.concurrent.atomic.AtomicBoolean COLD_START=new java.util.concurrent.atomic.AtomicBoolean(false);
    final Context context;
    final SharedPreferences prefs;
    final File root;
    private final JobScheduler jobs;
    private JSONObject bundledCache,feedCache;
    private long feedStamp=-1,feedBytes=-1;
    private final Map<String,Installed> installedCache=new HashMap<>();
    private static class Installed {
        final String hash;final File directory;final JSONObject story,chapter;
        Installed(String h,File d,JSONObject s,JSONObject c){hash=h;directory=d;story=s;chapter=c;}
    }

    NativeReaderStore(Context c){
        context=c.getApplicationContext();
        prefs=context.getSharedPreferences("olorh-native-reader-v1",Context.MODE_PRIVATE);
        root=new File(context.getFilesDir(),"native-reader");
        jobs=(JobScheduler)context.getSystemService(Context.JOB_SCHEDULER_SERVICE);
    }
    boolean isOnline(){return prefs.getBoolean("online",false);}
    void setOnline(boolean on){
        synchronized(LOCK){
            prefs.edit().putBoolean("online",on).commit();
            if(!on&&jobs!=null){
                prefs.edit().remove("feed.token").commit();jobs.cancel(FEED_ID);
                prefs.edit().putString("feed.status",IDLE).putString("feed.error","").commit();
                for(JobInfo j:jobs.getAllPendingJobs()){
                    if(!j.getService().getClassName().equals(NativeReaderJobService.class.getName()))continue;
                    PersistableBundle extra=j.getExtras();
                    if(!DOWNLOAD_JOB.equals(extra.getString("type")))continue;
                    String key=extra.getString("key");
                    if(key!=null){
                        // Invalidate the active execution token before cancel; keep partial archive for next enable.
                        prefs.edit().putString("token."+key,UUID.randomUUID().toString())
                            .putString("status."+key,QUEUED).putString("error."+key,"Paused while offline.").commit();
                    }
                    jobs.cancel(j.getId());
                }
            }
        }
        if(on){resumePending();queueFeedRefresh();}
    }
    void start(){
        if(COLD_START.compareAndSet(false,true))new Thread(this::cleanupOldRevisions,"reader-revisions").start();
        resumePending();if(isOnline())queueFeedRefresh();
    }
    private void cleanupOldRevisions(){
        // Only once per process, before this process can replace a revision. Any
        // later update keeps prior files so pages already open remain coherent.
        synchronized(LOCK){
            File chapters=new File(root,"chapters");File[] stories=chapters.listFiles();
            if(stories==null)return;
            for(File story:stories){
                if(!story.isDirectory()||!NativeReaderContent.id(story.getName()))continue;
                File[] list=story.listFiles();if(list==null)continue;
                for(File chapter:list){
                    if(!chapter.isDirectory()||!NativeReaderContent.id(chapter.getName()))continue;
                    String active=prefs.getString("installed."+key(story.getName(),chapter.getName()),"");
                    File[] revisions=chapter.listFiles();if(revisions==null)continue;
                    String token=prefs.getString("token."+key(story.getName(),chapter.getName()),"");
                    for(File r:revisions)if((NativeReaderContent.sha(r.getName())&&!r.getName().equals(active)&&!PROCESS_RETAINED.contains(r.getAbsolutePath()))||
                        r.getName().startsWith("stage-")&&!r.getName().equals("stage-"+token))detachAndDelete(r);
                }
            }
        }
    }
    private static String key(String story,String chapter){
        if(!NativeReaderContent.id(story)||!NativeReaderContent.id(chapter))throw new IllegalArgumentException("Invalid story/chapter identifier.");
        return story+":"+chapter;
    }
    private static String[] parts(String key){return key.split(":",-1);}
    private File feedFile(){return new File(root,"feed.json");}
    private JSONObject empty(){
        try{return new JSONObject().put("schemaVersion",1).put("version","empty").put("stories",new JSONArray());}
        catch(JSONException e){return new JSONObject();}
    }
    private static JSONObject copy(JSONObject value){try{return value==null?null:new JSONObject(value.toString());}catch(JSONException e){return null;}}
    private synchronized JSONObject bundle(){
        if(bundledCache==null)try(InputStream in=context.getAssets().open(ASSET_ROOT+"catalog.json")){
            bundledCache=NativeReaderContent.parseCatalog(NativeReaderContent.read(in,NativeReaderContent.MAX_CATALOG),false);
        }catch(Exception e){bundledCache=empty();}
        return bundledCache;
    }
    private synchronized JSONObject feed(){
        File f=feedFile();long stamp=f.lastModified(),bytes=f.length();
        if(feedCache!=null&&feedStamp==stamp&&feedBytes==bytes)return feedCache;
        feedStamp=stamp;feedBytes=bytes;
        try(InputStream in=new AtomicFile(f).openRead()){
            feedCache=NativeReaderContent.parseCatalog(NativeReaderContent.read(in,NativeReaderContent.MAX_CATALOG),true);
        }catch(Exception e){feedCache=empty();}
        return feedCache;
    }
    private JSONObject bundledChapter(String story,String chapter){
        JSONObject b=NativeReaderContent.chapter(bundle(),story,chapter);
        return b!=null&&b.optBoolean("bundled",false)?b:null;
    }
    private JSONObject remoteChapter(String story,String chapter){return NativeReaderContent.chapter(feed(),story,chapter);}
    private File chapterDirectory(String st,String ch){return new File(new File(new File(root,"chapters"),st),ch);}
    private File installDirectory(String st,String ch,String hash){return new File(chapterDirectory(st,ch),hash);}
    private synchronized Installed installed(String st,String ch){
        String k=key(st,ch),hash=prefs.getString("installed."+k,"");
        Installed cached=installedCache.get(k);
        if(cached!=null&&hash.equals(cached.hash)&&cached.directory.isDirectory())return cached;
        installedCache.remove(k);
        if(!NativeReaderContent.sha(hash))return null;
        File dir=installDirectory(st,ch,hash);
        try(InputStream in=new FileInputStream(new File(dir,"metadata.json"))){
            JSONObject value=new JSONObject(new String(NativeReaderContent.read(in,NativeReaderContent.MAX_CATALOG),StandardCharsets.UTF_8));
            JSONObject story=value.getJSONObject("story"),chapter=value.getJSONObject("chapter");
            if(!st.equals(story.optString("id"))||!ch.equals(chapter.optString("id"))||!hash.equals(chapter.getJSONObject("archive").optString("sha256")))return null;
            for(Map.Entry<String,JSONObject> e:NativeReaderContent.files(st,ch,chapter).entrySet()){
                File f=NativeReaderContent.child(dir,e.getKey());
                if(!f.isFile()||f.length()!=e.getValue().getLong("bytes"))return null;
            }
            Installed i=new Installed(hash,dir,story,chapter);installedCache.put(k,i);return i;
        }catch(Exception e){return null;}
    }
    private JSONObject localChapter(String story,String chapter){
        Installed i=installed(story,chapter);
        return i!=null?i.chapter:bundledChapter(story,chapter);
    }
    boolean canRead(String story,String chapter){try{return localChapter(story,chapter)!=null;}catch(Exception e){return false;}}
    private boolean savedBundle(String story,String chapter,JSONObject b){
        if(b==null)return false;
        try{return NativeReaderContent.fingerprint(story,chapter,b).equals(prefs.getString("saved."+key(story,chapter),""));}
        catch(Exception e){return false;}
    }
    private boolean isSaved(String story,String chapter){
        return installed(story,chapter)!=null || savedBundle(story,chapter,bundledChapter(story,chapter));
    }
    boolean hasChapterUpdate(String story,String chapter){
        try{JSONObject remote=remoteChapter(story,chapter),local=localChapter(story,chapter);
            return isOnline()&&remote!=null&&remote.optJSONObject("archive")!=null&&local!=null&&!NativeReaderContent.sameContent(story,chapter,remote,local);
        }catch(Exception e){return false;}
    }
    JSONObject chapter(String story,String chapter){
        synchronized(LOCK){try{
            JSONObject local=localChapter(story,chapter),remote=remoteChapter(story,chapter),v=copy(local!=null?local:remote);
            if(v!=null){
                Installed chosen=installed(story,chapter);
                v.put("bundled",chosen==null&&bundledChapter(story,chapter)!=null);
                v.put("_storage",chosen!=null?"installed":bundledChapter(story,chapter)!=null?"bundled":"missing");
                v.put("_revision",chosen!=null?chosen.hash:"");
                v.put("updateAvailable",hasChapterUpdate(story,chapter));v.put("savedOffline",isSaved(story,chapter));
            }
            return v;
        }catch(Exception e){return null;}}
    }
    private static void mergeStories(JSONObject source,LinkedHashMap<String,JSONObject> stories,LinkedHashMap<String,LinkedHashSet<String>> ids)throws Exception{
        JSONArray items=source.optJSONArray("stories");if(items==null)return;
        for(int i=0;i<items.length();i++){
            JSONObject story=items.getJSONObject(i);String st=story.getString("id");
            stories.put(st,copy(story));
            LinkedHashSet<String> chapters=ids.computeIfAbsent(st,k->new LinkedHashSet<>());
            JSONArray a=story.optJSONArray("chapters");
            if(a!=null)for(int j=0;j<a.length();j++)chapters.add(a.getJSONObject(j).getString("id"));
        }
    }
    JSONObject catalog(){
        try{
            LinkedHashMap<String,JSONObject> stories=new LinkedHashMap<>();
            LinkedHashMap<String,LinkedHashSet<String>> ids=new LinkedHashMap<>();
            JSONObject b=bundle(),f=feed();mergeStories(b,stories,ids);mergeStories(f,stories,ids);
            for(String name:prefs.getAll().keySet())if(name.startsWith("installed.")){
                String[] k=parts(name.substring("installed.".length()));if(k.length!=2||!NativeReaderContent.id(k[0])||!NativeReaderContent.id(k[1]))continue;
                Installed i=installed(k[0],k[1]);if(i!=null){stories.putIfAbsent(k[0],copy(i.story));ids.computeIfAbsent(k[0],x->new LinkedHashSet<>()).add(k[1]);}
            }
            JSONArray out=new JSONArray();
            for(Map.Entry<String,JSONObject> pair:stories.entrySet()){
                String st=pair.getKey();JSONObject meta=pair.getValue();JSONArray chapters=new JSONArray();
                for(String ch:ids.getOrDefault(st,new LinkedHashSet<>())){JSONObject item=chapter(st,ch);if(item!=null)chapters.put(item);}
                meta.put("chapters",chapters);if(chapters.length()>0)out.put(meta);
            }
            return new JSONObject().put("schemaVersion",1).put("version",!f.optString("version","empty").equals("empty")?f.optString("version"):b.optString("version")).put("stories",out);
        }catch(Exception e){return empty();}
    }
    JSONArray stories(boolean downloadedOnly){
        try{
            JSONArray src=catalog().getJSONArray("stories"),out=new JSONArray();
            for(int i=0;i<src.length();i++){
                JSONObject st=src.getJSONObject(i);String id=st.getString("id");JSONArray chapters=new JSONArray(),all=st.getJSONArray("chapters");
                for(int j=0;j<all.length();j++){
                    JSONObject ch=all.getJSONObject(j);String cid=ch.getString("id");
                    if(downloadedOnly?isSaved(id,cid):isOnline()||canRead(id,cid))chapters.put(ch);
                }
                if(chapters.length()>0)out.put(st.put("chapters",chapters));
            }
            return out;
        }catch(Exception e){return new JSONArray();}
    }
    String chapterStatus(String story,String chapter){
        try{
            String st=prefs.getString("status."+key(story,chapter),"");
            if(st.equals(QUEUED)||st.equals(DOWNLOADING)||st.equals(FAILED))return st;
            if(isSaved(story,chapter))return DOWNLOADED;
            return bundledChapter(story,chapter)!=null?BUNDLED:MISSING;
        }catch(Exception e){return MISSING;}
    }
    int progress(String story,String chapter){
        try{if(chapterStatus(story,chapter).equals(DOWNLOADED))return 100;return Math.max(0,Math.min(99,prefs.getInt("progress."+key(story,chapter),0)));}
        catch(Exception e){return 0;}
    }
    String chapterError(String story,String chapter){try{return prefs.getString("error."+key(story,chapter),"");}catch(Exception e){return "";}}
    String feedStatus(){return prefs.getString("feed.status",IDLE);}
    String feedError(){return prefs.getString("feed.error","");}
    int getReadPage(String story,String chapter){try{return Math.max(0,prefs.getInt("page."+key(story,chapter),0));}catch(Exception e){return 0;}}
    void saveReadPage(String story,String chapter,int page){try{prefs.edit().putInt("page."+key(story,chapter),Math.max(0,page)).apply();}catch(Exception ignored){}}
    private InputStream openFile(String story,String chapter,JSONObject file,Installed installed)throws IOException {
        String path=file.optString("path");
        if(!NativeReaderContent.safePath(path)||!path.startsWith(NativeReaderContent.chapterPrefix(story,chapter)))throw new IOException("Invalid content path.");
        if(installed==null)return context.getAssets().open(ASSET_ROOT+path);
        File f=NativeReaderContent.child(installed.directory,path);
        if(!f.isFile()||f.length()!=file.optLong("bytes",-1))throw new IOException("Downloaded page is incomplete.");
        return new BufferedInputStream(new FileInputStream(f));
    }
    private Installed pinnedInstalled(JSONObject snapshot,String st,String ch)throws IOException {
        if(snapshot==null||!ch.equals(snapshot.optString("id")))throw new IOException("Invalid chapter snapshot.");
        String hash=snapshot.optString("_revision"),storage=snapshot.optString("_storage");
        if("bundled".equals(storage)){
            JSONObject actual=bundledChapter(st,ch);
            if(!NativeReaderContent.sameContent(st,ch,snapshot,actual))throw new IOException("Bundled chapter changed. Reopen this chapter.");
            return null;
        }
        if(!"installed".equals(storage)||!NativeReaderContent.sha(hash))throw new IOException("Chapter not downloaded.");
        File dir=installDirectory(st,ch,hash);
        try(InputStream in=new FileInputStream(new File(dir,"metadata.json"))){
            JSONObject disk=new JSONObject(new String(NativeReaderContent.read(in,NativeReaderContent.MAX_CATALOG),StandardCharsets.UTF_8));
            JSONObject story=disk.getJSONObject("story"),chapter=disk.getJSONObject("chapter");
            if(!st.equals(story.optString("id"))||!ch.equals(chapter.optString("id"))||
               !hash.equals(chapter.getJSONObject("archive").optString("sha256"))||
               !NativeReaderContent.sameContent(st,ch,snapshot,chapter))throw new IOException("Stored chapter revision changed.");
            return new Installed(hash,dir,story,chapter);
        }catch(IOException e){throw e;}catch(Exception e){throw new IOException("Cannot open verified chapter revision.",e);}
    }
    static final class PinnedChapter implements AutoCloseable {
        final JSONObject metadata;
        private final NativeReaderStore store;private final String story,chapter;private final Installed installed;
        PinnedChapter(NativeReaderStore store,String story,String chapter,JSONObject meta,Installed installed){
            this.store=store;this.story=story;this.chapter=chapter;this.metadata=meta;this.installed=installed;
        }
        InputStream openPage(String page)throws IOException{
            JSONObject file=NativeReaderContent.find(metadata.optJSONArray("pages"),"id",page);
            if(file==null)throw new IOException("Page is not in this chapter revision.");
            return store.openFile(story,chapter,file,installed);
        }
        String readText()throws IOException{
            JSONObject text=metadata.optJSONObject("text");if(text==null)return "";
            try(InputStream in=store.openFile(story,chapter,text,installed)){return new String(NativeReaderContent.read(in,NativeReaderContent.MAX_TEXT),StandardCharsets.UTF_8);}
        }
        @Override public void close(){/* prior verified revisions remain until next cold startup */}
    }
    PinnedChapter pinChapter(String st,String ch)throws IOException {
        synchronized(LOCK){
            JSONObject snapshot=chapter(st,ch);if(snapshot==null)throw new IOException("Chapter not available.");
            return pinSnapshot(snapshot,st,ch);
        }
    }
    private PinnedChapter pinSnapshot(JSONObject snapshot,String st,String ch)throws IOException{
        synchronized(LOCK){
            JSONObject safe=copy(snapshot);Installed i=pinnedInstalled(safe,st,ch);
            if(i!=null)PROCESS_RETAINED.add(i.directory.getAbsolutePath());
            return new PinnedChapter(this,st,ch,safe,i);
        }
    }
    InputStream openPage(JSONObject snapshot,String st,String ch,String page)throws IOException{
        return pinSnapshot(snapshot,st,ch).openPage(page);
    }
    String readChapterText(JSONObject snapshot,String st,String ch)throws IOException{
        return pinSnapshot(snapshot,st,ch).readText();
    }
    InputStream openPage(String st,String ch,String page)throws IOException {return pinChapter(st,ch).openPage(page);}
    String readChapterText(String st,String ch)throws IOException {return pinChapter(st,ch).readText();}


    private JobInfo.Builder job(int id,String type,String key,String token,boolean network){
        PersistableBundle b=new PersistableBundle();b.putString("type",type);
        if(key!=null)b.putString("key",key);if(token!=null)b.putString("token",token);
        JobInfo.Builder j=new JobInfo.Builder(id,new ComponentName(context,NativeReaderJobService.class)).setExtras(b)
            .setPersisted(true).setBackoffCriteria(30000,JobInfo.BACKOFF_POLICY_EXPONENTIAL);
        if(network)j.setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY);
        return j;
    }
    private int chapterJobId(String key){
        int id=prefs.getInt("job."+key,-1);
        if(id<0){id=Math.max(FIRST_CHAPTER_JOB,prefs.getInt("nextJob",FIRST_CHAPTER_JOB));prefs.edit().putInt("job."+key,id).putInt("nextJob",id+1).commit();}
        return id;
    }
    private void state(String key,String token,String status,int percent,String error){
        synchronized(LOCK){
            if(token!=null&&!token.equals(prefs.getString("token."+key,"")))return;
            prefs.edit().putString("status."+key,status).putInt("progress."+key,Math.max(0,Math.min(100,percent)))
                .putString("error."+key,error==null?"":error).commit();
        }
    }
    void queueDownload(String story,String chapter){
        synchronized(LOCK){
            String k;
            try{k=key(story,chapter);}catch(Exception e){return;}
            int id=chapterJobId(k);if(jobs==null){state(k,null,FAILED,0,"Background scheduler is unavailable.");return;}
            if(jobs.getPendingJob(id)!=null&&(chapterStatus(story,chapter).equals(QUEUED)||chapterStatus(story,chapter).equals(DOWNLOADING)))return;
            JSONObject local=localChapter(story,chapter),remote=remoteChapter(story,chapter),bundle=bundledChapter(story,chapter);
            if(installed(story,chapter)!=null&&!hasChapterUpdate(story,chapter))return;
            String type=null;
            if(isOnline()&&remote!=null&&remote.optJSONObject("archive")!=null&&(local==null||!NativeReaderContent.sameContent(story,chapter,remote,local)))type=DOWNLOAD_JOB;
            else if(bundle!=null)type=VERIFY_JOB;
            else if(isOnline()&&remote!=null&&remote.optJSONObject("archive")!=null)type=DOWNLOAD_JOB;
            if(type==null){state(k,null,FAILED,0,isOnline()?"No published chapter archive.":"Go online to download this chapter.");return;}
            String token=UUID.randomUUID().toString();
            prefs.edit().putString("token."+k,token).putString("type."+k,type).putInt("attempt."+k,0).commit();
            state(k,token,QUEUED,0,"");
            scheduleChapter(id,k,token,type);
        }
    }
    private void scheduleChapter(int id,String key,String token,String type){
        try{
            if(DOWNLOAD_JOB.equals(type)&&!isOnline())return;
            int result=jobs.schedule(job(id,type,key,token,DOWNLOAD_JOB.equals(type)).build());
            if(result!=JobScheduler.RESULT_SUCCESS)state(key,token,FAILED,progressFor(key),"Android could not schedule the chapter. Tap to retry.");
        }catch(Exception e){state(key,token,FAILED,progressFor(key),"Could not schedule chapter: "+message(e));}
    }
    private int progressFor(String key){return prefs.getInt("progress."+key,0);}
    void queueFeedRefresh(){
        synchronized(LOCK){
            if(!isOnline()||jobs==null)return;
            if(jobs.getPendingJob(FEED_ID)!=null)return;
            String token=UUID.randomUUID().toString();
            prefs.edit().putString("feed.token",token).putString("feed.status",QUEUED).putString("feed.error","").putInt("feed.attempt",0).commit();
            try{
                if(jobs.schedule(job(FEED_ID,FEED_JOB,null,token,true).build())!=JobScheduler.RESULT_SUCCESS)setFeedState(FAILED,"Android could not schedule refresh.");
            }catch(Exception e){setFeedState(FAILED,message(e));}
        }
    }
    private void resumePending(){
        synchronized(LOCK){
            if(jobs==null)return;
            for(String name:prefs.getAll().keySet()){
                if(!name.startsWith("status."))continue;
                String k=name.substring(7),status=prefs.getString(name,""),type=prefs.getString("type."+k,""),token=prefs.getString("token."+k,"");
                if(!(QUEUED.equals(status)||DOWNLOADING.equals(status))||token.isEmpty()||!(VERIFY_JOB.equals(type)||DOWNLOAD_JOB.equals(type)))continue;
                if(DOWNLOAD_JOB.equals(type)&&!isOnline())continue;
                int id=chapterJobId(k);if(jobs.getPendingJob(id)==null){state(k,token,QUEUED,progressFor(k),"Resuming chapter download.");scheduleChapter(id,k,token,type);}
            }
        }
    }
    void deleteDownload(String story,String chapter){
        synchronized(LOCK){
            try{
                String k=key(story,chapter);int id=prefs.getInt("job."+k,-1);
                // Invalidate prior job first; it cannot publish a finished archive after delete.
                prefs.edit().remove("installed."+k).remove("saved."+k).remove("status."+k).remove("progress."+k)
                    .remove("error."+k).remove("token."+k).remove("type."+k).remove("attempt."+k).commit();
                if(id>=0&&jobs!=null)jobs.cancel(id);
                File dir=chapterDirectory(story,chapter);File[] children=dir.listFiles();
                if(children!=null)for(File revision:children)if(!PROCESS_RETAINED.contains(revision.getAbsolutePath()))detachAndDelete(revision);
                detachAndDelete(partsDirectory(story,chapter));
                synchronized(this){installedCache.remove(k);}
            }catch(Exception ignored){}
        }
    }
    private File partsDirectory(String st,String ch){return new File(new File(new File(root,"parts"),st),ch);}
    private void detachAndDelete(File dir) {
        if(!dir.exists())return;
        try{
            File trash=new File(root,"trash");NativeReaderContent.mkdir(trash);
            File moved=new File(trash,UUID.randomUUID().toString());
            // Rename is fast, and prevents an old deletion from touching a newly queued chapter.
            if(dir.renameTo(moved))new Thread(()->NativeReaderContent.deleteTree(moved),"reader-trash").start();
        }catch(IOException ignored){}
    }
    boolean jobStillWanted(String type,String k,String token){
        if(token==null)return false;
        if(FEED_JOB.equals(type))return isOnline()&&token.equals(prefs.getString("feed.token",""));
        return k!=null&&token.equals(prefs.getString("token."+k,""))&&(VERIFY_JOB.equals(type)||isOnline());
    }
    private static String message(Exception e){String m=e.getMessage();return m==null?e.getClass().getSimpleName():m.substring(0,Math.min(m.length(),240));}
    private void setFeedState(String state,String error){prefs.edit().putString("feed.status",state).putString("feed.error",error==null?"":error).commit();}

    // JobService invokes these methods on worker threads; only final status/commit uses the lock.
    boolean runFeed(String token,NativeReaderContent.Cancel stopped){
        NativeReaderContent.Cancel cancel=()->NativeReaderContent.cancelled(stopped)||!jobStillWanted(FEED_JOB,null,token);
        if(NativeReaderContent.cancelled(cancel))return false;
        setFeedState(REFRESHING,"");
        try{
            JSONObject next=NativeReaderContent.fetchFeed(NativeReaderHttp::fetch);
            NativeReaderContent.requireRunning(cancel);
            synchronized(LOCK){
                if(NativeReaderContent.cancelled(cancel))return false;
                NativeReaderContent.mkdir(root);AtomicFile file=new AtomicFile(feedFile());
                FileOutputStream out=null;
                try{out=file.startWrite();out.write(next.toString().getBytes(StandardCharsets.UTF_8));file.finishWrite(out);out=null;}
                catch(IOException e){if(out!=null)file.failWrite(out);throw e;}
                synchronized(this){feedCache=null;feedStamp=-1;}
                prefs.edit().putInt("feed.attempt",0).commit();setFeedState(AVAILABLE,"");
            }
            // Auto-fetch only changed previously readable chapters. New stories/chapters
            // stay in the catalog until the reader chooses Download.
            JSONArray stories=next.getJSONArray("stories");
            for(int i=0;i<stories.length()&&!NativeReaderContent.cancelled(cancel);i++){
                JSONObject story=stories.getJSONObject(i);String st=story.getString("id");
                JSONArray chapters=story.getJSONArray("chapters");
                for(int j=0;j<chapters.length()&&!NativeReaderContent.cancelled(cancel);j++){
                    String ch=chapters.getJSONObject(j).getString("id");
                    if(canRead(st,ch)&&hasChapterUpdate(st,ch))queueDownload(st,ch);
                }
            }
            return false;
        }catch(Exception e){
            if(!jobStillWanted(FEED_JOB,null,token))return false;
            if(NativeReaderContent.cancelled(stopped)){setFeedState(QUEUED,"");return true;}
            int attempt=prefs.getInt("feed.attempt",0)+1;prefs.edit().putInt("feed.attempt",attempt).commit();
            boolean retry=attempt<4;setFeedState(retry?QUEUED:FAILED,message(e));return retry;
        }
    }
    boolean runChapter(String k,String token,String type,NativeReaderContent.Cancel stopped){
        String[] x=parts(k==null?"":k);
        if(x.length!=2||!NativeReaderContent.id(x[0])||!NativeReaderContent.id(x[1])||token==null)return false;
        String st=x[0],ch=x[1];boolean network=DOWNLOAD_JOB.equals(type);
        NativeReaderContent.Cancel cancel=()->NativeReaderContent.cancelled(stopped)||!token.equals(prefs.getString("token."+k,""))||network&&!isOnline();
        if(NativeReaderContent.cancelled(cancel))return false;
        state(k,token,DOWNLOADING,progressFor(k),"");
        File staging=null;
        try{
            NativeReaderContent.Progress progress=n->{if(n!=progressFor(k))state(k,token,DOWNLOADING,n,"");};
            if(VERIFY_JOB.equals(type)){
                JSONObject meta=bundledChapter(st,ch);if(meta==null)throw new IOException("Bundled chapter is not available.");
                LinkedHashMap<String,JSONObject> files=NativeReaderContent.files(st,ch,meta);
                long all=0,done=0;for(JSONObject f:files.values())all+=f.getLong("bytes");
                byte[] buffer=new byte[32768];
                for(Map.Entry<String,JSONObject> entry:files.entrySet()){
                    NativeReaderContent.requireRunning(cancel);long bytes=entry.getValue().getLong("bytes"),count=0;
                    java.security.MessageDigest sha=java.security.MessageDigest.getInstance("SHA-256");
                    try(InputStream in=context.getAssets().open(ASSET_ROOT+entry.getKey())){
                        int n;while((n=in.read(buffer))!=-1){NativeReaderContent.requireRunning(cancel);count+=n;if(count>bytes)throw new IOException("Bundled page size changed.");sha.update(buffer,0,n);progress.changed((int)(99*(done+count)/Math.max(1,all)));}
                    }
                    if(count!=bytes||!NativeReaderContent.hex(sha.digest()).equals(entry.getValue().getString("sha256")))throw new IOException("Bundled page verification failed.");
                    done+=bytes;
                }
                synchronized(LOCK){
                    NativeReaderContent.requireRunning(cancel);
                    prefs.edit().putString("saved."+k,NativeReaderContent.fingerprint(st,ch,meta)).commit();
                    state(k,token,DOWNLOADED,100,"");
                }
            }else if(network){
                JSONObject meta=copy(remoteChapter(st,ch)),story=copy(NativeReaderContent.story(feed(),st));
                if(meta==null||story==null)throw new IOException("Published chapter is no longer listed.");
                JSONObject archive=meta.getJSONObject("archive");String hash=archive.getString("sha256");
                File partsDir=partsDirectory(st,ch);
                File part=new File(partsDir,hash+".part");
                NativeReaderContent.mkdir(partsDir);long needed=Math.max(0,archive.getLong("bytes")-part.length());
                for(JSONObject asset:NativeReaderContent.files(st,ch,meta).values())needed+=asset.getLong("bytes");
                if(partsDir.getUsableSpace()>0&&partsDir.getUsableSpace()<needed+8L*1024*1024)throw new IOException("Not enough local storage for a verified chapter.");
                NativeReaderHttp.download(archive,part,cancel,progress);
                File parent=chapterDirectory(st,ch);NativeReaderContent.mkdir(parent);
                staging=new File(parent,"stage-"+token);
                NativeReaderContent.unpackVerified(part,staging,st,ch,meta,cancel,progress);
                story.remove("chapters");
                NativeReaderContent.writeFile(new File(staging,"metadata.json"),new JSONObject().put("story",story).put("chapter",meta).toString().getBytes(StandardCharsets.UTF_8));
                File dest=installDirectory(st,ch,hash);
                // A delete/re-download of the exact same archive may find a revision
                // still pinned by an old reader. Verify it read-only, and never
                // replace its files while that process could still be decoding it.
                boolean verifiedRetained=false;
                boolean retained;
                synchronized(LOCK){retained=PROCESS_RETAINED.contains(dest.getAbsolutePath())&&dest.isDirectory();}
                if(retained){
                    NativeReaderContent.verifyInstalledDirectory(dest,st,ch,meta,cancel);
                    verifiedRetained=true;
                }
                synchronized(LOCK){
                    NativeReaderContent.requireRunning(cancel);
                    String old=prefs.getString("installed."+k,"");
                    if(dest.exists()&&(!hash.equals(old)||installed(st,ch)==null)){
                        if(PROCESS_RETAINED.contains(dest.getAbsolutePath())){
                            if(!verifiedRetained)throw new IOException("Stored revision is in use. Retry after reopening the app.");
                            // Same previously verified bytes; publish only the marker.
                        }else{
                            detachAndDelete(dest);
                            if(dest.exists())throw new IOException("Cannot safely replace orphaned chapter revision.");
                        }
                    }
                    if(!dest.exists()&&!staging.renameTo(dest))throw new IOException("Cannot publish verified chapter atomically.");
                    if(!prefs.edit().putString("installed."+k,hash).commit())throw new IOException("Cannot save verified chapter index.");
                    synchronized(this){installedCache.remove(k);}
                    state(k,token,DOWNLOADED,100,"");
                    if(NativeReaderContent.sha(old)&&!old.equals(hash))PROCESS_RETAINED.add(installDirectory(st,ch,old).getAbsolutePath());
                }
                part.delete();NativeReaderContent.deleteTree(partsDir);
            }else return false;
            prefs.edit().putInt("attempt."+k,0).commit();return false;
        }catch(Exception e){
            if(NativeReaderContent.cancelled(cancel)){
                if(token.equals(prefs.getString("token."+k,"")))state(k,token,QUEUED,progressFor(k),network&&!isOnline()?"Paused while offline.":"Download paused; resuming.");
                return token.equals(prefs.getString("token."+k,""))&&(!network||isOnline());
            }
            int attempt=prefs.getInt("attempt."+k,0)+1;prefs.edit().putInt("attempt."+k,attempt).commit();
            boolean retry=network&&attempt<5;
            state(k,token,retry?QUEUED:FAILED,progressFor(k),message(e));return retry;
        }finally{
            if(staging!=null)NativeReaderContent.deleteTree(staging);
        }
    }
}
