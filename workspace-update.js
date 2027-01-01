// Native-only workspace updates. The Android dialog asks before downloading.
export function workspaceUpdate(operation='check',notify=()=>{},bridge=globalThis.OlOrhWorkspaceUpdate){
 if(!bridge?.postMessage){notify('Open or refresh the GitHub website for the latest workspace.');return Promise.resolve(false)}
 const id='workspace-'+Date.now()+'-'+Math.random().toString(36).slice(2);
 notify(operation==='check'?'Contacting the official GitHub workspace…':'Opening workspace recovery…');
 return new Promise(resolve=>{
  let timer;
  const finish=(ok,message)=>{clearTimeout(timer);bridge.onmessage=null;notify(message);resolve(ok)};
  timer=setTimeout(()=>finish(false,'Workspace update check timed out. Existing files are unchanged.'),65000);
  bridge.onmessage=e=>{try{const r=JSON.parse(e.data);if(r.id===id&&typeof r.message==='string')finish(!!r.ok,r.message)}catch{}};
  try{bridge.postMessage(JSON.stringify({id,operation}))}catch{finish(false,'Workspace updater unavailable.')}
 });
}
export function addWorkspaceUpdateControls(parent){
 if(!parent||parent.querySelector('[data-workspace-update]'))return;
 const div=document.createElement('section');div.className='ra-settings-group';div.dataset.workspaceUpdate='true';
 const title=document.createElement('h2');title.textContent='Live workspace';div.append(title);
 const status=document.createElement('p');status.className='ra-update-status';status.setAttribute('role','status');
 const mk=(label,operation,desc)=>{const b=document.createElement('button');b.type='button';b.className='ra-setting-row';b.style.display='block';b.style.padding='16px';b.style.textAlign='left';const strong=document.createElement('strong');strong.textContent=label;const detail=document.createElement('small');detail.style.display='block';detail.textContent=desc;b.append(strong,detail);b.onclick=()=>workspaceUpdate(operation,text=>status.textContent=text);return b};
 div.append(mk('Update workspace from GitHub','check','Get new drawing tools and stories without replacing the APK.'),mk('Restore offline workspace','rollback','Choose previous update or built-in workspace.'),status);parent.append(div);
}
