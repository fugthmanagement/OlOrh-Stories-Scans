import{readingPassage,hasReadingEdition,presentPage}from './reading-edition.js?v=1.17';
import{readStoryJSON}from"./content-store.js?v=1.17";
import{normalize,pageHeight,stories}from"./model.js?v=1.17";
import{letterPage}from"./lettering.js?v=1.17";
import{renderPage}from"./art.js?v=1.17";
import{W,clamp,pageNo,initialHeights,sourceForPage,pageForSource,draftKey,validDraft,readProgress,migrateProgress,validManifest}from"./reader-scroll-core.js?v=1.17";
const $=x=>document.getElementById(x),base="./adaptation-long/",version=new URL(import.meta.url).searchParams.get('v')||"1.7";
const storageKey='olorh-story-progress',MAX_CACHE=3,MAX_ART=7,frame=()=>new Promise(r=>requestAnimationFrame(r));
function validFile(name){return typeof name==='string'&&/^chapter[0-9]+(?:\.[0-9]+)?(?:-part[0-9]+|-project)?\.json$/.test(name)}
async function readJSON(name){if(name!=='manifest.json'&&!validFile(name))throw Error('Invalid story data file');return readStoryJSON('adaptation-long/'+name,'?v='+encodeURIComponent(version))}
const el=(tag,cls,text)=>{let n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const btn=(text,fn,cls)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b};
const note=s=>s?.revision||s?.kind||'Recovered manuscript';
const numeric=v=>Number.isFinite(+v)&&v!==null&&v!==undefined;

export function initStoryReader({onEdit,png,download,loadDraft,onOpenDraft}){
 const root=$('story-reader-view'),out=$('story-reader-content');
 let manifest=null,startPromise=null,active=0,mode='comic',preferred='comic',series='maelstory',pageNumber=1,serial=0,busy=false,visible=false,restoring=false;
 let cacheEpoch=0,cache=new Map,pending=new Map,novels=new Map,knownSources={},shells=[],heights=[],novelNodes=[],wanted=new Set,rendered=new Set,loadingErrors=new Set,working=false,raf=0,progressTimer=0,resizeTimer=0;
 let progress=readProgress(null),lastAnchor={index:1,offset:0},lastWidth=0,focus=false;
 const chapter=()=>manifest?.chapters?.[active];
 const currentKey=()=>String(chapter()?.chapter??'');
 const partFor=(c,n)=>c?.parts?.find(x=>n>=x.firstPage&&n<=x.lastPage);
 const shown=()=>visible&&!root.hidden&&series==='maelstory';
 function tell(text){$('story-reader-status').textContent=text||''}
 function saved(){try{return readProgress(JSON.parse(localStorage.getItem(storageKey)||'null'))}catch{return readProgress(null)}}
 function notifyPosition(){if(!shown()||!chapter()||restoring)return;window.dispatchEvent(new CustomEvent('olorh-reader-position',{detail:{chapter:chapter().chapter,mode,page:mode==='comic'?lastAnchor.index:lastAnchor.index+1,count:mode==='comic'?chapter().pageCount:novelNodes.length,offset:lastAnchor.offset}}))}
 function store(){if(series!=='maelstory'||!chapter()||restoring)return;const k=currentKey(),row=progress.anchors[k]??={};row.mode=mode;row[mode]={...lastAnchor};progress.chapter=chapter().chapter;progress.mode=mode;progress.page=mode==='comic'?lastAnchor.index:pageNumber;progress.offset=lastAnchor.offset;try{localStorage.setItem(storageKey,JSON.stringify(progress))}catch{}}
 function storeSoon(){clearTimeout(progressTimer);progressTimer=setTimeout(store,180)}
 function readLine(){const top=document.querySelector('.top'),pager=$('story-pager');let bottom=0;for(const node of [top,pager]){if(!node||node.hidden)continue;const style=getComputedStyle(node),r=node.getBoundingClientRect();if((style.position==='sticky'||style.position==='fixed')&&r.top<=Math.max(2,bottom+3)&&r.bottom>0)bottom=Math.max(bottom,r.bottom)}return Math.min(innerHeight*.58,Math.max(bottom+16,innerHeight*.32))}
 function setFocus(next,anchor=true){if(focus===next)return;const a=anchor&&(shells.length||novelNodes.length)?getAnchor():null;closeQuick();closeTools();focus=next;root.classList.toggle('story-focus',focus);document.body.classList.toggle('story-focus-active',focus);$('story-focus-toggle').setAttribute('aria-pressed',String(focus));$('story-focus-exit').hidden=!focus;if(a){lastAnchor=a;scrollAnchor(a);schedule()}}
 function findNode(nodes,y=readLine()){let lo=0,hi=nodes.length-1;if(hi<0)return -1;while(lo<hi){let mid=(lo+hi)>>1;if(nodes[mid].getBoundingClientRect().bottom<y)lo=mid+1;else hi=mid}return lo}
 function getAnchor(){const nodes=mode==='comic'?shells:novelNodes;if(!nodes.length)return lastAnchor;let i=findNode(nodes),r=nodes[i].getBoundingClientRect(),offset=clamp((readLine()-r.top)/Math.max(1,r.height),0,.999);return {index:i+(mode==='comic'?1:0),offset}}
 function scrollAnchor(a){const nodes=mode==='comic'?shells:novelNodes,i=mode==='comic'?pageNo(a.index,nodes.length)-1:Math.round(clamp(a.index,0,nodes.length-1)),node=nodes[i];if(!node)return;const r=node.getBoundingClientRect(),target=scrollY+r.top+clamp(a.offset,0,.999)*r.height-readLine();window.scrollTo({top:Math.max(0,target),behavior:'auto'});}
 function writeHeight(i,h){if(!shells[i]||Math.abs(heights[i]-h)<.5)return;heights[i]=h;shells[i]._art.style.aspectRatio=W+' / '+h}
 function setPartHeights(found,inf){const anchor=shown()&&shells.length?getAnchor():null;let changed=false;found.project.pages.forEach((p,j)=>{const i=inf.firstPage+j-1,h=clamp(pageHeight(p),160,30000);if(Math.abs(heights[i]-h)>.5){writeHeight(i,h);changed=true}if(numeric(p.source?.paragraph))knownSources[i+1]=p.source.paragraph});
  if(changed&&anchor&&shown()&&shells[0]?.getBoundingClientRect().top<=readLine())scrollAnchor(anchor)}
 async function loadPart(info,c,{refresh=false}={}){
  if(!info||!validFile(info.file))throw Error('Missing storyboard batch');
  const k=draftKey(c,info,manifest),key=info.file+'|'+k;if(!refresh&&cache.has(key)){const p=cache.get(key);cache.delete(key);cache.set(key,p);return p}
  if(!refresh&&pending.has(key))return pending.get(key);
  const epoch=cacheEpoch;const run=(async()=>{const raw=await readJSON(info.file);const template={...raw,draftKey:k,firstPage:info.firstPage,lastPage:info.lastPage};let local=null,draftWarning='';
   if(loadDraft){try{local=await loadDraft(k)}catch{}}
   if(local&&!validDraft(local,info,k)){draftWarning='Local draft has a different page count or older revision; open Panel Studio to review it. The published reader uses the original batch.';local=null}
   const prepared=local||{...template,pages:template.pages.map(p=>presentPage(p,c.chapter))};const project=normalize(prepared);if(project.pages.length!==info.pageCount)throw Error('Incomplete storyboard batch');
   const found={raw:local?template:prepared,project,local:!!local,draftWarning,info,key};if(epoch===cacheEpoch){cache.set(key,found);while(cache.size>MAX_CACHE)cache.delete(cache.keys().next().value)}return found
  })();
  pending.set(key,run);try{return await run}finally{if(pending.get(key)===run)pending.delete(key)}
 }
 // Lazy-art and source metadata change the height of rows above the reader.
 // Keep the current visible shell at exactly the same screen position.
 function holdViewport(fn){
  const node=shown()&&mode==='comic'&&!restoring?shells[findNode(shells)]:null;
  const top=node?.getBoundingClientRect().top;
  fn();
  if(node?.isConnected&&Number.isFinite(top)){const delta=node.getBoundingClientRect().top-top;if(Math.abs(delta)>.5)window.scrollBy({top:delta,behavior:'instant'})}
 }
 function leaveArt(i){const shell=shells[i-1];if(!shell||!rendered.has(i))return;shell._art.replaceChildren(el('span','story-art-loading','Page '+i));shell._art.classList.add('loading');shell.dataset.loaded='false';shell._source.replaceChildren(el('span','story-source-muted','Scroll here to load the illustration.'));rendered.delete(i)}
 async function renderArt(i,token){const shell=shells[i-1],c=chapter();if(!shell||!c)return;const inf=partFor(c,i);shell._art.classList.add('loading');
  try{const found=await loadPart(inf,c);if(token!==serial||!shown()||mode!=='comic')return;setPartHeights(found,inf);if(!wanted.has(i))return;
   const p=found.project.pages[i-inf.firstPage];if(!p)throw Error('Page unavailable');const svg=renderPage(p);if(!svg)throw Error('No illustration data');
   holdViewport(()=>{shell._art.innerHTML=svg;shell._art.classList.remove('loading');shell.dataset.loaded='true';shell._title.textContent=p.title;
   shell._source.replaceChildren(el('span','story-source-muted',p.panels.length+' panel'+(p.panels.length===1?'':'s')+(found.local?' · local draft':' · original storyboard')+(numeric(p.source?.paragraph)?' · passage '+(p.source.paragraph+1):'')));
   const sourceTexts=[...new Set((p.sourceSpans||[]).map(ref=>ref.text).filter(Boolean))];if(!sourceTexts.length&&p.source?.text)sourceTexts.push(p.source.text);if(sourceTexts.length){const details=el('details','story-passage');details.append(el('summary','', 'Original source passages'));for(const text of sourceTexts)details.append(el('p','',text));shell._source.append(details)}
   if(found.draftWarning)shell._source.append(el('span','story-draft-warning',found.draftWarning));});rendered.add(i);syncPage();
  }catch(e){if(token!==serial||!shell.isConnected||!wanted.has(i))return;loadingErrors.add(i);shell._art.replaceChildren(el('p','story-art-error',e.message),btn('Retry page',()=>{loadingErrors.delete(i);loading();}));shell._art.classList.remove('loading');tell('Some pages could not load. Use the retry button.')}
 }
 function loading(){if(working||!shown()||mode!=='comic')return;working=true;let token=serial;
  (async()=>{try{while(token===serial&&shown()&&mode==='comic'){
   const i=[...wanted].sort((a,b)=>Math.abs(a-pageNumber)-Math.abs(b-pageNumber)).find(n=>!rendered.has(n)&&!loadingErrors.has(n));if(!i)break;
   await frame();if(token!==serial||!wanted.has(i))continue;await renderArt(i,token)
  }}finally{working=false;if(shown()&&mode==='comic'&&[...wanted].some(n=>!rendered.has(n)&&!loadingErrors.has(n)))loading()}})()
 }
 function schedule(){if(!shown()||restoring||raf)return;raf=requestAnimationFrame(()=>{raf=0;viewport()})}
 function viewport(){if(!shown()||restoring||!shells.length&&!novelNodes.length)return;const first=(mode==='comic'?shells:novelNodes)[0];if(first&&first.getBoundingClientRect().top>readLine()+70&&lastAnchor.index>(mode==='comic'?1:0))return;lastAnchor=getAnchor();
  if(mode==='comic'){pageNumber=lastAnchor.index;const n=shells.length,from=Math.max(1,Math.min(findNode(shells,0)+1,pageNumber)-1),to=Math.min(n,Math.max(findNode(shells,innerHeight)+1,pageNumber)+2);let next=[];for(let i=from;i<=to;i++)next.push(i);next.sort((a,b)=>Math.abs(a-pageNumber)-Math.abs(b-pageNumber));wanted=new Set(next.slice(0,MAX_ART));holdViewport(()=>{for(const i of [...rendered])if(!wanted.has(i))leaveArt(i)});loading();syncPage()}
  storeSoon();notifyPosition();
 }
 function syncPage(){const c=chapter();if(!c)return;const input=$('story-page');if(document.activeElement!==input)input.value=pageNumber;
  $('story-prev').disabled=pageNumber<=1;$('story-next').disabled=pageNumber>=c.pageCount;
  $('story-page-count').textContent='of '+(c.pageCount||0);$('story-reading-progress').value=mode==='comic'?Math.round(pageNumber/Math.max(1,c.pageCount)*100):0;
  const p=partFor(c,pageNumber);$('story-edit-part').disabled=!p;$('story-png').disabled=!p;
  if(p)$('story-edit-part').textContent='Edit pages '+p.firstPage+'–'+p.lastPage;
 }
 function controls(){const c=chapter(),has=!!c?.pageCount,published=series==='maelstory';$('story-chapter').disabled=!published;$('story-chapter').value=String(c?.chapter??'');$('story-novel').classList.toggle('active',mode==='novel'&&published);$('story-comic').classList.toggle('active',mode==='comic'&&published);
  $('story-novel').disabled=!published;$('story-comic').disabled=!published||!has;$('story-pager').hidden=!published;$('story-page-controls').hidden=mode!=='comic';$('story-chapter-jump').textContent='Ch '+(c?.chapter??1)+' ▾';$('story-tools-toggle').disabled=!published||mode!=='comic';closeTools();$('story-chapter-info').textContent=published?c.title+' · '+(has?c.pageCount+' illustrated pages · '+(c.panelCount||c.pageCount)+' panels':'Novel only')+' · '+note(c.source):'Unpublished original universe · continue drafting in Panel Studio';
  $('story-page').max=c?.pageCount||1;$('story-page').value=pageNumber;$('story-project-download').disabled=!published||!has;$('story-chapter-prev').disabled=!published||active<1;$('story-chapter-next').disabled=!published||active>=manifest.chapters.length-1;
  for(const row of root.querySelectorAll('[data-chapter-index]')){row.classList.toggle('active',published&&+row.dataset.chapterIndex===active);if(+row.dataset.chapterIndex===active)row.setAttribute('aria-current','true');else row.removeAttribute('aria-current')}
  syncPage();
 }
 function footer(){const nav=el('footer','story-end');nav.append(el('span','story-kicker','END OF CHAPTER '+chapter().chapter),el('h3','','Continue the journey'),el('p','story-source-muted',active+1<manifest.chapters.length?'Next: '+manifest.chapters[active+1].title:'You have reached the last available manuscript.'));
  const row=el('div','story-end-actions');const back=btn('← Previous chapter',()=>chapterTo(active-1));back.disabled=active===0;const forward=btn('Read next chapter →',()=>chapterTo(active+1),'accent');forward.disabled=active===manifest.chapters.length-1;row.append(back,forward);nav.append(row);return nav}
 function buildComic(c){out.classList.add('is-comic');const list=el('div','story-webtoon-list');shells=[];heights=initialHeights(c);const frag=document.createDocumentFragment();
  for(let n=1;n<=c.pageCount;n++){const shell=el('article','story-comic-frame'),header=el('div','story-comic-top'),page=el('span','', 'Chapter '+c.chapter+' · Page '+n+' of '+c.pageCount),title=el('strong','','Illustrated page'),art=el('div','story-comic-art loading'),source=el('div','story-page-source');shell.id='story-comic-page-'+n;shell.dataset.page=String(n);shell.dataset.loaded='false';header.append(page,title);art.style.aspectRatio=W+' / '+heights[n-1];art.append(el('span','story-art-loading','Page '+n));source.append(el('span','story-source-muted','Scroll here to load the illustration.'));shell.append(header,art,source);shell._art=art;shell._title=title;shell._source=source;shells.push(shell);frag.append(shell)}
  list.append(frag);out.replaceChildren(list,footer());
 }
 function buildNovel(c,raw){out.classList.remove('is-comic');const h=el('h2','',c.title),source=el('div','story-source-note',hasReadingEdition(c.chapter)?'Revised reading edition · original manuscript preserved':note(c.source)+' · Earlier draft; continuity review pending.'),article=el('article','story-novel-text');novelNodes=[];for(const [i,v] of (raw.content||[]).entries()){const str=readingPassage(c.chapter,i,v),heading=/^#{1,3}\s+/.test(str),n=el(heading?'h3':'p','',heading?str.replace(/^#{1,3}\s+/,''):str);n.dataset.paragraph=String(i);article.append(n);novelNodes.push(n)}out.replaceChildren(h,source,article,footer());
 }
 function resetRender(){clearTimeout(resizeTimer);serial++;wanted.clear();rendered.clear();loadingErrors.clear();shells=[];novelNodes=[];knownSources={};heights=[];tell('');out.replaceChildren();return serial}
 async function render(anchor){const c=chapter();if(!c)return;const token=resetRender();restoring=true;if(!c.pageCount)mode='novel';pageNumber=mode==='comic'?pageNo(anchor?.index||1,c.pageCount):pageNo(pageNumber,c.pageCount);controls();out.textContent='Loading chapter…';
  try{if(mode==='novel'){let raw=novels.get(c.novelFile);if(!raw){raw=await readJSON(c.novelFile);novels.set(c.novelFile,raw);if(novels.size>3)novels.delete(novels.keys().next().value)}if(token!==serial)return;buildNovel(c,raw)}
   else buildComic(c);await frame();if(token!==serial)return;lastAnchor=anchor||{index:mode==='comic'?1:0,offset:0};scrollAnchor(lastAnchor);await frame();if(token!==serial)return;restoring=false;viewport();store();if(mode==='comic')tell('Continuous reading · scroll or jump to any page.');notifyPosition();
  }catch(e){if(token===serial){restoring=false;out.replaceChildren(el('p','story-art-error',e.message),btn('Retry chapter',()=>render(anchor)));tell('Chapter is temporarily unavailable.')}}
 }
 function capture(){if(shown()&&!restoring&&(shells.length||novelNodes.length)){lastAnchor=getAnchor();store()}}
 function pageTo(n,offset=0){if(!chapter()?.pageCount||mode!=='comic'||!shells.length)return;clearTimeout(resizeTimer);const a={index:pageNo(n,chapter().pageCount),offset:clamp(offset,0,.999)};pageNumber=a.index;lastAnchor=a;syncPage();scrollAnchor(a);viewport();store();notifyPosition()}
 function chapterTo(i){closeQuick();closeTools();if(!manifest||i<0||i>=manifest.chapters.length||series!=='maelstory')return;capture();active=i;const c=chapter(),row=progress.anchors[currentKey()];mode=c.pageCount?(row?.mode||preferred):'novel';const a=row?.[mode]||{index:mode==='comic'?1:0,offset:0};render(a)}
 function switchMode(next){closeQuick();closeTools();if(mode===next||series!=='maelstory'||next==='comic'&&!chapter()?.pageCount)return;capture();const c=chapter(),prev=lastAnchor;let a;if(next==='novel')a={index:sourceForPage(c,pageNumber,knownSources[pageNumber]),offset:0};else a={index:pageForSource(c,prev.index,knownSources),offset:0};const remembered=progress.anchors[currentKey()]?.[next];if(remembered&&Math.abs(remembered.index-a.index)<=1)a=remembered;preferred=mode=next;render(a)}
 async function readCurrent(){const c=chapter(),n=pageNumber,inf=partFor(c,n);if(!inf)throw Error('Page unavailable');const found=await loadPart(inf,c);return{c,n,inf,found,p:found.project.pages[n-inf.firstPage]}}
 function setupSeries(){const genres=[...new Set(stories.flatMap(s=>s.genres||[]))].sort();$('story-genre').replaceChildren(new Option('All genres',''),...genres.map(g=>new Option(g,g)));function fill(){const g=$('story-genre').value,rows=stories.filter(s=>!g||s.genres.includes(g));$('story-series').replaceChildren(...rows.map(s=>new Option(s.title+(s.id==='maelstory'?' · Reader':' · Draft'),s.id)));if(rows.some(s=>s.id===series))$('story-series').value=series;else chooseSeries(rows[0]?.id||'maelstory')}
  $('story-genre').addEventListener('change',fill);$('story-series').addEventListener('change',()=>chooseSeries($('story-series').value));fill()}
 function closeTools(){$('story-illustration-tools').hidden=true;$('story-tools-toggle').setAttribute('aria-expanded','false')}
 function closeQuick(){$('story-quick-chapters').hidden=true;$('story-chapter-jump').setAttribute('aria-expanded','false')}
 function chooseSeries(id){closeQuick();if(!manifest||!stories.some(s=>s.id===id)||id===series)return;capture();series=id;if(series==='maelstory'){controls();const row=progress.anchors[currentKey()];render(row?.[mode]||{index:mode==='comic'?1:0,offset:0});return}resetRender();restoring=false;controls();const s=stories.find(x=>x.id===id);out.classList.remove('is-comic');const card=el('article','story-unpublished');card.append(el('span','story-kicker','ORIGINAL UNIVERSE · IN DEVELOPMENT'),el('h2','',s.title),el('p','',s.genres.join(' · ')),el('p','story-source-muted','This story has no published chapters yet. Open the private studio to continue authoring. No sample art is presented as an official chapter.'));if(onOpenDraft)card.append(btn('Open Panel Studio',()=>onOpenDraft(id),'accent'));else card.append(btn('Return to library',()=>document.querySelector('[data-view="library"]')?.click(),'accent'));out.append(card);window.scrollTo({top:0,behavior:'auto'})}
 function catalog(){const select=$('story-chapter'),dir=$('story-chapters');select.replaceChildren(...manifest.chapters.map(c=>new Option('Chapter '+c.chapter+' · '+c.title,c.chapter)));dir.replaceChildren(...manifest.chapters.map((c,i)=>{const b=btn('',()=>chapterTo(i),'story-chapter-card');b.dataset.chapterIndex=String(i);b.append(el('span','story-chapter-n','CH '+c.chapter),el('strong','',c.title),el('small','',c.pageCount?c.pageCount+' illustrated pages':'Novel'));return b}));$('story-quick-chapters').replaceChildren(...manifest.chapters.map((c,i)=>{const b=btn('Chapter '+c.chapter+' · '+c.title,()=>chapterTo(i),'story-quick-chapter');b.dataset.chapterIndex=String(i);return b}));let count=manifest.chapters.reduce((n,c)=>n+(c.pageCount||0),0),panels=manifest.chapters.reduce((n,c)=>n+(c.panelCount||c.pageCount||0),0);$('story-stats').textContent=manifest.chapters.length+' manuscript chapters · '+count.toLocaleString()+' illustrated pages · '+panels.toLocaleString()+' panels';setupSeries()}
 async function open(options={}){visible=true;document.body.classList.add('story-reader-active');if(!startPromise){startPromise=(async()=>{manifest=validManifest(await readJSON('manifest.json'));progress=migrateProgress(saved(),manifest);active=Math.max(0,manifest.chapters.findIndex(c=>String(c.chapter)===String(progress.chapter)));preferred=progress.mode;mode=chapter().pageCount?preferred:'novel';catalog()})().catch(e=>{startPromise=null;out.replaceChildren(el('p','story-art-error','Story catalog unavailable: '+e.message),btn('Retry catalog',open));throw e})}
  try{await startPromise;if(!visible||root.hidden)return;series='maelstory';$('story-series').value=series;cacheEpoch++;cache.clear();pending.clear();if(options.chapter!==undefined){const chosen=manifest.chapters.findIndex(c=>String(c.chapter)===String(options.chapter));if(chosen>=0)active=chosen;mode=chapter().pageCount?(options.mode==='novel'?'novel':'comic'):'novel';preferred=mode;}
  const row=progress.anchors[currentKey()],requested=options.initialPage?{index:mode==='comic'?Math.max(1,+options.initialPage):Math.max(0,+options.initialPage-1),offset:+options.initialOffset||0}:null;await render(options.resume===false?{index:mode==='comic'?1:0,offset:0}:requested||row?.[mode]||{index:mode==='comic'?pageNumber:0,offset:0})}catch{}
 }
 function close(){closeQuick();closeTools();capture();visible=false;setFocus(false,false);document.body.classList.remove('story-reader-active');cacheEpoch++;cache.clear();pending.clear();clearTimeout(progressTimer);cancelAnimationFrame(raf);raf=0;restoring=false;resetRender();out.textContent='Loading chapter…'}
 $('story-focus-toggle').addEventListener('click',()=>setFocus(true));$('story-focus-exit').addEventListener('click',()=>setFocus(false));
 $('story-tools-toggle').addEventListener('click',()=>{closeQuick();const q=$('story-illustration-tools'),open=q.hidden;q.hidden=!open;$('story-tools-toggle').setAttribute('aria-expanded',String(open))});$('story-chapter-jump').addEventListener('click',()=>{closeTools();const q=$('story-quick-chapters'),open=q.hidden;q.hidden=!open;$('story-chapter-jump').setAttribute('aria-expanded',String(open))});document.addEventListener('click',e=>{if(!e.target.closest('#story-pager')){closeQuick();closeTools()}});document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeQuick();closeTools()}});
 $('story-chapter').addEventListener('change',()=>chapterTo(manifest.chapters.findIndex(c=>String(c.chapter)===$('story-chapter').value)));
 $('story-chapter-prev').addEventListener('click',()=>chapterTo(active-1));$('story-chapter-next').addEventListener('click',()=>chapterTo(active+1));
 $('story-prev').addEventListener('click',()=>pageTo(pageNumber-1));$('story-next').addEventListener('click',()=>pageTo(pageNumber+1));$('story-page').addEventListener('change',()=>pageTo($('story-page').value));$('story-page').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur();pageTo(e.currentTarget.value)}});$('story-novel').addEventListener('click',()=>switchMode('novel'));$('story-comic').addEventListener('click',()=>switchMode('comic'));
 $('story-edit-part').addEventListener('click',async()=>{if(busy||mode!=='comic')return;busy=true;try{capture();const{found,inf,n}=await readCurrent();restoring=true;clearTimeout(progressTimer);await onEdit(found.raw,n-inf.firstPage)}catch(e){tell('Unable to open the batch: '+e.message)}finally{restoring=false;busy=false}});
 $('story-png').addEventListener('click',async()=>{if(busy||mode!=='comic')return;busy=true;const b=$('story-png');b.disabled=true;b.textContent='Rendering…';try{const{c,n,p}=await readCurrent();await download(await png(p),'mael-story-ch'+c.chapter+'-page-'+n+'.png');tell('Page PNG exported.')}catch(e){tell('Export failed: '+e.message)}finally{busy=false;b.disabled=false;b.textContent='Export page PNG'}});
 $('story-project-download').addEventListener('click',async()=>{const c=chapter();if(!c?.parts?.length||busy||mode!=='comic')return;busy=true;const b=$('story-project-download');b.disabled=true;
  try{let first=null,pages=[],local=0;for(const [i,part] of c.parts.entries()){b.textContent='Assembling '+(i+1)+'/'+c.parts.length;const found=await loadPart(part,c);if(!first)first=found.raw;pages.push(...(found.local?found.project.pages:found.raw.pages));if(found.local)local++}if(pages.length!==c.pageCount)throw Error('Chapter page count mismatch');let data={...first,title:c.title,pageCount:pages.length,firstPage:1,lastPage:pages.length,pages,draftKey:'',localEditedBatches:local,importNote:'Complete chapter archive; use Edit pages for bounded per-batch editing.'};await download(new Blob([JSON.stringify(data)],{type:'application/json'}),'mael-story-ch'+c.chapter+'-complete-storyboard.json');tell('Complete chapter exported · '+local+' compatible local draft batches included.')}
  catch(e){tell('Download failed: '+e.message)}finally{busy=false;b.disabled=false;b.textContent='Download chapter JSON'}});
 window.addEventListener('olorh-reader-jump',e=>{if(!shown())return;if(mode==='comic')pageTo(e.detail?.page);else if(novelNodes.length){const a={index:Math.round(clamp((+e.detail?.page||1)-1,0,novelNodes.length-1)),offset:0};lastAnchor=a;scrollAnchor(a);viewport();store();notifyPosition()}});
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('pagehide',capture);document.addEventListener('visibilitychange',()=>{if(document.hidden)capture()});window.addEventListener('resize',()=>{if(!shown())return;const width=innerWidth;if(width===lastWidth)return;lastWidth=width;const a={...lastAnchor};clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(shown()&&!restoring){scrollAnchor(a);viewport()}},120)},{passive:true});
 const top=document.querySelector('.top');if(top&&typeof ResizeObserver!=='undefined'){new ResizeObserver(()=>{root.style.setProperty('--story-top-offset',Math.ceil(top.getBoundingClientRect().height)+'px')}).observe(top)}
 return {open,close}
}
