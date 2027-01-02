package com.olorh.studio;

import android.app.*;
import android.os.*;
import android.content.*;
import android.content.pm.PackageInfo;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.view.*;
import android.widget.*;
import android.text.*;
import android.util.LruCache;
import org.json.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;

/** Native Android reader. No WebView, HTML or JavaScript is instantiated here. */
public final class NativeReaderActivity extends Activity {
    private NativeReaderStore store;
    private android.content.SharedPreferences prefs;
    private final ExecutorService io=Executors.newFixedThreadPool(3);
    private final Handler handler=new Handler(Looper.getMainLooper());
    private final Map<String,TextView> statusLabels=new HashMap<>();
    private final Map<String,ProgressBar> progressBars=new HashMap<>();
    private final LruCache<String,Bitmap> coverCache=new LruCache<>(8);
    private final Map<String,Button> downloadButtons=new HashMap<>();
    private final LruCache<String,Bitmap> bitmaps=new LruCache<String,Bitmap>(18*1024*1024){
        @Override protected int sizeOf(String key,Bitmap b){return b.getAllocationByteCount();}
    };
    private LinearLayout shell, top, bottom;
    private FrameLayout content;
    private ListView readerList;
    private TextView navTitle, navSub, readerCounter, catalogStatus, downloadsSummary;
    private boolean completedOnly=true;
    private String downloadsSignature="";
    private final List<String[]> downloadKeys=new ArrayList<>(),readerActiveKeys=new ArrayList<>();
    private final Set<String> savedDownloadKeys=new HashSet<>();
    private String lastFeedState="";
    private final Set<String> inFlight=new HashSet<>();
    private final Map<String,List<PageCell>> waiting=new HashMap<>();
    private boolean readerNovel,preferNovel,light,checkingUpdate;
    private volatile boolean dead;
    private String tab="Discover", storyId="", chapterId="", query="";
    private JSONObject readerStory,readerChapter;
    private NativeReaderStore.PinnedChapter readerPin;
    private static final class RetainedReader {
        final JSONObject story; final NativeReaderStore.PinnedChapter pin;
        RetainedReader(JSONObject story,NativeReaderStore.PinnedChapter pin){this.story=story;this.pin=pin;}
    }
    private int ink,bg,surface,muted,accent,edge,readerPage=0,readerTotal=0;
    private volatile int readerGeneration=0;
    private float novelScale=1.0f;
    private static final String DISCOVER="Discover", LIBRARY="Library", DOWNLOADS="Downloads", SETTINGS="Settings";
    private final Runnable poll=new Runnable(){public void run(){
        if(dead)return;
        refreshStatuses();
        handler.postDelayed(this,1500);
    }};

    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        store=new NativeReaderStore(getApplicationContext());
        store.start();
        prefs=getSharedPreferences("native-reader-ui",MODE_PRIVATE);
        light=prefs.getBoolean("light",false);
        novelScale=prefs.getFloat("fontScale",1f);
        preferNovel=prefs.getBoolean("novel",false);readerNovel=preferNovel;
        palette(); buildShell();
        if(state!=null){
            tab=state.getString("tab",DISCOVER);storyId=state.getString("story","");
            chapterId=state.getString("chapter","");
            readerNovel=state.getBoolean("novel",readerNovel);
        }
        JSONObject s=findStory(storyId),c=s==null?null:store.chapter(storyId,chapterId);
        Object retained=getLastNonConfigurationInstance();
        if(retained instanceof RetainedReader){RetainedReader r=(RetainedReader)retained;showReaderSnapshot(r.story,r.pin.metadata,r.pin);}
        else if(s!=null&&c!=null&&!chapterId.isEmpty())showReader(s,c);
        else if(s!=null&&!storyId.isEmpty())showDetail(s);
        else showTab(tab);
        handler.post(poll);
    }
    @Override protected void onSaveInstanceState(Bundle b){
        b.putString("tab",tab);b.putString("story",storyId);b.putString("chapter",chapterId);b.putBoolean("novel",readerNovel);super.onSaveInstanceState(b);
    }
    @Override protected void onPause(){persistReading();super.onPause();}
    @Override public Object onRetainNonConfigurationInstance(){return readerPin!=null&&readerStory!=null?new RetainedReader(readerStory,readerPin):null;}
    @Override protected void onDestroy(){dead=true;handler.removeCallbacksAndMessages(null);io.shutdownNow();if(!isChangingConfigurations())closeReaderPin();bitmaps.evictAll();coverCache.evictAll();super.onDestroy();}
    private void closeReaderPin(){if(readerPin!=null){readerPin.close();readerPin=null;}}
    @Override public void onBackPressed(){
        if(readerStory!=null){persistReading();JSONObject s=readerStory;readerStory=null;readerChapter=null;chapterId="";showDetail(s);}
        else if(!storyId.isEmpty()){storyId="";showTab(tab);}
        else if(!DISCOVER.equals(tab)){showTab(DISCOVER);}
        else super.onBackPressed();
    }
    private void palette(){
        bg=Color.parseColor(light?"#F3F5F8":"#12151C");
        surface=Color.parseColor(light?"#FFFFFF":"#202532");
        ink=Color.parseColor(light?"#172437":"#F1F4FA");
        muted=Color.parseColor(light?"#516477":"#A9B4C6");
        edge=Color.parseColor(light?"#DCE1EA":"#373E50");
        accent=Color.parseColor(light?"#13634F":"#83E6BF");
        getWindow().setStatusBarColor(bg);getWindow().setNavigationBarColor(bg);
        getWindow().getDecorView().setSystemUiVisibility(light?(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR):0);
    }
    private int dp(float n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private LinearLayout col(){LinearLayout a=new LinearLayout(this);a.setOrientation(LinearLayout.VERTICAL);return a;}
    private LinearLayout row(){LinearLayout a=new LinearLayout(this);a.setOrientation(LinearLayout.HORIZONTAL);a.setGravity(Gravity.CENTER_VERTICAL);return a;}
    private TextView label(String text,float sp,int color,boolean bold){
        TextView v=new TextView(this);v.setText(text);v.setTextSize(sp);v.setTextColor(color);v.setIncludeFontPadding(true);
        if(bold)v.setTypeface(android.graphics.Typeface.DEFAULT,android.graphics.Typeface.BOLD);return v;
    }
    private GradientDrawable rounded(int fill,int stroke,int radius){
        GradientDrawable d=new GradientDrawable();d.setColor(fill);d.setCornerRadius(dp(radius));if(stroke!=0)d.setStroke(dp(1),stroke);return d;
    }
    private Button button(String text,boolean primary,Runnable action){
        Button b=new Button(this);b.setAllCaps(false);b.setText(text);b.setTextSize(14);b.setTextColor(primary?bg:ink);
        b.setTypeface(Typeface.DEFAULT,Typeface.BOLD);b.setMinHeight(dp(48));b.setMinimumHeight(dp(48));b.setPadding(dp(12),dp(7),dp(12),dp(7));b.setBackground(rounded(primary?accent:surface,primary?0:edge,14));b.setOnClickListener(v->action.run());return b;
    }
    private void add(LinearLayout p,View v,int margin){LinearLayout.LayoutParams q=new LinearLayout.LayoutParams(-1,-2);q.bottomMargin=dp(margin);p.addView(v,q);}
    private void pair(LinearLayout p,View a,View b){LinearLayout r=row();LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,-2,1);lp.rightMargin=dp(8);r.addView(a,lp);r.addView(b,new LinearLayout.LayoutParams(0,-2,1));add(p,r,9);}
    private LinearLayout card(){LinearLayout p=col();p.setPadding(dp(15),dp(15),dp(15),dp(15));p.setBackground(rounded(surface,edge,18));return p;}
    private LinearLayout screen(){
        statusLabels.clear();progressBars.clear();downloadButtons.clear();catalogStatus=null;downloadsSummary=null;
        content.removeAllViews();ScrollView sc=new ScrollView(this);sc.setFillViewport(true);sc.setClipToPadding(false);sc.setVerticalScrollBarEnabled(false);
        LinearLayout p=col();p.setPadding(dp(16),dp(12),dp(16),dp(18));sc.addView(p,new ScrollView.LayoutParams(-1,-2));content.addView(sc,new FrameLayout.LayoutParams(-1,-1));return p;
    }
    private void title(LinearLayout p,String heading,String sub){add(p,label(heading,30,ink,true),2);if(sub!=null&&!sub.isEmpty())add(p,label(sub,14,muted,false),14);}
    private void buildShell(){
        shell=col();shell.setBackgroundColor(bg);top=row();top.setPadding(dp(16),dp(8),dp(16),dp(9));top.setBackgroundColor(bg);
        shell.addView(top,new LinearLayout.LayoutParams(-1,-2));content=new FrameLayout(this);shell.addView(content,new LinearLayout.LayoutParams(-1,0,1));
        bottom=row();bottom.setPadding(dp(5),dp(5),dp(5),dp(7));bottom.setBackgroundColor(surface);shell.addView(bottom,new LinearLayout.LayoutParams(-1,-2));setContentView(shell);
    }
    private void header(String title,String subtitle,boolean back){
        top.removeAllViews();
        if(back){Button b=button("‹",false,this::onBackPressed);b.setContentDescription("Back");LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(dp(48),dp(48));p.rightMargin=dp(10);top.addView(b,p);}
        LinearLayout names=col();navTitle=label(title,20,ink,true);navTitle.setMaxLines(1);navTitle.setEllipsize(TextUtils.TruncateAt.END);names.addView(navTitle);
        navSub=label(subtitle,12,muted,false);navSub.setMaxLines(1);navSub.setEllipsize(TextUtils.TruncateAt.END);names.addView(navSub);top.addView(names,new LinearLayout.LayoutParams(0,-2,1));
        if(readerStory==null){Button toggle=button(store.isOnline()?"Online":"Offline",false,()->{
            store.setOnline(!store.isOnline());renderCurrent();
        });toggle.setContentDescription("Reading connection, switch online or offline");top.addView(toggle,new LinearLayout.LayoutParams(-2,dp(44)));}
    }
    private void nav(){
        bottom.setVisibility(View.VISIBLE);bottom.removeAllViews();
        String[][] items={{"✧",DISCOVER},{"▤",LIBRARY},{"↓",DOWNLOADS},{"⚙",SETTINGS}};
        for(String[] item:items){
            boolean selected=tab.equals(item[1]);LinearLayout cell=col();cell.setGravity(Gravity.CENTER);cell.setPadding(dp(2),dp(5),dp(2),dp(4));
            TextView icon=label(item[0],22,selected?accent:muted,true);icon.setGravity(Gravity.CENTER);cell.addView(icon,new LinearLayout.LayoutParams(-1,-2));
            TextView name=label(item[1],11,selected?accent:muted,selected);name.setGravity(Gravity.CENTER);cell.addView(name,new LinearLayout.LayoutParams(-1,-2));
            if(selected)cell.setBackground(rounded(bg,0,15));cell.setMinimumHeight(dp(56));cell.setClickable(true);cell.setFocusable(true);cell.setContentDescription(item[1]+(selected?", selected":""));cell.setOnClickListener(v->showTab(item[1]));bottom.addView(cell,new LinearLayout.LayoutParams(0,-2,1));
        }
    }
    private void showTab(String name){
        persistReading();closeReaderPin();readerStory=null;readerChapter=null;readerList=null;readerGeneration++;
        tab=Arrays.asList(DISCOVER,LIBRARY,DOWNLOADS,SETTINGS).contains(name)?name:DISCOVER;storyId="";chapterId="";
        header("OlOrh", "STORIES & SCANS",false);nav();LinearLayout p=screen();
        switch(tab){case LIBRARY:showLibrary(p);break;case DOWNLOADS:showDownloads(p);break;case SETTINGS:showSettings(p);break;default:showDiscover(p);}
    }
    private void renderCurrent(){
        if(readerStory!=null){showReader(readerStory,readerChapter);return;}
        JSONObject s=findStory(storyId);if(s!=null)showDetail(s);else showTab(tab);
    }
    private static JSONArray array(JSONObject obj,String key){JSONArray a=obj==null?null:obj.optJSONArray(key);return a==null?new JSONArray():a;}
    private String id(JSONObject ob){return ob==null?"":ob.optString("id");}
    private JSONObject findStory(String id){if(id==null||id.isEmpty())return null;JSONArray ss=store.stories(false);for(int i=0;i<ss.length();i++){JSONObject s=ss.optJSONObject(i);if(s!=null&&id.equals(id(s)))return s;}return null;}
    private Set<String> saved(){return new HashSet<>(prefs.getStringSet("favorites",Collections.emptySet()));}
    private void toggleSaved(String id){Set<String> f=saved();if(!f.add(id))f.remove(id);prefs.edit().putStringSet("favorites",f).apply();}
    private String storyTitle(JSONObject s){return s.optString("title","Untitled story");}
    private String chapterTitle(JSONObject c){String t=c.optString("title");return t.isEmpty()?"Chapter "+c.optString("number",id(c)):t;}
    private String chapterSubtitle(JSONObject c){int n=c.optInt("pageCount",array(c,"pages").length());return "Chapter "+c.optString("number",id(c))+" · "+(n>0?n+" pages":"Novel text");}
    private String titleOfStatus(String s){switch(s){case "BUNDLED":return "Included offline";case "DOWNLOADED":return "Downloaded";case "QUEUED":return "Queued";case "DOWNLOADING":return "Downloading";case "FAILED":return "Download failed";default:return "Not downloaded";}}
    private boolean available(String st){return "DOWNLOADED".equals(st);}
    private boolean isActive(String st){return "QUEUED".equals(st)||"DOWNLOADING".equals(st);}
    private boolean canQueue(String sid,String cid,String status){return !isActive(status)&&(!available(status)||store.hasChapterUpdate(sid,cid))&&(store.isOnline()||store.canRead(sid,cid)&&!available(status));}
    private String downloadLabel(String sid,String cid,String status){if(isActive(status))return "In progress";if(available(status))return store.hasChapterUpdate(sid,cid)?"↓ Update":"✓ Offline";if("BUNDLED".equals(status))return "↓ Keep offline";return "FAILED".equals(status)?"Retry":"↓ Download";}
    private void showDiscover(LinearLayout p){
        title(p,"Discover","Find your next story. Browse online and save chapters for reading anywhere.");
        EditText search=new EditText(this);search.setSingleLine(true);search.setHint("Search stories");search.setTextColor(ink);search.setHintTextColor(muted);search.setTextSize(16);search.setPadding(dp(14),dp(8),dp(14),dp(8));search.setBackground(rounded(surface,edge,13));search.setText(query);search.setContentDescription("Search stories");add(p,search,12);
        if(store.isOnline()){catalogStatus=label(feedMessage(),12,muted,false);add(p,catalogStatus,5);add(p,button("Refresh story catalog",false,()->{store.queueFeedRefresh();toast("Checking for new stories…");}),10);}
        LinearLayout list=col();p.addView(list,new LinearLayout.LayoutParams(-1,-2));fillDiscover(list,query);
        search.addTextChangedListener(new TextWatcher(){public void beforeTextChanged(CharSequence s,int start,int count,int after){}public void onTextChanged(CharSequence s,int start,int before,int count){query=s.toString();fillDiscover(list,query);}public void afterTextChanged(Editable e){}});
    }
    private void fillDiscover(LinearLayout list,String q){
        list.removeAllViews();JSONArray objects=store.stories(false);boolean found=false;
        for(int i=0;i<objects.length();i++){JSONObject s=objects.optJSONObject(i);if(s==null)continue;String bag=(storyTitle(s)+" "+s.optString("description")+" "+s.optString("genres")).toLowerCase(Locale.ROOT);if(!bag.contains(q.toLowerCase(Locale.ROOT).trim()))continue;found=true;add(list,storyCard(s,false),12);}
        if(!found)empty(list,"No matching stories","Try a different search, or switch online and refresh the catalog.");
    }
    private View storyCard(JSONObject story,boolean library){
        LinearLayout p=card(),heading=row();TextView cover=label(initials(storyTitle(story)),28,accent,true);cover.setGravity(Gravity.CENTER);cover.setBackground(rounded(bg,edge,14));
        FrameLayout art=new FrameLayout(this);art.setBackground(rounded(bg,edge,14));art.setClipToOutline(true);art.addView(cover,new FrameLayout.LayoutParams(-1,-1));heading.addView(art,new LinearLayout.LayoutParams(dp(75),dp(94)));attachCover(art,story);
        LinearLayout words=col();words.setPadding(dp(12),0,0,0);TextView name=label(storyTitle(story),20,ink,true);words.addView(name);words.addView(label(array(story,"chapters").length()+" chapters",13,muted,false));
        String st=story.optString("status");if(!st.isEmpty())words.addView(label(st,12,accent,true));heading.addView(words,new LinearLayout.LayoutParams(0,-2,1));add(p,heading,8);
        String description=story.optString("description");if(!description.isEmpty()){TextView d=label(description,14,muted,false);d.setMaxLines(3);d.setEllipsize(TextUtils.TruncateAt.END);add(p,d,10);}
        String latest=prefs.getString("last:"+id(story),"");JSONObject resume=latest.isEmpty()?null:store.chapter(id(story),latest);
        Button open=button(resume!=null&&library?"Continue reading":"View story",true,()->{if(resume!=null&&library)showReader(story,resume);else showDetail(story);});
        Button star=button(saved().contains(id(story))?"✓ Saved":"＋ Library",false,()->{toggleSaved(id(story));renderCurrent();});
        pair(p,open,star);heading.setClickable(true);heading.setOnClickListener(v->showDetail(story));return p;
    }
    private void attachCover(FrameLayout holder,JSONObject story){
        JSONArray chapters=array(story,"chapters");JSONObject selected=null,image=null;
        for(int i=0;i<chapters.length();i++){JSONObject c=chapters.optJSONObject(i);if(c!=null&&store.canRead(id(story),id(c))&&array(c,"pages").length()>0){selected=c;image=array(c,"pages").optJSONObject(0);if(image!=null)break;}}
        if(selected==null||image==null)return;
        final JSONObject c=selected,page=image;final String key=id(story)+":"+page.optString("sha256",id(page));
        ImageView preview=new ImageView(this);preview.setScaleType(ImageView.ScaleType.CENTER_CROP);preview.setContentDescription(storyTitle(story)+" cover preview");
        holder.addView(preview,new FrameLayout.LayoutParams(-1,-1));
        Bitmap cached=coverCache.get(key);if(cached!=null){preview.setImageBitmap(cached);return;}
        io.execute(()->{try{
            byte[] bytes=readBytes(store.openPage(c,id(story),id(c),id(page)),32*1024*1024);
            BitmapFactory.Options bounds=new BitmapFactory.Options();bounds.inJustDecodeBounds=true;BitmapFactory.decodeByteArray(bytes,0,bytes.length,bounds);
            BitmapFactory.Options opt=new BitmapFactory.Options();opt.inPreferredConfig=Bitmap.Config.RGB_565;int sample=1;while(bounds.outWidth/sample>200||bounds.outHeight/sample>1200)sample*=2;opt.inSampleSize=sample;
            Bitmap bitmap=BitmapFactory.decodeByteArray(bytes,0,bytes.length,opt);if(bitmap!=null){coverCache.put(key,bitmap);runOnUiThread(()->{if(!dead&&holder.isAttachedToWindow())preview.setImageBitmap(bitmap);});}
        }catch(Exception ignored){}});
    }
    private String initials(String t){String[] w=t.trim().split("\\s+");String r="";for(String word:w)if(!word.isEmpty()&&r.length()<2)r+=word.substring(0,1).toUpperCase(Locale.ROOT);return r.isEmpty()?"O":r;}
    private void showLibrary(LinearLayout p){
        title(p,"Your library","Saved stories and your reading history.");JSONArray ss=store.stories(false);Set<String> fav=saved();boolean any=false;
        for(int i=0;i<ss.length();i++){JSONObject s=ss.optJSONObject(i);if(s!=null&&(fav.contains(id(s))||!prefs.getString("last:"+id(s),"").isEmpty())){any=true;add(p,storyCard(s,true),12);}}
        if(!any){empty(p,"An empty shelf","Save a story in Discover or start a chapter to see it here.");add(p,button("Explore stories",true,()->showTab(DISCOVER)),8);}
    }
    private void empty(LinearLayout p,String heading,String detail){LinearLayout c=card();add(c,label(heading,20,ink,true),5);add(c,label(detail,14,muted,false),0);add(p,c,12);}
    private void showDetail(JSONObject s){
        persistReading();closeReaderPin();readerStory=null;readerChapter=null;readerList=null;readerGeneration++;storyId=id(s);chapterId="";
        header(storyTitle(s),"Story information",true);nav();LinearLayout p=screen();
        title(p,storyTitle(s),s.optString("description"));
        JSONArray cs=array(s,"chapters");LinearLayout info=card();
        add(info,label(cs.length()+" chapters",18,ink,true),8);
        pair(info,button(saved().contains(storyId)?"✓ In library":"＋ Add to library",false,()->{toggleSaved(id(s));showDetail(s);}),button("Download all",true,()->queueAll(s)));
        add(p,info,10);
        String last=prefs.getString("last:"+storyId,"");JSONObject recent=last.isEmpty()?null:store.chapter(storyId,last);
        if(recent!=null)add(p,button("Continue · "+chapterTitle(recent),true,()->openReader(s,recent)),12);
        add(p,label("Chapters",21,ink,true),8);
        for(int i=0;i<cs.length();i++){JSONObject c=cs.optJSONObject(i);if(c!=null)add(p,chapterCard(s,c,false),9);}
        if(cs.length()==0)empty(p,"Coming soon","No chapters have been published for this story yet.");
    }
    private void queueAll(JSONObject s){
        JSONArray cs=array(s,"chapters");int n=0;for(int i=0;i<cs.length();i++){JSONObject c=cs.optJSONObject(i);if(c==null)continue;String st=store.chapterStatus(id(s),id(c));if(canQueue(id(s),id(c),st)){store.queueDownload(id(s),id(c));n++;}}toast(n>0?"Queued "+n+" chapters. You can keep reading.":"All available chapters are already on this device or queued.");refreshStatuses();
    }
    private String key(JSONObject s,JSONObject c){return id(s)+"|"+id(c);}
    private View chapterCard(JSONObject s,JSONObject c,boolean downloadedTab){
        LinearLayout p=card();add(p,label(chapterTitle(c),17,ink,true),4);add(p,label(chapterSubtitle(c),13,muted,false),5);
        String k=key(s,c);String st=store.chapterStatus(id(s),id(c));
        TextView status=label(titleOfStatus(st),12,accent,true);statusLabels.put(k,status);add(p,status,8);
        ProgressBar progress=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);progress.setMax(100);progress.setProgress(store.progress(id(s),id(c)));progress.setProgressTintList(android.content.res.ColorStateList.valueOf(accent));progress.setVisibility("QUEUED".equals(st)||"DOWNLOADING".equals(st)?View.VISIBLE:View.GONE);progressBars.put(k,progress);add(p,progress,8);
        Button read=button("Read",true,()->openReader(s,c));Button down=button(downloadLabel(id(s),id(c),st),false,()->{
            String latest=store.chapterStatus(id(s),id(c));if(!canQueue(id(s),id(c),latest)){toast("Switch online before downloading a new chapter.");return;}store.queueDownload(id(s),id(c));toast("Chapter queued. Continue reading while it downloads.");refreshStatuses();
        });downloadButtons.put(k,down);down.setEnabled(canQueue(id(s),id(c),st));
        pair(p,read,down);
        // Downloads shows actual saved chapter pages, not unrelated app controls.
        if(downloadedTab){int n=c.optInt("pageCount",array(c,"pages").length());add(p,label((n>0?n+" illustrated pages":"Novel text")+" · available on this device",12,muted,false),5);if("DOWNLOADED".equals(st))add(p,button("Remove offline copy",false,()->new AlertDialog.Builder(this).setTitle("Remove downloaded chapter?").setMessage("Only the offline copy of this chapter will be removed. You can download it again later.").setNegativeButton("Keep",null).setPositiveButton("Remove",(d,x)->{store.deleteDownload(id(s),id(c));renderCurrent();}).show()),0);else if("BUNDLED".equals(st))add(p,label("Included with this installation",12,muted,false),0);}
        return p;
    }
    private void showDownloads(LinearLayout p){
        title(p,"Downloads","Your explicitly saved story chapters.");
        downloadsSummary=label("",13,accent,true);add(p,downloadsSummary,8);prepareDownloadSnapshot();downloadsSignature=downloadSnapshot(downloadsSummary);
        Switch filter=new Switch(this);filter.setText("Completed downloads only");filter.setTextColor(ink);filter.setChecked(completedOnly);filter.setOnCheckedChangeListener((b,v)->{completedOnly=v;showTab(DOWNLOADS);});add(p,filter,10);JSONArray ss=completedOnly?store.stories(true):array(store.catalog(),"stories");boolean any=false;
        for(int i=0;i<ss.length();i++){
            JSONObject s=ss.optJSONObject(i);if(s==null)continue;JSONArray cs=array(s,"chapters");boolean heading=false;
            for(int j=0;j<cs.length();j++){JSONObject c=cs.optJSONObject(j);if(c==null)continue;String st=store.chapterStatus(id(s),id(c));if(!completedOnly&&!available(st)&&!isActive(st)&&!"FAILED".equals(st))continue;
                if(!heading){add(p,label(storyTitle(s),19,ink,true),6);heading=true;}any=true;add(p,chapterCard(s,c,completedOnly||available(st)),9);
            }
        }
        if(!any)empty(p,"No saved chapters yet","Open any story and tap Keep offline or Download beside a chapter. App updates are in Settings.");
    }
    private void getChapterKeys(JSONArray stories,List<String[]> dest){
        dest.clear();for(int i=0;i<stories.length();i++){JSONObject st=stories.optJSONObject(i);if(st==null)continue;JSONArray cs=array(st,"chapters");for(int j=0;j<cs.length();j++){JSONObject c=cs.optJSONObject(j);if(c!=null)dest.add(new String[]{id(st),id(c)});}}
    }
    private void prepareDownloadSnapshot(){
        getChapterKeys(array(store.catalog(),"stories"),downloadKeys);
        List<String[]> saved=new ArrayList<>();getChapterKeys(store.stories(true),saved);savedDownloadKeys.clear();for(String[] k:saved)savedDownloadKeys.add(k[0]+"|"+k[1]);
    }
    private String downloadSnapshot(TextView summary){
        StringBuilder signature=new StringBuilder();int count=0,totalProgress=0,failed=0;
        for(String[] ids:downloadKeys){String state=store.chapterStatus(ids[0],ids[1]);String k=ids[0]+"|"+ids[1];boolean active=isActive(state),f="FAILED".equals(state);
            if(active){count++;totalProgress+=store.progress(ids[0],ids[1]);}if(f)failed++;
            if(available(state)||savedDownloadKeys.contains(k)||(!completedOnly&&(active||f)))signature.append(k).append(':').append(available(state)?"done":active?"active":f?"failed":"saved").append(';');
        }
        if(summary!=null)summary.setText(count>0?count+" chapter download"+(count==1?"":"s")+(store.isOnline()?" running · ":" active or paused · ")+(totalProgress/count)+"%":failed>0?failed+" chapter download"+(failed==1?"":"s")+" need attention · turn off completed-only to retry":"No active chapter downloads");
        return signature.toString();
    }
    private String feedMessage(){String st=store.feedStatus();switch(st){case "QUEUED":case "REFRESHING":return "Updating story catalog…";case "AVAILABLE":return "Story catalog is current";case "FAILED":return "Catalog update unavailable · cached stories still work";default:return store.isOnline()?"Ready to check for stories":"Offline";}}
    private void refreshStatuses(){
        String feed=store.feedStatus();
        // A compact progress hint never steals focus from the reader or changes its scroll.
        if(readerStory!=null&&navSub!=null){int jobs=0,sum=0;Iterator<String[]> it=readerActiveKeys.iterator();while(it.hasNext()){String[] ids=it.next();if(isActive(store.chapterStatus(ids[0],ids[1]))){jobs++;sum+=store.progress(ids[0],ids[1]);}else it.remove();}navSub.setText(chapterTitle(readerChapter)+(jobs>0?" · "+jobs+" download"+(jobs==1?"":"s")+" ("+(sum/jobs)+"%)":""));}
        if(catalogStatus!=null)catalogStatus.setText(feedMessage());
        if(downloadsSummary!=null&&readerStory==null&&storyId.isEmpty()&&DOWNLOADS.equals(tab)){String sig=downloadSnapshot(downloadsSummary);if(!sig.equals(downloadsSignature)){showTab(DOWNLOADS);return;}}
        if(!feed.equals(lastFeedState)){boolean finished="AVAILABLE".equals(feed)&&("REFRESHING".equals(lastFeedState)||"QUEUED".equals(lastFeedState));lastFeedState=feed;if(finished&&readerStory==null&&storyId.isEmpty()&&(DISCOVER.equals(tab)||LIBRARY.equals(tab))){showTab(tab);return;}}
        for(String k:new ArrayList<>(statusLabels.keySet())){
            String[] ids=k.split("\\|",2);if(ids.length!=2)continue;String st=store.chapterStatus(ids[0],ids[1]);int progress=Math.max(0,Math.min(100,store.progress(ids[0],ids[1])));
            TextView t=statusLabels.get(k);if(t!=null)t.setText(titleOfStatus(st)+("DOWNLOADING".equals(st)?" · "+progress+"%":""));
            ProgressBar bar=progressBars.get(k);boolean active="QUEUED".equals(st)||"DOWNLOADING".equals(st);if(bar!=null){bar.setProgress(progress);bar.setVisibility(active?View.VISIBLE:View.GONE);}
            Button b=downloadButtons.get(k);if(b!=null){b.setText(downloadLabel(ids[0],ids[1],st));b.setEnabled(canQueue(ids[0],ids[1],st));}
        }
    }
    private void showSettings(LinearLayout p){
        title(p,"Settings","Reading preferences, connection and app management.");
        LinearLayout reading=card();add(reading,label("Reading",19,ink,true),8);
        Switch online=new Switch(this);online.setText("Online mode");online.setTextColor(ink);online.setChecked(store.isOnline());online.setOnCheckedChangeListener((b,v)->{store.setOnline(v);header("OlOrh","STORIES & SCANS",false);});add(reading,online,8);add(reading,label("Offline mode blocks network downloads. Included chapters and previously saved chapters remain readable.",13,muted,false),10);
        Switch theme=new Switch(this);theme.setText("Light appearance");theme.setTextColor(ink);theme.setChecked(light);theme.setOnCheckedChangeListener((b,v)->{light=v;prefs.edit().putBoolean("light",v).apply();palette();buildShell();showTab(SETTINGS);});add(reading,theme,10);
        Switch novel=new Switch(this);novel.setText("Prefer text / novel mode");novel.setTextColor(ink);novel.setChecked(preferNovel);novel.setOnCheckedChangeListener((b,v)->{preferNovel=v;readerNovel=v;prefs.edit().putBoolean("novel",v).apply();});add(reading,novel,10);
        TextView size=label("Novel text size · "+Math.round(novelScale*100)+"%",14,ink,true);add(reading,size,3);
        SeekBar scale=new SeekBar(this);scale.setMax(8);scale.setProgress(Math.round((novelScale-.8f)*10));scale.setContentDescription("Novel text size");scale.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){public void onStartTrackingTouch(SeekBar x){}public void onStopTrackingTouch(SeekBar x){prefs.edit().putFloat("fontScale",novelScale).apply();}public void onProgressChanged(SeekBar x,int n,boolean user){novelScale=.8f+n*.1f;size.setText("Novel text size · "+Math.round(novelScale*100)+"%");}});add(reading,scale,0);add(p,reading,12);
        LinearLayout app=card();add(app,label("App and catalog updates",19,ink,true),6);add(app,label("Installed app · "+installedVersion(),13,muted,false),10);catalogStatus=label(feedMessage(),13,muted,false);add(app,catalogStatus,5);add(app,button("Check catalog updates",false,()->{if(!store.isOnline()){toast("Switch online to check for catalog updates.");return;}store.queueFeedRefresh();toast("Checking story catalog in the background.");}),8);add(app,button("Check APK update",true,this::checkApk),8);add(app,label("APK updates are separate from story downloads. Android verifies package signatures before installation.",13,muted,false),0);add(p,app,12);
        LinearLayout create=card();add(create,label("Advanced Create",19,ink,true),6);add(create,label("Open the existing illustration and story editing workspace. This optional editor uses the legacy web compatibility activity; the reader and all tabs remain native.",13,muted,false),10);add(create,button("Open Advanced Create",false,()->startActivity(new Intent(this,MainActivity.class).putExtra("advanced_create",true))),0);add(p,create,10);
    }
    private String installedVersion(){try{return getPackageManager().getPackageInfo(getPackageName(),0).versionName;}catch(Exception e){return "Unknown";}}
    private void checkApk(){
        if(!store.isOnline()){toast("Switch online to check for an APK update.");return;}
        if(checkingUpdate)return;checkingUpdate=true;toast("Checking APK release…");
        io.execute(()->{try{
            PackageInfo installed=getPackageManager().getPackageInfo(getPackageName(),Build.VERSION.SDK_INT>=28?android.content.pm.PackageManager.GET_SIGNING_CERTIFICATES:android.content.pm.PackageManager.GET_SIGNATURES);
            long version=Build.VERSION.SDK_INT>=28?installed.getLongVersionCode():installed.versionCode;
            GitHubApkUpdate.Update candidate=GitHubApkUpdate.check();
            boolean newer=candidate.versionCode>version,same=candidate.sameSigner(MainActivity.installedCertificate(installed));
            runOnUiThread(()->{checkingUpdate=false;if(dead||isFinishing())return;
                AlertDialog.Builder d=new AlertDialog.Builder(this).setTitle(newer?"APK update available":"Already up to date").setMessage(newer?"Version "+candidate.versionName+" is published. "+(same?"Signing certificate matches this installation.":"Signing certificate is different or could not be confirmed; export and back up your data before replacement."):"You're on the latest published app.").setNegativeButton("Close",null);
                if(newer)d.setPositiveButton("Open verified release",(x,y)->startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(candidate.releaseUrl))));d.show();
            });
        }catch(Exception e){runOnUiThread(()->{checkingUpdate=false;if(!dead)toast("Update check unavailable. Your current app and downloads are unchanged.");});}});
    }
    private void toast(String message){Toast.makeText(this,message,Toast.LENGTH_SHORT).show();}
    private void openReader(JSONObject s,JSONObject c){
        String st=store.chapterStatus(id(s),id(c));
        if(store.canRead(id(s),id(c))){showReader(s,c);return;}
        AlertDialog.Builder d=new AlertDialog.Builder(this).setTitle(chapterTitle(c)).setMessage("QUEUED".equals(st)||"DOWNLOADING".equals(st)?"This chapter is downloading. You can keep reading other chapters.":store.isOnline()?"Download this chapter once and read it even offline.":"This chapter is not on your device. Switch online to download it.").setNegativeButton("Close",null);
        if(store.isOnline()&&!"QUEUED".equals(st)&&!"DOWNLOADING".equals(st))d.setPositiveButton("Download",(dialog,which)->{store.queueDownload(id(s),id(c));toast("Download queued. You can keep browsing.");refreshStatuses();});
        else if(!store.isOnline())d.setPositiveButton("Go online",(dialog,which)->{store.setOnline(true);renderCurrent();});
        d.show();
    }
    private void persistReading(){
        if(readerStory!=null&&readerChapter!=null){
            if(readerList!=null&&!readerNovel)readerPage=Math.max(0,readerList.getFirstVisiblePosition());
            store.saveReadPage(id(readerStory),id(readerChapter),readerPage);
            prefs.edit().putString("last:"+id(readerStory),id(readerChapter)).apply();
        }
    }
    private void showReader(JSONObject s,JSONObject c){
        // A mode change or a redraw must not replace the same immutable revision.
        if(readerPin!=null&&readerStory!=null&&id(s).equals(id(readerStory))&&id(c).equals(id(readerChapter))){showReaderSnapshot(s,readerPin.metadata,readerPin);return;}
        try{NativeReaderStore.PinnedChapter pin=store.pinChapter(id(s),id(c));showReaderSnapshot(s,pin.metadata,pin);}
        catch(IOException unavailable){if(readerStory==null)showDetail(s);toast("This chapter is not available on this device. Download it first.");}
    }
    private void showReaderSnapshot(JSONObject s,JSONObject c,NativeReaderStore.PinnedChapter pin){
        persistReading();if(readerPin!=pin)closeReaderPin();readerPin=pin;readerStory=s;readerChapter=c;storyId=id(s);chapterId=id(c);readerList=null;readerGeneration++;
        statusLabels.clear();progressBars.clear();downloadButtons.clear();catalogStatus=null;downloadsSummary=null;
        getChapterKeys(array(store.catalog(),"stories"),readerActiveKeys);readerActiveKeys.removeIf(ids->!isActive(store.chapterStatus(ids[0],ids[1])));
        JSONArray pages=array(c,"pages");boolean hasPages=pages.length()>0,hasText=c.optJSONObject("text")!=null;
        if(!hasPages)readerNovel=true;else if(!hasText)readerNovel=false;else readerNovel=preferNovel;
        readerTotal=pages.length();readerPage=Math.max(0,Math.min(Math.max(0,readerTotal-1),store.getReadPage(storyId,chapterId)));final int resumePage=readerPage;
        prefs.edit().putString("last:"+storyId,chapterId).apply();
        header(storyTitle(s),chapterTitle(c),true);
        if(hasPages&&hasText){Button mode=button(readerNovel?"Images":"Novel",false,()->{persistReading();readerNovel=!readerNovel;preferNovel=readerNovel;prefs.edit().putBoolean("novel",readerNovel).apply();showReader(s,c);});mode.setContentDescription("Switch to "+(readerNovel?"illustrations":"novel text"));top.addView(mode,new LinearLayout.LayoutParams(-2,dp(48)));}
        content.removeAllViews();bottom.removeAllViews();bottom.setVisibility(View.VISIBLE);
        final int generation=readerGeneration;
        if(readerNovel||!hasPages){
            ScrollView sc=new ScrollView(this);sc.setFillViewport(true);sc.setBackgroundColor(light?Color.WHITE:bg);LinearLayout body=col();body.setPadding(dp(18),dp(14),dp(18),dp(28));sc.addView(body,new ScrollView.LayoutParams(-1,-2));content.addView(sc,new FrameLayout.LayoutParams(-1,-1));
            add(body,label(chapterTitle(c),28,ink,true),11);
            TextView text=label("Loading chapter text…",18*novelScale,ink,false);text.setLineSpacing(dp(5),1.22f);text.setTextIsSelectable(true);add(body,text,6);
            io.execute(()->{String value;try{value=pin.readText();if(value==null||value.trim().isEmpty())value="No novel text is available for this chapter.";}catch(Exception e){value="This chapter's text could not be opened. Return to its chapter list and try again.";}
                String result=value;runOnUiThread(()->{if(generation!=readerGeneration||dead)return;text.setText(result);int scroll=prefs.getInt("textY:"+storyId+":"+chapterId,0);sc.post(()->sc.scrollTo(0,scroll));});
            });
            sc.setOnScrollChangeListener((View v,int x,int y,int ox,int oy)->{if(generation==readerGeneration)prefs.edit().putInt("textY:"+id(s)+":"+id(c),Math.max(0,y)).apply();});
            readerCounter=label("Novel mode",12,muted,true);
        }else{
            ListView list=new ListView(this);list.setDivider(null);list.setDividerHeight(0);list.setBackgroundColor(light?Color.WHITE:Color.BLACK);list.setCacheColorHint(Color.TRANSPARENT);list.setSelector(android.R.color.transparent);list.setOverScrollMode(View.OVER_SCROLL_NEVER);list.setVerticalScrollBarEnabled(false);list.setItemsCanFocus(false);list.setClipToPadding(false);
            list.setAdapter(new PageAdapter(s,c,pages,generation,pin));readerList=list;content.addView(list,new FrameLayout.LayoutParams(-1,-1));
            readerCounter=label(pageLabel(pages,resumePage,c),12,muted,true);
            list.setOnScrollListener(new AbsListView.OnScrollListener(){public void onScrollStateChanged(AbsListView v,int state){if(state==SCROLL_STATE_IDLE)persistReading();}public void onScroll(AbsListView v,int first,int visible,int total){if(generation!=readerGeneration||total==0)return;readerPage=first;if(readerCounter!=null)readerCounter.setText(pageLabel(pages,first,c));}});
            list.post(()->list.setSelection(resumePage));
        }
        Button prev=button("‹ Previous",false,()->moveChapter(-1)),next=button("Next ›",false,()->moveChapter(1));int idx=chapterIndex(s,c);JSONArray cs=array(s,"chapters");prev.setEnabled(idx>0);next.setEnabled(idx>=0&&idx<cs.length()-1);
        bottom.addView(prev,new LinearLayout.LayoutParams(0,dp(50),1));readerCounter.setGravity(Gravity.CENTER);bottom.addView(readerCounter,new LinearLayout.LayoutParams(0,-2,1));bottom.addView(next,new LinearLayout.LayoutParams(0,dp(50),1));
    }
    private String pageLabel(JSONArray pages,int pos,JSONObject chapter){
        JSONObject p=pages.optJSONObject(Math.max(0,Math.min(pos,pages.length()-1)));
        if(p==null)return "No pages";int logical=p.optInt("page",pos+1),count=chapter.optInt("pageCount",pages.length());int part=p.optInt("part",1),parts=p.optInt("partCount",1);
        return logical+" / "+count+(parts>1?" · "+part+"/"+parts:"");
    }
    private int chapterIndex(JSONObject s,JSONObject c){JSONArray chapters=array(s,"chapters");for(int i=0;i<chapters.length();i++)if(id(c).equals(id(chapters.optJSONObject(i))))return i;return -1;}
    private void moveChapter(int step){if(readerStory==null)return;JSONArray cs=array(readerStory,"chapters");int idx=chapterIndex(readerStory,readerChapter)+step;JSONObject c=cs.optJSONObject(idx);if(c!=null)openReader(readerStory,c);}
    private byte[] readBytes(InputStream input,int max)throws IOException{
        if(input==null)throw new IOException("Missing page");try(InputStream in=input;ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] buffer=new byte[32*1024];int n,total=0;while((n=in.read(buffer))>=0){total+=n;if(total>max)throw new IOException("Image too large");out.write(buffer,0,n);}return out.toByteArray();}
    }
    private Bitmap loadPage(NativeReaderStore.PinnedChapter pin,JSONObject page,int displayWidth)throws IOException{
        byte[] bytes=readBytes(pin.openPage(id(page)),32*1024*1024);BitmapFactory.Options inspect=new BitmapFactory.Options();inspect.inJustDecodeBounds=true;
        BitmapFactory.decodeByteArray(bytes,0,bytes.length,inspect);if(inspect.outWidth<=0||inspect.outHeight<=0)throw new IOException("Unreadable image");
        BitmapFactory.Options options=new BitmapFactory.Options();options.inPreferredConfig=Bitmap.Config.RGB_565;int sample=1;while((inspect.outWidth/sample)>Math.max(1200,displayWidth*2)||(inspect.outHeight/sample)>6000||((long)inspect.outWidth*inspect.outHeight/(sample*sample))>8000000L)sample*=2;options.inSampleSize=sample;
        Bitmap b=BitmapFactory.decodeByteArray(bytes,0,bytes.length,options);if(b==null)throw new IOException("Unreadable image");return b;
    }
    private final class PageAdapter extends BaseAdapter{
        final JSONObject s,c;final JSONArray pages;final int generation;final NativeReaderStore.PinnedChapter pin;
        PageAdapter(JSONObject story,JSONObject chapter,JSONArray a,int g,NativeReaderStore.PinnedChapter p){s=story;c=chapter;pages=a;generation=g;pin=p;}
        @Override public int getCount(){return pages.length();}
        @Override public Object getItem(int pos){return pages.optJSONObject(pos);}
        @Override public long getItemId(int pos){return pos;}
        @Override public boolean hasStableIds(){return true;}
        @Override public View getView(int position,View recycled,ViewGroup parent){
            JSONObject page=pages.optJSONObject(position);if(page==null)return label("Page unavailable",16,muted,false);
            PageCell cell=recycled instanceof PageCell?(PageCell)recycled:new PageCell();
            String key=id(s)+":"+id(c)+":"+id(page)+":"+page.optString("sha256");int width=parent.getWidth()>0?parent.getWidth():getResources().getDisplayMetrics().widthPixels;
            cell.bind(key,page,width,position);
            Bitmap cached=bitmaps.get(key);if(cached!=null){cell.display(cached,width);return cell;}
            String taskKey=generation+":"+key;List<PageCell> cells=waiting.computeIfAbsent(taskKey,ignore->new ArrayList<>());if(!cells.contains(cell))cells.add(cell);
            if(inFlight.add(taskKey))io.execute(()->{Bitmap b=null;try{if(!dead&&readerGeneration==generation){b=loadPage(pin,page,width);bitmaps.put(key,b);}}catch(Exception ignored){}Bitmap result=b;
                runOnUiThread(()->{inFlight.remove(taskKey);List<PageCell> pending=waiting.remove(taskKey);if(dead||readerGeneration!=generation||pending==null)return;for(PageCell target:pending){if(key.equals(target.key)){if(result!=null)target.display(result,width);else target.error();}}});
            });
            return cell;
        }
    }
    private final class PageCell extends LinearLayout{
        final ImageView image;final TextView message;String key="";
        PageCell(){super(NativeReaderActivity.this);setOrientation(VERTICAL);setBackgroundColor(light?Color.WHITE:Color.BLACK);
            image=new ImageView(NativeReaderActivity.this);image.setAdjustViewBounds(true);image.setScaleType(ImageView.ScaleType.FIT_CENTER);addView(image,new LayoutParams(-1,-2));
            message=label("Loading page…",14,light?Color.DKGRAY:Color.LTGRAY,false);message.setGravity(Gravity.CENTER);addView(message,new LayoutParams(-1,dp(100)));
        }
        void bind(String k,JSONObject page,int width,int pos){key=k;image.setImageDrawable(null);image.setContentDescription("Illustrated page "+page.optInt("page",pos+1));message.setText("Loading page…");message.setVisibility(View.VISIBLE);message.setLayoutParams(new LayoutParams(-1,Math.max(dp(150),Math.min(12000,Math.round(width*(page.optInt("height",900)/(float)Math.max(1,page.optInt("width",720))))))));image.setVisibility(View.GONE);}
        void display(Bitmap b,int width){image.setVisibility(View.VISIBLE);image.setLayoutParams(new LayoutParams(-1,Math.max(1,Math.round(width*(b.getHeight()/(float)b.getWidth())))));image.setImageBitmap(b);message.setVisibility(View.GONE);}
        void error(){image.setVisibility(View.GONE);message.setVisibility(View.VISIBLE);message.setText("Could not open this page. Return to the chapter list and try again.");}
    }
}
