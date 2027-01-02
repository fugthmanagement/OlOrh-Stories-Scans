package com.olorh.studio;

import org.junit.Test;
import org.junit.Rule;
import org.junit.rules.TemporaryFolder;
import org.json.*;
import java.io.*;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.*;
import static org.junit.Assert.*;

public class NativeReaderContentTest {
    @Rule public TemporaryFolder folder = new TemporaryFolder();
    static final String SHA="abcdef0123456789abcdef0123456789abcdef01";
    static final String TAG="android-preview-"+SHA.substring(0,7);
    static final String PREFIX=NativeReaderContent.RELEASES+"/download/"+TAG+"/";
    static final String PAGE="stories/maelstory/chapters/6.5/pages/0001.webp";
    static final String TEXT="stories/maelstory/chapters/6.5/novel.txt";
    static final byte[] P="original-image-fixture".getBytes(StandardCharsets.UTF_8);
    static final byte[] N="Original chapter narrative fixture.".getBytes(StandardCharsets.UTF_8);
    static byte[] bytes(JSONObject x){return x.toString().getBytes(StandardCharsets.UTF_8);}
    static JSONObject entry(String id,String path,byte[] data)throws Exception{
        return new JSONObject().put("id",id).put("path",path).put("bytes",data.length).put("sha256",NativeReaderContent.bytesHash(data));
    }
    static JSONObject meta(File archive)throws Exception{
        JSONObject chapter=new JSONObject().put("id","6.5").put("number",6.5).put("title","Chapter Six and a Half")
            .put("bundled",true).put("pages",new JSONArray().put(entry("0001",PAGE,P).put("width",800).put("height",2400)))
            .put("text",entry("novel",TEXT,N));
        if(archive!=null)chapter.put("archive",new JSONObject().put("url",PREFIX+"chapter-maelstory-6.5.zip").put("bytes",archive.length()).put("sha256",NativeReaderContent.fileHash(archive)));
        return chapter;
    }
    static JSONObject catalog(JSONObject chapter)throws Exception{
        JSONObject story=new JSONObject().put("id","maelstory").put("title","Mael").put("description","Fictional story fixture").put("chapters",new JSONArray().put(chapter));
        return new JSONObject().put("schemaVersion",1).put("version",SHA).put("stories",new JSONArray().put(story));
    }
    File zip(String name,Map<String,byte[]> entries)throws Exception{
        File f=folder.newFile(name);
        try(ZipOutputStream z=new ZipOutputStream(new FileOutputStream(f))){
            for(Map.Entry<String,byte[]> item:entries.entrySet()){z.putNextEntry(new ZipEntry(item.getKey()));z.write(item.getValue());z.closeEntry();}
        }return f;
    }
    Map<String,byte[]> pages(){LinkedHashMap<String,byte[]> m=new LinkedHashMap<>();m.put(PAGE,P);m.put(TEXT,N);return m;}
    static JSONObject asset(String name,byte[] data)throws Exception{
        return new JSONObject().put("name",name).put("size",data.length).put("browser_download_url",PREFIX+name).put("digest","sha256:"+NativeReaderContent.bytesHash(data));
    }
    static JSONArray releases(byte[] feed,File archive)throws Exception{
        JSONObject zip=new JSONObject().put("name","chapter-maelstory-6.5.zip").put("size",archive.length())
            .put("browser_download_url",PREFIX+"chapter-maelstory-6.5.zip").put("digest","sha256:"+NativeReaderContent.fileHash(archive));
        return new JSONArray().put(new JSONObject().put("draft",false).put("tag_name",TAG).put("published_at","2027-01-02T02:00:00Z")
            .put("target_commitish",SHA).put("assets",new JSONArray().put(asset(NativeReaderContent.FEED,feed)).put(zip)));
    }
    interface Throwing{void call()throws Exception;}
    static void reject(Throwing r)throws Exception{try{r.call();fail("Expected rejection");}catch(IOException expected){}}
    @Test public void catalogSupportsDecimalChaptersAndNovelOnly()throws Exception{
        JSONObject c=catalog(meta(null));JSONObject parsed=NativeReaderContent.parseCatalog(bytes(c),false);
        JSONObject ch=NativeReaderContent.chapter(parsed,"maelstory","6.5");assertNotNull(ch);assertTrue(ch.getBoolean("bundled"));
        JSONObject novel=meta(null).put("pages",new JSONArray());
        assertNotNull(NativeReaderContent.parseCatalog(bytes(catalog(novel)),false));
    }
    @Test public void safeOfficialUrlAndByteRange(){
        assertTrue(NativeReaderContent.allowedUrl(URI.create(PREFIX+NativeReaderContent.FEED),true,true));
        assertTrue(NativeReaderContent.allowedUrl(URI.create(PREFIX+"chapter-maelstory-6.5.zip"),true,true));
        assertTrue(NativeReaderContent.allowedUrl(URI.create("https://release-assets.githubusercontent.com/example?sig=123"),true,false));
        assertFalse(NativeReaderContent.allowedUrl(URI.create("https://evil.example/"+NativeReaderContent.REPO+"/releases/download/"+TAG+"/native-catalog.json"),true,true));
        assertFalse(NativeReaderContent.allowedUrl(URI.create(PREFIX+"../../file.zip"),true,true));
        assertFalse(NativeReaderContent.allowedUrl(URI.create(PREFIX+"chapter-maelstory-6.5.zip?extra=1"),true,true));
        assertFalse(NativeReaderContent.allowedUrl(URI.create("https://github.com.example.com/"+NativeReaderContent.REPO+"/releases/download/"+TAG+"/native-catalog.json"),true,true));
        assertFalse(NativeReaderContent.allowedUrl(URI.create("http://release-assets.githubusercontent.com/example"),true,false));
        assertFalse(NativeReaderContent.safePath("../secrets"));assertFalse(NativeReaderContent.safePath("/absolute"));assertFalse(NativeReaderContent.safePath("foo\\bar"));assertTrue(NativeReaderContent.safePath(PAGE));
        assertTrue(NativeReaderHttp.validContentRange("bytes 40-99/100",40,100));
        assertFalse(NativeReaderHttp.validContentRange("bytes 0-99/100",40,100));assertFalse(NativeReaderHttp.validContentRange("bytes 40-90/100",40,100));
    }
    @Test public void feedValidatesRevisionAndReleaseAssets()throws Exception{
        File z=zip("ok.zip",pages());byte[] data=bytes(catalog(meta(z)));JSONArray rs=releases(data,z);
        JSONObject parsed=NativeReaderContent.fetchFeed((url,max,asset)->asset?data:rs.toString().getBytes(StandardCharsets.UTF_8));
        assertFalse(NativeReaderContent.chapter(parsed,"maelstory","6.5").getBoolean("bundled"));
        rs.getJSONObject(0).put("target_commitish","main");
        reject(()->NativeReaderContent.fetchFeed((url,max,asset)->asset?data:rs.toString().getBytes(StandardCharsets.UTF_8)));
        rs.getJSONObject(0).put("target_commitish",SHA);
        rs.getJSONObject(0).getJSONArray("assets").getJSONObject(1).put("digest","sha256:"+"0".repeat(64));
        reject(()->NativeReaderContent.fetchFeed((url,max,asset)->asset?data:rs.toString().getBytes(StandardCharsets.UTF_8)));
        JSONObject wrong=catalog(meta(z));wrong.getJSONArray("stories").getJSONObject(0).getJSONArray("chapters").getJSONObject(0).getJSONObject("archive").put("url",PREFIX.replace(TAG,"android-preview-bbbbbbb")+"chapter-maelstory-6.5.zip");
        byte[] wrongBytes=bytes(wrong);JSONArray wrongRs=releases(wrongBytes,z);
        reject(()->NativeReaderContent.fetchFeed((url,max,asset)->asset?wrongBytes:wrongRs.toString().getBytes(StandardCharsets.UTF_8)));
    }
    @Test public void unpacksOnlyKnownVerifiedBytesAndPreservesOldRevision()throws Exception{
        File old=folder.newFolder("old-revision");NativeReaderContent.writeFile(new File(old,"old.webp"),P);
        File z=zip("ok.zip",pages());JSONObject chapter=meta(z);File stage=new File(folder.getRoot(),"stage");List<Integer> progress=new ArrayList<>();
        NativeReaderContent.unpackVerified(z,stage,"maelstory","6.5",chapter,()->false,progress::add);
        assertArrayEquals(P,java.nio.file.Files.readAllBytes(new File(stage,PAGE).toPath()));
        assertArrayEquals(N,java.nio.file.Files.readAllBytes(new File(stage,TEXT).toPath()));
        assertTrue(progress.get(progress.size()-1)>=99);assertArrayEquals(P,java.nio.file.Files.readAllBytes(new File(old,"old.webp").toPath()));
        Map<String,byte[]> invalid=pages();invalid.put("../escape.txt",N);File bad=zip("bad.zip",invalid);
        File rejected=new File(folder.getRoot(),"rejected");reject(()->NativeReaderContent.unpackVerified(bad,rejected,"maelstory","6.5",meta(bad),()->false,null));
        assertFalse(rejected.exists());assertTrue(new File(old,"old.webp").exists());
        Map<String,byte[]> changed=pages();changed.put(PAGE,"tampered-image-fixture".getBytes(StandardCharsets.UTF_8));File mismatch=zip("wrong.zip",changed);
        reject(()->NativeReaderContent.unpackVerified(mismatch,rejected,"maelstory","6.5",meta(mismatch),()->false,null));assertFalse(rejected.exists());
        Map<String,byte[]> missing=pages();missing.remove(TEXT);File incomplete=zip("missing.zip",missing);
        reject(()->NativeReaderContent.unpackVerified(incomplete,rejected,"maelstory","6.5",meta(incomplete),()->false,null));assertFalse(rejected.exists());
        reject(()->NativeReaderContent.unpackVerified(z,rejected,"maelstory","6.5",chapter,()->true,null));assertFalse(rejected.exists());
        assertTrue(new File(old,"old.webp").exists());
    }
    @Test public void verifiesRetainedRevisionWithoutReplacingPinnedFiles()throws Exception{
        File z=zip("retained.zip",pages());JSONObject chapter=meta(z);
        File directory=new File(folder.getRoot(),"retained");
        NativeReaderContent.unpackVerified(z,directory,"maelstory","6.5",chapter,()->false,null);
        NativeReaderContent.writeFile(new File(directory,"metadata.json"),bytes(new JSONObject()
            .put("story",new JSONObject().put("id","maelstory"))
            .put("chapter",chapter)));
        NativeReaderContent.verifyInstalledDirectory(directory,"maelstory","6.5",chapter,()->false);
        assertArrayEquals(P,java.nio.file.Files.readAllBytes(new File(directory,PAGE).toPath()));
        byte[] corrupt=P.clone();corrupt[0]^=1;
        NativeReaderContent.writeFile(new File(directory,PAGE),corrupt);
        reject(()->NativeReaderContent.verifyInstalledDirectory(directory,"maelstory","6.5",chapter,()->false));
        // Failed verification must not delete or overwrite a revision in use.
        assertArrayEquals(corrupt,java.nio.file.Files.readAllBytes(new File(directory,PAGE).toPath()));
    }
    @Test public void rejectsMalformedCatalogAndReusesEqualHashes()throws Exception{
        JSONObject a=meta(null),b=meta(null);b.put("title","new title");
        assertTrue(NativeReaderContent.sameContent("maelstory","6.5",a,b));
        b.getJSONArray("pages").getJSONObject(0).put("sha256","0".repeat(64));
        assertFalse(NativeReaderContent.sameContent("maelstory","6.5",a,b));
        JSONObject malformed=meta(null);malformed.getJSONArray("pages").getJSONObject(0).put("path","stories/maelstory/chapters/6.5/../../script.js");
        reject(()->NativeReaderContent.parseCatalog(bytes(catalog(malformed)),false));
        JSONObject tooLarge=meta(null);tooLarge.getJSONArray("pages").getJSONObject(0).put("bytes",NativeReaderContent.MAX_PAGE+1);
        reject(()->NativeReaderContent.parseCatalog(bytes(catalog(tooLarge)),false));
        JSONObject duplicate=meta(null);duplicate.getJSONArray("pages").put(duplicate.getJSONArray("pages").getJSONObject(0));
        reject(()->NativeReaderContent.parseCatalog(bytes(catalog(duplicate)),false));
    }
}
