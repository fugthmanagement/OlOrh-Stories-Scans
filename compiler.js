import{applyDrawingDirection,buildDrawingNotes,validateDrawingNotes}from './drawing-notes.js?v=1.17';
import{inferInteraction,pairedActors}from"./pose-choreography.js?v=1.17";
/**
 * OlOrh reusable manuscript-to-editable-vertical-storyboard compiler.
 * No external services, hardcoded chapter count, copyrighted references or generated plot.
 * A prior storyboard may provide art direction. An arbitrary newly imported chapter works without one.
 * All prose spans refer to UTF-16 offsets in the exact project.novel string.
 */
const W=720, MIN_PANEL=540, MAX_PANEL=1000;
const ERAS=["ancient","medieval","renaissance","victorian","modern","futuristic","fantasy"];
const GENRES=["action","adventure","fantasy","urban fantasy","science fiction","historical","romance","slice of life","mystery","horror","school","drama","system","hunter","apocalypse","worldbuilding"];
const TOKENS=/[A-Za-zÀ-ÖØ-öø-ÿ]+(?:[-’'][A-Za-zÀ-ÖØ-öø-ÿ]+)*/g;
const clone=x=>JSON.parse(JSON.stringify(x));
const limit=(v,min,max,fallback=min)=>Number.isFinite(+v)?Math.min(max,Math.max(min,+v)):fallback;
const cleanMarkup=s=>String(s??"").replace(/^#{1,6}\s+/gm,"").replace(/\*\*|__|(?<=\s)\*|\*(?=\s)/g,"").trim();
const slug=s=>String(s??"manuscript").toLowerCase().replace(/[^a-z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,65)||"manuscript";
const words=s=>String(s||"").match(TOKENS)||[];
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const id=(...a)=>a.map(x=>String(x)).join("-");
const eraOf=(x)=>{const t=String(x||"").toLowerCase();return ERAS.includes(t)?t:/space|starship|cyber|futur|sci.fi|robot/.test(t)?"futuristic":/ancient|roman|egypt|greek|antiqu/.test(t)?"ancient":/middle age|medieval|knight|castle/.test(t)?"medieval":/renaissance/.test(t)?"renaissance":/victorian|industrial/.test(t)?"victorian":/magic|fantasy|myth/.test(t)?"fantasy":"modern"};
const genresOf=(x)=>{const a=Array.isArray(x)?x:typeof x==="string"?x.split(/[,;/]/):[];return [...new Set(a.map(t=>t.trim()).filter(Boolean))].slice(0,12)};
const category=(g)=>{const s=g.map(x=>x.toLowerCase()).join(" ");return /hunter|system|action|combat/.test(s)?"Action & adventure":/science|sci-fi|cyber|space/.test(s)?"Science fiction":/romanc|slice of life|school/.test(s)?"Life & relationships":/mystery|horror|thriller/.test(s)?"Mystery & suspense":/history|historic/.test(s)?"Historical":/fantasy|apocalypse/.test(s)?"Fantasy & worlds":"Original fiction"};
export const compilerTaxonomy={eras:ERAS,genres:GENRES,categories:["Action & adventure","Science fiction","Life & relationships","Mystery & suspense","Historical","Fantasy & worlds","Original fiction"]};
function sourceValue(input){if(Array.isArray(input.content))return input.content.map(x=>typeof x==="string"?x:typeof x?.text==="string"?x.text:null).filter(x=>x!==null).join("\n\n");if(typeof input.content==="string")return input.content;if(typeof input.novel==="string")return input.novel;if(typeof input.text==="string")return input.text;throw Error("Import a chapter with text, content, or a paragraph array.");}
/** Plain text preserves source verbatim; JSON objects/arrays are accepted without evaluation. */
export function parseManuscript(raw,meta={}){
 let parsed=raw;if(typeof raw==="string"&&/^\s*[\[{]/.test(raw)){try{const p=JSON.parse(raw);if(Array.isArray(p))parsed={content:p};else if(p&&typeof p==="object"&&(p.content!=null||p.novel!=null||p.text!=null))parsed=p}catch{}}
 if(typeof parsed==="string")parsed={content:parsed};if(Array.isArray(parsed))parsed={content:parsed};
 if(!parsed||typeof parsed!=="object")throw Error("Choose a valid chapter manuscript.");
 const src={...parsed,...Object.fromEntries(Object.entries(meta).filter(([,v])=>v!==undefined&&v!==null&&v!==""))};
 const novel=sourceValue(src);if(!novel.trim())throw Error("The imported chapter is empty.");if(novel.length>500000)throw Error("Split manuscripts larger than 500,000 characters into chapters.");
 const heading=novel.match(/^\s*#{1,3}\s+([^\n\r]+)/m)?.[1]?.trim();
 const chapter=Number.isFinite(+src.chapter)&&+src.chapter>0?+src.chapter:1;
 const title=String(src.title||heading||"Untitled chapter").slice(0,150);
 const storyTitle=String(src.storyTitle||src.story_title||src.series||src.story||"My original story").slice(0,150);
 const genre=genresOf(src.genre||src.genres||["Fantasy"]);const era=eraOf(src.era||genre.join(" "));
 return {...src,chapter,title,storyTitle,story:slug(src.story||storyTitle),genre,era,novel,category:category(genre),content:src.content};
}
function paragraphSpans(parsed){
 const novel=parsed.novel;const chunks=[];
 if(Array.isArray(parsed.content)){
  let pos=0;
  for(const raw of parsed.content){const t=typeof raw==="string"?raw:typeof raw?.text==="string"?raw.text:null;if(t===null)continue;
   // Array inputs are canonicalized by sourceValue; preserve author paragraph boundaries even with embedded newline.
   const idx=chunks.length;chunks.push({paragraph:idx,start:pos,end:pos+t.length,text:t});pos+=t.length+2;
  }
 }else{
  // Split only structural paragraph breaks; never modify the source string.
  const re=/\r?\n[ \t]*\r?\n(?:[ \t]*\r?\n)*/g;let last=0,m;
  while((m=re.exec(novel))){const t=novel.slice(last,m.index);if(t.trim())chunks.push({paragraph:chunks.length,start:last,end:m.index,text:t});last=re.lastIndex}
  const t=novel.slice(last);if(t.trim())chunks.push({paragraph:chunks.length,start:last,end:novel.length,text:t});
  // Single-line imported scripts often use one line for each speaker. Treat explicit lines as source paragraphs.
  if(chunks.length===1&&/\r?\n/.test(chunks[0].text)&&/^[\p{Lu}][\p{L}\-’' ]{1,40}:\s+/mu.test(novel)){
    chunks.length=0;let at=0;for(const ln of novel.split(/(?<=\n)/)){if(ln.trim())chunks.push({paragraph:chunks.length,start:at,end:at+ln.length,text:ln});at+=ln.length}
  }
 }
 return chunks.filter(x=>x.text.trim());
}
export function inspectManuscript(raw,meta={}){const p=parseManuscript(raw,meta), spans=paragraphSpans(p);return {story:p.story,storyTitle:p.storyTitle,title:p.title,chapter:p.chapter,genre:p.genre,era:p.era,category:p.category,novel:p.novel,paragraphs:spans,wordCount:words(p.novel).length};}
function chunksOf(s,max=250){
 // Use punctuation and clauses to keep each displayed narration panel legible.
 // Every character remains in exactly one primary source span.
 if(s.text.length<=max)return[s];
 const t=s.text, cuts=[0];let start=0;
 while(t.length-start>max){
   const segment=t.slice(start,start+max+1);let end=0;
   for(const re of [/[.!?。！？][”’"']?(?:\s+|$)/g,/[;:](?:\s+|$)/g,/[,—](?:\s+|$)/g,/\s+/g]){
     let m;while((m=re.exec(segment)))if(m.index+m[0].length>=Math.min(90,max*.42))end=Math.max(end,m.index+m[0].length);
     if(end>=Math.min(90,max*.42))break;
   }
   if(end<1)end=max;start+=end;cuts.push(start);
 }
 cuts.push(t.length);return cuts.slice(0,-1).map((a,i)=>({...s,start:s.start+a,end:s.start+cuts[i+1],text:t.slice(a,cuts[i+1])}));
}
// Scene classification is deterministic and based on source verbs, objects, locations, and historical wording.
const SCENES=[
 {re:/\b(clinic|hospital|medic|nurse|medical|healer|patient|wound|treatment|surgery)\b/i,bg:"hospital",motif:"clinic",label:"Clinical / rescue location",tint:"#739994"},
 {re:/\b(drowned city|upside.down|underwater|flooded ceiling|black water|drowned|rain fell upward)\b/i,bg:"void",motif:"drowned-city",label:"Inverted watery environment",tint:"#294b65"},
 {re:/\b(conference|council|meeting|boardroom|operations room|executive|summit|conference room)\b/i,bg:"office",motif:"conference",label:"Meeting / operations room",tint:"#6a8191"},
 {re:/\b(gate signal|radar|alarm|warning|emergency signal|sensor|monitoring chamber|screen.*red)\b/i,bg:"office",motif:"alarm",label:"Alert / monitoring area",tint:"#694958"},
 {re:/\b(queen.class|banshee queen|queen’s|queen's|queen screamed|bone wings)\b/i,bg:"void",motif:"queen",label:"Fantasy antagonist / confrontation",tint:"#39475f"},
 {re:/\b(black thread|threads|ownership|puppet|civilians suspended|bubbles burst)\b/i,bg:"void",motif:"threads",label:"Fantasy connection / captive scene",tint:"#344966"},
 {re:/\b(gate|portal|rift|door in the sky|opening in the sky|dungeon)\b/i,bg:"void",motif:"gate",label:"Otherworld threshold",tint:"#354a70"},
 {re:/\b(ruin|ash|broken street|collapsed|rubble|burning city|deserted|disaster|evacuation)\b/i,bg:"street",motif:"ruins",label:"Damaged city / recovery",tint:"#79666a"},
 {re:/\b(monster|creature|giant|beast|demon|troll|goblin)\b/i,bg:"void",motif:"monster",label:"Fantasy creatures",tint:"#3a5361"},
 {re:/\b(sword|blade|aura|duel|combat|slashed|strike|cut once)\b/i,bg:"speed",motif:"sword-aura",label:"Stylized fantasy action",tint:"#405d79"},
 {re:/\b(memorial|graves|mourning|buried|names on walls|remembered the dead)\b/i,bg:"garden",motif:"memorial",label:"Memorial / aftermath",tint:"#76706c"},
 {re:/\b(status window|interface|system response|screen|tablet|device|holographic|projection|alert)\b/i,bg:"office",motif:"status",label:"Interface / display",tint:"#4d566f"},
 {re:/\b(phone|call|message|texted|packet)\b/i,bg:"room",motif:"phone",label:"Phone / communication",tint:"#716779"},
 {re:/\b(news|broadcast|reporter|advertisement|billboard|television|camera)\b/i,bg:"city",motif:"news",label:"Media / public view",tint:"#697e91"},
 {re:/\b(book|archive|library|reading|shelves|scholar)\b/i,bg:"library",motif:"none",label:"Library / archive",tint:"#887866"},
 {re:/\b(international|world map|country|continent|treaty)\b/i,bg:"office",motif:"map",label:"World context / map",tint:"#63798d"},
 {re:/\b(school|class|teacher|student|academy)\b/i,bg:"school",motif:"none",label:"School / academy",tint:"#8ea3a2"},
 {re:/\b(castle|court|throne|palace|royal hall)\b/i,bg:"palace",motif:"crown",label:"Court / palace",tint:"#67506f"},
 {re:/\b(spacecraft|starship|space station|cockpit|airlock|spaceship)\b/i,bg:"spaceship",motif:"none",label:"Future expedition",tint:"#3e6d84"},
 {re:/\b(tavern|inn|alehouse)\b/i,bg:"tavern",motif:"none",label:"Tavern / social room",tint:"#99765f"},
 {re:/\b(temple|shrine|altar|monastery)\b/i,bg:"temple",motif:"none",label:"Temple / shrine",tint:"#b09d81"},
 {re:/\b(forest|mountain|ridge|valley|cliff|countryside)\b/i,bg:"mountains",motif:"none",label:"Open landscape",tint:"#768d8c"},
 {re:/\b(garden|park|flowers|courtyard)\b/i,bg:"garden",motif:"none",label:"Garden / outdoors",tint:"#779e80"},
 {re:/\b(village|farm|farmer|hut)\b/i,bg:"village",motif:"none",label:"Village / settlement",tint:"#a08b73"},
 {re:/\b(street|crosswalk|city|harbor|road|station|traffic|building|shops|town)\b/i,bg:"street",motif:"none",label:"Urban street",tint:"#7795a6"},
 {re:/\b(home|room|doorway|kitchen|bedroom|house|apartment|table|window|shelter)\b/i,bg:"room",motif:"none",label:"Interior",tint:"#85747f"},
];
const fallbackScene=era=>({bg:["ancient","medieval","renaissance"].includes(era)?"village":era==="futuristic"?"city":era==="fantasy"?"mountains":"street",motif:"none",label:"Establishing location",tint:"#7a8695"});
const stage=(text,era,prev)=>{
 // A castle gate, garden gate or ordinary doorway is not automatically a supernatural portal.
 if(/\b(?:castle|city|fortress|palace|garden|courtyard|wooden|iron) gate\b/i.test(text))return {bg:era==="medieval"||era==="fantasy"?"castle":"street",motif:"none",label:"Physical gateway / entrance",tint:"#778491"};
 if(/\bgate\b/i.test(text)&&!/\b(dungeon|rift|portal|signal|magical|mana|aura|system|sky|classification|opening in the air|monster|shimmered|shimmering|luminous|glowing|alarm)\b/i.test(text)&&["ancient","medieval","renaissance","victorian"].includes(era)){return prev?.bg==="castle"?prev:{bg:"castle",motif:"none",label:"Physical gateway / entrance",tint:"#778491"}}
 return SCENES.find(s=>s.re.test(text))||prev||fallbackScene(era)
};
const mood=t=>/\b(cry|cried|tears|sad|lost|death|died|grief|tired|mourn|bleed)\b/i.test(t)?"sad":/\b(scream|shouted|shocked|stared|alarmed|surprised|pale|froze)\b/i.test(t)?"shock":/\b(angry|glare|frown|furious|sharpened|argue)\b/i.test(t)?"angry":/\b(smile|grin|laugh|joke|chuckle)\b/i.test(t)?"smile":"calm";
const poseOf=t=>/\b(run|ran|running|rushed|hurried|dash)\b/i.test(t)?"running":/\b(walk|walked|stepped|crossed|arrived|left|departed)\b/i.test(t)?"walking":/\b(drew|lunged|fought|slashed|blade|cut|sword|struck)\b/i.test(t)?"combat":/\b(kneel|knelt|crouched|bowed)\b/i.test(t)?"kneel":/\b(sat|seated|chair|leaned back)\b/i.test(t)?"seated":/\b(read|opened.*book|tablet|studied|examined|screen)\b/i.test(t)?"reading":/\b(pointed|gestured|tapped)\b/i.test(t)?"pointing":/\b(reached|held|grasped|clutched|hand|lifted|picked up|carried|opened|closed)\b/i.test(t)?"reach":/\b(thought|remembered|wondered|considered|paused)\b/i.test(t)?"thinking":"standing";
const quoteRe=/“([^”]+)”|‘([^’]+)’|"([^"\n]+)"/g;
const nameRe=/\b([A-Z][\p{L}’'-]+(?: [A-Z][\p{L}’'-]+){0,2})\s+(?:said|asked|answered|whispered|shouted|muttered|replied|spoke|called|continued)\b/gu;
const scriptSpeaker=/^([\p{Lu}][\p{L}’'\- ]{1,45}):\s+/u;
const pronouns=new Set(["The","He","She","They","Someone","Everyone","No One","Then","I","We","You","A","An","It"]);
function legalName(s){return typeof s==="string"&&s.length<65&&!pronouns.has(s)&&!/^The\s+[a-z]/i.test(s)}
function directSpeaker(t,known){
 const script=t.match(scriptSpeaker)?.[1];if(legalName(script))return script.trim();
 for(const hit of t.matchAll(nameRe))if(legalName(hit[1]))return hit[1];
 const after=t.match(/[”’"]\s*[,—-]?\s*([A-Z][\p{L}’'-]+(?: [A-Z][\p{L}’'-]+){0,2})\s+(?:said|asked|answered|whispered|shouted|muttered|replied|spoke)\b/u)?.[1];if(legalName(after))return after;
 const ranked=known.filter(n=>t.includes(n));return ranked[0]||null;
}
function characterFound(t,known){return known.filter(n=>new RegExp("\\b"+n.replace(/[.*+?^$${}()|[\]\\]/g,"\\$&")+"\\b","i").test(t))}
function figureDefaults(name,era,seed,context=""){
 // Appearance is explicitly a provisional creative blueprint, not inferred ethnicity, sex or race.
 const face=["soft","angular","square","slender","round"][seed%5], hair=["swept","short","ponytail","braids","bob"][seed%5];
 const cloth=era==="futuristic"?"space-suit":era==="ancient"?"roman":era==="medieval"?"medieval-tunic":era==="victorian"?"victorian-coat":era==="renaissance"?"renaissance-doublet":era==="fantasy"?"robe":/school|student/i.test(context)?"school":/meeting|officer|business/i.test(context)?"suit":"casual";
 const colors=["#566d83","#796674","#516b61","#9a8068","#666c91"];
 return {name,skin:"#b98970",hair:"#302732",hairStyle:hair,eyes:"#65584f",outfit:colors[seed%colors.length],accent:"#d2bdad",faceShape:face,outfitStyle:cloth,propStyle:"none",era,genre:"auto",role:"Provisional original character design",ageGroup:/\b(child|boy|girl|young child|schoolboy)\b/i.test(name)?"child":"adult",bodyBuild:"athletic"};
}
function common(id,type,name,x,y,scale=1){return{id,type,name,x,y,scale,rotation:0,opacity:1,flip:false}}
function speechParts(t){
 const quotes=[...t.matchAll(quoteRe)];if(quotes.length){let before=t.replace(quoteRe,"").replace(/^\s*[,.;:—-]+|[,.;:—-]+\s*$/g,"").trim();return {dialogue:quotes.map(m=>m[1]||m[2]||m[3]).join("\n"),narration:before}}
 const sp=t.match(scriptSpeaker);if(sp)return {dialogue:t.slice(sp[0].length).trim(),narration:""};
 return {dialogue:"",narration:t}
}
function wrapLines(text,width,font){const max=Math.max(8,Math.floor((width-44)/(font*.55)));let lines=0;for(const t of String(text).split(/\r?\n/)){let n=0;for(const w of t.split(/\s+/).filter(Boolean)){if(n&&n+w.length+1>max){lines++;n=0}n+=w.length+1}lines++}return Math.max(1,lines)}
function makeBubble(pid,txt,kind,x,y,width,font,tail){return{...common(pid,"bubble",kind==="caption"?"Source narration":"Source dialogue",x,y),text:cleanMarkup(txt),kind,width,font,tail,color:kind==="caption"?"#f6eee4":"#ffffff",ink:"#24252e"}}
function bubbleLayout(pid,sourceText,speaker,H){
 const raw=cleanMarkup(sourceText);if(!raw)return[];
 const parts=speechParts(raw),font=raw.length>220?17:raw.length>120?19:22;let top=28,layers=[];
 function add(t,k,w,tail){if(!t.trim())return;const h=Math.max(65,wrapLines(t,w,font)*font*1.18+34),y=top+h/2;layers.push(makeBubble(id(pid,"bubble",layers.length),t,k,W/2,y,w,font,tail));top+=h+12}
 // Keep the exact source text attached to source spans; visible captions can remove presentation markup.
 if(parts.dialogue&&speaker&&parts.dialogue.length<260){add(parts.narration,"caption",650,"none");add(parts.dialogue,"speech",520,"center")}
 else add(raw,"caption",650,"none");
 return layers;
}
function imageOrFigure(pid,span,scene,ctx,kind="source"){
 const text=span.text, idx=span.paragraph, seed=hash(ctx.story+"|"+ctx.chapter+"|"+idx+"|"+span.start+"|"+kind), known=Object.keys(ctx.presets);
 const resolveName=n=>{if(!n)return null;if(ctx.presets[n])return n;const k=known.find(x=>x.split(/\s+/)[0].toLowerCase()===n.toLowerCase());return k||n};
 const sp=resolveName(directSpeaker(text,known)), quoted=Boolean(speechParts(text).dialogue), found=characterFound(text,known);
 if(!found.length){for(const n of known){const token=n.split(/\s+/)[0];if(token.length>2&&new RegExp("\\b"+token.replace(/[^\p{L}\p{N}’'-]/gu,"")+"\\b","i").test(text)){found.push(n);break}}}
 if(sp&&!found.includes(sp))found.unshift(sp);found.sort((a,b)=>{const ta=text.toLowerCase(),ia=ta.indexOf(a.toLowerCase()),ib=ta.indexOf(b.toLowerCase());return(ia<0?Infinity:ia)-(ib<0?Infinity:ib)});
 if(sp&&!ctx.presets[sp])ctx.presets[sp]=figureDefaults(sp,ctx.era,hash(sp),text);
 const matchActor=/\b(he|she|they|man|woman|child|boy|girl|student|teacher|officer|hunter|guard|doctor|medic|nurse|scientist|worker|traveler|traveller|villager|reporter|mother|father|friend|person|people|survivor)\b/i.test(text);
 if(!found.length&&matchActor&&ctx.lastActor&&/\b(he|she|they)\b/i.test(text))found.push(ctx.lastActor);
 if(!found.length&&matchActor&&!/\bpeople\b/i.test(text)){
  const role=text.match(/\b(doctor|medic|nurse|teacher|student|officer|hunter|guard|scientist|worker|traveler|traveller|villager|reporter|mother|father|child|boy|girl|survivor|woman|man|person)\b/i)?.[1]||"Unnamed figure";
  const label=role.charAt(0).toUpperCase()+role.slice(1);
  if(!ctx.presets[label])ctx.presets[label]=figureDefaults(label,ctx.era,hash(label),text);
  found.push(label)
 }
 if(found.length)ctx.lastActor=found[0];
 const interaction=inferInteraction(text),p=interaction?.pose||poseOf(text), emotion=mood(text), H=Math.max(MIN_PANEL,Math.min(MAX_PANEL,span.text.length>220?850:quoted?740:p==="running"||p==="combat"?770:620));
 let layers=[];
 const human=!/\b(skyline|distant landscape|empty road|world map|status window|screen flashed|gate signal|alarm went|memorial stone)\b/i.test(text)||sp;
 const detail=/\b(hand|hands|finger|fingers|grasp|clutch|hilt|shaking hands)\b/i.test(text)&&!quoted;
 if(interaction?.formation&&found.length){
  // Only place a second actor when the source explicitly names one or supplies a recipient role.
  const fromOther=interaction.direction==="receive",recipientText=text.split(fromOther?/\bfrom\b/i:/\bto\b/i).slice(1).join(" "),recipientKnown=known.find(n=>n!==found[0]&&new RegExp("\\b"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b","i").test(recipientText));
  const recipientRole=recipientText.match(/\b(medic|doctor|nurse|mother|father|guard|officer|friend|merchant|teacher|student|worker|man|woman|boy|girl|child|person)\b/i)?.[1];
  const recipientProper=recipientText.trim().match(/^(\p{Lu}[\p{L}’'-]{1,35}(?:\s+\p{Lu}[\p{L}’'-]{1,35}){0,2})\b/u)?.[1];
  let g=found[0],r=recipientKnown||(recipientRole?recipientRole[0].toUpperCase()+recipientRole.slice(1):null)||(recipientProper&&!/^(The|A|An|This|That|Him|Her|Them|Me)$/i.test(recipientProper)?recipientProper:null);
  if(r&&r!==g){
   if(!ctx.presets[r])ctx.presets[r]=figureDefaults(r,ctx.era,hash(r),recipientText);
   if(fromOther)[g,r]=[r,g];const pair=pairedActors(interaction.formation,{height:H,frame:interaction.frame,first:ctx.presets[g],second:ctx.presets[r]});layers.push(...pair.map((c,i)=>({...c,...common(id(pid,"pair",i),"character",c.name,c.x,c.y,c.scale)})))
  }
 }
 if(!layers.length&&detail&&found.length&&!interaction){const c=ctx.presets[found[0]];layers.push({...common(id(pid,"hand"),"hand","Hand detail",W/2,H*.70,2.6),skin:c.skin,sleeve:c.outfit,gesture:/grip|clutch|hilt/.test(text)?"grip":"open"})}
 else if(!layers.length&&human&&found.length){for (const [i,n] of found.slice(0,2).entries()){
   const c=ctx.presets[n],two=found.length>1,action=p==="running"||p==="walking"||p==="combat",shot=interaction?.pose?"waist":action?"full":quoted?["portrait","waist","close-up"][seed%3]:["waist","full","portrait"][seed%3],x=two?(i?490:230):W/2+((seed%3)-1)*48,y=H*.66,s=shot==="full"?.66:shot==="close-up"?.97:1.0;
   const yaw=two?(i?-45:45):[-45,0,45,-90][seed%4],exp=quoted&&n===sp&&emotion==="calm"?"talking":emotion;
   layers.push({...c,...common(id(pid,"char",i),"character",c.name,x,y,s),shot,pose:quoted&&p==="standing"?"speaking":p,expression:exp,headYaw:yaw,headPitch:/looked up|gazed up/i.test(text)?-18:/looked down/i.test(text)?18:0,bodyYaw:Math.round(yaw*.6),headRoll:0,eyeStyle:emotion==="sad"?"tearful":emotion==="shock"?"wide":"auto",mouthStyle:/split lip|bleeding lip/i.test(text)?"bleeding-lip":"auto",propSide:interaction?.prop?"hand":"hip",propStyle:interaction?.prop||(/sword|blade|hilt/i.test(text)?"sheathed-sword":/book|read/i.test(text)?"book":/phone/i.test(text)?"phone":/tablet/i.test(text)?"tablet":c.propStyle)})
 }}
 if(!layers.length){
   // Original environmental staging uses renderer scene and motif. A non-figurative shot is valid.
   // It is never treated as a fabricated character or extra narrative.
 }
 const bubbles=bubbleLayout(pid,text,sp,H);layers.push(...bubbles);
 return {id:pid,title:quoted?"Dialogue · "+(sp||"source voice"):p!=="standing"?"Action · "+p:"Scene · "+scene.label,background:scene.bg,motif:scene.motif,tint:scene.tint,height:H,styleProfile:ctx.styleProfile,layers,scene:scene.label,sourceAnchor:idx,sourceStart:span.start,sourceEnd:span.end,sourceText:span.text,sourceKind:kind}
}
function adaptPriorPanel(panel,pid,span,ctx,kind,primaryWhole){
 const p=clone(panel);p.id=pid;p.sourceAnchor=span.paragraph;p.sourceStart=span.start;p.sourceEnd=span.end;p.sourceText=span.text;p.sourceKind=kind;p.styleProfile=ctx.styleProfile;p.height=limit(p.height,MIN_PANEL,MAX_PANEL,650);
 p.layers=(p.layers||[]).map((l,i)=>({...l,id:id(pid,"layer",i),...(l.type==="character"?{ageGroup:/· 2014|Schoolboy|Child|Armored boy/i.test(l.name)?(/Cheon/i.test(l.name)?"teen":"child"):(l.ageGroup||"adult"),styleProfile:ctx.styleProfile}: {})}));
 if(kind==="source"&&!primaryWhole){
  const speech=p.layers.find(l=>l.type==="character"&&l.expression==="talking")?.name;
  p.layers=p.layers.filter(l=>l.type!=="bubble"&&l.type!=="text");p.layers.push(...bubbleLayout(pid,span.text,speech,p.height));
 }
 return p
}
function sourceMap(artDirection){const map=new Map();if(!artDirection?.pages)return map;for(const page of artDirection.pages){const pa=page.source?.paragraph;if(!Number.isInteger(pa))continue;const rows=map.get(pa)||[];for(const panel of page.panels||[])rows.push({panel,kind:page.source?.kind||"source passage",sourceText:page.source?.text});map.set(pa,rows)}return map}
function meaningCutaway(span,ctx,primary,where){
 const text=span.text, clauses=text.match(/\b(?:then|and|while|before|after)\b/gi)||[];
 if(text.length<110||clauses.length<2||!/(walked|reached|turned|stepped|ran|looked|opened|closed|picked|held|drew|pointed|lifted|fell|stared|appeared|watched|saw|entered|arrived|collapsed|shattered|flashed|crossed)\b/i.test(text))return null;
 // Only an additional silent reaction or explicit object insert from the same source, never new story text.
 const focus=text.match(/\b(?:hand|hilt|book|phone|door|screen|window|gate|looked|stared|turned|stepped|ran|walked|fell|shattered|flashed|opened|closed)\b/i)?.[0];if(!focus)return null;
 const actor=primary.layers?.find(l=>l.type==="character");
 const pid=id(ctx.story,ctx.chapter,"span",span.paragraph,span.start,"cutaway",where),h=560;
 let layers=[],sc={background:primary.background,motif:primary.motif,tint:primary.tint};
 if(/hand|hilt/i.test(focus)&&actor){layers=[{...common(id(pid,"hand"),"hand","Source-linked hand detail",360,340,2.8),skin:actor.skin,sleeve:actor.outfit,gesture:"grip"}]}
 else if(actor&&/looked|stared|turned|stepped|ran|walked|fell/i.test(focus)){layers=[{...clone(actor),id:id(pid,"char"),x:360,y:340,shot:/stepped|ran|walked|fell/i.test(focus)?"full":"close-up",scale:/stepped|ran|walked|fell/i.test(focus)?.77:1.12,headYaw:/looked|stared/i.test(focus)?-45:45,bodyYaw:25,pose:/ran/i.test(focus)?"running":/stepped|walked/i.test(focus)?"walking":"standing"}]}
 else if(/phone/i.test(focus))sc={...sc,motif:"phone"}
 else if(/screen|flashed/i.test(focus))sc={...sc,motif:"status"}
 else if(/gate/i.test(focus))sc={...sc,motif:"gate"}
 else if(/book/i.test(focus))sc={...sc,background:"library"}
 else if(/door|window|opened|closed/i.test(focus))sc={...sc,background:"room"}
 else return null;
 // Avoid empty generic repeats when no meaningful motif or object can render the focus.
 if(!layers.length&&sc.motif===primary.motif&&sc.background===primary.background)return null;
 return {id:pid,title:"Silent cutaway · "+focus,background:sc.background,motif:sc.motif,tint:sc.tint,height:h,styleProfile:ctx.styleProfile,layers,scene:primary.scene,sourceAnchor:span.paragraph,sourceStart:span.start,sourceEnd:span.end,sourceText:span.text,sourceKind:"source-linked silent cutaway",cameraNote:"A distinct visual insert based on the explicitly stated "+focus+"; no additional prose or dialogue."}
}
function buildOutlines(parsed,panels){
 const outline=[];for(const p of panels){let key=p.scene||p.title;let last=outline.at(-1);if(!last||last.label!==key)outline.push(last={label:key,firstParagraph:p.sourceAnchor,lastParagraph:p.sourceAnchor,panelCount:0});last.lastParagraph=p.sourceAnchor;last.panelCount++}
 return {story:{id:parsed.story,title:parsed.storyTitle,category:parsed.category,genres:parsed.genre,era:parsed.era},chapter:{chapter:parsed.chapter,title:parsed.title,arc:parsed.arc||1,overview:parsed.summary||"",scenes:outline},method:"Extracted scene boundaries from source spans and supplied prior art direction; not a generated plot summary."}
}
function planPages(panels,ctx,minimum,maximum,gap){
 if(!panels.length)throw Error("No manuscript beats found.");
 // Balanced groups avoid a short leftover page or padding. A genuinely short chapter is reported honestly.
 const count=panels.length<minimum?1:Math.max(Math.ceil(panels.length/maximum),Math.floor(panels.length/minimum));
 const per=Math.floor(panels.length/count),extra=panels.length%count;let at=0;const pages=[];
 for(let i=0;i<count;i++){
  const n=per+(i<extra?1:0),group=panels.slice(at,at+n);at+=n;
  if(group.length>maximum)throw Error("Page grouping exceeds configured panel maximum.");
  const src=group.flatMap(p=>p.sourceKind==="source passage"?[{paragraph:p.sourceAnchor,start:p.sourceStart,end:p.sourceEnd,text:p.sourceText,kind:p.sourceKind}]:[]);
  const refs=group.map(p=>({paragraph:p.sourceAnchor,start:p.sourceStart,end:p.sourceEnd,kind:p.sourceKind}));
  const height=group.reduce((s,p)=>s+p.height,0)+gap*(group.length+1);
  pages.push({id:id(ctx.story,ctx.chapter,"long",i+1),title:"Page "+(i+1)+" · "+(group[0].scene||"Storyboard"),gap,panels:group,pixelHeight:height,source:{chapter:ctx.chapter,paragraph:group[0].sourceAnchor,text:src.map(s=>s.text).join("\n"),kind:"multi-panel source page"},sourceSpans:src,sourceRefs:refs})
 }
 return pages
}
export function compileManuscript(input,opts={}){
 const parsed=parseManuscript(input,opts.metadata||{}),spans=paragraphSpans(parsed);
 const min=limit(opts.minPanels,2,6,3),max=limit(opts.maxPanels,min,8,6),gap=limit(opts.gap,8,70,24),partSize=limit(opts.partSize,1,60,30);
 const styleProfile=opts.styleProfile||parsed.styleProfile||"webtoon-color";
 const ctx={story:parsed.story,chapter:parsed.chapter,era:parsed.era,styleProfile,presets:{},lastActor:null};
 for(const preset of (opts.artDirection?.presets||parsed.presets||[]))if(preset?.name)ctx.presets[preset.name]=clone(preset);
 // Discover explicitly named on-page actors before the first panel, so a later speaking
 // passage establishes continuity for earlier physical actions without inventing extra people.
 const actorPattern=/\b([\p{Lu}][\p{L}’'-]+(?: [\p{Lu}][\p{L}’'-]+){0,2})\s+(?:opened|closed|held|walked|ran|stepped|watched|looked|stood|sat|picked|carried|entered|arrived|frowned|smiled|pointed|listened|turned|reached|moved|appeared|asked|said|answered|whispered|replied)\b/gu;
 const blocked=new Set(["The","A","An","It","He","She","They","Then","Nobody","Everyone","Someone","No One","The Moon","The Door","The Alarm","The Gate","The Screen","The Sun","The Sky","The Child","The Woman","The Man","World","Morning","Outside","Inside"]);
 const knownNames=Object.keys(ctx.presets);
 for(const sp of spans){let names=[directSpeaker(sp.text,knownNames),...Array.from(sp.text.matchAll(actorPattern),m=>m[1])];for(let n of names){if(!legalName(n)||blocked.has(n)||/^The\s/.test(n)||/^(In|At|On|By|After|Before|Then|When|While)\b/.test(n))continue;if(knownNames.some(k=>k===n||k.split(/\s+/)[0]===n))continue;if(!ctx.presets[n]&&Object.keys(ctx.presets).length<60)ctx.presets[n]=figureDefaults(n,ctx.era,hash(n),sp.text)}}
 const drawingNotes=opts.drawingNotes?validateDrawingNotes(opts.drawingNotes,spans):opts.visualScript===true?buildDrawingNotes(spans):null,directionByAnchor=new Map((drawingNotes?.notes||[]).map(n=>[n.paragraph,n]));
 const art=sourceMap(opts.artDirection),panels=[];let prevScene=null,cutaways=0,priorPanels=0,generatedPanels=0;
 for(const span of spans){
  const prior=(art.get(span.paragraph)||[]).filter(x=>x.sourceText===span.text),primary=prior.find(x=>x.kind!=="silent visual cutaway"&&!String(x.kind).includes("cutaway"));
  const segments=chunksOf(span,limit(opts.maxCaptionChars,120,500,250));let n=0;
  for(const seg of segments){
   const pid=id(parsed.story,parsed.chapter,"b",span.paragraph,n),sc=stage(seg.text,ctx.era,prevScene);prevScene=sc;
   let p;
   if(primary&&n===0){p=adaptPriorPanel(primary.panel,pid,seg,ctx,"source passage",segments.length===1);const a=p.layers.find(l=>l.type==="character");if(a?.name){ctx.lastActor=a.name;ctx.presets[a.name]??=clone(a)}priorPanels++}
   else {p=imageOrFigure(pid,seg,sc,ctx,"source passage");generatedPanels++}
   if(directionByAnchor.has(seg.paragraph))p=applyDrawingDirection(p,directionByAnchor.get(seg.paragraph),{preservePose:!!primary||!!inferInteraction(seg.text)});panels.push(p);n++;
   if(!prior.length&&opts.addMeaningfulCutaways!==false){const c=meaningCutaway(seg,ctx,p,n);if(c){panels.push(c);cutaways++}}
  }
  for(const q of prior.filter(x=>String(x.kind).includes("cutaway"))){
   const pid=id(parsed.story,parsed.chapter,"b",span.paragraph,"v",n++);
   panels.push(adaptPriorPanel(q.panel,pid,span,ctx,"source-linked silent cutaway",true));cutaways++;priorPanels++;
  }
 }
 const pages=planPages(panels,ctx,min,max,gap),outline=buildOutlines(parsed,panels);
 const project={version:1,compilerVersion:"1.3.0",id:id(parsed.story,parsed.chapter,"compiled"),story:parsed.story,storyTitle:parsed.storyTitle,chapter:parsed.chapter,arc:Number.isFinite(+parsed.arc)?+parsed.arc:1,arcTitle:typeof parsed.arc==="string"?parsed.arc:"",title:parsed.title,novel:parsed.novel,genre:parsed.genre,era:parsed.era,category:parsed.category,styleProfile,drawingNotesSignature:drawingNotes?.signature||"",source:parsed.source||{kind:"imported manuscript"},outline,presets:Object.values(ctx.presets).slice(0,60),pages};
 const parts=[];for(let i=0;i<pages.length;i+=partSize){const b=pages.slice(i,i+partSize);parts.push({...project,id:id(project.id,"part",Math.floor(i/partSize)+1),firstPage:i+1,lastPage:i+b.length,pageCount:b.length,panelCount:b.reduce((n,p)=>n+p.panels.length,0),totalPixelHeight:b.reduce((n,p)=>n+p.pixelHeight,0),pages:b,title:parsed.title+" · pages "+(i+1)+"–"+(i+b.length)})}
 const assertions=verifyCompilation(project,spans);
 return {project,parts,outline,diagnostics:{pageCount:pages.length,panelCount:panels.length,primaryPanelCount:panels.length-cutaways,cutawayCount:cutaways,sourceParagraphCount:spans.length,originalWordCount:words(parsed.novel).length,sourceTextCoverage:assertions.coverage,sourceSpanCount:assertions.spanCount,minPageHeight:Math.min(...pages.map(p=>p.pixelHeight)),maxPageHeight:Math.max(...pages.map(p=>p.pixelHeight)),totalPixelHeight:pages.reduce((n,p)=>n+p.pixelHeight,0),minPanelsPerPage:Math.min(...pages.map(p=>p.panels.length)),maxPanelsPerPage:Math.max(...pages.map(p=>p.panels.length)),shortChapter:panels.length<min,requestedMinimumPages:Number.isFinite(+opts.targetPages)?Math.max(1,Math.floor(+opts.targetPages)):null,targetMinimumMet:Number.isFinite(+opts.targetPages)?pages.length>=+opts.targetPages:null,priorPanels,generatedPanels,errors:assertions.errors,qualityNote:"Editable native vector storyboard, original illustrations and provisional character designs; no claim of hand-painted final art or arbitrary page inflation."}}
}
export function verifyCompilation(project,expected=paragraphSpans(parseManuscript({novel:project.novel,chapter:project.chapter,title:project.title,story:project.story}))){
 const errors=[],actual=project.pages.flatMap(p=>p.sourceSpans||[]);const byPara=new Map();
 for(const p of actual){if(project.novel.slice(p.start,p.end)!==p.text)errors.push("Mismatched source text at paragraph "+p.paragraph);const a=byPara.get(p.paragraph)||[];a.push(p);byPara.set(p.paragraph,a)}
 let chars=0,covered=0;for(const e of expected){chars+=e.text.length;const actual=byPara.get(e.paragraph)||[];let at=e.start;for(const x of actual){if(x.start!==at)errors.push("Gap/overlap at paragraph "+e.paragraph);if(x.end>x.start)covered+=x.end-x.start;at=x.end}if(at!==e.end)errors.push("Incomplete paragraph "+e.paragraph)}
 const ids=new Set();for(const p of project.pages){if(ids.has(p.id))errors.push("Duplicate page id");ids.add(p.id);for(const x of p.panels){if(ids.has(x.id))errors.push("Duplicate panel id");ids.add(x.id);if(project.novel.slice(x.sourceStart,x.sourceEnd)!==x.sourceText)errors.push("Panel source mismatch")}}
 return {coverage:chars?covered/chars:0,spanCount:actual.length,errors}
}
