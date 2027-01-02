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
export function invoke(action,args={}){if(action==="compileNovel")return compileNovel(args);if(action==="capabilities")return {id:"olorh",version:1,actions:["compileNovel"],publish:"Pocket Coder GitHub connector; no direct server write"};throw Error("Unknown tool")}
if(typeof window!=="undefined")window.PocketPlugin={invoke};
