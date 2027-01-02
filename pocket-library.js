import {renderScene} from "./cheonmah-art.js";
import {listDrafts,readDraft} from "./pocket-plugin.js";
const list=document.querySelector("#list"),back=document.querySelector("#back"),toggle=document.querySelector("#toggle");
const el=(tag,t)=>{let n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n};
let current,mode="novel";
const liveBase="https://fugthmanagement.github.io/OlOrh-Stories-Scans/";
async function storyJSON(path){if(!/^(?:pocket-stories\.json|pocket-stories\/[a-z0-9][a-z0-9-]{0,64}\.json)$/.test(path))throw Error("Invalid story path");if(location.hostname!=="fugthmanagement.github.io"&&location.hostname!=="127.0.0.1"&&location.hostname!=="localhost"){try{const r=await fetch(liveBase+path,{cache:"no-store"});if(r.ok)return await r.json();}catch{}}const r=await fetch(path,{cache:"no-store"});if(!r.ok)throw Error("Story unavailable");return r.json();}
function entry(title,click){let b=el("button",title);b.style.cssText="display:block;margin:15px 0;padding:12px";b.onclick=click;list.append(b)}
async function home(){
 back.hidden=toggle.hidden=true;list.replaceChildren(el("h2","Private local drafts"));
 try{const drafts=listDrafts();if(!drafts.length)list.append(el("p","No private drafts in this browser profile."));for(const item of drafts)entry(item.title+" · local draft",()=>open(item.slug,true));}catch(e){list.append(el("p","Could not read local drafts."))}
 list.append(el("h2","Published stories"));
 try{const registry=await storyJSON("pocket-stories.json");const stories=registry.stories||[];for(const item of stories){if(!/^[a-z0-9][a-z0-9-]{0,64}$/.test(item.slug))continue;entry(item.title,()=>open(item.slug,false));}if(!stories.length)list.append(el("p","No Pocket Coder stories published yet."))}catch(e){list.append(el("p","Could not load the published story catalog."))}
}
async function open(slug,local){try{const data=local?readDraft({slug}).bundle:await storyJSON("pocket-stories/"+slug+".json");if(data.format!=="olorh-pocket-story-v1")throw Error("Invalid story");current=data;back.hidden=toggle.hidden=false;mode="novel";render()}catch{list.replaceChildren(el("p","Unable to open this story."));back.hidden=false}}
function render(){list.replaceChildren(el("h2",current.title));if(mode==="novel"){let t=el("div",current.manuscript);t.style.whiteSpace="pre-wrap";list.append(t);return;}for(const ch of current.chapters){list.append(el("h3",ch.chapterTitle));for(const page of ch.pages){const wrap=el("section");for(const s of page.scenes){const panel=el("div");panel.style.cssText="max-width:720px;margin:auto;";panel.innerHTML=renderScene(s);const svg=panel.querySelector("svg");if(svg){svg.style.width="100%";svg.style.height="auto"}wrap.append(panel)}list.append(wrap)}}}
back.onclick=()=>{history.replaceState(null,"",location.pathname);home()};toggle.onclick=()=>{mode=mode==="novel"?"manhwa":"novel";render()};const requested=new URLSearchParams(location.search).get("draft");if(requested)open(requested,true);else home();
