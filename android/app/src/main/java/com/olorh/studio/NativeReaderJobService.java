package com.olorh.studio;

import android.app.job.JobParameters;
import android.app.job.JobService;
import android.os.PersistableBundle;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;

/** Durable Android jobs; network requirements/backoff are managed by JobScheduler. */
public final class NativeReaderJobService extends JobService {
    private final ExecutorService workers=Executors.newFixedThreadPool(2);
    private final ConcurrentHashMap<Integer,Running> running=new ConcurrentHashMap<>();

    private static final class Running {
        final AtomicBoolean stopped=new AtomicBoolean();
        volatile Future<?> future;
        void cancel(){stopped.set(true);if(future!=null)future.cancel(true);}
    }
    @Override public boolean onStartJob(JobParameters params){
        Running task=new Running();
        Running old=running.put(params.getJobId(),task);if(old!=null)old.cancel();
        try{
            task.future=workers.submit(()->{
                boolean retry=false;
                try{
                    NativeReaderStore store=new NativeReaderStore(this);
                    PersistableBundle b=params.getExtras();String type=b.getString("type");
                    if(NativeReaderStore.FEED_JOB.equals(type))retry=store.runFeed(b.getString("token"),task.stopped::get);
                    else if(NativeReaderStore.DOWNLOAD_JOB.equals(type)||NativeReaderStore.VERIFY_JOB.equals(type))
                        retry=store.runChapter(b.getString("key"),b.getString("token"),type,task.stopped::get);
                }catch(Exception ignored){retry=!task.stopped.get();}
                finally{
                    if(running.remove(params.getJobId(),task)&&!task.stopped.get())jobFinished(params,retry);
                }
            });
            return true;
        }catch(RejectedExecutionException e){running.remove(params.getJobId(),task);return false;}
    }
    @Override public boolean onStopJob(JobParameters params){
        Running task=running.remove(params.getJobId());if(task!=null)task.cancel();
        NativeReaderStore store=new NativeReaderStore(this);
        String type=params.getExtras().getString("type");
        // Offline toggle cancels network jobs explicitly. Other system stops may resume.
        return store.jobStillWanted(type,params.getExtras().getString("key"),params.getExtras().getString("token"));
    }
    @Override public void onDestroy(){
        for(Running job:running.values())job.cancel();running.clear();workers.shutdownNow();super.onDestroy();
    }
}
