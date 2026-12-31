package com.olorh.studio;

import android.app.Activity;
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
    WebView web;
    ValueCallback<Uri[]> fileChooser;
    WebViewAssetLoader assets;
    Transfer transfer;
    boolean destroyed;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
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
                    toast("Could not open the bundled workspace. Reopen the app.");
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
        } else {
            toast("Update Android System WebView for document exporting. Your bundled editor works offline.");
        }
        // Clean only abandoned export staging files, never the WebView/IndexedDB data.
        File[] stale = getCacheDir().listFiles((dir,name) -> name.startsWith("olorh-export-"));
        if (stale != null) for (File f : stale) f.delete();
        if (state == null || web.restoreState(state) == null) web.loadUrl(START);
    }

    static boolean isLocal(Uri u) {
        return u != null && "https".equals(u.getScheme()) && HOST.equals(u.getHost())
                && (u.getPort() == -1 || u.getPort() == 443) && u.getUserInfo() == null;
    }
    static boolean isLocalPage(Uri u) {
        return "/".equals(u.getPath()) || "/index.html".equals(u.getPath());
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
    @Override public void onBackPressed(){
        if(web==null){super.onBackPressed();return;}
        web.evaluateJavascript("(function(){const b=document.querySelector('.top nav [data-view].active'),l=document.querySelector('.top nav [data-view=library]');if(b&&l&&b.dataset.view!=='library'){l.click();window.scrollTo(0,0);return true}return false})()",result->{
            if(!"true".equals(result)){
                if(web.canGoBack())web.goBack();else super.onBackPressed();
            }
        });
    }
    @Override protected void onSaveInstanceState(Bundle state){super.onSaveInstanceState(state);if(web!=null)web.saveState(state);}
    @Override protected void onDestroy(){
        destroyed=true;
        if(fileChooser!=null){fileChooser.onReceiveValue(null);fileChooser=null;}
        io.execute(()->{if(transfer!=null){transfer.discard();transfer=null;}});io.shutdown();
        if(web!=null){web.destroy();web=null;}
        super.onDestroy();
    }
}
