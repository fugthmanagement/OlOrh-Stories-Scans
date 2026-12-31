// Manhwa lettering: speech goes in bubbles, prose attribution is dropped, long narration is left to Novel mode.
import{W}from'./model.js?v=1.5';
const MAX_CAPTION=90,MAX_BUBBLE=80;
const QUOTE=/“([^”]+)”?|"([^"\n]+)"|(?<![\p{L}\p{N}])‘(.+?)’(?![\p{L}\p{N}])/gu;
export function spoken(text){return [...String(text).matchAll(QUOTE)].map(m=>(m[1]||m[2]||m[3]).trim().replace(/,$/,'…')).filter(Boolean)}
function split(t){const out=[];for(const part of t.match(/[^.!?…]+[.!?…]*\s*/g)||[t]){const last=out.length-1;if(last>=0&&(out[last]+part).length<=MAX_BUBBLE)out[last]+=part;else out.push(part)}return out.map(s=>s.trim()).filter(Boolean)}
function place(list){let top=34;return list.map((b,i)=>{const caption=b.kind==='caption',shout=/!\s*$/.test(b.text),width=caption?560:Math.min(500,Math.max(260,b.text.length*13+120)),font=caption?21:24;
 const per=Math.max(8,Math.floor((width-44)/(font*.55))),h=Math.max(65,Math.ceil(b.text.length*1.15/per)*font*1.18+34);
 const x=caption?W/2:i%2?W-width/2-28:width/2+28,y=top+h/2;top+=h+(caption?12:58);
 return {...b.base,id:b.base.id+'-m'+i,x,y,width,font,text:b.text,kind:caption?'caption':shout?'shout':'speech',tail:caption?'none':i%2?'left':'right',color:'#ffffff',ink:'#111015',scale:1,rotation:0}})}
function letterPanel(panel){const bubbles=panel.layers.filter(l=>l.type==='bubble');if(!bubbles.length)return panel;
 const list=[],hasQuote=bubbles.some(l=>spoken(l.text).length);
 for(const l of bubbles){const q=spoken(l.text);
  if(q.length)q.forEach(t=>split(t).forEach(text=>list.push({base:l,text,kind:'speech'})));
  else if(l.kind!=='caption')list.push({base:l,text:l.text,kind:'speech'});
  else if(!hasQuote&&(l.text.length<=MAX_CAPTION||/^\s*\[/.test(l.text)))list.push({base:l,text:l.text,kind:'caption'})}
 return {...panel,layers:[...panel.layers.filter(l=>l.type!=='bubble'),...place(list)]}}
export const letterPage=page=>({...page,panels:page.panels.map(p=>({...letterPanel(p),crowd:true}))});
