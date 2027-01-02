package com.olorh.studio;

import android.app.*;
import android.os.*;
import android.content.*;
import android.content.pm.PackageInfo;
import android.content.res.ColorStateList;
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
    private final Map<String,TextView> statusLabels=new HashMap<>(),compactStatusLabels=new HashMap<>();
    private final Map<String,ProgressBar> progressBars=new HashMap<>();
    private final LruCache<String,Bitmap> coverCache=new LruCache<String,Bitmap>(12*1024*1024){@Override protected int sizeOf(String k,Bitmap b){return b.getAllocationByteCount();}};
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
    private final Map<String,List<ImageView>> pendingCovers=new HashMap<>();
    private boolean readerNovel,preferNovel,light,checkingUpdate;
    private volatile boolean dead;
    private String tab="Discover", storyId="", chapterId="", query="", discoverPage="FOR U", accountPage="home";
    private boolean searching=false,allChapters=false;
    private int themeColor=Color.rgb(225,38,76);
    private JSONObject readerStory,readerChapter;
    private NativeReaderStore.PinnedChapter readerPin;
    private static final class RetainedReader {
        final JSONObject story; final NativeReaderStore.PinnedChapter pin;
        RetainedReader(JSONObject story,NativeReaderStore.PinnedChapter pin){this.story=story;this.pin=pin;}
    }
    private int ink,bg,surface,muted,accent,edge,readerPage=0,readerTotal=0;
    private volatile int readerGeneration=0;
    private float novelScale=1.0f;
    private static final String DISCOVER="Discover", LIBRARY="Favorites", RECENT="Recent", DOWNLOADS="Download", SETTINGS="Account";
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
        light=prefs.getBoolean("light",false);themeColor=prefs.getInt("accentColor",Color.rgb(225,38,76));
        novelScale=prefs.getFloat("fontScale",1f);
        preferNovel=prefs.getBoolean("novel",false);readerNovel=preferNovel;
        palette(); buildShell();
        if(state!=null){
            tab=state.getString("tab",DISCOVER);storyId=state.getString("story","");
            discoverPage=state.getString("discoverPage","FOR U");accountPage=state.getString("accountPage","home");searching=state.getBoolean("searching",false);allChapters=state.getBoolean("allChapters",false);query=state.getString("query","");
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
        b.putString("tab",tab);b.putString("story",storyId);b.putString("discoverPage",discoverPage);b.putString("accountPage",accountPage);b.putBoolean("searching",searching);b.putBoolean("allChapters",allChapters);b.putString("query",query);b.putString("chapter",chapterId);b.putBoolean("novel",readerNovel);super.onSaveInstanceState(b);
    }
    @Override protected void onPause(){persistReading();super.onPause();}
    @Override public Object onRetainNonConfigurationInstance(){return readerPin!=null&&readerStory!=null?new RetainedReader(readerStory,readerPin):null;}
    @Override protected void onDestroy(){dead=true;handler.removeCallbacksAndMessages(null);io.shutdownNow();if(!isChangingConfigurations())closeReaderPin();bitmaps.evictAll();coverCache.evictAll();super.onDestroy();}
    private void closeReaderPin(){if(readerPin!=null){readerPin.close();readerPin=null;}}
    @Override public void onBackPressed(){
        if(readerStory!=null){persistReading();JSONObject s=readerStory;readerStory=null;readerChapter=null;chapterId="";showDetail(s);}
        else if(!storyId.isEmpty()){storyId="";showTab(tab);}
        else if(SETTINGS.equals(tab)&&!"home".equals(accountPage)){accountPage="home";showTab(SETTINGS);}
        else if(DISCOVER.equals(tab)&&searching){searching=false;query="";showTab(DISCOVER);}
        else if(!DISCOVER.equals(tab)){showTab(DISCOVER);}
        else super.onBackPressed();
    }
    private void palette(){
        bg=Color.parseColor(light?"#FFFFFF":"#0D0D11");
        surface=Color.parseColor(light?"#F3F3F5":"#19191F");
        ink=Color.parseColor(light?"#17171C":"#F7F7F8");
        muted=Color.parseColor(light?"#66666F":"#A1A1AA");
        edge=Color.parseColor(light?"#E1E1E6":"#292930");
        accent=readableAccent(themeColor|0xff000000,bg);
        getWindow().setStatusBarColor(bg);getWindow().setNavigationBarColor(bg);
        getWindow().getDecorView().setSystemUiVisibility(light?(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR):0);
    }
    private static double channel(int c){double s=c/255.0;return s<=.04045?s/12.92:Math.pow((s+.055)/1.055,2.4);}
    private static double luminance(int c){return .2126*channel(Color.red(c))+.7152*channel(Color.green(c))+.0722*channel(Color.blue(c));}
    private static double ratio(int a,int b){double x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
    private static int readableAccent(int color,int background){if(ratio(color,background)>=3)return color;int goal=luminance(background)>.5?Color.BLACK:Color.WHITE;for(int i=1;i<=10;i++){float a=i/10f;int n=Color.rgb(Math.round(Color.red(color)*(1-a)+Color.red(goal)*a),Math.round(Color.green(color)*(1-a)+Color.green(goal)*a),Math.round(Color.blue(color)*(1-a)+Color.blue(goal)*a));if(ratio(n,background)>=3)return n;}return goal;}
    private int contrast(int color){double r=Color.red(color)*.299+Color.green(color)*.587+Color.blue(color)*.114;return r>150?Color.BLACK:Color.WHITE;}
    private ColorStateList checkedTint(int inactive,int active){return new ColorStateList(new int[][]{new int[]{-android.R.attr.state_enabled},new int[]{android.R.attr.state_checked},new int[]{}},new int[]{muted,active,inactive});}
    private Switch switchControl(){Switch control=new Switch(this);control.setThumbTintList(checkedTint(light?0xffa2a2aa:0xffa1a1aa,accent));control.setTrackTintList(checkedTint(edge,(accent&0xffffff)|0x66000000));return control;}
    private RadioButton radioControl(){RadioButton control=new RadioButton(this);control.setButtonTintList(checkedTint(muted,accent));return control;}
    private SeekBar seekControl(){SeekBar control=new SeekBar(this);control.setThumbTintList(ColorStateList.valueOf(accent));control.setProgressTintList(ColorStateList.valueOf(accent));control.setProgressBackgroundTintList(ColorStateList.valueOf(edge));return control;}
    private void tintChoiceRows(ListView list){if(list==null)return;for(int i=0;i<list.getChildCount();i++){View v=list.getChildAt(i);if(v instanceof CheckedTextView)((CheckedTextView)v).setCheckMarkTintList(checkedTint(muted,accent));}}
    private void tintDialog(AlertDialog d){for(int which:new int[]{AlertDialog.BUTTON_POSITIVE,AlertDialog.BUTTON_NEGATIVE,AlertDialog.BUTTON_NEUTRAL}){Button b=d.getButton(which);if(b!=null)b.setTextColor(accent);}ListView list=d.getListView();if(list!=null){list.post(()->tintChoiceRows(list));list.setOnScrollListener(new AbsListView.OnScrollListener(){public void onScrollStateChanged(AbsListView v,int state){}public void onScroll(AbsListView v,int first,int visible,int total){tintChoiceRows(list);}});}}
    private final class AccentDialogBuilder extends AlertDialog.Builder{
        AccentDialogBuilder(){super(NativeReaderActivity.this,light?android.R.style.Theme_Material_Light_Dialog_Alert:android.R.style.Theme_Material_Dialog_Alert);}
        @Override public AlertDialog show(){AlertDialog d=create();d.setOnShowListener(x->tintDialog(d));d.show();return d;}
    }
    private AlertDialog.Builder dialog(){return new AccentDialogBuilder();}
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
        Button b=new Button(this);b.setAllCaps(false);b.setText(text);b.setTextSize(14);b.setTextColor(primary?contrast(accent):ink);
        b.setTypeface(Typeface.DEFAULT,Typeface.BOLD);b.setMinHeight(dp(48));b.setMinimumHeight(dp(48));b.setPadding(dp(12),dp(7),dp(12),dp(7));b.setBackground(rounded(primary?accent:surface,primary?0:edge,14));b.setOnClickListener(v->action.run());return b;
    }
    private void add(LinearLayout p,View v,int margin){LinearLayout.LayoutParams q=new LinearLayout.LayoutParams(-1,-2);q.bottomMargin=dp(margin);p.addView(v,q);}
    private void pair(LinearLayout p,View a,View b){LinearLayout r=row();LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,-2,1);lp.rightMargin=dp(8);r.addView(a,lp);r.addView(b,new LinearLayout.LayoutParams(0,-2,1));add(p,r,9);}
    private LinearLayout card(){LinearLayout p=col();p.setPadding(dp(15),dp(15),dp(15),dp(15));p.setBackground(rounded(surface,edge,18));return p;}
    private LinearLayout screen(){
        statusLabels.clear();compactStatusLabels.clear();progressBars.clear();downloadButtons.clear();catalogStatus=null;downloadsSummary=null;
        content.removeAllViews();ScrollView sc=new ScrollView(this);sc.setFillViewport(true);sc.setClipToPadding(false);sc.setVerticalScrollBarEnabled(false);
        LinearLayout p=col();p.setPadding(dp(12),dp(6),dp(12),dp(20));sc.addView(p,new ScrollView.LayoutParams(-1,-2));content.addView(sc,new FrameLayout.LayoutParams(-1,-1));return p;
    }
    private void title(LinearLayout p,String heading,String sub){add(p,label(heading,30,ink,true),2);if(sub!=null&&!sub.isEmpty())add(p,label(sub,14,muted,false),14);}
    private void buildShell(){
        shell=col();shell.setBackgroundColor(bg);top=row();top.setPadding(dp(12),dp(5),dp(12),dp(5));top.setBackgroundColor(bg);
        shell.addView(top,new LinearLayout.LayoutParams(-1,-2));content=new FrameLayout(this);shell.addView(content,new LinearLayout.LayoutParams(-1,0,1));
        bottom=row();bottom.setPadding(dp(3),dp(4),dp(3),dp(5));bottom.setBackgroundColor(bg);shell.addView(bottom,new LinearLayout.LayoutParams(-1,-2));setContentView(shell);
    }
    private View iconControl(String name,String description,Runnable action){
        FrameLayout b=new FrameLayout(this);b.setContentDescription(description);b.setClickable(true);b.setFocusable(true);
        NativeIcon icon=new NativeIcon(name,ink);FrameLayout.LayoutParams lp=new FrameLayout.LayoutParams(dp(24),dp(24),Gravity.CENTER);b.addView(icon,lp);
        b.setOnClickListener(v->action.run());return b;
    }
    private void header(String title,String subtitle,boolean back){
        top.removeAllViews();
        if(back)top.addView(iconControl("back","Back",this::onBackPressed),new LinearLayout.LayoutParams(dp(44),dp(44)));
        LinearLayout names=col();navTitle=label(title,22,ink,true);navTitle.setMaxLines(1);navTitle.setEllipsize(TextUtils.TruncateAt.END);names.addView(navTitle);
        navSub=label(subtitle,11,muted,false);navSub.setMaxLines(1);navSub.setEllipsize(TextUtils.TruncateAt.END);navSub.setVisibility(subtitle.isEmpty()?View.GONE:View.VISIBLE);names.addView(navSub);top.addView(names,new LinearLayout.LayoutParams(0,-2,1));
        if(readerStory==null&&storyId.isEmpty()&&DISCOVER.equals(tab)&&!searching)top.addView(iconControl("search","Search stories",()->{searching=true;query="";showTab(DISCOVER);}),new LinearLayout.LayoutParams(dp(48),dp(44)));
    }
    private final class NativeIcon extends View {
        final String name;final Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);
        NativeIcon(String n,int color){super(NativeReaderActivity.this);name=n;p.setColor(color);p.setStrokeWidth(1.9f);p.setStyle(Paint.Style.STROKE);p.setStrokeJoin(Paint.Join.ROUND);p.setStrokeCap(Paint.Cap.ROUND);}
        @Override protected void onDraw(Canvas raw){super.onDraw(raw);raw.save();raw.scale(getWidth()/24f,getHeight()/24f);Canvas c=raw;
            switch(name){
                case "discover":c.drawCircle(12,12,9,p);Path compass=new Path();compass.moveTo(16,8);compass.lineTo(13.6f,13.6f);compass.lineTo(8,16);compass.lineTo(10.4f,10.4f);compass.close();c.drawPath(compass,p);break;
                case "favorite":Path heart=new Path();heart.moveTo(12,20);heart.cubicTo(4,15,2.5f,11,4,7);heart.cubicTo(5.5f,3,10,4,12,7);heart.cubicTo(14,4,18.5f,3,20,7);heart.cubicTo(21.5f,11,20,15,12,20);c.drawPath(heart,p);break;
                case "recent":c.drawCircle(12,12,9,p);c.drawLine(12,6,12,12,p);c.drawLine(12,12,16,14,p);break;
                case "download":c.drawLine(12,3,12,15,p);c.drawLine(7,10,12,15,p);c.drawLine(17,10,12,15,p);c.drawLine(4,16,4,21,p);c.drawLine(4,21,20,21,p);c.drawLine(20,21,20,16,p);break;
                case "account":c.drawCircle(12,7,4,p);c.drawArc(4,12,20,26,180,180,false,p);break;
                case "search":c.drawCircle(10,10,6.4f,p);c.drawLine(15,15,21,21,p);break;
                case "share":c.drawCircle(18,5,2.5f,p);c.drawCircle(6,12,2.5f,p);c.drawCircle(18,19,2.5f,p);c.drawLine(8.2f,10.8f,15.8f,6.2f,p);c.drawLine(8.2f,13.2f,15.8f,17.8f,p);break;
                default:c.drawLine(15,4,7,12,p);c.drawLine(7,12,15,20,p);break;
            }raw.restore();
        }
    }
    private void nav(){
        bottom.setVisibility(View.VISIBLE);bottom.removeAllViews();
        String[][] items={{"discover",DISCOVER},{"favorite",LIBRARY},{"recent",RECENT},{"download",DOWNLOADS},{"account",SETTINGS}};
        for(String[] item:items){
            boolean selected=tab.equals(item[1]);LinearLayout cell=col();cell.setGravity(Gravity.CENTER);cell.setPadding(dp(2),dp(4),dp(2),dp(2));
            NativeIcon icon=new NativeIcon(item[0],selected?accent:muted);cell.addView(icon,new LinearLayout.LayoutParams(dp(23),dp(23)));
            TextView name=label(item[1].toUpperCase(Locale.ROOT),9,selected?accent:muted,selected);name.setGravity(Gravity.CENTER);cell.addView(name,new LinearLayout.LayoutParams(-1,-2));
            cell.setMinimumHeight(dp(52));cell.setClickable(true);cell.setFocusable(true);cell.setContentDescription(item[1]+(selected?", selected":""));
            cell.setOnClickListener(v->{if(SETTINGS.equals(item[1]))accountPage="home";if(DISCOVER.equals(item[1])){searching=false;query="";}showTab(item[1]);});bottom.addView(cell,new LinearLayout.LayoutParams(0,-2,1));
        }
    }
    private void showTab(String name){
        persistReading();closeReaderPin();readerStory=null;readerChapter=null;readerList=null;readerGeneration++;
        if("Library".equals(name))name=LIBRARY;if("Downloads".equals(name))name=DOWNLOADS;if("Settings".equals(name))name=SETTINGS;
        tab=Arrays.asList(DISCOVER,LIBRARY,RECENT,DOWNLOADS,SETTINGS).contains(name)?name:DISCOVER;storyId="";chapterId="";allChapters=false;
        String heading=DISCOVER.equals(tab)?(searching?"Search":"Discover"):tab;
        if(SETTINGS.equals(tab)&&!"home".equals(accountPage))heading=accountPage.equals("updates")?"Updates":accountPage.equals("appearance")?"Appearance":accountPage.equals("reading")?"Reading":"Advanced Create";
        header(heading,"",DISCOVER.equals(tab)&&searching||SETTINGS.equals(tab)&&!"home".equals(accountPage));nav();LinearLayout p=screen();
        switch(tab){case LIBRARY:showLibrary(p,false);break;case RECENT:showLibrary(p,true);break;case DOWNLOADS:showDownloads(p);break;case SETTINGS:showSettings(p);break;default:showDiscover(p);}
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
    private List<JSONObject> stories(){List<JSONObject> out=new ArrayList<>();JSONArray arr=store.stories(false);for(int i=0;i<arr.length();i++){JSONObject st=arr.optJSONObject(i);if(st!=null)out.add(st);}return out;}
    private FrameLayout cover(JSONObject story,int height){
        FrameLayout art=new FrameLayout(this);art.setBackground(rounded(surface,edge,8));art.setClipToOutline(true);
        TextView fallback=label(initials(storyTitle(story)),32,accent,true);fallback.setGravity(Gravity.CENTER);art.addView(fallback,new FrameLayout.LayoutParams(-1,-1));
        art.setLayoutParams(new LinearLayout.LayoutParams(-1,dp(height)));attachCover(art,story);return art;
    }
    private String genre(JSONObject st){JSONArray g=st.optJSONArray("genres");if(g!=null&&g.length()>0){StringBuilder b=new StringBuilder();for(int i=0;i<Math.min(g.length(),3);i++){if(i>0)b.append(" · ");b.append(g.optString(i));}return b.toString();}String a=st.optString("genre");return a.isEmpty()?"OlOrh Original":a;}
    private String chapterCount(JSONObject st){int n=array(st,"chapters").length();return n+" chapter"+(n==1?"":"s");}
    private long recentTime(JSONObject st){return prefs.getLong("recent:"+id(st),0);}
    private boolean hasRead(JSONObject st){return !prefs.getString("last:"+id(st),"").isEmpty();}
    private void section(LinearLayout p,String text,Runnable all){
        LinearLayout head=row();TextView h=label(text,18,ink,true);head.addView(h,new LinearLayout.LayoutParams(0,-2,1));
        if(all!=null){TextView more=label("See all  ›",12,accent,true);more.setPadding(dp(8),dp(6),dp(4),dp(6));more.setOnClickListener(v->all.run());more.setContentDescription("See all "+text);head.addView(more);}
        add(p,head,7);
    }
    private View coverTile(JSONObject story,int h,boolean recent){
        LinearLayout tile=col();tile.addView(cover(story,h),new LinearLayout.LayoutParams(-1,dp(h)));
        TextView title=label(storyTitle(story),13,ink,true);title.setMaxLines(2);title.setEllipsize(TextUtils.TruncateAt.END);title.setMinLines(2);tile.addView(title);
        TextView sub=label(recent?("Ch "+prefs.getString("last:"+id(story),"")):chapterCount(story),11,muted,false);sub.setMaxLines(1);tile.addView(sub);
        tile.setClickable(true);tile.setFocusable(true);tile.setContentDescription(storyTitle(story)+", "+chapterCount(story));tile.setOnClickListener(v->showDetail(story));return tile;
    }
    private void shelf(LinearLayout p,List<JSONObject> list,boolean recent){
        HorizontalScrollView scroll=new HorizontalScrollView(this);scroll.setHorizontalScrollBarEnabled(false);scroll.setClipToPadding(false);LinearLayout cards=row();cards.setGravity(Gravity.TOP);
        for(JSONObject st:list){LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(dp(116),-2);lp.rightMargin=dp(10);cards.addView(coverTile(st,158,recent),lp);}
        scroll.addView(cards,new HorizontalScrollView.LayoutParams(-2,-2));add(p,scroll,18);
    }
    private void grid(LinearLayout p,List<JSONObject> list){
        int screenWidth=getResources().getDisplayMetrics().widthPixels;int h=Math.round((screenWidth/getResources().getDisplayMetrics().density-42)/3f*1.40f);
        h=Math.max(125,Math.min(210,h));LinearLayout line=null;
        for(int i=0;i<list.size();i++){if(i%3==0){line=row();line.setGravity(Gravity.TOP);add(p,line,13);}LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,-2,1);if(i%3<2)lp.rightMargin=dp(9);line.addView(coverTile(list.get(i),h,false),lp);}
        if(line!=null&&list.size()%3!=0)for(int i=list.size()%3;i<3;i++){View space=new View(this);LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,1,1);if(i<2)lp.rightMargin=dp(9);line.addView(space,lp);}
    }
    private GradientDrawable shade(){return new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,new int[]{0x22000000,0x44000000,0xED000000});}
    private View feature(JSONObject st){
        FrameLayout banner=new FrameLayout(this);banner.setBackground(rounded(surface,edge,10));banner.setClipToOutline(true);FrameLayout art=cover(st,210);banner.addView(art,new FrameLayout.LayoutParams(-1,dp(210)));
        View shadow=new View(this);shadow.setBackground(shade());banner.addView(shadow,new FrameLayout.LayoutParams(-1,-1));
        LinearLayout caption=col();caption.setPadding(dp(14),dp(10),dp(14),dp(12));caption.addView(label("OLORH ORIGINAL  ·  FEATURED",10,Color.WHITE,true));
        TextView name=label(storyTitle(st),24,Color.WHITE,true);name.setMaxLines(2);caption.addView(name);caption.addView(label(genre(st)+"  •  "+chapterCount(st),12,0xffe6e6e6,false));
        FrameLayout.LayoutParams cp=new FrameLayout.LayoutParams(-1,-2,Gravity.BOTTOM);banner.addView(caption,cp);banner.setClickable(true);banner.setFocusable(true);banner.setContentDescription("Featured story, "+storyTitle(st));banner.setOnClickListener(v->showDetail(st));return banner;
    }
    private void showDiscover(LinearLayout p){
        if(searching){
            EditText search=new EditText(this);search.setSingleLine(true);search.setHint("Search manga or novels");search.setTextColor(ink);search.setHintTextColor(muted);search.setTextSize(16);search.setPadding(dp(13),dp(8),dp(13),dp(8));search.setBackground(rounded(surface,edge,8));search.setText(query);search.setContentDescription("Search stories");add(p,search,12);
            LinearLayout list=col();p.addView(list);fillDiscover(list,query);
            search.addTextChangedListener(new TextWatcher(){public void beforeTextChanged(CharSequence x,int a,int count,int after){}public void onTextChanged(CharSequence x,int a,int before,int count){query=x.toString();fillDiscover(list,query);}public void afterTextChanged(Editable e){}});
            return;
        }
        LinearLayout tabs=row();
        for(String mode:new String[]{"FOR U","ALL","LATEST"}){LinearLayout cell=col();TextView title=label(mode,14,mode.equals(discoverPage)?accent:muted,true);title.setGravity(Gravity.CENTER);title.setPadding(0,dp(8),0,dp(7));cell.addView(title,new LinearLayout.LayoutParams(-1,-2));View line=new View(this);line.setBackgroundColor(mode.equals(discoverPage)?accent:edge);cell.addView(line,new LinearLayout.LayoutParams(-1,dp(2)));cell.setContentDescription(mode+(mode.equals(discoverPage)?", selected":""));cell.setClickable(true);cell.setFocusable(true);cell.setOnClickListener(v->{discoverPage=mode;showTab(DISCOVER);});tabs.addView(cell,new LinearLayout.LayoutParams(0,-2,1));}add(p,tabs,13);
        List<JSONObject> all=stories();if(all.isEmpty()){empty(p,"No stories available","Switch online in Account to refresh your catalog.");return;}
        if("ALL".equals(discoverPage)){section(p,"All stories",null);grid(p,all);return;}
        if("LATEST".equals(discoverPage)){section(p,"Latest chapters",null);List<JSONObject> sorted=new ArrayList<>(all);sorted.sort((a,b)->b.optString("updatedAt",b.optString("updated_at","")).compareTo(a.optString("updatedAt",a.optString("updated_at",""))));for(JSONObject st:sorted){JSONArray cs=array(st,"chapters");JSONObject c=latestChapter(cs);if(c!=null)add(p,latestRow(st,c),9);}return;}
        List<JSONObject> history=new ArrayList<>();for(JSONObject st:all)if(hasRead(st))history.add(st);history.sort((a,b)->Long.compare(recentTime(b),recentTime(a)));
        JSONObject hero=history.isEmpty()?all.get(0):history.get(0);FrameLayout banner=(FrameLayout)feature(hero);LinearLayout.LayoutParams bp=new LinearLayout.LayoutParams(-1,dp(210));bp.bottomMargin=dp(18);p.addView(banner,bp);
        if(!history.isEmpty()){section(p,"Continue reading",()->showTab(RECENT));shelf(p,history,true);}
        section(p,"Original stories",()->{discoverPage="ALL";showTab(DISCOVER);});shelf(p,all,false);
        section(p,"Latest chapters",()->{discoverPage="LATEST";showTab(DISCOVER);});for(JSONObject st:all){JSONArray cs=array(st,"chapters");JSONObject c=latestChapter(cs);if(c!=null)add(p,latestRow(st,c),8);}
    }
    private View latestRow(JSONObject st,JSONObject c){
        LinearLayout r=row();r.setPadding(dp(5),dp(5),dp(5),dp(5));r.setBackground(rounded(surface,0,9));r.addView(cover(st,80),new LinearLayout.LayoutParams(dp(58),dp(80)));LinearLayout words=col();words.setPadding(dp(11),0,dp(5),0);words.addView(label(storyTitle(st),14,ink,true));words.addView(label(chapterSubtitle(c),12,muted,false));TextView title=label(chapterTitle(c),12,accent,false);title.setMaxLines(1);title.setEllipsize(TextUtils.TruncateAt.END);words.addView(title);r.addView(words,new LinearLayout.LayoutParams(0,-2,1));r.addView(label("›",24,muted,true));r.setClickable(true);r.setFocusable(true);r.setContentDescription(storyTitle(st)+", "+chapterTitle(c));r.setOnClickListener(v->showDetail(st));return r;
    }
    private void fillDiscover(LinearLayout list,String q){
        list.removeAllViews();List<JSONObject> hits=new ArrayList<>();for(JSONObject st:stories()){String bag=(storyTitle(st)+" "+st.optString("description")+" "+st.optString("genres")).toLowerCase(Locale.ROOT);if(bag.contains(q.toLowerCase(Locale.ROOT).trim()))hits.add(st);}
        add(list,label(hits.size()+" result"+(hits.size()==1?"":"s"),12,muted,false),8);if(hits.isEmpty())empty(list,"No matching stories","Try another title or keyword.");else grid(list,hits);
    }
    private void attachCover(FrameLayout holder,JSONObject story){
        JSONArray chapters=array(story,"chapters");JSONObject selected=null,image=null;
        // Use representative protagonist panels from these original published chapters; for other
        // catalog entries fall back to the first available original illustrated page.
        String preferred="maelstory".equals(id(story))?"0030":"cheonmah".equals(id(story))?"0003-02":"";
        for(int i=0;i<chapters.length();i++){JSONObject c=chapters.optJSONObject(i);if(c==null||!store.canRead(id(story),id(c)))continue;JSONArray pages=array(c,"pages");if(pages.length()==0)continue;if(selected==null){selected=c;image=pages.optJSONObject(0);}if("1".equals(id(c))&&!preferred.isEmpty()){for(int j=0;j<pages.length();j++){JSONObject q=pages.optJSONObject(j);if(q!=null&&preferred.equals(id(q))){selected=c;image=q;break;}}break;}if(preferred.isEmpty())break;}
        if(selected==null||image==null)return;
        final JSONObject c=selected,page=image;final String key=id(story)+":"+page.optString("sha256",id(page));
        ImageView preview=new ImageView(this);preview.setScaleType(ImageView.ScaleType.CENTER_CROP);preview.setContentDescription(storyTitle(story)+" cover preview");
        holder.addView(preview,new FrameLayout.LayoutParams(-1,-1));
        Bitmap cached=coverCache.get(key);if(cached!=null){preview.setImageBitmap(cached);return;}
        List<ImageView> wait=pendingCovers.get(key);if(wait!=null){wait.add(preview);return;}wait=new ArrayList<>();wait.add(preview);pendingCovers.put(key,wait);
        io.execute(()->{Bitmap result=null;try{
            byte[] bytes=readBytes(store.openPage(c,id(story),id(c),id(page)),32*1024*1024);
            BitmapFactory.Options bounds=new BitmapFactory.Options();bounds.inJustDecodeBounds=true;BitmapFactory.decodeByteArray(bytes,0,bytes.length,bounds);
            BitmapFactory.Options opt=new BitmapFactory.Options();opt.inPreferredConfig=Bitmap.Config.RGB_565;int sample=1;while(bounds.outWidth/sample>900||bounds.outHeight/sample>2000)sample*=2;opt.inSampleSize=sample;
            Bitmap bitmap=BitmapFactory.decodeByteArray(bytes,0,bytes.length,opt);if(bitmap!=null){
                int crop=Math.min(bitmap.getHeight(),Math.round(bitmap.getWidth()*1.12f));if(crop<bitmap.getHeight()){Bitmap panel=Bitmap.createBitmap(bitmap,0,(bitmap.getHeight()-crop)/2,bitmap.getWidth(),crop);if(panel!=bitmap)bitmap.recycle();bitmap=panel;}
                result=bitmap;coverCache.put(key,bitmap);
            }
        }catch(Exception ignored){}Bitmap loaded=result;runOnUiThread(()->{List<ImageView> targets=pendingCovers.remove(key);if(!dead&&targets!=null&&loaded!=null)for(ImageView target:targets)if(target.isAttachedToWindow())target.setImageBitmap(loaded);});});
    }
    private String initials(String t){String[] w=t.trim().split("\\s+");String r="";for(String word:w)if(!word.isEmpty()&&r.length()<2)r+=word.substring(0,1).toUpperCase(Locale.ROOT);return r.isEmpty()?"O":r;}
    private void showLibrary(LinearLayout p,boolean recent){
        List<JSONObject> list=new ArrayList<>();Set<String> fav=saved();for(JSONObject s:stories())if(recent?hasRead(s):fav.contains(id(s)))list.add(s);
        if(recent)list.sort((a,b)->Long.compare(recentTime(b),recentTime(a)));
        if(list.isEmpty()){empty(p,recent?"Nothing read yet":"Your favorites are empty",recent?"Start any chapter to save your reading history.":"Tap the heart on any story to save it here.");add(p,button("Explore stories",true,()->showTab(DISCOVER)),8);return;}
        add(p,label(list.size()+" saved "+(recent?"stories in history":"favorites"),12,muted,false),8);
        if(!recent){grid(p,list);return;}
        for(JSONObject st:list){String last=prefs.getString("last:"+id(st),"");JSONObject ch=store.chapter(id(st),last);if(ch==null)continue;LinearLayout r=row();r.setPadding(dp(7),dp(7),dp(7),dp(7));r.setBackground(rounded(surface,0,8));r.addView(cover(st,100),new LinearLayout.LayoutParams(dp(70),dp(100)));LinearLayout words=col();words.setPadding(dp(12),0,0,0);words.addView(label(storyTitle(st),15,ink,true));words.addView(label("Chapter "+ch.optString("number",id(ch)),12,muted,false));words.addView(label("Page "+(store.getReadPage(id(st),id(ch))+1),12,accent,false));Button read=button("Continue",true,()->openReader(st,ch));read.setTextSize(12);words.addView(read,new LinearLayout.LayoutParams(-1,dp(42)));r.addView(words,new LinearLayout.LayoutParams(0,-2,1));add(p,r,8);}
    }
    private void empty(LinearLayout p,String heading,String detail){LinearLayout c=card();add(c,label(heading,19,ink,true),5);add(c,label(detail,13,muted,false),0);add(p,c,12);}
    private View storyHero(JSONObject s){
        FrameLayout h=new FrameLayout(this);h.setBackground(rounded(surface,0,10));h.setClipToOutline(true);h.addView(cover(s,206),new FrameLayout.LayoutParams(-1,dp(206)));View overlay=new View(this);overlay.setBackground(new GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT,new int[]{0xA9000000,0xDC000000,0xB8000000}));h.addView(overlay,new FrameLayout.LayoutParams(-1,-1));
        LinearLayout foreground=row();foreground.setPadding(dp(12),dp(14),dp(12),dp(14));foreground.addView(cover(s,172),new LinearLayout.LayoutParams(dp(116),dp(172)));LinearLayout text=col();text.setPadding(dp(13),0,0,0);
        TextView title=label(storyTitle(s),22,Color.WHITE,true);title.setMaxLines(4);text.addView(title);text.addView(label(genre(s),12,0xffdedede,false));text.addView(label(chapterCount(s),12,0xffdedede,false));String status=s.optString("status");if(!status.isEmpty())text.addView(label(status,12,0xffdedede,false));foreground.addView(text,new LinearLayout.LayoutParams(0,-2,1));h.addView(foreground,new FrameLayout.LayoutParams(-1,-1));return h;
    }
    private void shareStory(JSONObject s){Intent send=new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,storyTitle(s)+" · OlOrh Stories & Scans\nhttps://fugthmanagement.github.io/OlOrh-Stories-Scans/");startActivity(Intent.createChooser(send,"Share story"));}
    private void showDetail(JSONObject s){
        persistReading();closeReaderPin();readerStory=null;readerChapter=null;readerList=null;readerGeneration++;if(!id(s).equals(storyId))allChapters=false;storyId=id(s);chapterId="";
        header(storyTitle(s),"",true);top.addView(iconControl("download","Choose chapters to download",()->selectDownloads(s)),new LinearLayout.LayoutParams(dp(48),dp(44)));top.addView(iconControl("share","Share story",()->shareStory(s)),new LinearLayout.LayoutParams(dp(48),dp(44)));
        LinearLayout p=screen();LinearLayout.LayoutParams heroParams=new LinearLayout.LayoutParams(-1,dp(206));heroParams.bottomMargin=dp(13);p.addView(storyHero(s),heroParams);
        JSONArray cs=array(s,"chapters");int illustrations=0,novels=0;for(int i=0;i<cs.length();i++){JSONObject c=cs.optJSONObject(i);if(c==null)continue;if(array(c,"pages").length()>0)illustrations++;if(c.optJSONObject("text")!=null)novels++;}
        LinearLayout stats=row();String[] values={String.valueOf(cs.length()),String.valueOf(illustrations),String.valueOf(novels)},titles={"Chapters","Illustrated","Novel"};for(int i=0;i<3;i++){LinearLayout col=col();col.setGravity(Gravity.CENTER);TextView n=label(values[i],20,ink,true);n.setGravity(Gravity.CENTER);col.addView(n);TextView t=label(titles[i],11,muted,false);t.setGravity(Gravity.CENTER);col.addView(t);stats.addView(col,new LinearLayout.LayoutParams(0,-2,1));}add(p,stats,15);
        section(p,"Description",null);String desc=s.optString("description");add(p,label(desc.isEmpty()?"An original OlOrh story.":desc,14,muted,false),15);
        section(p,"Chapters",cs.length()>7?()->{allChapters=!allChapters;showDetail(s);}:null);add(p,button("↓ Download chapters",false,()->selectDownloads(s)),8);
        List<JSONObject> ordered=new ArrayList<>();for(int i=0;i<cs.length();i++){JSONObject c=cs.optJSONObject(i);if(c!=null)ordered.add(c);}ordered.sort((a,b)->Double.compare(numberOf(b),numberOf(a)));
        if(allChapters||ordered.size()<=4){if(allChapters)add(p,button("Show fewer chapters",false,()->{allChapters=false;showDetail(s);}),7);chapterGrid(p,s,ordered);}
        else{add(p,label("Newest",12,muted,true),5);chapterGrid(p,s,new ArrayList<>(ordered.subList(0,4)));add(p,label("Start from the beginning",12,muted,true),5);List<JSONObject> oldest=new ArrayList<>(ordered.subList(Math.max(4,ordered.size()-3),ordered.size()));Collections.reverse(oldest);chapterGrid(p,s,oldest);}
        add(p,label("Tap a chapter to read; hold for download options.",11,muted,false),7);
        if(cs.length()==0)empty(p,"Coming soon","No chapters have been published for this story yet.");
        bottom.removeAllViews();bottom.setVisibility(View.VISIBLE);boolean favorite=saved().contains(id(s));Button fav=button(favorite?"♥ Saved":"♡ Favorite",false,()->{toggleSaved(id(s));showDetail(s);});bottom.addView(fav,new LinearLayout.LayoutParams(0,dp(50),1));
        String last=prefs.getString("last:"+storyId,"");JSONObject recent=last.isEmpty()?null:store.chapter(storyId,last);JSONObject earliest=null;for(int i=0;i<cs.length();i++){JSONObject item=cs.optJSONObject(i);if(item!=null&&(earliest==null||numberOf(item)<numberOf(earliest)))earliest=item;}final JSONObject first=recent!=null?recent:earliest;Button read=button(recent!=null?"Continue reading":"Start reading",true,()->{if(first!=null)openReader(s,first);});read.setEnabled(first!=null);LinearLayout.LayoutParams rp=new LinearLayout.LayoutParams(0,dp(50),2);rp.leftMargin=dp(8);bottom.addView(read,rp);
    }
    private JSONObject latestChapter(JSONArray cs){JSONObject best=null;for(int i=0;i<cs.length();i++){JSONObject c=cs.optJSONObject(i);if(c!=null&&(best==null||numberOf(c)>numberOf(best)))best=c;}return best;}
    private double numberOf(JSONObject c){try{return Double.parseDouble(c.optString("number",id(c)));}catch(NumberFormatException e){return 0;}}
    private void chapterGrid(LinearLayout p,JSONObject story,List<JSONObject> chapters){LinearLayout line=null;for(int i=0;i<chapters.size();i++){if(i%4==0){line=row();line.setGravity(Gravity.TOP);add(p,line,8);}LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,-2,1);if(i%4<3)lp.rightMargin=dp(7);line.addView(compactChapter(story,chapters.get(i)),lp);}if(line!=null&&chapters.size()%4!=0)for(int i=chapters.size()%4;i<4;i++){View spacer=new View(this);LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,1,1);if(i<3)lp.rightMargin=dp(7);line.addView(spacer,lp);}}
    private String compactStatus(String st,int progress){switch(st){case "BUNDLED":return "On device";case "DOWNLOADED":return "✓ Saved";case "QUEUED":return "Queued";case "DOWNLOADING":return progress+"%";case "FAILED":return "Retry";default:return "Online";}}
    private View compactChapter(JSONObject s,JSONObject c){LinearLayout cell=col();cell.setGravity(Gravity.CENTER);cell.setPadding(dp(3),dp(10),dp(3),dp(8));cell.setBackground(rounded(surface,edge,7));cell.setMinimumHeight(dp(61));
        TextView n=label("Ch "+c.optString("number",id(c)),13,ink,true);n.setGravity(Gravity.CENTER);cell.addView(n,new LinearLayout.LayoutParams(-1,-2));String st=store.chapterStatus(id(s),id(c));TextView status=label(compactStatus(st,store.progress(id(s),id(c))),10,available(st)?accent:muted,false);status.setGravity(Gravity.CENTER);status.setMaxLines(1);status.setEllipsize(TextUtils.TruncateAt.END);cell.addView(status,new LinearLayout.LayoutParams(-1,-2));compactStatusLabels.put(key(s,c),status);cell.setClickable(true);cell.setFocusable(true);cell.setContentDescription(chapterTitle(c)+", "+titleOfStatus(st)+", press and hold for chapter actions");cell.setOnClickListener(v->openReader(s,c));cell.setOnLongClickListener(v->{chapterActions(s,c);return true;});return cell;}
    private void chapterActions(JSONObject s,JSONObject c){String st=store.chapterStatus(id(s),id(c));List<String> labels=new ArrayList<>();List<Runnable> actions=new ArrayList<>();labels.add("Read chapter");actions.add(()->openReader(s,c));if(canQueue(id(s),id(c),st)){labels.add(downloadLabel(id(s),id(c),st));actions.add(()->{store.queueDownload(id(s),id(c));toast("Chapter queued");refreshStatuses();});}if(available(st)){labels.add("Remove offline copy");actions.add(()->dialog().setTitle("Remove offline copy?").setNegativeButton("Keep",null).setPositiveButton("Remove",(d,x)->{store.deleteDownload(id(s),id(c));refreshStatuses();}).show());}dialog().setTitle(chapterTitle(c)).setItems(labels.toArray(new String[0]),(dialog,which)->actions.get(which).run()).show();}
    private void selectDownloads(JSONObject s){
        JSONArray cs=array(s,"chapters");List<JSONObject> choices=new ArrayList<>();List<String> names=new ArrayList<>();for(int i=0;i<cs.length();i++){JSONObject c=cs.optJSONObject(i);if(c==null)continue;if(canQueue(id(s),id(c),store.chapterStatus(id(s),id(c)))){choices.add(c);names.add("Chapter "+c.optString("number",id(c))+"  ·  "+(c.optInt("pageCount",array(c,"pages").length()))+" pages");}}
        if(choices.isEmpty()){toast(store.isOnline()?"All chapters are saved or already queued.":"No new offline copies available. Enable online mode for remote chapters.");return;}boolean[] selected=new boolean[choices.size()];
        dialog().setTitle("Download chapters").setMultiChoiceItems(names.toArray(new String[0]),selected,(d,i,checked)->selected[i]=checked).setNegativeButton("Cancel",null).setNeutralButton("All",(d,x)->queueAll(s)).setPositiveButton("Download selected",(d,x)->{int n=0;for(int i=0;i<selected.length;i++)if(selected[i]){store.queueDownload(id(s),id(choices.get(i)));n++;}toast(n>0?"Queued "+n+" chapters.":"No chapters selected.");refreshStatuses();}).show();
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
        if(downloadedTab){int n=c.optInt("pageCount",array(c,"pages").length());add(p,label((n>0?n+" illustrated pages":"Novel text")+" · available on this device",12,muted,false),5);if("DOWNLOADED".equals(st))add(p,button("Remove offline copy",false,()->dialog().setTitle("Remove downloaded chapter?").setMessage("Only the offline copy of this chapter will be removed. You can download it again later.").setNegativeButton("Keep",null).setPositiveButton("Remove",(d,x)->{store.deleteDownload(id(s),id(c));renderCurrent();}).show()),0);else if("BUNDLED".equals(st))add(p,label("Included with this installation",12,muted,false),0);}
        return p;
    }
    private void showDownloads(LinearLayout p){
        add(p,label("Chapters saved for reading offline",13,muted,false),8);
        downloadsSummary=label("",13,accent,true);add(p,downloadsSummary,8);prepareDownloadSnapshot();downloadsSignature=downloadSnapshot(downloadsSummary);
        Switch filter=switchControl();filter.setText("Completed downloads only");filter.setTextColor(ink);filter.setChecked(completedOnly);filter.setOnCheckedChangeListener((b,v)->{completedOnly=v;showTab(DOWNLOADS);});add(p,filter,10);JSONArray ss=completedOnly?store.stories(true):array(store.catalog(),"stories");boolean any=false;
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
        if(!feed.equals(lastFeedState)){boolean finished="AVAILABLE".equals(feed)&&("REFRESHING".equals(lastFeedState)||"QUEUED".equals(lastFeedState));lastFeedState=feed;if(finished&&readerStory==null&&storyId.isEmpty()&&((DISCOVER.equals(tab)&&!searching)||LIBRARY.equals(tab)||RECENT.equals(tab))){showTab(tab);return;}}
        for(String k:new ArrayList<>(compactStatusLabels.keySet())){String[] ids=k.split("\\|",2);if(ids.length==2){String st=store.chapterStatus(ids[0],ids[1]);TextView t=compactStatusLabels.get(k);if(t!=null){t.setText(compactStatus(st,store.progress(ids[0],ids[1])));t.setTextColor(available(st)?accent:muted);}}}
        for(String k:new ArrayList<>(statusLabels.keySet())){
            String[] ids=k.split("\\|",2);if(ids.length!=2)continue;String st=store.chapterStatus(ids[0],ids[1]);int progress=Math.max(0,Math.min(100,store.progress(ids[0],ids[1])));
            TextView t=statusLabels.get(k);if(t!=null)t.setText(titleOfStatus(st)+("DOWNLOADING".equals(st)?" · "+progress+"%":""));
            ProgressBar bar=progressBars.get(k);boolean active="QUEUED".equals(st)||"DOWNLOADING".equals(st);if(bar!=null){bar.setProgress(progress);bar.setVisibility(active?View.VISIBLE:View.GONE);}
            Button b=downloadButtons.get(k);if(b!=null){b.setText(downloadLabel(ids[0],ids[1],st));b.setEnabled(canQueue(ids[0],ids[1],st));}
        }
    }
    private View accountRow(String title,String sub,Runnable action){
        LinearLayout r=row();r.setPadding(dp(12),dp(10),dp(12),dp(10));r.setMinimumHeight(dp(57));r.setBackground(rounded(surface,0,7));
        LinearLayout texts=col();texts.addView(label(title,15,ink,true));if(!sub.isEmpty())texts.addView(label(sub,12,muted,false));r.addView(texts,new LinearLayout.LayoutParams(0,-2,1));TextView arrow=label("›",25,muted,false);r.addView(arrow);r.setClickable(true);r.setFocusable(true);r.setContentDescription(title+", "+sub);r.setOnClickListener(v->action.run());return r;
    }
    private void accountTab(String key){accountPage=key;showTab(SETTINGS);}
    private void showSettings(LinearLayout p){
        if("home".equals(accountPage)){
            LinearLayout profile=row();profile.setPadding(dp(12),dp(17),dp(12),dp(17));profile.setBackground(rounded(surface,0,10));FrameLayout avatar=new FrameLayout(this);avatar.setBackground(rounded(accent,0,40));NativeIcon icon=new NativeIcon("account",contrast(accent));avatar.addView(icon,new FrameLayout.LayoutParams(dp(34),dp(34),Gravity.CENTER));profile.addView(avatar,new LinearLayout.LayoutParams(dp(58),dp(58)));LinearLayout words=col();words.setPadding(dp(13),0,0,0);words.addView(label("My account",20,ink,true));words.addView(label("Local reader profile",12,muted,false));profile.addView(words,new LinearLayout.LayoutParams(0,-2,1));add(p,profile,16);
            section(p,"Your library",null);add(p,accountRow("Favorites","Saved stories",()->showTab(LIBRARY)),3);add(p,accountRow("Recent","Reading history",()->showTab(RECENT)),3);add(p,accountRow("Downloads","Offline chapter files",()->showTab(DOWNLOADS)),13);
            section(p,"Preferences",null);add(p,accountRow("Appearance","Theme and accent colors",()->accountTab("appearance")),3);add(p,accountRow("Reading","Text size, default mode and online access",()->accountTab("reading")),3);add(p,accountRow("Updates","GitHub only · "+installedVersion(),()->accountTab("updates")),13);
            section(p,"Creator tools",null);add(p,accountRow("Advanced Create","Illustrations and story editor",()->accountTab("advanced")),10);
            return;
        }
        if("reading".equals(accountPage)){
            LinearLayout reading=card();
            Switch online=switchControl();online.setText("Online mode");online.setTextColor(ink);online.setChecked(store.isOnline());online.setOnCheckedChangeListener((b,v)->{store.setOnline(v);toast(v?"Online mode enabled":"Offline mode enabled");});add(reading,online,7);add(reading,label("Offline mode blocks new network requests. Included chapters and saved files remain readable.",13,muted,false),13);
            Switch novel=switchControl();novel.setText("Prefer novel text");novel.setTextColor(ink);novel.setChecked(preferNovel);novel.setOnCheckedChangeListener((b,v)->{preferNovel=v;readerNovel=v;prefs.edit().putBoolean("novel",v).apply();});add(reading,novel,12);
            TextView size=label("Novel text size · "+Math.round(novelScale*100)+"%",14,ink,true);add(reading,size,3);
            SeekBar scale=seekControl();scale.setMax(8);scale.setProgress(Math.round((novelScale-.8f)*10));scale.setContentDescription("Novel text size");scale.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){public void onStartTrackingTouch(SeekBar x){}public void onStopTrackingTouch(SeekBar x){prefs.edit().putFloat("fontScale",novelScale).apply();}public void onProgressChanged(SeekBar x,int n,boolean user){novelScale=.8f+n*.1f;size.setText("Novel text size · "+Math.round(novelScale*100)+"%");}});add(reading,scale,0);add(p,reading,12);return;
        }
        if("appearance".equals(accountPage)){
            section(p,"Reader theme",null);LinearLayout block=card();Switch theme=switchControl();theme.setText("Light appearance");theme.setTextColor(ink);theme.setChecked(light);theme.setOnCheckedChangeListener((b,v)->{light=v;prefs.edit().putBoolean("light",v).apply();retheme();});add(block,theme,12);
            add(block,label("Accent color",16,ink,true),8);
            int[] colors={0xffe1264c,0xfff97316,0xffe8b741,0xff2ba87e,0xff3585d2,0xff9666d7};String[] names={"Crimson","Orange","Gold","Emerald","Blue","Violet"};
            LinearLayout swatches=row();for(int i=0;i<colors.length;i++){final int value=colors[i];TextView b=label(themeColor==value?"✓":"",19,contrast(value),true);b.setGravity(Gravity.CENTER);b.setBackground(rounded(value,themeColor==value?ink:0,40));LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,dp(42),1);if(i<colors.length-1)lp.rightMargin=dp(6);swatches.addView(b,lp);b.setContentDescription(names[i]+" accent");b.setFocusable(true);b.setClickable(true);b.setOnClickListener(v->setThemeColor(value));}add(block,swatches,14);
            add(block,button("Custom hex color",false,this::customColor),8);add(block,button("Reset to crimson",false,()->setThemeColor(0xffe1264c)),0);add(p,block,12);return;
        }
        if("updates".equals(accountPage)){
            LinearLayout app=card();add(app,label("Update source",18,ink,true),7);RadioButton gh=radioControl();gh.setText("GitHub only");gh.setTextColor(ink);gh.setChecked(true);gh.setClickable(false);add(app,gh,8);add(app,label("Catalog and APK updates use verified releases from the OlOrh GitHub repository. No alternate update service is configured.",13,muted,false),13);
            Switch online=switchControl();online.setText("Online mode");online.setTextColor(ink);online.setChecked(store.isOnline());online.setOnCheckedChangeListener((b,v)->store.setOnline(v));add(app,online,9);
            add(app,label("Installed app · "+installedVersion(),13,muted,false),7);catalogStatus=label(feedMessage(),13,muted,false);add(app,catalogStatus,8);add(app,button("Check catalog updates",false,()->{if(!store.isOnline()){toast("Switch online to check for catalog updates.");return;}store.queueFeedRefresh();toast("Checking story catalog in the background.");}),8);add(app,button("Check APK update",true,this::checkApk),8);add(app,label("APK updates are separate from story downloads. Android verifies the app's signature before installation.",12,muted,false),0);add(p,app,12);return;
        }
        LinearLayout create=card();add(create,label("Advanced Create",20,ink,true),7);add(create,label("The existing illustration and story editing workspace remains available. This optional compatibility editor uses the legacy web activity; the reader and all five main tabs are native Android.",13,muted,false),12);add(create,button("Open Advanced Create",true,()->startActivity(new Intent(this,MainActivity.class).putExtra("advanced_create",true))),0);add(p,create,10);
    }
    private void retheme(){palette();buildShell();showTab(SETTINGS);}
    private void setThemeColor(int value){themeColor=value|0xff000000;prefs.edit().putInt("accentColor",themeColor).apply();retheme();}
    private void customColor(){EditText input=new EditText(this);input.setSingleLine(true);input.setHint("#E1264C");input.setText(String.format(Locale.ROOT,"#%06X",themeColor&0xffffff));AlertDialog d=dialog().setTitle("Custom accent color").setView(input).setNegativeButton("Cancel",null).setPositiveButton("Apply",null).create();d.setOnShowListener(x->{tintDialog(d);d.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v->{String value=input.getText().toString().trim();if(!value.matches("#?[0-9a-fA-F]{6}")){input.setError("Use six hexadecimal digits, e.g. #E1264C");return;}int color=Color.parseColor(value.startsWith("#")?value:"#"+value);d.dismiss();setThemeColor(color);});});d.show();}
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
                AlertDialog.Builder d=dialog().setTitle(newer?"APK update available":"Already up to date").setMessage(newer?"Version "+candidate.versionName+" is published. "+(same?"Signing certificate matches this installation.":"Signing certificate is different or could not be confirmed; export and back up your data before replacement."):"You're on the latest published app.").setNegativeButton("Close",null);
                if(newer)d.setPositiveButton("Open verified release",(x,y)->startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(candidate.releaseUrl))));d.show();
            });
        }catch(Exception e){runOnUiThread(()->{checkingUpdate=false;if(!dead)toast("Update check unavailable. Your current app and downloads are unchanged.");});}});
    }
    private void toast(String message){Toast.makeText(this,message,Toast.LENGTH_SHORT).show();}
    private void openReader(JSONObject s,JSONObject c){
        String st=store.chapterStatus(id(s),id(c));
        if(store.canRead(id(s),id(c))){showReader(s,c);return;}
        AlertDialog.Builder d=dialog().setTitle(chapterTitle(c)).setMessage("QUEUED".equals(st)||"DOWNLOADING".equals(st)?"This chapter is downloading. You can keep reading other chapters.":store.isOnline()?"Download this chapter once and read it even offline.":"This chapter is not on your device. Switch online to download it.").setNegativeButton("Close",null);
        if(store.isOnline()&&!"QUEUED".equals(st)&&!"DOWNLOADING".equals(st))d.setPositiveButton("Download",(dialog,which)->{store.queueDownload(id(s),id(c));toast("Download queued. You can keep browsing.");refreshStatuses();});
        else if(!store.isOnline())d.setPositiveButton("Go online",(dialog,which)->{store.setOnline(true);renderCurrent();});
        d.show();
    }
    private void persistReading(){
        if(readerStory!=null&&readerChapter!=null){
            if(readerList!=null&&!readerNovel)readerPage=Math.max(0,readerList.getFirstVisiblePosition());
            store.saveReadPage(id(readerStory),id(readerChapter),readerPage);
            prefs.edit().putString("last:"+id(readerStory),id(readerChapter)).putLong("recent:"+id(readerStory),System.currentTimeMillis()).apply();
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
        statusLabels.clear();compactStatusLabels.clear();progressBars.clear();downloadButtons.clear();catalogStatus=null;downloadsSummary=null;
        getChapterKeys(array(store.catalog(),"stories"),readerActiveKeys);readerActiveKeys.removeIf(ids->!isActive(store.chapterStatus(ids[0],ids[1])));
        JSONArray pages=array(c,"pages");boolean hasPages=pages.length()>0,hasText=c.optJSONObject("text")!=null;
        if(!hasPages)readerNovel=true;else if(!hasText)readerNovel=false;else readerNovel=preferNovel;
        readerTotal=pages.length();readerPage=Math.max(0,Math.min(Math.max(0,readerTotal-1),store.getReadPage(storyId,chapterId)));final int resumePage=readerPage;
        prefs.edit().putString("last:"+storyId,chapterId).putLong("recent:"+storyId,System.currentTimeMillis()).apply();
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

