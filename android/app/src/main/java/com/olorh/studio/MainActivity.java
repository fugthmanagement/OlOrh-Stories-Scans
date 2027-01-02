package com.olorh.studio;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.os.Build;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.*;
import android.widget.Toast;

import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebMessageCompat;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONObject;
import java.io.*;
import java.util.Collections;
import java.util.Locale;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    static final String ORIGIN = "https://" + HOST;
    static final String START = ORIGIN + "/index.html";
    static final String DATA_HOST = "fugthmanagement.github.io";
    static final String DATA_ROOT = "/OlOrh-Stories-Scans/";
    static final int OPEN_FILE = 901, SAVE_FILE = 902;
    static final long MAX_EXPORT = 256L * 1024 * 1024;
    static final int MAX_CHUNK_B64 = 262144;
    final ExecutorService io = Executors.newSingleThreadExecutor();
    final ExecutorService updates = Executors.newSingleThreadExecutor();
    boolean checkingApkUpdate, checkingWorkspace;
    volatile File workspace;
    WebWorkspaceUpdate.Edition bundledWorkspace;
        WebView web;
    ValueCallback<Uri[]> fileChooser;
    WebViewAssetLoader assets;
    Transfer transfer;
    volatile boolean destroyed;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        try(InputStream in=getAssets().open(WebWorkspaceUpdate.MANIFEST)){
            bundledWorkspace=WebWorkspaceUpdate.parse(WebWorkspaceUpdate.readBounded(in,WebWorkspaceUpdate.MAX_INDEX));
        }catch(Exception ignored){}
        workspace=locateWorkspace(getPreferences(MODE_PRIVATE).getString("workspace-active",""));
        assets = new WebViewAssetLoader.Builder()
                .addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(18, 19, 27));
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true); // Android's explicitly chosen document URIs only.
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportMultipleWindows(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setMediaPlaybackRequiresUserGesture(true);
        if (android.os.Build.VERSION.SDK_INT >= 26) s.setSafeBrowsingEnabled(true);
        WebView.setWebContentsDebuggingEnabled(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                final Uri url = request.getUrl();
                if (!"GET".equals(request.getMethod()) && !"HEAD".equals(request.getMethod())) return blocked();
                if (isLocal(url)) {
                    Uri resource = "/".equals(url.getPath()) ? url.buildUpon().path("/index.html").build() : url;
                    File pinned=workspace;
                    if(pinned!=null)return workspaceResponse(pinned,resource);
                    WebResourceResponse r = assets.shouldInterceptRequest(resource);
                    return r == null ? notFound() : r;
                }
                // Only JSON story data from the owner's published project may be downloaded.
                if (isPublishedData(url)) return null;
                if ("data".equals(url.getScheme()) || "blob".equals(url.getScheme())) return null;
                return blocked();
            }
            @Override public void onPageStarted(WebView v,String url,android.graphics.Bitmap icon) {
                // A page reload cannot resume a half-transmitted JavaScript export.
                if (isLocal(Uri.parse(url))) io.execute(() -> {
                    if (transfer!=null && !transfer.choosing) { transfer.discard(); transfer=null; }
                });
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (isLocal(url) && isLocalPage(url)) return false;
                if (request.isForMainFrame() && request.hasGesture() && "https".equals(url.getScheme())) {
                    // Never navigate the trusted editor origin to a remote page. External user links
                    // open in the user's browser instead.
                    try { startActivity(new Intent(Intent.ACTION_VIEW, url)); }
                    catch (ActivityNotFoundException ex) { toast("No browser available for this link."); }
                }
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest request, WebResourceError err) {
                if (request.isForMainFrame() && isLocal(request.getUrl()))
                    {
                    toast("Could not open the offline workspace.");
                    if(workspace!=null)presentWorkspaceRecovery();
                }
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileChooser != null) fileChooser.onReceiveValue(null);
                if (!isLocal(Uri.parse(w.getUrl() == null ? "" : w.getUrl()))) {
                    callback.onReceiveValue(null); return true;
                }
                fileChooser = callback;
                try { startActivityForResult(params.createIntent(), OPEN_FILE); }
                catch (ActivityNotFoundException ex) {
                    fileChooser.onReceiveValue(null); fileChooser = null;
                    toast("No Android document picker is available.");
                }
                return true;
            }
        });
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(web, "OlOrhNativeExport", Collections.singleton(ORIGIN),
                (view, message, sourceOrigin, isMainFrame, reply) -> {
                    // AndroidX enforces the origin before exposing this bridge. Also refuse frames.
                    if (!isMainFrame || !isLocal(sourceOrigin) || destroyed) return;
                    final String text;
                    try { text = message.getData(); } catch (Exception bad) { return; }
                    if (text == null || text.length() > MAX_CHUNK_B64 + 4096) return;
                    io.execute(() -> handleExport(text, reply));
                });
            WebViewCompat.addWebMessageListener(web, "OlOrhWorkspaceUpdate", Collections.singleton(ORIGIN),
                (view,message,sourceOrigin,isMainFrame,reply) -> {
                    if(!isMainFrame||!isLocal(sourceOrigin)||destroyed||
                        !isLocalPage(Uri.parse(view.getUrl()==null?"":view.getUrl())))return;
                    String payload;
                    try{payload=message.getData();}catch(Exception ex){return;}
                    if(payload!=null&&payload.length()<=512)handleWorkspaceCheck(payload,reply);
                });
            WebViewCompat.addWebMessageListener(web, "OlOrhApkUpdate", Collections.singleton(ORIGIN),
                (view, message, sourceOrigin, isMainFrame, reply) -> {
                    if (!isMainFrame || !isLocal(sourceOrigin) || destroyed ||
                        !isLocalPage(Uri.parse(view.getUrl()==null?"":view.getUrl()))) return;
                    final String text;
                    try { text=message.getData(); } catch(Exception bad) {return;}
                    if(text==null||text.length()>512)return;
                    handleApkCheck(text,reply);
                });
        } else {
            toast("Update Android System WebView for document exporting. Your bundled editor works offline.");
        }
        // Clean only abandoned export staging files, never the WebView/IndexedDB data.
        File[] stale = getCacheDir().listFiles((dir,name) -> name.startsWith("olorh-export-"));
        if (stale != null) for (File f : stale) f.delete();
        if (state == null || web.restoreState(state) == null) {
            // An explicit native-reader launch always opens the existing drawing editor.
            // The local origin and Activity preference file remain unchanged.
            final boolean advancedCreate = getIntent() != null && getIntent().getBooleanExtra("advanced_create", false);
            web.loadUrl(advancedCreate ? START + "?view=studio" : START);
        }
    }

    static boolean isLocal(Uri u) {
        return u != null && "https".equals(u.getScheme()) && HOST.equals(u.getHost())
                && (u.getPort() == -1 || u.getPort() == 443) && u.getUserInfo() == null;
    }
    static boolean isLocalPage(Uri u) {
        return "/".equals(u.getPath()) || "/index.html".equals(u.getPath()) || "/cheonmah.html".equals(u.getPath());
    }
    File workspaceBase(){return new File(getFilesDir(),"verified-workspaces");}
    File locateWorkspace(String revision){
        if(revision==null||!revision.matches(WebWorkspaceUpdate.HEX))return null;
        File dir=new File(workspaceBase(),revision);
        try(InputStream in=new FileInputStream(new File(dir,WebWorkspaceUpdate.MANIFEST))){
            WebWorkspaceUpdate.Edition e=WebWorkspaceUpdate.parse(WebWorkspaceUpdate.readBounded(in,WebWorkspaceUpdate.MAX_INDEX));
            if(!e.revision.equals(revision)||(bundledWorkspace!=null&&e.sequence<bundledWorkspace.sequence))return null;
            if(!new File(dir,"index.html").isFile())return null;
            return dir;
        }catch(Exception ex){return null;}
    }
    WebResourceResponse workspaceResponse(File edition,Uri uri){
        String rel=uri.getPath();
        if(rel==null||rel.length()<2)return notFound();
        rel=rel.substring(1);
        if(!WebWorkspaceUpdate.allowed(rel)&&!WebWorkspaceUpdate.MANIFEST.equals(rel))return blocked();
        try{
            File file=new File(edition,rel);
            if(!file.isFile()||!file.getCanonicalPath().startsWith(edition.getCanonicalPath()+File.separator))return notFound();
            String mime=android.webkit.MimeTypeMap.getSingleton().getMimeTypeFromExtension(rel.substring(rel.lastIndexOf('.')+1).toLowerCase(Locale.ROOT));
            if(rel.endsWith(".js"))mime="text/javascript";
            if(rel.endsWith(".json"))mime="application/json";
            if(rel.endsWith(".svg"))mime="image/svg+xml";
            if(mime==null)mime="application/octet-stream";
            java.util.Map<String,String> headers=new java.util.HashMap<>();
            headers.put("Cache-Control","no-store");headers.put("X-Content-Type-Options","nosniff");
            if(rel.endsWith(".html"))headers.put("Content-Security-Policy",WebWorkspaceUpdate.CSP);
            return new WebResourceResponse(mime,mime.startsWith("image/")?null:"UTF-8",200,"OK",headers,new FileInputStream(file));
        }catch(Exception ex){return notFound();}
    }
    void workspaceReply(JavaScriptReplyProxy reply,String id,boolean ok,String message){
        if(destroyed||isFinishing())return;
        try{reply.postMessage(new JSONObject().put("id",id).put("ok",ok).put("message",message).toString());}catch(Exception ignored){}
    }
    void handleWorkspaceCheck(String text,JavaScriptReplyProxy reply){
        String id,operation;
        try{JSONObject j=new JSONObject(text);id=j.getString("id");operation=j.getString("operation");if(!id.matches("[A-Za-z0-9_-]{1,100}"))return;}catch(Exception ex){return;}
        if(checkingWorkspace){workspaceReply(reply,id,false,"A workspace check is already running.");return;}
        if("rollback".equals(operation)){workspaceReply(reply,id,true,"Choose an offline edition.");presentWorkspaceRecovery();return;}
        if(!"check".equals(operation))return;
        checkingWorkspace=true;
        updates.execute(()->{
            try{
                WebWorkspaceUpdate.Edition e=WebWorkspaceUpdate.remote();
                int current=bundledWorkspace==null?0:bundledWorkspace.sequence;
                File active=workspace;
                if(active!=null){try(InputStream in=new FileInputStream(new File(active,WebWorkspaceUpdate.MANIFEST))){current=WebWorkspaceUpdate.parse(WebWorkspaceUpdate.readBounded(in,WebWorkspaceUpdate.MAX_INDEX)).sequence;}}
                final boolean newer=e.sequence>current;
                runOnUiThread(()->{
                    checkingWorkspace=false;
                    if(destroyed||isFinishing())return;
                    if(!newer){workspaceReply(reply,id,true,"Your workspace is already current; older releases won't replace it.");return;}
                    workspaceReply(reply,id,true,"GitHub workspace release "+e.sequence+" is available. Review the update.");
                    new AlertDialog.Builder(this).setTitle("Update drawing tools and stories")
                        .setMessage("Download OlOrh workspace release "+e.sequence+" from your official GitHub Pages project ("+String.format(Locale.ROOT,"%.1f",e.total/1048576.0)+" MB)? Every file will be checked. Your local drafts stay in this app. This updates web tools and stories, not Android native features. Save important drafts before downloading.")
                        .setNegativeButton("Later",null).setPositiveButton("Download & reopen",(dialog,which)->installWorkspace(e)).show();
                });
            }catch(Exception ex){runOnUiThread(()->{checkingWorkspace=false;workspaceReply(reply,id,false,"Could not verify the GitHub workspace. Existing offline files remain available.");});}
        });
    }
    void installWorkspace(WebWorkspaceUpdate.Edition e){
        checkingWorkspace=true;
        android.app.ProgressDialog progress=new android.app.ProgressDialog(this);
        progress.setTitle("Verifying workspace files");progress.setProgressStyle(android.app.ProgressDialog.STYLE_HORIZONTAL);
        progress.setMax(e.files.size());progress.setCancelable(false);progress.show();
        updates.execute(()->{
            try{
                File installed=WebWorkspaceUpdate.install(workspaceBase(),e,(done,total)->{if(done==total||done%5==0)runOnUiThread(()->{if(!destroyed)progress.setProgress(done);});});
                runOnUiThread(()->{
                    checkingWorkspace=false;
                    if(destroyed||isFinishing())return;progress.dismiss();
                    if(!selectWorkspace(installed)){toast("Could not save update selection. Existing workspace unchanged.");return;}
                    toast("Workspace updated. Your saved drafts remain on this device.");
                });
            }catch(Exception ex){runOnUiThread(()->{checkingWorkspace=false;if(!destroyed&&!isFinishing()){progress.dismiss();toast("Workspace download did not verify. Existing files unchanged.");}});}
        });
    }
    boolean selectWorkspace(File candidate){
        if(destroyed||web==null)return false;
        String previous=workspace==null?"":workspace.getName(),next=candidate==null?"":candidate.getName();
        if(!getPreferences(MODE_PRIVATE).edit().putString("workspace-active",next).putString("workspace-previous",previous).commit())return false;
        web.stopLoading();workspace=candidate;
        // Each snapshot has its own complete file inventory, but the secure app origin
        // remains identical so private IndexedDB/localStorage drafts survive.
        web.clearCache(true);
        web.reload();
        updates.execute(()->{
            File[] children=workspaceBase().listFiles();
            if(children!=null)for(File dir:children)if(dir.getName().matches(WebWorkspaceUpdate.HEX)&&!dir.getName().equals(next)&&!dir.getName().equals(previous))WebWorkspaceUpdate.remove(dir);
        });
        return true;
    }
    void presentWorkspaceRecovery(){
        if(destroyed||isFinishing())return;
        File previous=locateWorkspace(getPreferences(MODE_PRIVATE).getString("workspace-previous",""));
        String[] choices=previous==null?new String[]{"Built-in workspace","Close app"}:new String[]{"Previous downloaded workspace","Built-in workspace","Close app"};
        new AlertDialog.Builder(this).setTitle("Offline workspace recovery").setItems(choices,(d,i)->{
            if(i==choices.length-1){finish();return;}
            if(!selectWorkspace(previous!=null&&i==0?previous:null))toast("Could not switch workspace.");
        }).setNegativeButton("Cancel",null).show();
    }
    static boolean isPublishedData(Uri u) {
        if (u == null || !"https".equals(u.getScheme()) || !DATA_HOST.equals(u.getHost())
            || (u.getPort() != -1 && u.getPort() != 443) || u.getUserInfo() != null) return false;
        String p = u.getPath();
        return p != null && p.startsWith(DATA_ROOT) && p.endsWith(".json")
                && !p.contains("..") && !p.contains("\\") && !p.contains("//")
                && p.substring(DATA_ROOT.length()).matches("[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*\\.json");
    }
    static WebResourceResponse blocked() { return response(403, "Forbidden"); }
    static WebResourceResponse notFound() { return response(404, "Not Found"); }
    static WebResourceResponse response(int status, String message) {
        return new WebResourceResponse("text/plain","UTF-8",status,message,Collections.emptyMap(),
                new ByteArrayInputStream(message.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
    }
    void toast(String text) { Toast.makeText(this,text,Toast.LENGTH_LONG).show(); }

    static class Transfer {
        final String id, name, mime;
        final long expected;
        long written = 0;
        final File file;
        OutputStream out;
        JavaScriptReplyProxy finalReply;
        boolean choosing = false;
        Transfer(String i,String n,String m,long length,File f) throws IOException {
            id=i;name=n;mime=m;expected=length;file=f;out=new BufferedOutputStream(new FileOutputStream(f));
        }
        void close() throws IOException { if (out!=null) { out.close(); out=null; } }
        void discard() { try { close(); } catch (IOException ignored) {} file.delete(); }
    }
    static String safeName(String s) {
        String n=s.replaceAll("[^A-Za-z0-9._-]","_").replaceFirst("^\\.+","");
        if(n.isEmpty()||n.length()>160) throw new IllegalArgumentException("Invalid export name.");
        return n;
    }
    static boolean validMime(String mime,String name) {
        String lower=name.toLowerCase(java.util.Locale.ROOT);
        return ("application/json".equals(mime)&&lower.endsWith(".json"))
            || ("image/svg+xml".equals(mime)&&lower.endsWith(".svg"))
            || ("image/png".equals(mime)&&lower.endsWith(".png"))
            || ("application/zip".equals(mime)&&lower.endsWith(".zip"));
    }
    void reply(JavaScriptReplyProxy proxy, String id, boolean ok, String error) {
        runOnUiThread(() -> {
            if (destroyed) return;
            try { proxy.postMessage(new JSONObject().put("id",id).put("ok",ok)
                    .put("error",error==null?"":error).toString()); } catch (Exception ignored) {}
        });
    }
    void handleExport(String text, JavaScriptReplyProxy proxy) {
        String requestId="";
        try {
            JSONObject m=new JSONObject(text);
            requestId=m.optString("id");
            if (!requestId.matches("[A-Za-z0-9_-]{1,100}")) throw new IOException("Invalid request.");
            String operation=m.getString("operation"), token=m.getString("token");
            if (!token.matches("[A-Za-z0-9_-]{1,100}")) throw new IOException("Invalid export token.");
            if ("begin".equals(operation)) {
                if (transfer!=null) throw new IOException("Another export is open.");
                String name=safeName(m.getString("name")), mime=m.getString("mime");
                long size=m.getLong("size");
                if(!validMime(mime,name)||size<1||size>MAX_EXPORT)throw new IOException("Unsupported export or file exceeds 256 MB.");
                transfer=new Transfer(token,name,mime,size,File.createTempFile("olorh-export-",".tmp",getCacheDir()));
            } else {
                Transfer t=transfer;
                if(t==null||!t.id.equals(token)||t.choosing)throw new IOException("Export is not open.");
                if("chunk".equals(operation)){
                    String b64=m.getString("base64");
                    if(b64.length()>MAX_CHUNK_B64)throw new IOException("Export chunk too large.");
                    byte[] bytes=Base64.decode(b64,Base64.NO_WRAP);
                    if(bytes.length==0||t.written+bytes.length>t.expected)throw new IOException("Export size mismatch.");
                    t.out.write(bytes); t.written+=bytes.length;
                } else if("finish".equals(operation)){
                    if(t.written!=t.expected)throw new IOException("Export incomplete.");
                    t.close();t.choosing=true;t.finalReply=proxy;
                    final String finishedId=requestId;
                    runOnUiThread(() -> {
                        try {
                            Intent pick=new Intent(Intent.ACTION_CREATE_DOCUMENT);
                            pick.addCategory(Intent.CATEGORY_OPENABLE);pick.setType(t.mime);
                            pick.putExtra(Intent.EXTRA_TITLE,t.name);
                            tFinishRequest=finishedId;
                            startActivityForResult(pick,SAVE_FILE);
                        } catch(Exception ex){
                            io.execute(() -> {t.discard();if(transfer==t)transfer=null;reply(proxy,finishedId,false,"No document picker available.");});
                        }
                    });
                    return;
                } else if("cancel".equals(operation)){
                    t.discard();transfer=null;
                } else throw new IOException("Unknown operation.");
            }
            reply(proxy,requestId,true,null);
        } catch(Exception ex) {
            reply(proxy,requestId,false,ex.getMessage()==null?"Export failed.":ex.getMessage());
        }
    }
    String tFinishRequest="";
    @Override public void onActivityResult(int requestCode,int resultCode,Intent data) {
        super.onActivityResult(requestCode,resultCode,data);
        if(requestCode==OPEN_FILE){
            if(fileChooser!=null){fileChooser.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode,data));fileChooser=null;}
        }else if(requestCode==SAVE_FILE){
            final Uri output=(resultCode==RESULT_OK&&data!=null)?data.getData():null;
            final String finalRequest=tFinishRequest;
            io.execute(()->{
                Transfer t=transfer;if(t==null||!t.choosing)return;
                String why=null;
                try{
                    if(output==null)throw new IOException("Save cancelled.");
                    try(InputStream in=new BufferedInputStream(new FileInputStream(t.file));
                        OutputStream out=getContentResolver().openOutputStream(output)){
                        if(out==null)throw new IOException("Could not open selected destination.");
                        byte[] buf=new byte[65536];int n;while((n=in.read(buf))!=-1)out.write(buf,0,n);
                    }
                }catch(Exception e){why=e.getMessage()==null?"Could not write export.":e.getMessage();}
                finally{t.discard();transfer=null;}
                reply(t.finalReply,finalRequest,why==null,why);
            });
        }
    }
    // Check GitHub from native code, never from a navigable untrusted WebView page.
    // The page cannot supply a host, release tag, download URL or installation command.
    void handleApkCheck(String text, JavaScriptReplyProxy proxy) {
        String id;
        try {
            JSONObject request=new JSONObject(text);
            id=request.getString("id");
            if(!id.matches("[A-Za-z0-9_-]{1,100}")||!"check".equals(request.optString("operation")))return;
        } catch(Exception invalid){return;}
        if(checkingApkUpdate) {apkReply(proxy,id,false,false,"","",false,"An APK update check is already running.");return;}
        checkingApkUpdate=true;
        updates.execute(()->{
            try {
                PackageInfo installed=getPackageManager().getPackageInfo(getPackageName(),
                    Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES);
                long installedCode=Build.VERSION.SDK_INT>=28?installed.getLongVersionCode():installed.versionCode;
                String installedVersion=installed.versionName==null?"Current app":installed.versionName;
                String installedCert=installedCertificate(installed);
                GitHubApkUpdate.Update candidate=GitHubApkUpdate.check();
                boolean newer=candidate.versionCode>installedCode;
                boolean sameSigner=candidate.sameSigner(installedCert);
                String status=newer
                    ?"Android "+candidate.versionName+" is available. "+(sameSigner?"Signing key matches.":"Signing key differs or could not be confirmed; back up drafts before replacing the app.")
                    :"You're already on the latest available APK ("+installedVersion+").";
                runOnUiThread(()->{
                    checkingApkUpdate=false;
                    if(destroyed||isFinishing())return;
                    apkReply(proxy,id,true,newer,installedVersion,candidate.versionName,sameSigner,status);
                    if(newer)presentApkUpdate(candidate,installedVersion,sameSigner);
                });
            }catch(Exception failure){
                runOnUiThread(()->{
                    checkingApkUpdate=false;
                    if(destroyed||isFinishing())return;
                    // Only fixed, non-sensitive status messages are surfaced to the page.
                    String why=failure instanceof IOException&&failure.getMessage()!=null?failure.getMessage():"Cannot reach the GitHub APK release service.";
                    apkReply(proxy,id,false,false,"","",false,why+" Your existing app and drafts are unchanged.");
                });
            }
        });
    }
    static String installedCertificate(PackageInfo info) {
        try {
            Signature[] signatures;
            if(Build.VERSION.SDK_INT>=28) {
                if(info.signingInfo==null||info.signingInfo.hasMultipleSigners())return "";
                signatures=info.signingInfo.getApkContentsSigners();
            } else signatures=info.signatures;
            if(signatures==null||signatures.length!=1)return "";
            byte[] digest=MessageDigest.getInstance("SHA-256").digest(signatures[0].toByteArray());
            StringBuilder hex=new StringBuilder();for(byte b:digest)hex.append(String.format(Locale.ROOT,"%02x",b&255));
            return hex.toString();
        }catch(Exception unavailable){return "";}
    }
    void apkReply(JavaScriptReplyProxy proxy,String id,boolean ok,boolean available,String installed,String newer,boolean signer,String message) {
        if(destroyed)return;
        try{proxy.postMessage(new JSONObject().put("id",id).put("ok",ok).put("available",available)
            .put("installedVersion",installed).put("newVersion",newer).put("signerCompatible",signer)
            .put("message",message).toString());}catch(Exception ignored){}
    }
    void presentApkUpdate(GitHubApkUpdate.Update update,String current,boolean sameSigner) {
        String size=String.format(Locale.ROOT,"%.1f MB",update.bytes/(1024.0*1024.0));
        String version="Installed: "+current+"\nNew: "+update.versionName+" ("+size+")";
        String caution=sameSigner
            ?"\n\nThe release's signing key matches this installation. Export important projects first. Your browser will download the official APK; Android will verify its signature and ask before installing."
            :"\n\nThis preview has a different or unconfirmed signing key. Android may refuse an in-place update. Export and verify your project backups before replacing the app. Do not uninstall an app holding important drafts. Open the official release page to review the APK.";
        new AlertDialog.Builder(this).setTitle("OlOrh app update").setMessage(version+caution)
            .setNegativeButton("Later",(dialog,which)->{})
            .setPositiveButton(sameSigner?"Download signed APK":"Open official release",(dialog,which)->{
                // The only possible URLs were validated against exact publisher repository, commit and asset paths.
                Uri uri=Uri.parse(sameSigner?update.apkUrl:update.releaseUrl);
                try{startActivity(new Intent(Intent.ACTION_VIEW,uri));}
                catch(ActivityNotFoundException ex){toast("Open GitHub releases in a browser to download the APK.");}
            }).show();
    }
    @Override public void onBackPressed(){
        if(web==null){super.onBackPressed();return;}
        web.evaluateJavascript("(function(){const back=window.olorhBack||window.olorhReaderBack;if(typeof back==='function'&&back()===true)return true;return false})()",result->{
            if(!"true".equals(result)){
                if(web!=null&&web.canGoBack())web.goBack();
                else if(workspace!=null)presentWorkspaceRecovery();
                else super.onBackPressed();
            }
        });
    }
    @Override protected void onSaveInstanceState(Bundle state){super.onSaveInstanceState(state);if(web!=null)web.saveState(state);}
    @Override protected void onDestroy(){
        destroyed=true;
        updates.shutdownNow();
        if(fileChooser!=null){fileChooser.onReceiveValue(null);fileChooser=null;}
        io.execute(()->{if(transfer!=null){transfer.discard();transfer=null;}});io.shutdown();
        if(web!=null){web.destroy();web=null;}
        super.onDestroy();
    }
}
