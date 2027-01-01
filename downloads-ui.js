import{contentStatus,ensureNewer,fetchIndex,fetchBundle,installSnapshot,useBundled,usePrevious}from './content-store.js?v=1.16';
const $=x=>document.getElementById(x),mb=n=>((n||0)/1048576).toFixed(1)+' MB';
export function initDownloads({save=()=>Promise.resolve(),reload=()=>location.reload()}={}){
 let index=null,ctrl=null,busy=false,pending=false,initial=null;
 function message(s){$('download-message').textContent=s}
 function controls(){ $('download-check').disabled=busy||pending;$('download-install').disabled=busy||pending||!index;$('download-cancel').disabled=!ctrl;$('download-restart').hidden=!pending;$('download-bundled').disabled=busy||pending||!initial?.active;$('download-previous').disabled=busy||pending||!initial?.previous;}
 async function open(){initial=await contentStatus();const {active,bundle,previous,storageUnavailable}=initial;
  const selected=active?.manifest&&(!bundle||active.manifest.sequence>=bundle.sequence)?active.manifest:bundle;
  $('download-edition').textContent=selected?'Content release '+selected.sequence+' · '+selected.revision.slice(0,12):'Built-in content';
  $('download-size').textContent=selected?selected.files.length+' files · '+mb(selected.totalBytes):'Included with the app';
  $('download-storage').textContent=storageUnavailable?'Offline downloads unavailable in this browser storage; bundled content still opens.':active&&selected===active.manifest?'Downloaded edition is ready on this device.':'Built-in edition works without internet.';
  $('download-rollback-info').textContent=previous?'Previous downloaded edition available.':'No previous download saved.';
  controls()
 }
 async function check(){if(busy||pending)return;busy=true;index=null;ctrl=new AbortController();controls();message('Checking the official OlOrh GitHub release…');
  try{const remote=await fetchIndex(fetch,ctrl.signal);await open();const existing=[initial.active?.manifest,initial.bundle].filter(Boolean).sort((a,b)=>b.sequence-a.sequence)[0];ensureNewer(remote,existing);
   if(existing?.revision===remote.revision)message('You already have the latest content release ('+remote.sequence+').');
   else {index=remote;message('Content release '+remote.sequence+' available · '+remote.files.length+' verified JSON files · '+mb(remote.totalBytes)+'. Download it now to read offline.')}
  }catch(e){message(ctrl.signal.aborted?'Check cancelled.':e.message+'. Existing offline content is unchanged.')}finally{busy=false;ctrl=null;controls()}
 }
 async function install(){if(busy||pending||!index)return;busy=true;ctrl=new AbortController();controls();$('download-progress').value=0;message('Downloading and checking every file…');
  const selected=index;
  try{await save();const snap=await fetchBundle(selected,{signal:ctrl.signal,onProgress:p=>{if(ctrl.signal.aborted)return;$('download-progress').value=Math.round(p.bytes/p.totalBytes*100);message('Checked '+p.complete+'/'+p.total+' files · '+mb(p.bytes)+' of '+mb(p.totalBytes))}});
   if(ctrl.signal.aborted)throw Error('Download cancelled');
   // Cancel is disabled during the one atomic IndexedDB activation transaction.
   $('download-cancel').disabled=true;message('Saving verified story edition…');await installSnapshot(snap);pending=true;index=null;$('download-progress').value=100;
   message('Saved release '+snap.manifest.sequence+' · '+snap.counts.chapters+' chapters · '+snap.counts.pages+' illustrated pages. Restart studio to open it. Your saved drafts remain separate.');
  }catch(e){message(ctrl?.signal.aborted?'Download cancelled. Previous content is unchanged.':e.message+'. Previous content is unchanged.')}finally{busy=false;ctrl=null;controls()}
 }
 async function switchEdition(which){if(busy||pending)return;busy=true;controls();try{await save();if(which==='bundled')await useBundled();else await usePrevious();pending=true;index=null;message('Edition selected. Restart studio to use it. Saved drafts remain unchanged.')}catch(e){message(e.message+'. Existing edition unchanged.')}finally{busy=false;controls()}}
 $('download-check').onclick=check;$('download-install').onclick=install;$('download-cancel').onclick=()=>ctrl?.abort();$('download-bundled').onclick=()=>switchEdition('bundled');$('download-previous').onclick=()=>switchEdition('previous');$('download-restart').onclick=async()=>{try{await save();reload()}catch(e){message('Could not save your draft. Export it before restarting.')}};
 return{open};
}
