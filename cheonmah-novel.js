import {rankPattern} from './cheonmah-power.js';
// Novel -> tagged story script. Rule based and offline: it reads names, speakers, places and
// actions from the text, and counts every speaker it had to guess so the owner can check them.
const VERBS={thought:'calm',wondered:'calm',said:'calm',says:'calm',asked:'calm',asks:'calm',replied:'calm',answered:'calm',whispered:'calm',muttered:'grit',growled:'grit',shouted:'shout',yelled:'shout',screamed:'shocked',gasped:'shocked',cried:'tears',sobbed:'tears',laughed:'smirk',smiled:'smirk',sighed:'tired'};
const ACTS={walked:'walks',walks:'walks',ran:'runs',runs:'runs',knelt:'kneels',kneels:'kneels',sat:'sits',sits:'sits',lay:'lies',fell:'falls',falls:'falls',punched:'punches',punches:'punches',kicked:'kicks',kicks:'kicks',struck:'strikes',strikes:'strikes',swept:'sweeps',blocked:'blocks',blocks:'blocks',jumped:'leaps',leapt:'leaps',leaped:'leaps',slashed:'slashes',slashes:'slashes',drew:'draws',draws:'draws',bowed:'bows',charged:'charges',attacked:'attacks',staggered:'staggers',stood:'stands',meditated:'sits',meditates:'sits',turned:'turns',waited:'waits',leaped:'leaps',flew:'flies',sheathed:'sheathes',took:'takes',grabbed:'takes'};
const PLACE_WORDS=[['fire',/\b(fire|flames?|burning)\b/i],['cave',/\b(cave|cavern|tunnel|underground)\b/i],['forest',/\b(forest|woods?|trees|pines?)\b/i],['bridge',/\b(bridge|river|ravine)\b/i],['village',/\b(village|market|hut|street|town|house|home)\b/i],['courtyard',/\b(courtyard|temple|school|garden)\b/i],['gate',/\b(gate|wall)\b/i],['hall',/\b(hall|throne|palace)\b/i],['mountain',/\b(mountain|cliff|road|pass|peak)\b/i],['night',/\b(night|moon|midnight|stars?)\b/i]];
const ERA_WORDS=[['future',/\b(spaceship|hologram|android|starship|laser)\b/i],['modern',/\b(car|phone|computer|subway|television|police|office)\b/i],['medieval',/\b(knight|castle|tavern)\b/i]];
const NOT_NAMES=new Set('The A An And But Then When While After Before He She They It We You I His Her Their Its This That These Those There Here What Who Why How Where One Two Three No Yes Not Now So If In On At To Of For From With Nobody Someone Everyone Something Nothing Maybe Finally Suddenly Chapter Brother Sister Mother Father Master Boy Girl Man Woman'.split(' '));
const VERB_LIST=[...Object.keys(VERBS),...Object.keys(ACTS)].join('|');
// Accepts the JSON shapes novel sites and writing apps export, and returns plain chapter text.
const TEXT_KEYS=['content','text','body','paragraphs','lines','chapterContent','chapter_content','story'];
const LIST_KEYS=['chapters','data','results','items','volumes','episodes','parts'];
export function jsonToNovel(data){
 const out=[],strip=t=>String(t).replace(/<(br|\/p|\/div)[^>]*>/gi,'\n').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&amp;/g,'&');
 const walk=(node,depth)=>{if(depth>8||node==null)return;
  if(typeof node==='string'){out.push(strip(node));return}
  if(Array.isArray(node)){for(const item of node)walk(item,depth+1);return}
  if(typeof node!=='object')return;
  const list=LIST_KEYS.find(k=>Array.isArray(node[k])),key=TEXT_KEYS.find(k=>node[k]!=null);
  if(key){const title=node.title??node.name??node.chapterTitle;if(typeof title==='string'&&depth>0)out.push('# '+title.replace(/\s+/g,' ').trim());walk(node[key],depth+1)}
  if(list)walk(node[list],depth+1)};
 walk(data,0);const text=out.join('\n').trim();
 if(!text)throw Error('No story text found in that JSON. Put it under "chapters" with "title" and "content".');
 return text;
}
const count=(text,re)=>(text.match(re)||[]).length;

export function findCharacters(text){
 const seen=new Map(),add=n=>{if(n&&!NOT_NAMES.has(n))seen.set(n,(seen.get(n)||0)+1)};
 for(const re of [new RegExp('\\b([A-Z][a-z]+)\\s+(?:'+VERB_LIST+')\\b','g'),new RegExp('\\b(?:'+Object.keys(VERBS).join('|')+')\\s+([A-Z][a-z]+)\\b','g'),/\b(?:named|called|brother|sister|Elder|Lord|Lady|Master|Captain)\s+([A-Z][a-z]+)\b/g])for(const m of text.matchAll(re))add(m[1]);
 const names=[...seen.keys()].slice(0,16),sentences=text.split(/(?<=[.!?])\s+/);
 return names.map(name=>{
  if(new RegExp('\\b(?:shadow|spirit|phantom|silhouette)(?:\\s+master)?(?:\\s+named|\\s+called)?,?\\s+'+name+'\\b','i').test(text))return{name,type:'spirit'};
  // The first he/his or she after each mention of the name is the best clue to who it is.
  let he=0,she=0;sentences.forEach((s,i)=>{const at=s.search(new RegExp('\\b'+name+'\\b'));if(at<0)return;const m=(s.slice(at)+' '+(sentences[i+1]||'')).match(/\b(he|his|himself|she|herself)\b/i);if(m)/^s|^her/i.test(m[1])?she++:he++});
  const female=new RegExp('\\b(?:sister|Lady|girl named|woman named)\\s+'+name+'\\b').test(text)||she>he;
  const child=new RegExp('\\b(?:little|young|baby)\\s+(?:brother|sister|boy|girl)(?:\\s+named)?,?\\s+'+name+'\\b','i').test(text);
  const elder=new RegExp('\\b(?:Elder|old man|old woman|grandfather|grandmother)\\s+'+name+'\\b','i').test(text);
  const villain=new RegExp('\\b(?:Lord|Captain|bandit(?: named)?)\\s+'+name+'\\b').test(text);
  return{name,type:child?female?'girl':'boy':elder?'elder':female?'woman':villain?'villain':'man'}});
}

const act0=s=>/\b(sat|sits|meditated|meditates)\b/.test(s);
export function novelToScript(input){
 const text=String(input||'').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").slice(0,200000);
 if(!text.trim())throw Error('Add your story first.');
 const cast=findCharacters(text),names=cast.map(c=>c.name),N=names.join('|')||'(?!)';
 const report={characters:cast,places:[],lines:0,guessed:0,actions:0,era:(ERA_WORDS.find(([,re])=>count(text,new RegExp(re.source,'gi'))>1)||['ancient'])[0],chapters:0};
 const out=['@era '+report.era,...cast.map(c=>'@ '+c.name+' = '+c.type)];
 let place='village',onPage=0,needChapter=true,needPage=true,recent=[],lastHe,lastShe,pageNo=0;
 const open=()=>{if(needChapter){report.chapters++;out.push('# Chapter '+report.chapters);needChapter=false;needPage=true}if(needPage||onPage>=10){out.push('## Scene '+(++pageNo)+' @ '+place);if(!report.places.includes(place))report.places.push(place);needPage=false;onPage=0}};
 const push=line=>{open();out.push(line);onPage++};
 const note=n=>{const c=cast.find(x=>x.name===n);if(!c)return;if(['woman','girl'].includes(c.type))lastShe=n;else lastHe=n};
 const tell=s=>{let rest=s.trim();while(rest){let cut=rest.length>130?rest.lastIndexOf(' ',130):rest.length;if(cut<1)cut=130;push('> '+rest.slice(0,cut));rest=rest.slice(cut).trim()}};
 for(const para of text.split(/\n+/).map(x=>x.trim()).filter(Boolean)){
  const heading=para.match(/^(?:#+\s*(.+)|(chapter\b[^.]{0,60}))$/i);
  if(heading){report.chapters++;out.push('# '+(heading[1]||heading[2]).trim());needChapter=false;needPage=true;recent=[];continue}
  const narration=para.replace(/"[^"]*"/g,' '),found=PLACE_WORDS.find(([,re])=>re.test(narration));
  if(found&&found[0]!==place){place=found[0];needPage=true}
  const parts=para.split(/("[^"]*")/).filter(x=>x.trim());let speaker;
  parts.forEach((part,i)=>{
   if(part.startsWith('"')){
    const words=part.slice(1,-1).trim().replace(/,$/,'.');if(!words)return;
    const after=parts[i+1]?.startsWith('"')?'':parts[i+1]||'',before=parts[i-1]?.startsWith('"')?'':parts[i-1]||'';
    let mood='calm',who,m;
    const V=Object.keys(VERBS).join('|');
    for(const [chunk,re] of [[after,new RegExp('^\\W*(?:('+N+')\\s+('+V+')|('+V+')\\s+('+N+')|(he|she)\\s+('+V+'))\\b','i')],[before,new RegExp('(?:\\b('+N+')\\s+('+V+')|('+V+')\\s+('+N+')|\\b(he|she)\\s+('+V+'))\\W*$','i')]]){
     if((m=chunk.match(re))){who=m[1]||m[4]||(m[5]&&(m[5].toLowerCase()==='she'?lastShe:lastHe));mood=VERBS[(m[2]||m[3]||m[6]).toLowerCase()];break}}
    if(!who)who=speaker;
    if(!who){const here=names.filter(n=>new RegExp('\\b'+n+'\\b').test(narration));if(here.length===1)who=here[0]}
    if(!who){who=recent.find(n=>n!==recent[0])||names.find(n=>n!==recent[0]);if(who)report.guessed++}
    if(!who){tell(words);return}
    // Who is being spoken to: "said to Mina", "asked Bo", or a name the line opens with.
    const tagText=after+' '+before;let to=(tagText.match(new RegExp('\\b(?:said|whispered|shouted|muttered|replied)(?:\\s+(?:'+N+'|he|she))?\\s+to\\s+('+N+')\\b'))||tagText.match(new RegExp('\\basked\\s+('+N+')\\b'))||words.match(new RegExp('^('+N+'),'))||[])[1];
    if(to===who)to=undefined;const thinks=/\b(thought|wondered)\b/i.test(tagText);
    speaker=who;recent=[who,...recent.filter(n=>n!==who)].slice(0,2);note(who);
    if(mood==='calm'&&words.endsWith('!'))mood='shout';
    const bits=words.match(/.{1,130}(?:\s|$)|\S+/g)||[words];
    for(const bit of bits){push(who+' ('+mood+')'+(thinks?' thinks':to?' to '+to:'')+': '+bit.trim());report.lines++}
   }else{
    for(const sentence of part.split(/(?<=[.!?])\s+/)){
     const clean=sentence.replace(/^\W+/,'').trim();if(clean.length<2)continue;
     // A bare "Mina said." tag is already carried by the bubble.
     if(new RegExp('^(?:(?:'+N+'|he|she)\\s+(?:'+Object.keys(VERBS).join('|')+')|(?:'+Object.keys(VERBS).join('|')+')\\s+(?:'+N+'))(?:\\s+to\\s+(?:'+N+'|him|her))?\\W*$','i').test(clean))continue;
     const act=clean.match(new RegExp('^('+N+'|He|She)\\s+('+Object.keys(ACTS).join('|')+')\\b(?:[^.]*?\\b('+N+')\\b)?'));
     const first=clean.match(new RegExp('\\b('+N+')\\b'));if(first)note(first[1]);
     tell(clean);
     const rose=clean.match(new RegExp('\\b('+N+')\\b[^.]*?\\b(?:reached|became|broke through to|advanced to|was now)\\s+(?:a |an |the )?('+rankPattern()+')\\b','i'));
     if(rose&&names.includes(rose[1])){push(rose[1]+' rank '+rose[2])}
     const seated=clean.match(new RegExp('^('+N+')\\b[^.]*\\b(?:cross-legged|lotus (?:position|pose))\\b'));if(seated&&!act0(clean))push(seated[1]+' sits');
     if(act){const who=act[1]==='He'?lastHe:act[1]==='She'?lastShe:act[1];if(who){push(who+' '+ACTS[act[2]]+(act[3]&&act[3]!==who&&/^(punches|kicks|strikes|sweeps|blocks|slashes|charges|attacks)$/.test(ACTS[act[2]])?' '+act[3]:''));report.actions++}}
    }
   }
  });
 }
 if(!report.chapters)throw Error('Add your story first.');
 return{script:out.join('\n'),report};
}
