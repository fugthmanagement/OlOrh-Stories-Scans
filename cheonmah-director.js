// Director: story text -> story JSON -> panels. No panel is placed by hand.
// 1) parseStory reads simple lines. 2) directChapter plans a camera shot for every beat
// (a shortest-path search that satisfies each beat's goal and avoids repeating a shot).
import {makeActor,makeScene,groupActor,changeEra,CAST} from './cheonmah-art.js';
import {rankOf} from './cheonmah-power.js';
import {visit,worldTags} from './cheonmah-world.js';
import {battlefield,dieAs,canDie,WOUNDS} from './cheonmah-death.js';
import {emptyLedger,remember,isStateBeat,SCARS} from './cheonmah-identity.js';

export const WHO={jin:0,elder:1,soldier:2,mok:3,lord:4,mother:5,bo:6,mina:7,wol:8,han:9,spirit:10};
const CHILDREN=['bo','mina'];
const ALIAS={jin:'jin','jin ha':'jin',hero:'jin',sheonma:'jin',elder:'elder','elder seo':'elder','old man':'elder',seo:'elder',soldier:'soldier',soldiers:'soldier',guard:'soldier',guards:'soldier',mok:'mok',captain:'mok','captain mok':'mok',lord:'lord','lord baek':'lord',baek:'lord',mother:'mother',mom:'mother','yun hwa':'mother',bo:'bo',mina:'mina',wol:'wol',han:'han','han seol':'han',spirit:'spirit',shadow:'spirit','shadow master':'spirit'};
export const PLACES={mountain:'Mountain pass',forest:'Pine forest',gate:'Sect gate',bridge:'Stone bridge',courtyard:'Courtyard',village:'Village road',night:'Night sky',black:'Ink black',blood:'Blood moon',fire:'Burning village',cave:'Training cave',hall:'Alliance hall'};
// word -> [pose, effect, sound, hits someone]
export const ACTIONS={stands:['Stand'],lies:['Lying'],sits:['Sit'],takes:['Stand'],sheathes:['Stand'],surrounds:['Guard'],walks:['Walk','wind'],runs:['Sprint','wind','TAT TAT'],charges:['Sprint','wind','TAT TAT',1],kneels:['Kneel'],crouches:['Crouch'],stoops:['Bend down'],bows:['Bow'],waits:['Arms crossed'],turns:['Look back'],
 punches:['Lunge punch','impact','PAAK',1],kicks:['High kick','impact','FWIP',1],strikes:['Palm strike','impact','BOOM',1],sweeps:['Low sweep','wind','SWEEP',1],blocks:['Block','impact','TOK',1],guards:['Guard'],
 leaps:['Jump','wind','HUP'],flies:['Flying kick','impact','KWAA',1],slashes:['Slash','slash','KAANG',1],draws:['Draw','','SHIING'],raises:['Sword high','','HUMM'],falls:['Knocked back','','THUD'],staggers:['Stagger'],attacks:['Sprint','wind','RAAH',1]};
const MOODS=['calm','angry','grit','shout','smirk','shocked','tired','tears','closed'];
const SWORD=['slashes','draws','raises'];
// Looks for characters declared by an uploaded story: "@ Name = type".
const TYPES={man:0,woman:5,boy:6,girl:7,elder:1,villain:3,soldier:2,spirit:10};
const LOOKS=[['#343e53','#222536'],['#6b4a2f','#2b1d14'],['#2f5a4a','#15101a'],['#5a2f5f','#3a2a24'],['#7a3030','#101018'],['#2f4f7a','#4a3626']];
const actRe=names=>new RegExp('^('+names.sort((a,b)=>b.length-a.length).join('|')+')(?:\\s+x(\\d+))?\\s+(\\w+)(?:\\s+(?:at\\s+|to\\s+)?(.+))?$','i');

export function parseStory(text,title='My story'){
 const story={format:'olorh-story-v1',title,chapters:[]};let chapter,page;const custom={};let ACT=actRe(Object.keys(ALIAS));
 const name=w=>{const key=String(w||'').toLowerCase().trim();return custom[key]?key:ALIAS[key]};
 const needPage=()=>{if(!chapter){chapter={title:'Chapter 1',pages:[]};story.chapters.push(chapter)}if(!page){page={title:'Page '+(chapter.pages.length+1),place:'mountain',beats:[]};chapter.pages.push(page)}return page};
 String(text||'').split(/\r?\n/).forEach((raw,i)=>{const line=raw.trim();if(!line)return;let m;
  const fail=why=>{throw Error('Line '+(i+1)+': '+why+' — "'+line.slice(0,60)+'"')};
  if((m=line.match(/^@rank\s+([a-z ]+?)\s*=\s*(.+)$/i))){const who=name(m[1]),rank=rankOf(m[2]);if(!who)fail('I do not know that character');if(!rank)fail('unknown power rank');(story.ranks??={})[who]=rank.id}
  else if((m=line.match(/^@era\s+(ancient|medieval|modern|future)$/i))){story.era=m[1].toLowerCase()}
  else if((m=line.match(/^@\s*([a-z][a-z ]{0,30}?)\s*=\s*(\w+)$/i))){const type=m[2].toLowerCase(),key=m[1].toLowerCase();if(!(type in TYPES))fail('unknown character type');custom[key]=true;(story.cast??={})[key]={name:m[1],type};ACT=actRe([...new Set([...Object.keys(ALIAS),...Object.keys(custom)])])}
  else if((m=line.match(/^([a-z ]+?)\s+rank\s+(.+)$/i))){const who=name(m[1]),rank=rankOf(m[2]);if(!who)fail('I do not know that character');if(!rank)fail('unknown power rank');needPage().beats.push({who,rank:rank.id})}
  else if((m=line.match(/^##\s*(.+?)(?:\s*@\s*(\w+))?$/))){if(!chapter){chapter={title:'Chapter 1',pages:[]};story.chapters.push(chapter)}const place=(m[2]||'mountain').toLowerCase();if(!PLACES[place])fail('unknown place');page={title:m[1],place,beats:[]};chapter.pages.push(page)}
  else if((m=line.match(/^#\s*(.+)$/))){chapter={title:m[1],pages:[]};story.chapters.push(chapter);page=null}
  else if((m=line.match(/^>\s*(.+)$/)))needPage().beats.push({tell:m[1]});
  else if((m=line.match(/^([a-z ]+?)(?:\s+x(\d+))?(?:\s*\((\w+)\))?(?:\s+(thinks|to\s+[a-z ]+?))?\s*:\s*(.+)$/i))){const who=name(m[1]);if(!who)fail('I do not know that character');const mood=(m[3]||'calm').toLowerCase();if(!MOODS.includes(mood))fail('unknown face');const extra=(m[4]||'').toLowerCase(),listener=extra.startsWith('to ')?name(extra.slice(3)):undefined;if(extra.startsWith('to ')&&!listener)fail('I do not know the second character');needPage().beats.push({who,mood,say:m[5],...(m[2]?{count:+m[2]}:{}),...(extra==='thinks'?{thought:true}:{}),...(listener?{listener}:{})})}
  // Permanent changes: "Mok gains scar cheek", "elder loses arm left", "Jin wears demon", "mother closes eyes".
  else if((m=line.match(/^([a-z ]+?)\s+(?:gains\s+scar\s+(\w+)|loses\s+arm(?:\s+(left|right|both))?|wears\s+(\w+)|(closes|opens)\s+eyes)$/i))){const who=name(m[1]);if(!who)fail('I do not know that character');const scar=m[2]?.toLowerCase(),wear=m[4]?.toLowerCase();if(scar&&!SCARS.includes(scar))fail('scar must be '+SCARS.join(', '));if(wear&&!OUTFIT[wear])fail('unknown outfit');
   needPage().beats.push({who,...(scar?{scar}:wear?{wear}:m[5]?{eyes:m[5].toLowerCase()}:{lose:{left:'L',right:'R'}[m[3]?.toLowerCase()]||'both'})})}
  // The fallen: "corpses x7", "heads x3", "Mok dies beheaded".
  else if((m=line.match(/^(corpses|heads)(?:\s+x(\d+))?$/i)))needPage().beats.push({remains:m[1].toLowerCase(),count:+(m[2]||(m[1].toLowerCase()==='heads'?3:7))});
  else if((m=line.match(/^([a-z ]+?)\s+dies(?:\s+(\w+))?$/i))){const who=name(m[1]),wound=(m[2]||'slash').toLowerCase();if(!who)fail('I do not know that character');if(CHILDREN.includes(who)||['boy','girl'].includes(story.cast?.[who]?.type))fail('children are never shown as corpses');if(!WOUNDS.includes(wound))fail('wound must be '+WOUNDS.join(', '));needPage().beats.push({who,dies:wound})}
  else if((m=line.match(/^item\s+(scroll|pill)$/i)))needPage().beats.push({item:m[1].toLowerCase()});
  else if((m=line.match(ACT))&&ACTIONS[m[3].toLowerCase()]){const to=m[4]?name(m[4]):undefined;if(m[4]&&!to)fail('I do not know the second character');needPage().beats.push({who:name(m[1]),do:m[3].toLowerCase(),...(to?{to}:{}),...(m[2]?{count:+m[2]}:{})})}
  else fail('write "Jin: words", "Jin kicks Elder" or "> what happens"');
 });
 if(!story.chapters.length||story.chapters.some(c=>!c.pages.length))throw Error('Write at least one line of story.');
 return story;
}

const stand=(h,scale,low)=>Math.round(h-(low?170:55)-165*scale);
let declared={};
function person(who,props){const d=declared[who];if(d){const i=Object.keys(declared).indexOf(who),[cloth,hair]=LOOKS[i%LOOKS.length];return makeActor(TYPES[d.type],{name:d.name,tags:[d.type],...(d.type==='elder'?{}:{hair,cloth}),face:i%8,...props})}
 const a=makeActor(WHO[who],props);if(who==='soldier')a.name='Cult hunter';return a}
const GROUND=820;
// Characters placed on one shared floor, each in the posture the story left them in.
function stage(b,s,list,scale=2.1){const xs={1:[360],2:[220,510],3:[150,370,580],4:[110,280,450,620],5:[90,225,360,495,630]}[list.length]||[];
 return list.map((w,i)=>{const down=s.posture[w]==='Lying',x=down?360:xs[i];return person(w,{x,y:GROUND-170*scale+(down?34:0),scale,facing:down?'right':x>360?'left':'right',weapon:'none',...s.look(w),expression:w===b.who&&b.mood?b.mood:s.posture[w]==='Lying'&&s.dead.has(w)?'closed':'calm'})})
 // Whoever kneels beside someone lying down moves in close and looks down at them.
 .map((a,i,all)=>a.pose==='Kneel'&&all.some(o=>o.pose==='Lying')?{...a,x:470,view:'side',facing:'left',gaze:'down'}:a)}
function ring(b,s){const who=b.who,n=Math.min(8,b.count||6),target=b.to||s.cast.find(w=>w!==who)||'jin';
 const spots=[[150,430,1.15],[360,405,1.05],[570,430,1.15],[70,520,1.65],[650,520,1.65],[120,760,2.7],[610,770,2.7],[255,400,1]].slice(0,n);
 const men=groupActor(person(who,{pose:'Guard',expression:'angry',...s.look(who),weapon:s.drawn.has(who)?'drawn':'none'}),Math.max(2,n)).slice(0,n);
 men.forEach((a,i)=>{const [x,y,scale]=spots[i];Object.assign(a,{x,y,scale,facing:x>360?'left':'right',view:scale>2.5?'back':'side'})});
 return[...men,person(target,{x:360,y:560,scale:1.9,pose:'Guard',expression:'grit',...s.look(target),weapon:s.drawn.has(target)?'drawn':'none'})]}
// Every shot lists the goals it can satisfy, its price, and how it builds the panel.
const SHOTS={
 carnage:{goals:['carnage'],cost:1,build:(b,s)=>({height:1060,actors:s.remains})},
 death:{goals:['death'],cost:1,build:(b,s)=>({height:820,actors:[{...person(b.who,{x:360,y:330,scale:2.4,...s.look(b.who)}),...s.corpse(b.who)}]})},
 item:{goals:['item'],cost:1,build:b=>({height:760,prop:b.item,actors:[]})},
 wide:{goals:['place'],cost:1,build:(b,s)=>({height:900,actors:stage({},s,s.cast,1.55)})},
 ring:{goals:['ring'],cost:1,build:(b,s)=>({height:1060,actors:ring(b,s)})},
 tableau:{goals:['tableau'],cost:1,build:(b,s)=>({height:960,actors:stage(b,s,s.pair(b),2)})},
 tableauNear:{goals:['tableau'],cost:1.2,build:(b,s)=>({height:960,camera:{z:1.55,x:340,y:640,tilt:-4},actors:stage(b,s,s.pair(b),2)})},
 close:{goals:['face'],cost:1,build:(b,s)=>({height:900,breath:true,actors:[person(b.who,{x:360,y:s.kid(b.who)?300:900,scale:7.4,shot:'close',weapon:'none',...s.look(b.who),expression:b.mood})]})},
 eyesClose:{goals:['face'],cost:1.7,build:(b,s)=>({height:640,camera:{z:1.9,x:360,y:250,tilt:3},actors:[person(b.who,{x:360,y:s.kid(b.who)?140:720,scale:6.6,shot:'close',weapon:'none',...s.look(b.who),expression:b.mood})]})},
 reply:{goals:['face'],cost:1.5,need:b=>b.other,build:(b,s)=>({height:1000,actors:[person(b.who,{x:465,y:520,scale:2.2,facing:'left',pose:'Stand',weapon:'none',...s.look(b.who),expression:b.mood}),person(b.other,{x:150,y:1010,scale:4.6,view:'back',shot:'close',weapon:'none',...s.look(b.other)})]})},
 two:{goals:['face'],cost:1.8,need:b=>b.other,build:(b,s)=>({height:900,actors:stage(b,s,[b.other,b.who],2.2)})},
 crowd:{goals:['crowd'],cost:1,build:(b,s)=>({height:880,actors:groupActor(person(b.who,{y:520,scale:2.4,pose:b.do?ACTIONS[b.do][0]:'Guard',expression:b.mood||'angry',...s.look(b.who),weapon:s.drawn.has(b.who)?'drawn':'none'}),b.count||6)})},
 solo:{goals:['body'],cost:1,build:(b,s)=>{const h=1000,k=2.8;return{height:h,actors:[person(b.who,{x:360,y:stand(h,k,true),scale:k,expression:s.mood(b),...s.look(b.who),pose:ACTIONS[b.do][0]})]}}},
 high:{goals:['body'],cost:1.4,build:(b,s)=>({height:900,camera:{z:1.18,x:360,y:470,tilt:-7},actors:[person(b.who,{x:360,y:420,scale:2,expression:s.mood(b),...s.look(b.who),pose:ACTIONS[b.do][0]})]})},
 side:{goals:['contact'],cost:1,need:b=>b.to,build:(b,s)=>{const y=stand(980,2.15);return{height:980,actors:[person(b.who,{x:225,y:y+30,scale:2.5,facing:'right',view:'side',expression:'shout',...s.look(b.who),pose:ACTIONS[b.do][0]}),person(b.to,{x:545,y:y-40,scale:1.85,facing:'left',view:'side',expression:'grit',...s.look(b.to),pose:s.reaction(b.do)})]}}},
 shoulder:{goals:['contact'],cost:1.4,need:b=>b.to,build:(b,s)=>({height:1000,camera:{z:1.12,x:360,y:520,tilt:6},actors:[person(b.who,{x:465,y:520,scale:2.2,facing:'left',expression:'shout',...s.look(b.who),pose:ACTIONS[b.do][0]}),person(b.to,{x:150,y:1010,scale:4.6,view:'back',shot:'close',...s.look(b.to),weapon:'none'})]})},
 blow:{goals:['contact'],cost:1.8,need:b=>b.to&&b.to!=='jin',build:(b,s)=>({height:900,hit:{x:250,y:470,kind:SWORD.includes(b.do)?'blade':'blow',dir:1},actors:[person(b.to,{x:440,y:790,scale:5.6,shot:'close',facing:'left',...s.look(b.to),weapon:'none',wounded:true,expression:'grit'})]})},
 eyes:{goals:['contact'],cost:1.6,need:b=>b.to==='jin',build:(b,s)=>({height:1040,pov:SWORD.includes(b.do)?'sword':b.do==='strikes'?'palm':'fists',povCloth:s.look('jin').cloth,povSkin:CAST[0].skin,actors:[person(b.who,{x:360,y:480,scale:3,facing:'left',expression:'shout',...s.look(b.who),pose:ACTIONS[b.do][0]})]})}
};
const OUTFIT={village:['#8a6234','#e0c99a'],travel:['#3d5247','#c9b184'],train:['#4a5a7a','#d5c59a'],demon:['#17101c','#c9303c']};
const goalOf=b=>b.remains?'carnage':b.dies?'death':b.rank?'face':b.item?'item':b.tell?'place':b.do==='surrounds'?'ring':b.low?'tableau':b.count?'crowd':b.say?'face':b.to?'contact':'body';
// Dynamic programming over the page: cheapest sequence of shots where each one meets its beat's goal.
export function planShots(beats){
 let paths=[{cost:0,shots:[]}];
 for(const b of beats){const options=Object.entries(SHOTS).filter(([,s])=>s.goals.includes(goalOf(b))&&(!s.need||s.need(b)));
  paths=options.map(([key,s])=>paths.map(p=>({shots:[...p.shots,key],cost:p.cost+s.cost+(p.shots.at(-1)===key?2.5:0)+(p.shots.at(-2)===key?1:0)})).sort((a,b)=>a.cost-b.cost)[0]);
 }
 return paths.sort((a,b)=>a.cost-b.cost)[0].shots;
}

export function directChapter(story,number=1){
 declared=story.cast||{};
 const n=Math.max(1,Math.min(story.chapters.length,Math.trunc(+number)||1)),chapter=story.chapters[n-1];
 let seed=n*10000;
 // Ranks earned in earlier chapters carry forward.
 const rank={...story.ranks};for(const c of story.chapters.slice(0,n-1))for(const p of c.pages)for(const b of p.beats)if(b.rank)rank[b.who]=b.rank;// What the body remembers from earlier chapters: scars, lost limbs, clothes.
 const ledger=emptyLedger();for(const c of story.chapters.slice(0,n-1))for(const p of c.pages)for(const b of p.beats)remember(ledger,b);
 const wounded=new Set(),scarf=new Set(),owns=new Set(['mok','lord','han','wol','elder']),drawn=new Set();
 // The world remembers: each land keeps its layout, its bloodstains, its dead and where people stood.
 const memory={};for(const c of story.chapters.slice(0,n-1))for(const p of c.pages){const at=visit(memory,p.place,story.title);for(const b of p.beats)if(b.remains||b.dies){at.stains.push({x:at.stains.length*170});}}
 const pages=chapter.pages.map((page,pi)=>{
  const land=visit(memory,page.place,story.title);
  (page.hurt||[]).forEach(w=>wounded.add(w));(page.heal||[]).forEach(w=>wounded.delete(w));if(page.scarf)scarf.add('jin');
  const kid=!!page.kid,wear=OUTFIT[(page.wear||[])[0]]||OUTFIT.travel,posture={},dead=new Set(),seen=[];
  if(['train','demon','travel'].includes((page.wear||[])[0])&&n>1)owns.add('jin');
  const everyone=page.beats.filter(b=>b.who&&!b.count).map(b=>b.who);
  const look=w=>({...((page.armless||[]).includes(w)?{armless:true}:{}),...(CHILDREN.includes(w)?{age:'child'}:{}),...(rank[w]?{aura:rankOf(rank[w]).aura}:{}),...(wounded.has(w)?{wounded:true}:{}),...(ledger.scars[w]?{scars:[...ledger.scars[w]]}:{}),...(ledger.lost[w]?{lostArm:ledger.lost[w]}:{}),...(ledger.shut[w]?{eyesShut:true}:{}),...(w==='jin'?{cloth:(OUTFIT[ledger.outfit.jin]||wear)[0],trim:(OUTFIT[ledger.outfit.jin]||wear)[1],...(kid?{age:'child',shape:'child',hairStyle:'short'}:{}),...(scarf.has('jin')?{scarf:'#b3262b'}:{})}:{}),...(rank[w]?{auraColor:['jin','bo','mina','spirit','elder'].includes(w)?'#8b3fd0':['han','wol'].includes(w)?'#5fc4ff':'#c7303c'}:{}),...(ledger.outfit[w]&&w!=='jin'?{cloth:OUTFIT[ledger.outfit[w]][0],trim:OUTFIT[ledger.outfit[w]][1]}:{}),weapon:drawn.has(w)?'drawn':owns.has(w)&&w!=='mother'&&!(page.armless||[]).includes(w)&&!CHILDREN.includes(w)?'sheathed':'none',...(posture[w]?{pose:posture[w]}:{})});
  let last,remains=land.remains;const fallen={};
  const scenes=[],history=[];
  page.beats.forEach((raw,j)=>{
   const b={...raw};if(isStateBeat(b)){remember(ledger,b);return}
   if(b.dies){fallen[b.who]=b.dies;posture[b.who]='Lying'}
   if(b.remains){const men=person('soldier',{weapon:'none'});remains=b.remains==='heads'?battlefield(men,n*100+pi*10+j,Math.max(0,8-b.count),Math.min(5,b.count)):battlefield(men,n*100+pi*10+j,b.count)}if(b.rank){rank[b.who]=b.rank;b.mood='calm'}if(b.say&&(b.listener||last)&&(b.listener||last)!==b.who&&!b.thought)b.other=b.listener||last;
   // State first: what this beat changes stays true for the panels after it.
   if(['lies','sits','kneels','crouches'].includes(b.do))posture[b.who]=ACTIONS[b.do][0];else if(b.do&&b.who&&b.do!=='surrounds')delete posture[b.who];
   if(b.do==='takes')owns.add(b.who);if(b.do==='draws'){owns.add(b.who);drawn.add(b.who)}if(b.do==='sheathes')drawn.delete(b.who);if(SWORD.includes(b.do)){owns.add(b.who);drawn.add(b.who)}
   if(b.who&&!b.count&&!seen.includes(b.who))seen.push(b.who);
   const cast=(seen.length?[...seen]:[...new Set(everyone)].filter(w=>w!=='soldier').slice(0,3)).slice(-4);
   b.low=!!(b.say&&(posture[b.who]||(b.other&&posture[b.other])));
   const pair=q=>[...new Set([q.who,q.other||cast.find(w=>w!==q.who)].filter(Boolean))].sort(w=>posture[w]==='Lying'?-1:1);
   // Positions along the land: newcomers stand a few steps on, runners move forward.
   const spot=w=>land.actors[w]??=Object.keys(land.actors).length*110+(land.here||0);
   if(b.who){spot(b.who);if(['walks','runs','charges','attacks','leaps','flies'].includes(b.do)){land.actors[b.who]+=b.do==='walks'?140:320;land.here=land.actors[b.who]}}
   if(b.remains||b.dies){const x=b.who?spot(b.who):(land.here||0);land.stains.push({x},{x:x-210},{x:x+230});if(b.remains)land.remains=remains}
   const tools={remains,corpse:w=>{const a=dieAs(person(w,{...look(w)}),n*100+pi*10+j,w.length,fallen[w]);return canDie(a)?{dead:a.dead,pose:a.pose,view:a.view,weapon:'none',aura:0,...(a.lostArm?{lostArm:a.lostArm}:{})}:{}},look,posture,dead,drawn,cast,pair,kid:w=>['boy','girl'].includes(declared[w]?.type)||CHILDREN.includes(w)||kid&&w==='jin',mood:q=>['falls','staggers'].includes(q.do)?'grit':['punches','kicks','strikes','sweeps','slashes','flies','charges','attacks'].includes(q.do)?'shout':'calm',reaction:d=>d==='blocks'?'Lunge punch':['strikes','flies'].includes(d)?'Launched':['punches','slashes'].includes(d)?'Knocked back':d==='kicks'?'Block':d==='sweeps'?'Jump':'Guard'};
   // Choose this shot by what was already used, so the camera keeps moving.
   const goal=goalOf(b),options=Object.entries(SHOTS).filter(([,x])=>x.goals.includes(goal)&&(!x.need||x.need(b)));
   const key=options.map(([k,x])=>[k,x.cost+(history.at(-1)===k?2.5:0)+(history.at(-2)===k?1:0)+history.filter(h=>h===k).length*.15]).sort((p,q)=>p[1]-q[1])[0][0];history.push(key);
   const act=b.do?ACTIONS[b.do]:[],built=SHOTS[key].build(b,tools);
   // The instant of contact, and what it leaves behind.
   if(b.to&&b.do){const blade=SWORD.includes(b.do);
    if(key==='side')built.hit={x:395,y:600,kind:blade?'blade':'blow',dir:1};
    if(b.do!=='blocks'&&built.hit)built.actors=built.actors.map(a=>a.name===person(b.to,{}).name?{...a,wounded:true}:a);
    if(blade){wounded.add(b.to);land.stains.push({x:spot(b.to)})}}
   // Whoever has died stays dead in every later panel, and the remains stay on the ground behind the living.
   built.actors=built.actors.map(a=>{const w=Object.keys(fallen).find(w=>a.name===person(w,{}).name);return w&&!a.dead?{...a,...tools.corpse(w),shot:a.shot}:a});
   if(!b.remains&&remains.length&&['wide','tableau','two'].includes(key))built.actors=[...remains.filter(a=>!a.pike&&a.y<720).slice(0,Math.max(0,11-built.actors.length)).slice(0,4),...built.actors];
   const s=makeScene({background:PLACES[page.place],title:page.title+' · '+(j+1),text:b.tell||b.say||(b.rank?person(b.who,{}).name+' — '+rankOf(b.rank).name:''),speaker:b.say?person(b.who,{}).name:'',lettering:b.say?'speech':'caption',...(b.say&&(b.thought||b.mood==='shout')?{bubble:b.thought?'thought':'shout'}:{}),effect:b.to||act[1]==='wind'?act[1]||'none':'none',sfx:act[2]||'',...built,seed:++seed});
   if(b.say==='She did not breathe again.'||/did not breathe again/.test(b.tell||''))dead.add('mother');
   s.actors.forEach((a,k)=>{a.id=`c${n}p${pi}s${j}a${k}`;if(a.groupId)a.groupId=`c${n}p${pi}s${j}g`});const focus=[b.who,b.to||b.other].filter(Boolean).map(spot);
   s.world={biome:land.biome,time:land.time,seed:land.seed,x:Math.round(focus.length?focus.reduce((x,y)=>x+y,0)/focus.length:land.here||0),stains:land.stains.map(t=>({...t})),...(land.remains.length?{remains:land.remains.map(a=>a.name)}:{}),positions:Object.fromEntries(s.actors.filter(a=>!a.dead).map(a=>[a.name,Math.round((land.here||0)+a.x-360)]))};
   s.tags=worldTags(s.world);scenes.push(s);
   if(b.do==='falls')posture[b.who]='Lying';
   if(b.who)last=b.to||b.who});
  return{title:String(pi+1).padStart(2,'0')+' · '+page.title,scenes};
 });
 return changeEra({format:'olorh-visual-story-v1',title:story.title,chapter:n,chapterTitle:chapter.title,era:'ancient',assets:[],pages},story.era||'ancient');
}
