package com.olorh.studio;

import org.json.JSONObject;
import javax.net.ssl.HttpsURLConnection;
import java.io.*;
import java.net.*;
import java.util.Locale;

/** Fixed GitHub release transport. Redirects stay on GitHub's asset CDN. */
final class NativeReaderHttp {
    private NativeReaderHttp(){}
    private static HttpsURLConnection open(String input,boolean asset,long offset)throws Exception {
        URI uri=URI.create(input);
        for(int hop=0;hop<5;hop++){
            if(!NativeReaderContent.allowedUrl(uri,asset,hop==0))throw NativeReaderContent.invalid("Unexpected GitHub content URL.");
            URLConnection raw=uri.toURL().openConnection();
            if(!(raw instanceof HttpsURLConnection))throw NativeReaderContent.invalid("HTTPS is required.");
            HttpsURLConnection c=(HttpsURLConnection)raw;
            c.setInstanceFollowRedirects(false);c.setConnectTimeout(12000);c.setReadTimeout(25000);c.setUseCaches(false);
            c.setRequestProperty("Accept",asset?"application/octet-stream, application/json":"application/vnd.github+json");
            c.setRequestProperty("Accept-Encoding","identity");c.setRequestProperty("User-Agent","OlOrh-Native-Reader");
            if(offset>0)c.setRequestProperty("Range","bytes="+offset+"-");
            try{
                int code=c.getResponseCode();
                if(code==301||code==302||code==303||code==307||code==308){
                    String redirect=c.getHeaderField("Location");if(redirect==null)throw NativeReaderContent.invalid("Incomplete GitHub redirect.");
                    uri=uri.resolve(redirect);c.disconnect();continue;
                }
                if(code==403||code==429)throw NativeReaderContent.invalid("GitHub is rate limiting requests. Will retry.");
                if(code!=200&&!(asset&&offset>0&&code==206))throw NativeReaderContent.invalid("GitHub returned HTTP "+code+".");
                // Compressed or transformed HTTP content cannot be resumed by byte offset.
                String encoding=c.getHeaderField("Content-Encoding");if(encoding!=null&&!encoding.equalsIgnoreCase("identity"))throw NativeReaderContent.invalid("Unexpected GitHub content encoding.");
                return c;
            }catch(Exception e){c.disconnect();throw e;}
        }
        throw NativeReaderContent.invalid("Too many GitHub redirects.");
    }
    static byte[] fetch(String url,long max,boolean asset)throws Exception {
        HttpsURLConnection c=open(url,asset,0);
        try{
            if(c.getContentLengthLong()>max)throw NativeReaderContent.invalid("GitHub content is larger than expected.");
            try(InputStream in=new BufferedInputStream(c.getInputStream())){return NativeReaderContent.read(in,max);}
        }finally{c.disconnect();}
    }
    static boolean validContentRange(String range,long start,long total){
        if(range==null)return false;
        java.util.regex.Matcher m=java.util.regex.Pattern.compile("bytes ([0-9]+)-([0-9]+)/([0-9]+)").matcher(range.trim().toLowerCase(Locale.ROOT));
        if(!m.matches())return false;
        try {long from=Long.parseLong(m.group(1)),end=Long.parseLong(m.group(2)),size=Long.parseLong(m.group(3));
            return from==start&&size==total&&end==total-1&&end>=from;
        }catch(NumberFormatException e){return false;}
    }
    /** Resume archive bytes when the CDN supports Range, otherwise restart cleanly. */
    static void download(JSONObject archive,File part,NativeReaderContent.Cancel cancel,NativeReaderContent.Progress progress)throws Exception{
        long total=NativeReaderContent.size(archive,NativeReaderContent.MAX_ARCHIVE);
        String expected=archive.getString("sha256"),url=archive.getString("url");
        if(!NativeReaderContent.sha(expected))throw NativeReaderContent.invalid("Invalid chapter checksum.");
        NativeReaderContent.mkdir(part.getParentFile());NativeReaderContent.requireRunning(cancel);
        if(part.exists()&&part.length()==total){
            if(NativeReaderContent.fileHash(part).equals(expected)){if(progress!=null)progress.changed(75);return;}
            part.delete();
        }
        if(part.length()>total)part.delete();
        long offset=part.length();
        HttpsURLConnection c=open(url,true,offset);
        try{
            boolean append=offset>0&&c.getResponseCode()==206;
            if(append&&!validContentRange(c.getHeaderField("Content-Range"),offset,total))throw NativeReaderContent.invalid("Invalid GitHub byte-range response.");
            if(!append)offset=0;
            long expectedRemaining=total-offset,len=c.getContentLengthLong();
            if(len>=0&&len!=expectedRemaining)throw NativeReaderContent.invalid("Chapter response does not match its published byte count.");
            long count=offset;int last=-1;
            try(InputStream in=new BufferedInputStream(c.getInputStream()); FileOutputStream out=new FileOutputStream(part,append)){
                byte[] buf=new byte[65536];int n;
                while((n=in.read(buf))!=-1){
                    NativeReaderContent.requireRunning(cancel);
                    if(count+n>total){part.delete();throw NativeReaderContent.invalid("Chapter response exceeds its published size.");}
                    out.write(buf,0,n);count+=n;
                    int percent=(int)(75*count/Math.max(total,1));
                    if(progress!=null&&percent!=last){progress.changed(percent);last=percent;}
                }
                out.getFD().sync();
            }
            if(count!=total)throw NativeReaderContent.invalid("Incomplete chapter download; saved bytes will be resumed.");
            NativeReaderContent.requireRunning(cancel);
            if(!NativeReaderContent.fileHash(part).equals(expected)){part.delete();throw NativeReaderContent.invalid("Chapter archive checksum mismatch.");}
            if(progress!=null)progress.changed(75);
        }finally{c.disconnect();}
    }
}
