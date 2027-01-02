import {novelToScript} from "./cheonmah-novel.js";
import {parseStory,directChapter} from "./cheonmah-director.js";
import {renderScene} from "./cheonmah-art.js";
const bounded=(v,n)=>{if(typeof v!=="string"||!v.trim()||v.length>n)throw new Error("Missing or oversized text");return v.trim()};
export function compileNovel({title,manuscript,slug}){
 title=bounded(title,160);manuscript=bounded(manuscript,50000);
 slug=slug||title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,65);
 if(!/^[a-z0-9][a-z0-9-]{0,64}$/.test(slug))throw Error("Provide a valid story slug");
 const tagged=novelToScript(manuscript);
 const story=parseStory(tagged.script,title);
 if(story.chapters.length>20)throw Error("Maximum twenty chapters per compile");
 let pages=0,panels=0;
 const outputs=story.chapters.map((chapter,i)=>{
   const project=directChapter(story,i+1);pages+=project.pages.length;
   for(const page of project.pages){panels+=page.scenes.length;for(const scene of page.scenes){const svg=renderScene(scene,{preview:true});if(!svg.startsWith("<svg"))throw Error("Panel renderer did not return SVG");}}
   if(pages>100||panels>500)throw Error("Compile a smaller chapter batch");
   return project;
 });
 const bundle={format:"olorh-pocket-story-v1",slug,title,manuscript,script:tagged.script,report:tagged.report,story,chapters:outputs,stats:{pages,panels,chapters:outputs.length}};
 if(JSON.stringify(bundle).length>850000)throw Error("Bundle exceeds mobile transfer budget, split the story");
 return bundle;
}

const KEY="olorh-pocket-private-drafts-v1";
const validSlug=slug=>{if(typeof slug!=="string"||!/^[a-z0-9][a-z0-9-]{0,64}$/.test(slug))throw Error("Invalid story slug");return slug};
function store(){
 if(typeof localStorage==="undefined")throw Error("Local draft storage unavailable");
 const raw=localStorage.getItem(KEY);
 if(!raw)return [];
 const items=JSON.parse(raw);
 if(!Array.isArray(items)||items.length>12)throw Error("Local draft storage invalid");
 return items;
}
const meta=r=>({slug:r.bundle.slug,title:r.bundle.title,revision:r.revision,updatedAt:r.updatedAt,stats:r.bundle.stats});
export function listDrafts(){return store().map(meta).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt))}
function draft(slug){validSlug(slug);const r=store().find(x=>x.bundle.slug===slug);if(!r)throw Error("Local draft not found");return r}
export function readDraft({slug}){const r=draft(slug);return {...meta(r),bundle:r.bundle}}
export function saveDraft(args){
 const bundle=compileNovel(args);const records=store();
 const index=records.findIndex(x=>x.bundle.slug===bundle.slug), old=records[index];
 if(old&&args.expectedRevision!==old.revision)throw Error("Draft exists or changed; provide its current expectedRevision");
 if(!old&&args.expectedRevision!==undefined)throw Error("New drafts cannot have an expectedRevision");
 const row={revision:(old?.revision||0)+1,updatedAt:new Date().toISOString(),bundle};
 if(old)records[index]=row;else records.push(row);
 if(records.length>12)throw Error("Draft library limit reached; use a smaller library");
 const data=JSON.stringify(records);
 if(data.length>2000000)throw Error("Local draft library storage budget reached");
 localStorage.setItem(KEY,data);
 return {...meta(row),scope:"browser-local",published:false,readerUrl:readerUrl(bundle.slug)};
}
function readerUrl(slug){return new URL("pocket-library.html?draft="+encodeURIComponent(validSlug(slug)),import.meta.url).href}
export function invoke(action,args={}){
 if(action==="compileNovel")return compileNovel(args);
 if(action==="saveDraft")return saveDraft(args);
 if(action==="listDrafts")return listDrafts();
 if(action==="readDraft")return readDraft(args);
 if(action==="openDraft"){draft(args.slug);return {slug:args.slug,readerUrl:readerUrl(args.slug),scope:"browser-local"}}
 if(action==="renderPanel"){
  const {chapter,page,panel}=args;
  if(![chapter,page,panel].every(n=>Number.isInteger(n)&&n>0))throw Error("Use positive one-based panel coordinates");
  const scene=draft(args.slug).bundle.chapters[chapter-1]?.pages[page-1]?.scenes[panel-1];
  if(!scene)throw Error("Panel not found");
  const svg=renderScene(scene,{preview:true});
  if(typeof svg!=="string"||!svg.startsWith("<svg")||svg.length>850000)throw Error("Panel rendering exceeds budget");
  return {chapter,page,panel,format:"svg",svg};
 }
 if(action==="capabilities")return {id:"olorh",version:1,actions:["compileNovel","saveDraft","listDrafts","readDraft","openDraft","renderPanel"],storage:"browser-local; no public or remote write"};
 throw Error("Unknown tool");
}
if(typeof window!=="undefined")window.PocketPlugin=Object.freeze({invoke});
