// Bounded, editable drawing directions. Marks are anchored to the actor, never the screen centre.
import {figureMotionAnchors} from './anatomy.js?v=1.17';
const effects=['none','head-turn','stride','takeoff','landing','impact','sweep'];
const surfaces=['auto','floor','dust','snow','water','none'];
const valid=(v,choices,fallback)=>choices.includes(v)?v:fallback;
const int=(v,min,max,fallback)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Math.round(Number(v)))):fallback;
export function normalizeMotionDirection(raw){
 if(!raw||typeof raw!=='object')return null;
 return {effect:valid(raw.effect,effects,'none'),surface:valid(raw.surface,surfaces,'auto'),actor:int(raw.actor,0,7,0),side:valid(raw.side,['auto','left','right'],'auto'),strength:int(raw.strength,1,3,1)};
}
export function inferMotionDirection(panel,text=''){
 if(panel.motionDirection)return normalizeMotionDirection(panel.motionDirection);
 const actors=(panel.layers||[]).filter(l=>l.type==='character'),source=String(panel.sourceText||text||'').trim();
 let index=0, effect='none';
 // Match a subject as well as a verb: page-turning, a ship landing, or colour changes aren't actor motion.
 for(let i=0;i<actors.length;i++){
  const a=actors[i],name=String(a.name||'').trim().split(/\s+/)[0].replace(/[^\p{L}\p{N}'-]/gu,'');
  const subject='(?:he|she|they'+(name?'|'+name:'')+')';
  const match=verb=>new RegExp('\\b'+subject+'\\s+(?:(?:quickly|slowly|suddenly|then)\\s+)?(?:'+verb+')','i').test(source);
  if(match('glanced\\b|turned (?:his|her|their) head\\b|looked over (?:his|her|their) shoulder\\b|turned[.!?]'))effect='head-turn';
  else if(match('jumped\\b|leapt\\b|sprang\\b|pushed off\\b'))effect='takeoff';
  else if(match('landed\\b|touched down\\b'))effect='landing';
  else if(match('stepped\\b|walked\\b|ran\\b|sprinted\\b')&&a.shot==='full')effect='stride';
  else if(!panel.storyScene&&match('struck\\b|slammed\\b|crashed\\b|collided\\b')&&/combat|sword|strike|punch|kick/.test(a.pose))effect='impact';
  else if(!panel.storyScene&&match('swung\\b|slashed\\b|swept\\b')&&/sword|combat/.test(a.pose))effect='sweep';
  if(effect!=='none'){index=i;break}
 }
 if(!source)for(let i=0;i<actors.length;i++){
  if(actors[i].pose==='running'||actors[i].pose==='jump'){index=i;effect=actors[i].pose==='jump'?'takeoff':'stride';break}
 }
 return {effect,surface:'auto',actor:index,side:'auto',strength:1};
}
export function orientMotionActor(actor,direction){
 if(!actor||direction?.effect!=='head-turn'||Math.abs(Number(actor.headYaw)||0)>=12)return actor;
 const sign=direction.side==='left'?-1:direction.side==='right'?1:(Number(actor.bodyYaw)||1)<0?-1:1;
 return {...actor,headYaw:sign*36,headRoll:sign*2};
}
const n=x=>Math.round(x*10)/10;
const brush=(x,y,dir,size,color='#38313c')=>'<path d="M'+n(x)+' '+n(y)+'q'+n(dir*size*.62)+' '+n(-size*.88)+' '+n(dir*size)+' '+n(-size*.38)+'q'+n(-dir*size*.39)+' '+n(-size*.15)+' '+n(-dir*size)+' '+n(size*.38)+'Z" fill="'+color+'" stroke="#eee5d5" stroke-width=".75" stroke-opacity=".65" paint-order="stroke fill"/>';
function surfaceFor(panel,dir){
 if(dir.surface!=='auto')return dir.surface;
 const scene=String(panel.background||'')+' '+String(panel.storyScene||'');
 if(/snow|ice|winter/i.test(scene))return 'snow';
 if(/water|river|flood|shore|rain/i.test(scene))return 'water';
 if(/desert|ruins|forest|dirt|road|wasteland/i.test(scene))return 'dust';
 return 'floor';
}
export function renderPanelMotion(panel,{phase='front',text='',actors}={}){
 const d=inferMotionDirection(panel,text);
 if(!d||d.effect==='none')return '';
 const a=(actors||(panel.layers||[]).filter(l=>l.type==='character'))[d.actor];
 if(!a)return '';
 const anchors=figureMotionAnchors(a),dir=d.side==='left'?-1:d.side==='right'?1:anchors.direction;
 const h=Number(panel.height)||560,within=(x,y)=>x>12&&x<708&&y>12&&y<h-12;
 let s='',size;
 if(d.effect==='head-turn'&&phase==='front'){
  const {x,y,r}=anchors.head;size=Math.max(13,Math.min(32,r*.65+d.strength*3));
  // Place short broken arcs beside the head; do not draw through the face.
  const side=within(x+dir*(r+size),y)?dir:-dir,ax=x+side*(r+size*.16),ay=y-r*.65;
  if(within(ax,ay)){s=brush(ax,ay,side,size)+brush(ax+side*size*.44,ay+size*.51,side,size*.69)}
 }else if(['stride','takeoff','landing'].includes(d.effect)&&a.shot==='full'){
  if(phase==='behind'){
   const foot=anchors.feet.reduce((a,b)=>a.y>b.y?a:b),x=foot.x,y=Math.min(h-15,foot.y),surf=surfaceFor(panel,d);
   size=Math.max(14,Math.min(36,17*a.scale+6*d.strength));
   if(within(x,y)&&surf!=='none'){
    if(surf==='floor')s=brush(x-dir*size*.8,y,-dir,size*.8,'#66606a')+brush(x-dir*size*1.45,y+4,-dir,size*.55,'#66606a');
    else{
     const col=surf==='snow'?'#f2f7f9':surf==='water'?'#a7d7e1':'#bbad9c',edge=surf==='snow'?'#8fa5b5':surf==='water'?'#579eb4':'#7f6e62';
     s='<g fill="'+col+'" stroke="'+edge+'" stroke-width="1.25" stroke-linejoin="round"><path d="M'+n(x)+' '+n(y)+'q'+n(-dir*size*.6)+' '+n(-size*.28)+' '+n(-dir*size*.86)+' '+n(-size*.16)+'q'+n(-dir*size*.14)+' '+n(-size*.56)+' '+n(-dir*size*.64)+' '+n(-size*.59)+'q'+n(dir*size*.25)+' '+n(size*.5)+' '+n(dir*size*.02)+' '+n(size*.63)+'l'+n(dir*size*.6)+' '+n(size*.24)+'Z"/><path d="M'+n(x-dir*size*.5)+' '+n(y-size*.48)+'l'+n(-dir*size*.34)+' '+n(-size*.4)+'l'+n(dir*size*.08)+' '+n(size*.44)+'Z"/></g>';
     if(surf==='water')s+='<ellipse cx="'+n(x-dir*size*.4)+'" cy="'+n(y+4)+'" rx="'+n(size*.66)+'" ry="3" fill="none" stroke="'+edge+'" stroke-width="1.5"/>';
    }
   }
  }else if(d.effect!=='stride'){
   // Short trailing action marks alongside the moving body, never full-panel speed lines.
   const x=a.x-dir*38*a.scale,y=a.y+48*a.scale;
   if(within(x,y))s=brush(x,y,-dir,23)+brush(x-dir*16,y+13,-dir,13);
  }
 }else if(['impact','sweep'].includes(d.effect)&&phase==='behind'){
  const x=a.x+dir*58*a.scale,y=a.y+65*a.scale;size=22+d.strength*7;
  if(within(x,y))s=brush(x,y,dir,size)+brush(x+dir*size*.55,y+size*.42,dir,size*.68);
 }
 return s?'<g data-motion-effect="'+d.effect+'" data-motion-phase="'+phase+'" pointer-events="none">'+s+'</g>':'';
}
