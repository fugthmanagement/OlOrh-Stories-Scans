// Pure helpers for the original OlOrh chapter reader.
export const W=720;
export const positive=(v,fallback=1)=>Number.isFinite(+v)&&+v>0?+v:fallback;
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,Number.isFinite(+n)?+n:min));
export const pageNo=(n,max)=>Math.round(clamp(n,1,Math.max(1,max||1)));
export function initialHeights(chapter){
 const n=Math.min(2000,Math.max(0,Math.floor(+chapter?.pageCount||0)));
 const fallback=clamp(positive(chapter?.totalPixelHeight,n*760)/Math.max(1,n),160,30000);
 return Array.from({length:n},(_,i)=>clamp(positive(chapter?.pageHeights?.[i],fallback),160,30000));
}
export function sourceForPage(chapter,page,known){
 const n=pageNo(page,chapter.pageCount);
 if(Number.isFinite(+known)&&known!==null&&known!==undefined)return Math.round(clamp(known,0,Math.max(0,chapter.paragraphCount-1)));
 const src=chapter?.pageSources?.[n-1];
 const source=typeof src==='object'?src?.first:src;
 if(Number.isFinite(+source)&&source!==null&&source!==undefined)return Math.round(clamp(source,0,Math.max(0,chapter.paragraphCount-1)));
 return Math.round((n-1)/Math.max(1,chapter.pageCount-1)*Math.max(0,chapter.paragraphCount-1));
}
export function pageForSource(chapter,paragraph,known={}){
 const n=Math.max(1,Math.floor(+chapter.pageCount||0)),p=clamp(Math.round(paragraph),0,Math.max(0,chapter.paragraphCount-1));let best=-1;
 if(Array.isArray(chapter.pageSources)&&chapter.pageSources.length===n){
  // Repeated paragraph indices are allowed when one passage spans two pages.
  for(let i=0;i<n;i++){const src=chapter.pageSources[i],v=typeof src==='object'?src?.first:src;if(Number.isFinite(+v)&&v!==null&&v!==undefined&&+v<=p)best=i}
  if(best>=0)return best+1;
 }
 for(const [key,v] of Object.entries(known))if(Number(v)===p)return pageNo(+key,n);
 return pageNo(1+p/Math.max(1,chapter.paragraphCount-1)*(n-1),n);
}
export function revisionOf(m){return typeof m?.revision==='string'&&/^[a-z0-9][a-z0-9-]{0,30}$/.test(m.revision)?m.revision:m?.version>=2&&m?.edition==='vertical-long-pages'?'long-v13':''}
export function draftKey(chapter,part,manifest){
 const rev=revisionOf(manifest),revision=rev?':'+rev:'';
 return 'adaptation:'+chapter.chapter+':'+(chapter.parts.indexOf(part)+1)+revision;
}
export function validDraft(raw,part,key){
 return !!raw&&raw.version===1&&raw.draftKey===key&&Array.isArray(raw.pages)&&raw.pages.length===part.pageCount&&raw.pages.every(p=>p&&Array.isArray(p.panels)&&p.panels.length);
}
export function readProgress(raw){
 let r={v:2,chapter:null,mode:'comic',page:1,offset:0,anchors:{}};
 if(!raw||typeof raw!=='object')return r;
 r.edition=typeof raw.edition==='string'?raw.edition:'';r.chapter=typeof raw.chapter==='string'||Number.isFinite(raw.chapter)?raw.chapter:null;r.mode=raw.mode==='novel'?'novel':'comic';r.page=Math.max(1,Math.round(+raw.page)||1);r.offset=clamp(raw.offset,0,.999);
 if(raw.anchors&&typeof raw.anchors==='object'&&!Array.isArray(raw.anchors)){
  for(const [k,a] of Object.entries(raw.anchors).slice(0,100))if(/^\d+(?:\.\d+)?$/.test(k)&&a&&typeof a==='object'){
   r.anchors[k]={mode:a.mode==='novel'?'novel':'comic'};
   for(const mode of ['comic','novel'])if(a[mode]&&typeof a[mode]==='object')r.anchors[k][mode]={index:Math.max(mode==='comic'?1:0,Math.round(+a[mode].index)||0),offset:clamp(a[mode].offset,0,.999)};
  }
 }
 if(r.chapter!=null&&!r.anchors[String(r.chapter)])r.anchors[String(r.chapter)]={mode:r.mode,[r.mode]:{index:r.mode==='comic'?r.page:0,offset:r.offset}};
 return r;
}
export function validManifest(m){
 if(!Array.isArray(m?.chapters)||!m.chapters.length||m.chapters.length>100)throw Error('Invalid chapter catalog');
 const ids=new Set();
 for(const c of m.chapters){
  if(!/^\d+(?:\.\d+)?$/.test(String(c.chapter))||ids.has(String(c.chapter))||typeof c.title!=='string')throw Error('Invalid chapter metadata');
  ids.add(String(c.chapter));const count=+c.pageCount||0;if(!Number.isInteger(count)||count<0||count>2000)throw Error('Invalid page count');
  if(count){let next=1;for(const p of c.parts||[]){if(!Number.isInteger(p.pageCount)||p.pageCount<1||p.pageCount>60||p.firstPage!==next||p.lastPage!==next+p.pageCount-1)throw Error('Invalid storyboard batches');next=p.lastPage+1}if(next!==count+1)throw Error('Incomplete storyboard index')}
 }
 return m;
}

export function migrateProgress(progress,manifest){
 const revision=revisionOf(manifest);if(!revision||progress.edition===revision)return progress;
 for(const c of manifest.chapters){const row=progress.anchors[String(c.chapter)];if(row?.comic&&c.pageCount){row.comic={index:pageForSource(c,Math.max(0,row.comic.index-1)),offset:row.comic.offset};if(String(progress.chapter)===String(c.chapter))progress.page=row.comic.index}}
 progress.edition=revision;return progress
}
