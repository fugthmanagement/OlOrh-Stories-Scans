package com.olorh.studio;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import java.net.URI;
import static org.junit.Assert.*;

public class GitHubApkUpdateTest {
    static final String SHA="0123456789abcdef0123456789abcdef01234567";
    static final String TAG="android-preview-0123456";
    static final String APK="OlOrh-Studio-Preview-0123456.apk";
    static final String PREFIX=GitHubApkUpdate.RELEASES+"/download/"+TAG+"/";
    static final String HASH="a".repeat(64), CERT="b".repeat(64);

    static JSONObject asset(String name,long size) throws Exception {
        return new JSONObject().put("name",name).put("browser_download_url",PREFIX+name).put("size",size);
    }
    static JSONObject release() throws Exception {
        return new JSONObject().put("tag_name",TAG).put("target_commitish",SHA)
            .put("published_at","2027-01-01T20:00:00Z").put("draft",false).put("prerelease",true)
            .put("assets",new JSONArray().put(asset(APK,3000)).put(asset("apk-update.json",512)));
    }
    static JSONObject metadata() throws Exception {
        return new JSONObject().put("schema",1).put("packageName",GitHubApkUpdate.PACKAGE)
            .put("commit",SHA).put("tag",TAG).put("apk",APK).put("apkBytes",3000)
            .put("versionCode",20025).put("versionName","2.0.25-preview")
            .put("apkSha256",HASH).put("signingCertificateSha256",CERT);
    }
    static GitHubApkUpdate.Update check(JSONObject r,JSONObject m) throws Exception {
        JSONArray list=new JSONArray().put(r);
        return GitHubApkUpdate.check((url,limit,asset)->{
            if(!asset){
                assertEquals(GitHubApkUpdate.API,url);assertEquals(GitHubApkUpdate.MAX_RELEASE_LIST,limit);
                return list.toString();
            }
            assertEquals(PREFIX+"apk-update.json",url);assertEquals(GitHubApkUpdate.MAX_MANIFEST,limit);
            return m.toString();
        });
    }

    @Test public void validPublishedPreviewAndSignerCompatibility() throws Exception {
        GitHubApkUpdate.Update update=check(release(),metadata());
        assertEquals(PREFIX+APK,update.apkUrl);
        assertEquals(GitHubApkUpdate.RELEASES+"/tag/"+TAG,update.releaseUrl);
        assertEquals(HASH,update.sha256);
        assertTrue(update.isNewer(20024));
        assertFalse(update.isNewer(20025));assertFalse(update.isNewer(20026));
        assertTrue(update.sameSigner(CERT.toUpperCase()));
        assertFalse(update.sameSigner(HASH));assertFalse(update.sameSigner(null));
    }
    @Test public void rejectsTamperedPackageTagOriginAndSize() throws Exception {
        for(JSONObject wrong:new JSONObject[]{
            metadata().put("packageName","com.other.app"), metadata().put("tag","android-preview-1111111"),
            metadata().put("apk","another.apk"),metadata().put("apkBytes",3001),metadata().put("apkSha256","invalid")
        }) {
            try{check(release(),wrong);fail("Expected invalid update to be rejected");}catch(java.io.IOException expected){}
        }
        JSONObject badRelease=release();
        badRelease.getJSONArray("assets").getJSONObject(0).put("browser_download_url","https://evil.test/"+APK);
        try{check(badRelease,metadata());fail("Expected invalid download host to be rejected");}catch(java.io.IOException expected){}
    }
    @Test public void requiresPublisherMetadataAndRejectsDuplicateAsset() throws Exception {
        JSONObject old=release().put("assets",new JSONArray().put(asset(APK,3000)));
        try{check(old,metadata());fail("Expected missing metadata to be rejected");}catch(java.io.IOException expected){}
        JSONObject duplicated=release();duplicated.getJSONArray("assets").put(asset(APK,3000));
        try{check(duplicated,metadata());fail("Expected duplicate APK to be rejected");}catch(java.io.IOException expected){}
    }
    @Test public void rejectsUntrustedRedirects() {
        assertTrue(GitHubApkUpdate.allowedDownload(URI.create(GitHubApkUpdate.API),false,true));
        assertTrue(GitHubApkUpdate.allowedDownload(URI.create(PREFIX+"apk-update.json"),true,true));
        assertTrue(GitHubApkUpdate.allowedDownload(URI.create("https://release-assets.githubusercontent.com/x?sig=abc"),true,false));
        assertFalse(GitHubApkUpdate.allowedDownload(URI.create("http://release-assets.githubusercontent.com/x"),true,false));
        assertFalse(GitHubApkUpdate.allowedDownload(URI.create("https://release-assets.githubusercontent.com.evil.test/x"),true,false));
        assertFalse(GitHubApkUpdate.allowedDownload(URI.create("https://evil.test/x"),true,false));
        assertFalse(GitHubApkUpdate.allowedDownload(URI.create("https://github.com/Other/Repo/x"),true,true));
        assertFalse(GitHubApkUpdate.allowedDownload(URI.create("https://abc@api.github.com/repos/"+GitHubApkUpdate.REPO+"/releases?per_page=30"),false,true));
    }
}
