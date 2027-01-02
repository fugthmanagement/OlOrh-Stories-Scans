// Original raster illustration catalog. Composites and layer-ready bodies are
// distinct capabilities; unillustrated poses remain editable vector figures.
import {HAIRS} from './cheonmah-hair.js';
const BASE=new URL('./',import.meta.url),ROOT=new URL('assets/cheonmah-raster/',BASE);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const pathRE=/^(?:assets\/)?cheonmah-raster\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_.-]+\.(?:webp|png|jpe?g)$/i;
const dataRE=/^data:image\/(?:png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/;
const idRE=/^[A-Za-z0-9_-]{1,96}$/;
const safePath=p=>typeof p==='string'&&pathRE.test(p)&&!p.includes('..');
export const safeImage=p=>safePath(p)||(typeof p==='string'&&p.length<=2500000&&dataRE.test(p));
const source=p=>safePath(p)?new URL(p.startsWith('assets/')?p:'assets/'+p,BASE).href:safeImage(p)?p:'';
const finite=(x,min,max,def)=>Number.isFinite(+x)?Math.max(min,Math.min(max,+x)):def;
const dim=(v,fallback)=>finite(v,1,4096,fallback);
const anchor=(v,x=.5,y=.94)=>({x:finite(v?.x,0,1,x),y:finite(v?.y,0,1,y)});
const view=v=>v==='back'?'rear':(['front','side','rear'].includes(v)?v:'front');
const shot=v=>v==='close'?'close':'full';
function box(b){if(!b||typeof b!=='object')return null;const x=finite(b.x,0,.95,.34),y=finite(b.y,0,.95,.04);return {x,y,w:finite(b.w,.03,1-x,.3),h:finite(b.h,.03,1-y,.25)}}
let registry={presets:[],hairStyles:[],sceneArt:[]},serial=0;
function validatePreset(p){if(!p||!idRE.test(p.id||'')||(!safeImage(p.composite)&&!safeImage(p.body)))return null;const result={...p,id:p.id,label:String(p.label||p.id).slice(0,120),cast:String(p.cast||'hero'),pose:String(p.pose||'Stand'),view:view(p.view),shot:shot(p.shot),width:dim(p.width,768),height:dim(p.height,1152),anchor:anchor(p.anchor),headBox:box(p.headBox)};for(const k of ['composite','body','face','hairBack','hairFront'])if(!safeImage(result[k]))delete result[k];return result}
function validateHair(p){if(!p||!idRE.test(p.id||'')||!p.views)return null;const views={};for(const k of ['front','side','rear']){const src=p.views[k]||p.views[k==='rear'?'back':k];if(safeImage(src))views[k]=src;else if(src&&typeof src==='object'){const layers={};for(const q of ['head','front','back','hairFront','hairBack','src'])if(safeImage(src[q]))layers[q]=src[q];if(Object.keys(layers).length)views[k]=layers}}if(!Object.keys(views).length)return null;return {...p,id:p.id,label:String(p.label||p.id).slice(0,120),kind:p.kind==='hair'?'hair':'head',width:dim(p.width,512),height:dim(p.height,512),anchor:anchor(p.anchor,.5,.55),views}}
function validateSceneArt(p){if(!p||!idRE.test(p.id||'')||!safeImage(p.src))return null;return {...p,label:String(p.label||p.id).slice(0,120),fit:p.fit==='contain'?'contain':'cover'}}
export function setRasterCatalog(main={},hair={}){const unique=(xs,fn)=>[...new Map(xs.map(fn).filter(Boolean).map(p=>[p.id,p])).values()];registry={presets:unique(Array.isArray(main.presets)?main.presets:[],validatePreset),hairStyles:unique([...(Array.isArray(main.hairStyles)?main.hairStyles:[]),...(Array.isArray(hair.hairStyles)?hair.hairStyles:Array.isArray(hair.styles)?hair.styles:[])],validateHair),sceneArt:unique(Array.isArray(main.sceneArt)?main.sceneArt:[],validateSceneArt)};return registry}
export async function loadRasterCatalog(){const read=async path=>{try{const response=await fetch(new URL(path,BASE),{cache:'no-cache'});return response.ok?await response.json():{}}catch{return {}}};return setRasterCatalog(...await Promise.all([read('assets/cheonmah-raster/catalog.json'),read('assets/cheonmah-raster/hair/catalog.json')]))}
export function getRasterCatalog(){return registry}
export function normalizeHairStyle(a){const style=typeof a==='string'?a:a?.hairStyle,shape=typeof a==='object'?a?.shape:'';if(HAIRS[style])return style;if(style==='tied')return shape==='brute'?'Topknot':'Warrior ponytail';if(style==='long')return shape==='elder'?'Elder bun':'Long straight';if(style==='short')return shape==='brute'?'Crew cut':'Short side part';return shape==='elder'?'Elder bun':shape==='hero'?'Warrior ponytail':'Long straight'}
export function rasterView(a){if(a?.view==='back'||a?.view==='rear')return 'rear';if(a?.view==='side')return 'side';return shot(a?.shot)==='full'&&['Walk','Walk step','Run','Sprint','Kneel'].includes(a?.pose)?'side':'front'}
const exactActor=(p,a)=>Array.isArray(p.actorIds)&&p.actorIds.includes(a.id);
const eligibleEra=(p,era)=>Array.isArray(p.eras)?p.eras.includes(era):String(p.era||'ancient')===era;
const weaponMatch=(p,a)=>(p.weapon||'none')===(a.weapon||'none');
const hairMatch=(p,a)=>!p.hairStyle||(p.body&&(a.rasterHair||a.rasterHeadImport||a.artMode==='layered'))||normalizeHairStyle(a)===p.hairStyle;
const poseMatch=(p,a)=>p.cast===(a.shape||'hero')&&p.pose===(a.pose||'Stand')&&p.view===rasterView(a)&&p.shot===shot(a.shot)&&(!p.expression||p.expression===(a.expression||'calm'))&&weaponMatch(p,a)&&hairMatch(p,a);
// Authored variants of an identical character, pose and equipment state are
// chosen deterministically by actor ID. No pose or weapon changes, no random flicker.
function stableVariant(xs,a){if(xs.length<=1)return xs[0];let h=2166136261;for(const c of String(a.id||a.name||'actor'))h=Math.imul(h^c.charCodeAt(0),16777619);return xs[(h>>>0)%xs.length]}
const canChangeHead=p=>!!(p?.body&&p.headBox);
function chosenHair(a,v){if(a.rasterHeadImport&&view(a.rasterHeadImport.view)===v&&safeImage(a.rasterHeadImport.src))return {id:'imported-head',kind:'head',width:dim(a.rasterHeadImport.width,512),height:dim(a.rasterHeadImport.height,512),anchor:anchor(a.rasterHeadImport.anchor,.5,.55),asset:a.rasterHeadImport.src};const p=registry.hairStyles.find(h=>h.id===a.rasterHair||(!a.rasterHair&&(h.label===normalizeHairStyle(a)||h.style===normalizeHairStyle(a))));if(!p||!p.views[v])return null;return {...p,asset:p.views[v]}}
export function rasterPresetFor(a,era='ancient'){
 if(!a||a.art||a.artMode==='vector')return null;
 const custom=a.rasterImport&&validatePreset({...a.rasterImport,id:'imported-raster',cast:a.shape||'hero',pose:a.pose||'Stand',shot:shot(a.shot),view:rasterView(a)});
 if(custom){if(a.artMode==='layered'&&!canChangeHead(custom)&&(a.rasterHair||a.rasterHeadImport))return null;return custom}
 const exact=registry.presets.find(p=>p.id===a.rasterPreset&&eligibleEra(p,era)&&poseMatch(p,a));
 const early=(a.shape||'hero')==='hero'&&/^c1p[01]s/.test(String(a.id||''));
 let p=exact||registry.presets.find(p=>eligibleEra(p,era)&&poseMatch(p,a)&&exactActor(p,a))||(!early&&stableVariant(registry.presets.filter(p=>eligibleEra(p,era)&&poseMatch(p,a)&&p.auto!==false),a));
 // Head imagery is editable only on purpose-authored body bases; do not cover a
 // baked ponytail or silently claim that a fixed composite has editable hair.
 if((a.rasterHair||a.rasterHeadImport||a.artMode==='layered')&&p&&!canChangeHead(p)){
  p=registry.presets.find(q=>eligibleEra(q,era)&&poseMatch(q,a)&&canChangeHead(q)&&(!early||exactActor(q,a)))||null
 }
 if(p&&(a.rasterHair||a.rasterHeadImport||a.artMode==='layered')&&(!canChangeHead(p)||!headSource(chosenHair(a,p.view))))return null;
 return p||null;
}
export function rasterMeta(a,era='ancient'){const preset=rasterPresetFor(a,era),head=chosenHair(a,rasterView(a));return {preset,head,layerReady:canChangeHead(preset),headActive:!!(head&&(a.rasterHair||a.rasterHeadImport||a.artMode==='layered')),mode:preset?(preset.body&&(!preset.composite||((a.rasterHair||a.rasterHeadImport||a.artMode==='layered')&&head))?'layered':'composite'):(head&&(a.rasterHair||a.rasterHeadImport||a.artMode==='layered')?'raster-head':'vector')}}
function img(src,x,y,w,h,extra=''){const href=source(src);return href?'<image href="'+E(href)+'" x="'+x.toFixed(2)+'" y="'+y.toFixed(2)+'" width="'+w.toFixed(2)+'" height="'+h.toFixed(2)+'" preserveAspectRatio="xMidYMid meet" '+extra+'/>':''}
function headSource(h){return typeof h?.asset==='string'?h.asset:h?.asset?.head||h?.asset?.src||h?.asset?.front||h?.asset?.hairFront}
export function renderRasterHead(a,v){
 if(a.artMode==='vector'||!(a.rasterHair||a.rasterHeadImport||a.artMode==='layered'))return '';
 const h=chosenHair(a,view(v)),src=headSource(h);if(!h||h.kind!=='head'||!src)return '';
 const w=finite(h.drawWidth,32,130,79),hgt=w*h.height/h.width;return img(src,-w*h.anchor.x,-hgt*h.anchor.y,w,hgt,'data-raster-head="'+E(h.id)+'"')
}
export function renderRasterActor(a,era='ancient'){
 const p=rasterPresetFor(a,era);if(!p)return '';
 const h=chosenHair(a,p.view),usable=canChangeHead(p),head=h&&headSource(h),height=finite(p.drawHeight,70,450,p.shot==='close'?126:255),width=height*p.width/p.height;
 const baseline=finite(p.anchorY,-180,220,p.shot==='close'?-20:160),x=-width*p.anchor.x,y=baseline-height*p.anchor.y;
 const s=finite(a.scale,.15,8,1.9),desired=a.facing==='left'?'left':'right',baked=p.facing==='left'?'left':'right',flip=desired===baked?1:-1;
 const useBody=usable&&!!head&&!!(a.rasterHair||a.rasterHeadImport||a.artMode==='layered')||(!p.composite&&!!p.body);
 if(useBody&&p.headless&&!head&&!p.face)return '';
 let out='<g data-raster-actor="'+E(p.id)+'" data-raster-view="'+E(p.view)+'" transform="translate('+finite(a.x,-3000,3000,360)+' '+finite(a.y,-3000,3000,380)+') scale('+(s*flip)+' '+s+')">';
 if(p.shot==='full'&&!p.noShadow)out+='<ellipse cx="0" cy="165" rx="42" ry="7" fill="#141923" opacity=".16"/>';
 if(p.composite&&!useBody)return out+img(p.composite,x,y,width,height,'data-raster-layer="composite"')+'</g>';
 if(p.hairBack)out+=img(p.hairBack,x,y,width,height,'data-raster-layer="hairBack"');
 out+=img(p.body||p.composite,x,y,width,height,'data-raster-layer="body"');
 if(p.face)out+=img(p.face,x,y,width,height,'data-raster-layer="face"');
 if(usable&&h){const b=p.headBox,l=x+b.x*width,t=y+b.y*height,bw=b.w*width,bh=b.h*height;
  if(h.kind==='head'&&head){
   // The authored body is headless/blank-scalp and defines the neck box.
   // Keep aspect ratio; align the head's authored anchor to the same registration point.
   const ar=h.width/h.height,hn=h.neckAnchor?.[p.view]||h.neckAnchor,pn=p.neckAnchor;
   const registered=pn&&hn&&Number.isFinite(+pn.width)&&Number.isFinite(+hn.width)&&pn.width>0&&hn.width>0&&Number.isFinite(+pn.x)&&Number.isFinite(+pn.y)&&Number.isFinite(+hn.x)&&Number.isFinite(+hn.y);
   const useW=registered?finite(pn.width*width/hn.width,bw*.45,bw*1.8,bw):Math.min(bw,bh*ar),useH=useW/ar;
   const hx=registered?x+width*pn.x-useW*hn.x:l+bw*.5-useW*h.anchor.x,hy=registered?y+height*pn.y-useH*hn.y:t+bh*.55-useH*h.anchor.y;
   out+=img(head,hx,hy,useW,useH,'data-raster-layer="head" data-raster-head="'+E(h.id)+'"');
  }else if(h.kind==='hair'&&head)out+=img(head,l,t,bw,bh,'data-raster-layer="hairFront"');
 }else if(p.hairFront)out+=img(p.hairFront,x,y,width,height,'data-raster-layer="hairFront"');
 return out+'</g>'
}
export function sceneArtworkFor(s){if(!s||s.sceneArtMode==='layered')return null;if(s.sceneArtData&&safeImage(s.sceneArtData))return {id:'local-scene',label:'Imported panel drawing',src:s.sceneArtData,fit:'cover'};const p=registry.sceneArt.find(x=>s.sceneArtworkId===x.id)||registry.sceneArt.find(x=>x.auto!==false&&((x.sceneId&&x.sceneId===s.id)||(x.actorId&&(s.actors||[]).some(a=>a.id===x.actorId))||(x.sceneSeed!==undefined&&Number(x.sceneSeed)===Number(s.seed)&&x.sceneTitle===s.title&&!(s.actors||[]).length)));return p||null}
export function renderSceneArtwork(s,h){const p=sceneArtworkFor(s);if(!p)return '';return '<g data-raster-panel="'+E(p.id)+'"><rect width="720" height="'+h+'" fill="#171925"/><image href="'+E(source(p.src))+'" x="0" y="0" width="720" height="'+h+'" preserveAspectRatio="xMidYMid '+(p.fit==='contain'?'meet':'slice')+'"/></g>'}
export function validateActorRaster(a){if(a.artMode&&!['auto','layered','vector'].includes(a.artMode))return false;if(a.rasterPreset&&!idRE.test(a.rasterPreset))return false;if(a.rasterHair&&!idRE.test(a.rasterHair))return false;if(a.rasterImport&&!validatePreset({...a.rasterImport,id:'local'}))return false;if(a.rasterHeadImport&&(!safeImage(a.rasterHeadImport.src)||!['front','side','rear','back'].includes(a.rasterHeadImport.view)))return false;return true}
const exportsCache=new Map();
const fileData=blob=>new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(f.result);f.onerror=rej;f.readAsDataURL(blob)});
export async function embedRasterImages(svg){
 // SVGs loaded as <img> for PNG export cannot reliably load external images.
 // Inline only this app's own trusted local raster files; imported data is already inline.
 const urls=[...new Set([...String(svg).matchAll(/<image\b[^>]*\bhref="([^"]+)"/g)].map(m=>m[1]))].filter(url=>url.startsWith(ROOT.href));
 const pairs=await Promise.all(urls.map(async url=>{if(!exportsCache.has(url))exportsCache.set(url,(async()=>{const r=await fetch(url);if(!r.ok)throw Error('Illustration unavailable for export');return fileData(await r.blob())})().catch(e=>{exportsCache.delete(url);throw e}));return [url,await exportsCache.get(url)]}));
 for(const [url,data] of pairs)svg=svg.split(url).join(data);return svg
}
