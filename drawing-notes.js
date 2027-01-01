// The two-track manuscript contract: exact authored prose + editable visual notes.
// These are local deterministic suggestions, never additional plot or dialogue.
export const CAMERAS=['auto','wide','medium','close','detail','over-shoulder','low-angle','high-angle'];
export const MOTIONS=['none','head-turn','stride','takeoff','landing','impact','sweep'];
export const SURFACES=['auto','floor','dust','snow','water','none'];
export const LETTERING=['selective','speech','silent','environment'];
const text=(v,n=550)=>typeof v==='string'?v.trim().slice(0,n):'';
const choice=(v,valid,fallback)=>valid.includes(v)?v:fallback;
const ACTORS=/\b(?:[A-Z][a-zA-Z'’-]{1,30})(?:\s+[A-Z][a-zA-Z'’-]{1,30}){0,2}(?=\s+(?:turned|looked|said|asked|ran|walked|jumped|leaped|blocked|struck|raised|lowered|fell|stood|nodded|smiled|held|handed|caught|moved|arrived|opened|closed|replied|whispered|stopped|stepped|drew|cut|slashed|lifted|grabbed|watched)\b)/g;
const EXCLUDE=/^(The|He|She|They|It|This|That|Someone|Everyone|Nobody|Something|A|An|His|Her|Then|When|After|Before|Suddenly)$/i;
const quotes=s=>[...String(s||'').matchAll(/“([^”]+)”|"([^"\n]+)"|(?<![\p{L}\p{N}])‘(.+?)’(?![\p{L}\p{N}])/gu)].map(m=>text(m[1]||m[2]||m[3],700)).filter(Boolean);
export function normalizeDrawingNote(v={},paragraph=0){
 const source=typeof v==='object'&&v?v:{};
 return {paragraph:Math.max(0,Math.min(999999,Math.round(paragraph)||0)),scene:text(source.scene,180),cast:Array.isArray(source.cast)?source.cast.map(x=>text(x,80)).filter(Boolean).slice(0,8):text(source.cast,320).split(/[,;]/).map(x=>x.trim()).filter(Boolean).slice(0,8),camera:choice(source.camera,CAMERAS,'auto'),action:text(source.action),gesture:text(source.gesture),expression:text(source.expression,200),environment:text(source.environment),aftermath:text(source.aftermath),lettering:choice(source.lettering,LETTERING,'selective'),motion:choice(source.motion,MOTIONS,'none'),surface:choice(source.surface,SURFACES,'auto'),strength:Math.round(Math.max(1,Math.min(3,+source.strength||2)))};
}
export function manuscriptSignature(spans){
 let h=2166136261;for(const s of spans){const str=String(s.paragraph)+':'+String(s.text)+'\u0000';for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}}return 'fnv32-'+(h>>>0).toString(16).padStart(8,'0')+'-'+spans.length
}
const environmentRules=[
 [/\b(snow|snowfall|snowy|ice|icy|frost|blizzard)\b/i,'snow','Snow and disturbed powder around footprints; preserve the visible cold setting.'],
 [/\b(water|rain|puddle|river|ocean|flood|wet|splash|wave)\b/i,'water','Ripples, droplets or reflected light only where the action contacts water.'],
 [/\b(sand|dust|dirt|desert|gravel|rubble|ash|soil|earth)\b/i,'dust','Small displaced grit or dust at the actual contact point.'],
 [/\b(street|floor|hall|room|courtyard|road|stairs|roof|bridge)\b/i,'floor','Keep the ground plane consistent and show the contact or landing spot.']
];
function directionFor(span,near){
 const s=String(span.text||''),q=quotes(s),actors=[...new Set([...s.matchAll(ACTORS)].map(m=>m[0]).filter(x=>!EXCLUDE.test(x)))].slice(0,8);
 const env=environmentRules.find(([re])=>re.test(s))||environmentRules.find(([re])=>re.test(near||''));
 let motion='none',camera='auto',gesture='',aftermath='',scene='',expression='',action=text(s.replace(/^#{1,6}\s+/gm,''),430),lettering=q.length?'speech':'selective';
 if(/^\s*#{1,6}\s+/.test(s)){camera='wide';scene='Chapter / scene heading';}
 else if(/\b(turned (?:his|her|their|the) head|looked back|glanced (?:back|over|left|right)|head turned|looked over (?:his|her) shoulder)\b/i.test(s)){motion='head-turn';camera='close';gesture='Show the eyes and face rotating toward the new focus, not a disconnected neck.';aftermath='A small curved movement mark near the head; leave the face readable.';lettering=q.length?'speech':'silent'}
 else if(/\b(jumped|leapt|leaped|sprang|vaulted|launched (?:himself|herself)|pushed off|shot upward)\b/i.test(s)){motion='takeoff';camera='wide';gesture='Show bent hips and knees at push-off or a clear airborne arc.';aftermath=env?env[2]:'Use a small displaced contact trace at takeoff; avoid random effects.';lettering=q.length?'speech':'silent'}
 else if(/\b(landed|came down|hit the ground|feet touched|dropped onto)\b/i.test(s)){motion='landing';camera='wide';gesture='Feet or knees meet the ground and body weight settles.';aftermath=env?env[2]:'Show the contact point and a short impact trace.';lettering=q.length?'speech':'silent'}
 else if(/\b(blocked|deflected|parried|struck|punched|collided|slammed|crashed|shattered|hit)\b/i.test(s)){motion='impact';camera='medium';gesture='Frame both the force and its target when the source identifies them; emphasize the contact point.';aftermath='A small impact mark, recoil or affected material at the contact; no explanatory text.';lettering=q.length?'speech':'silent'}
 else if(/\b(cut|slashed|swung|swept|sword moved|blade moved)\b/i.test(s)){motion='sweep';camera='medium';gesture='Connect the arm, shoulder and grip; follow the blade or object path where present.';aftermath='Show the visible affected object or surface, not just a floating arc.';lettering=q.length?'speech':'silent'}
 else if(/\b(walked|ran|rushed|stepped|sprinted|walks|runs|approached)\b/i.test(s)){motion='stride';camera='wide';gesture='Alternate stride, planted or lifting feet, slight torso movement.';aftermath=env?env[2]:'Small movement marks at the feet only where needed.';lettering=q.length?'speech':'silent'}
 else if(/\b(handed|passed|gave|received|carried|cradled|held (?:the|a) baby|took (?:the|a) child|caught (?:the|a))\b/i.test(s)){camera='medium';gesture='Use supported hands and shared grip; align the people and object at the contact point.';aftermath='Show the object or person securely held after the exchange.';lettering=q.length?'speech':'silent'}
 else if(q.length){camera='medium';gesture='Show the speaker and the other character listening if present.';expression=/\b(shouted|yelled|angry)\b/i.test(s)?'Raised voice':/\b(whisper|fear|worried)\b/i.test(s)?'Quiet or worried':'Natural speaking and listening';aftermath='Keep speech bubbles concise, attached to the actual speaker.'}
 else if(/\b(screen|sign|poster|writing|notice|message|status window|alarm)\b/i.test(s)){camera='detail';lettering='environment';gesture='Frame the actual object or readable display, without adding an invented person.'}
 else if(/\b(smiled|frowned|gasped|winced|nodded|stared|blinked|eyes widened|looked down|looked up)\b/i.test(s)){camera='close';expression=/smil/.test(s)?'Small, natural smile':/gasp|widen/.test(s)?'Surprise':'Subtle expression';gesture='Let the eyes, brows and mouth carry the reaction.';lettering='silent'}
 else if(/\b(city|landscape|street|mountain|sky|horizon|castle|forest|village|field|lake|building)\b/i.test(s)){camera='wide';gesture='Establish the named place before tighter shots.'}
 return normalizeDrawingNote({scene,cast:actors,camera,action,gesture,expression,environment:env?.[2]||'Keep the established setting, light direction and depth consistent.',aftermath,lettering,motion,surface:env?.[1]||'auto',strength:2},span.paragraph)
}
export function buildDrawingNotes(spans){
 return {schema:1,format:'olorh-drawing-notes-v1',signature:manuscriptSignature(spans),notes:spans.map((s,i)=>directionFor(s,spans.slice(Math.max(0,i-2),i).map(p=>p.text).join(' ')))}
}
export function validateDrawingNotes(data,spans){
 if(data?.format!=='olorh-drawing-notes-v1'||data.schema!==1||data.signature!==manuscriptSignature(spans)||!Array.isArray(data.notes)||data.notes.length>spans.length)throw Error('Drawing notes do not match the current manuscript. Generate new notes or restore the matching source.');
 const by=new Map(data.notes.filter(x=>x&&Number.isInteger(x.paragraph)).map(x=>[x.paragraph,x]));return {...buildDrawingNotes(spans),notes:spans.map(s=>by.has(s.paragraph)?normalizeDrawingNote(by.get(s.paragraph),s.paragraph):directionFor(s,''))}
}
const poseByMotion={'head-turn':'standing','stride':'walking','takeoff':'jump','landing':'crouched','impact':'combat','sweep':'combat'};
export function applyDrawingDirection(panel,raw,{presentation=false,preservePose=false,readingText}={}){
 const note=normalizeDrawingNote(raw,panel.sourceAnchor||0),source=String(readingText??panel.sourceText??''),hasQuote=quotes(source).length;
 const result={...panel,drawingDirection:note,...(note.motion!=='none'||raw?.motion==='none'?{motionDirection:{effect:note.motion,surface:note.surface,actor:0,side:'auto',strength:note.strength}}:{}),layers:panel.layers.map(l=>({...l}))};
 // Preserve paired/scene-specific posing. Only reframe a single generic figurative shot.
 const actors=result.layers.filter(l=>l.type==='character');
 if(!preservePose&&actors.length===1&&!panel.storyScene){
  const a=actors[0],p=poseByMotion[note.motion],H=panel.height||620;
  if(p&&['stride','takeoff','landing','sweep','impact'].includes(note.motion)&&['standing','walking','running','combat','jump','crouched'].includes(a.pose))a.pose=note.motion==='stride'&&/\b(ran|running|sprinted|rushed)\b/i.test(source)?'running':p;
  if(note.motion==='head-turn'&&!/\b(back-facing|back view)\b/i.test(note.gesture))a.headYaw=/\b(left)\b/i.test(source)?-45:45;
  if(note.camera==='wide'&&!['full'].includes(a.shot)){a.shot='full';a.scale=.67;a.x=360;a.y=H*.68}
  else if(note.camera==='close'&&!['full','close-up'].includes(a.shot)){a.shot='close-up';a.scale=.94;a.x=360;a.y=H*.68}
 }
 // Actual generated speech remains. When new text includes dialogue, replace old
 // caption speech with the exact quotes, without fabricating a new speaker.
 if(presentation||raw?.lettering){
  const bubbles=result.layers.filter(l=>l.type==='bubble');
  const keep=result.layers.filter(l=>l.type!=='bubble');
  if(note.lettering==='silent'&&!hasQuote&&!bubbles.some(l=>l.kind!=='caption'))result.layers=keep;
  else if(hasQuote&&(note.lettering==='speech'||note.lettering==='silent'||presentation)){
   const qs=quotes(source),speech=bubbles.filter(l=>l.kind!=='caption');
   const bases=speech.length?speech:bubbles;
   // Only attach a pointer when the existing staged bubble identifies it.
   qs.slice(0,4).forEach((q,i)=>{const base=bases[i]||bases[0];if(!base)return;const rows=Math.min(5,Math.max(1,Math.ceil(q.length/34))),h=rows*20+52,x=Math.max(180,Math.min(540,+base.x||360)),y=Math.min((panel.height||620)*.65,40+h/2+i*(h+13));keep.push({...base,id:base.id+'-dir-'+i,text:q,kind:/!$/.test(q)?'shout':'speech',tail:speech[i]?.tail||'none',x,y,width:Math.min(630,Math.max(275,q.length*9+75)),font:22})});
   if(!qs.length)keep.push(...speech);result.layers=keep;
  }else if(note.lettering==='environment'&&result.layers.some(l=>l.type==='text'&&l.kind==='caption'))result.layers=keep;
  else if(presentation&&readingText!==undefined){
   const captions=bubbles.filter(l=>l.kind==='caption');if(captions.length){const c=captions[0];result.layers=[...keep,...bubbles.filter(l=>l.kind!=='caption'),{...c,text:source.length>150?source.slice(0,145).replace(/\s+\S*$/,'')+'…':source}].filter(l=>l.type!=='bubble'||l.text?.trim())}
  }
 }
 return result;
}
