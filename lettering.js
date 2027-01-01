// Original editorial lettering pass for published storyboard pages.
// Source prose is retained unchanged; attribution is inferred only where supported.
import {W} from './model.js?v=1.14';
const QUOTE=/“([^”]+)”|"([^"\n]+)"|(?<![\p{L}\p{N}])‘(.+?)’(?![\p{L}\p{N}])/gu;
const SPEECH=/\b(?:said|asked|replied|answered|whispered|shouted|muttered|called(?: out)?|demanded|continued|spoke|cried|yelled|added)\b/i;
const clean=t=>String(t??'').trim();
const quoteMatches=t=>[...clean(t).matchAll(QUOTE)];
export function spoken(text){return quoteMatches(text).map(m=>clean(m[1]||m[2]||m[3])).filter(Boolean)}
const alias=l=>clean(l.name).replace(/\s*·.*$/,'');
const escapeRe=t=>t.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');
function named(text,actors){
 const matches=actors.filter(a=>{const n=alias(a),first=n.split(/\s+/)[0];return n&&[n,...(first.length>2?[first]:[])].some(name=>new RegExp('(?:^|[^\\p{L}\\p{N}])'+escapeRe(name)+'(?:$|[^\\p{L}\\p{N}])','iu').test(text))});
 return matches.length===1?matches[0]:null;
}
function stagedSpeaker(panel,actors){
 const name=clean(panel.title).match(/^Dialogue\s*[\/·]\s*(.+)$/i)?.[1];
 if(name){const exact=actors.filter(a=>alias(a).toLowerCase()===name.toLowerCase()||clean(a.name).toLowerCase()===name.toLowerCase());if(exact.length===1)return exact[0]}
 const talk=actors.filter(a=>a.expression==='talking'||a.pose==='speaking');
 return talk.length===1?talk[0]:null;
}
function attribution(source,m,index,matches,actors,fallback){
 const previous=matches[index-1],next=matches[index+1];
 const before=source.slice(previous?previous.index+previous[0].length:0,m.index);
 const after=source.slice(m.index+m[0].length,next?next.index:source.length);
 // Names in adjacent speech tags take precedence over staging, but a name
 // mentioned *inside* a quote is never assumed to be its speaker.
 const beforeVoice=SPEECH.test(before)?named(before,actors):null;
 const afterVoice=SPEECH.test(after)?named(after,actors):null;
 if(beforeVoice&&afterVoice&&beforeVoice!==afterVoice)return null;
 return afterVoice||beforeVoice||fallback;
}
function wrap(text,max){
 let lines=0;for(const par of String(text).split('\n')){let row='';for(const word of par.split(/\s+/)){if(word.length>max){if(row){lines++;row=''}lines+=Math.ceil(word.length/max);continue}if(row&&row.length+word.length+1>max){lines++;row=word}else row+=(row?' ':'')+word}lines++}return Math.max(1,lines)
}
function excerpt(text,max=150){
 const t=clean(text);if(t.length<=max)return t;
 const sentence=t.match(/^.+?[.!?](?:\s|$)/u)?.[0]?.trim();
 if(sentence&&sentence.length<=max)return sentence+' …';
 const cut=t.slice(0,max-2),at=cut.lastIndexOf(' ');return (at>max*.5?cut.slice(0,at):cut).trimEnd()+' …';
}
function pureTag(t){return /^\s*[,;:.—–-]*\s*(?:[\p{L}][\p{L}’' -]{0,60})\s+(?:said|asked|replied|answered|whispered|shouted|muttered|continued|demanded|called out|spoke|cried|yelled|added)(?:\s+(?:quietly|slowly|softly|calmly|through the comms|to himself))?\s*[,;:.—–-]*\s*$/iu.test(t)}
function place(list,panel){
 const H=panel.height||620;
 function measure(b,font){
  const caption=b.kind==='caption',width=caption?Math.min(650,W-40):Math.min(630,Math.max(285,clean(b.text).length*9+120));
  const lines=wrap(b.text,Math.max(8,Math.floor((width-44)/(font*.55))));
  const h=Math.max(65,lines*font*1.18+34);
  return {...b,font,width,h,outer:caption?h:h*1.15}
 }
 let font=24,rows=list.map(b=>measure(b,b.kind==='caption'?21:font));
 const total=()=>rows.reduce((sum,b)=>sum+b.outer+(b.kind==='caption'?12:32),0);
 while(font>16&&total()>H*.63){font--;rows=list.map(b=>measure(b,b.kind==='caption'?Math.min(21,font):font))}
 let top=22;
 return rows.map((b,i)=>{
  const caption=b.kind==='caption',sourceX=b.speaker?.x;
  // Bias toward the actual speaker; unknown or off-panel voices have no pointer.
  const x=caption?W/2:Number.isFinite(sourceX)?Math.max(b.width/2+15,Math.min(W-b.width/2-15,sourceX)):W/2;
  const y=top+b.outer/2;top+=b.outer+(caption?12:32);
  const tail=caption||!b.speaker?'none':sourceX<x-12?'left':sourceX>x+12?'right':'center';
  return {...b.base,id:b.base.id+'-m'+i,x,y,width:b.width,font:b.font,text:b.text,kind:caption?'caption':/!\s*$/.test(b.text)?'shout':b.kind==='thought'?'thought':'speech',tail,
    ...(b.speaker?{speaker:clean(b.speaker.name),tailTargetX:sourceX}:{}),color:'#ffffff',ink:'#17131c',scale:1,rotation:0};
 })
}
export function letterPanel(panel){
 // Never reletter an already edited page or non-source panel.
 if(panel.letteringVersion)return panel;
 const bubbles=panel.layers.filter(l=>l.type==='bubble');
 const actors=panel.layers.filter(l=>l.type==='character');
 const source=clean(panel.sourceText),staged=stagedSpeaker(panel,actors);
 const list=[];
 if(!source||!bubbles.length)return {...panel,crowd:!!source,letteringVersion:2};
 for(const b of bubbles){
  const text=clean(b.text);if(!text)continue;
  const quotes=quoteMatches(text),speech=b.kind!=='caption'||/^Dialogue\s*[\/·]/i.test(panel.title||'')||quotes.length&&SPEECH.test(text.replace(QUOTE,''))&&!!named(text.replace(QUOTE,''),actors);
  if(quotes.length&&speech){
   // Preserve substantive narration as a brief caption; omit only pure attribution tags.
   const remainder=clean(text.replace(QUOTE,'').replace(/^[,;:.—– -]+|[,;:.—– -]+$/g,''));
   if(remainder&&!pureTag(remainder)&&!remainder.split(/[,.]/).every(p=>!clean(p)||pureTag(p)))list.push({base:b,text:excerpt(remainder),kind:'caption'});
   const sourceQuotes=quoteMatches(source);
   quotes.forEach((m,i)=>{
    const q=clean(m[1]||m[2]||m[3]);
    if(!q)return;
    const j=sourceQuotes.findIndex(s=>clean(s[1]||s[2]||s[3])===q);
    const speaker=j>=0?attribution(source,sourceQuotes[j],j,sourceQuotes,actors,staged):attribution(text,m,i,quotes,actors,staged);
    list.push({base:b,text:q,kind:b.kind==='thought'?'thought':'speech',speaker});
   })
  }else if(b.kind!=='caption'){
   // Already-clean speech from the script compiler: keep it exact and use supported staging.
   list.push({base:b,text,kind:b.kind,speaker:staged});
  }else if(!pureTag(text)){
   // Quoted titles or terminology inside narrative are not dialogue.
   list.push({base:b,text:excerpt(text),kind:'caption'});
  }
 }
 return {...panel,crowd:true,letteringVersion:2,layers:[...panel.layers.filter(l=>l.type!=='bubble'),...place(list,panel)]};
}
export const letterPage=page=>({...page,panels:page.panels.map(letterPanel)});
