package com.olorh.studio;

import org.json.JSONArray;
import org.json.JSONObject;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import javax.net.ssl.HttpsURLConnection;

/** A fixed-source APK checker. Metadata is informational; Android PackageInstaller enforces the actual APK signature. */
final class GitHubApkUpdate {
    static final String PACKAGE = "com.olorh.studio.preview";
    static final String REPO = "fugthmanagement/OlOrh-Stories-Scans";
    static final String RELEASES = "https://github.com/" + REPO + "/releases";
    static final String API = "https://api.github.com/repos/" + REPO + "/releases?per_page=30";
    static final int MAX_RELEASE_LIST = 2 * 1024 * 1024;
    static final int MAX_MANIFEST = 32 * 1024;

    interface Fetcher { String fetch(String url, int maximumBytes, boolean releaseAsset) throws Exception; }

    static final class Update {
        final int versionCode;
        final String versionName, commit, certificate, sha256, apkUrl, releaseUrl;
        final long bytes;
        Update(int v, String n, String c, String signer, String hash, String apk, String release, long size) {
            versionCode=v;versionName=n;commit=c;certificate=signer;sha256=hash;apkUrl=apk;releaseUrl=release;bytes=size;
        }
        boolean isNewer(int installedCode) { return versionCode > installedCode; }
        boolean sameSigner(String installedCertificate) {
            return installedCertificate!=null && certificate.equalsIgnoreCase(installedCertificate);
        }
    }

    static Update check() throws Exception { return check(GitHubApkUpdate::httpsGet); }

    static Update check(Fetcher fetcher) throws Exception {
        JSONArray releases = new JSONArray(fetcher.fetch(API, MAX_RELEASE_LIST, false));
        JSONObject best = null;
        String bestTime = "";
        // GitHub does not expose prereleases through the "latest" API. Search published preview releases.
        for(int i=0;i<releases.length();i++) {
            JSONObject r = releases.optJSONObject(i);
            if (r==null || r.optBoolean("draft",true)) continue;
            String tag = r.optString("tag_name"), time = r.optString("published_at");
            if (!tag.matches("android-preview-[0-9a-f]{7}") ||
                !time.matches("\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z")) continue;
            JSONArray assets = r.optJSONArray("assets");
            if (assets==null) continue;
            // Ignore older previews that predate update metadata; never guess their version or certificate.
            if (findAsset(assets,"apk-update.json")==null) continue;
            if (best==null || time.compareTo(bestTime)>0) { best=r;bestTime=time; }
        }
        if (best==null) throw new IOException("No APK release with verified-publisher update metadata is available yet.");
        String tag=best.getString("tag_name"), shortCommit=tag.substring("android-preview-".length());
        String commit=best.optString("target_commitish");
        if (!commit.matches("[0-9a-f]{40}") || !commit.startsWith(shortCommit))
            throw new IOException("GitHub release commit does not match its tag.");
        String release=RELEASES+"/tag/"+tag;
        String prefix=RELEASES+"/download/"+tag+"/";
        String apkName="OlOrh-Studio-Preview-"+shortCommit+".apk";
        JSONArray assets=best.getJSONArray("assets");
        JSONObject apk=findAsset(assets,apkName), manifest=findAsset(assets,"apk-update.json");
        if(apk==null||manifest==null||!prefix.concat(apkName).equals(apk.optString("browser_download_url"))||
            !prefix.concat("apk-update.json").equals(manifest.optString("browser_download_url")))
            throw new IOException("The GitHub release does not contain the expected APK and metadata.");
        if(manifest.optLong("size",0)<1||manifest.optLong("size",0)>MAX_MANIFEST)
            throw new IOException("Invalid APK update metadata size.");
        JSONObject m=new JSONObject(fetcher.fetch(prefix+"apk-update.json",MAX_MANIFEST,true));
        if(m.optInt("schema",0)!=1||!PACKAGE.equals(m.optString("packageName"))||
            !commit.equals(m.optString("commit"))||!apkName.equals(m.optString("apk"))||
            !tag.equals(m.optString("tag")))
            throw new IOException("APK update metadata does not match the release or app package.");
        int code=m.optInt("versionCode",-1);
        String ver=m.optString("versionName"), signer=m.optString("signingCertificateSha256").toLowerCase(Locale.ROOT),
            sha=m.optString("apkSha256").toLowerCase(Locale.ROOT);
        long bytes=m.optLong("apkBytes",-1);
        if (code<1 || !ver.matches("[0-9]{1,4}\\.[0-9]{1,4}(?:\\.[0-9]{1,10})?(?:-preview)?") ||
            !signer.matches("[0-9a-f]{64}") || !sha.matches("[0-9a-f]{64}") ||
            bytes<1 || bytes>1024L*1024*1024 || apk.optLong("size",-2)!=bytes)
            throw new IOException("Invalid APK version, signature metadata, hash or size.");
        return new Update(code,ver,commit,signer,sha,prefix+apkName,release,bytes);
    }

    static JSONObject findAsset(JSONArray assets, String name) {
        JSONObject match=null;
        for(int i=0;i<assets.length();i++) {
            JSONObject a=assets.optJSONObject(i);
            if(a!=null&&name.equals(a.optString("name"))) {
                if(match!=null) return null;
                match=a;
            }
        }
        return match;
    }
    static boolean allowedDownload(URI uri, boolean asset, boolean initial) {
        if(uri==null||!"https".equals(uri.getScheme())||uri.getHost()==null||uri.getUserInfo()!=null||
           (uri.getPort()!=-1&&uri.getPort()!=443)||uri.getFragment()!=null) return false;
        String host=uri.getHost(), path=uri.getRawPath();
        if(!asset) return API.equals(uri.toString());
        if(initial) return "github.com".equals(host)&&path.matches("/"+REPO+"/releases/download/android-preview-[0-9a-f]{7}/apk-update\\.json")&&uri.getQuery()==null;
        // GitHub's official release assets are served through short-lived signed redirects.
        return "release-assets.githubusercontent.com".equals(host)||"objects.githubusercontent.com".equals(host);
    }
    static String httpsGet(String input,int max,boolean asset) throws Exception {
        URI uri=URI.create(input);
        for(int hop=0;hop<4;hop++) {
            if(!allowedDownload(uri,asset,hop==0))throw new IOException("Refused unexpected GitHub redirect.");
            URLConnection raw=uri.toURL().openConnection();
            if(!(raw instanceof HttpsURLConnection))throw new IOException("HTTPS is required.");
            HttpsURLConnection con=(HttpsURLConnection)raw;
            con.setInstanceFollowRedirects(false);con.setConnectTimeout(8000);con.setReadTimeout(10000);
            con.setUseCaches(false);con.setRequestProperty("Accept",asset?"application/json, application/octet-stream":"application/vnd.github+json");
            con.setRequestProperty("User-Agent","OlOrh-Studio-APK-Update");
            try {
                int status=con.getResponseCode();
                if(status==301||status==302||status==303||status==307||status==308) {
                    String location=con.getHeaderField("Location");
                    if(location==null)throw new IOException("GitHub redirect was incomplete.");
                    uri=uri.resolve(location);continue;
                }
                if(status==403||status==429)throw new IOException("GitHub's public update service is busy. Try again later.");
                if(status!=200)throw new IOException("GitHub update check returned HTTP "+status+".");
                long size=con.getContentLengthLong();
                if(size>max)throw new IOException("GitHub update response exceeds its expected size.");
                try(InputStream in=con.getInputStream(); ByteArrayOutputStream out=new ByteArrayOutputStream()) {
                    byte[] buf=new byte[8192];int n;
                    while((n=in.read(buf))!=-1) {
                        if(out.size()+n>max)throw new IOException("GitHub update response is too large.");
                        out.write(buf,0,n);
                    }
                    return new String(out.toByteArray(),StandardCharsets.UTF_8);
                }
            } finally { con.disconnect(); }
        }
        throw new IOException("GitHub redirected the APK update too many times.");
    }
}
