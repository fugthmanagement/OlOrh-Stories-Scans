// Director: story text -> story JSON -> panels. No panel is placed by hand.
// 1) parseStory reads simple lines. 2) directChapter plans a camera shot for every beat
// (a shortest-path search that satisfies each beat's goal and avoids repeating a shot).
import {makeActor,makeScene,groupActor,changeEra,CAST} from './cheonmah-art.js';

export const WHO={jin:0,elder:1,soldier:2,mok:3,lord:4,mother:5};
const ALIAS={jin:'jin','jin ha':'jin',hero:'jin',elder:'elder','elder seo':'elder','old man':'elder',seo:'elder',soldier:'soldier',soldiers:'soldier',guard:'soldier',guards:'soldier',mok:'mok',captain:'mok','captain mok':'mok',lord:'lord','lord baek':'lord',baek:'lord',mother:'mother',mom:'mother','yun hwa':'mother'};
export const PLACES={mountain:'Mountain pass',forest:'Pine forest',gate:'Sect gate',bridge:'Stone bridge',courtyard:'Courtyard',village:'Village road',night:'Night sky',black:'Ink black',blood:'Blood moon',fire:'Burning village',cave:'Training cave',hall:'Alliance hall'};
// word -> [pose, effect, sound, hits someone]
export const ACTIONS={stands:['Stand'],walks:['Walk','wind'],runs:['Sprint','wind','TAT TAT'],charges:['Sprint','wind','TAT TAT',1],kneels:['Kneel'],bows:['Bow'],waits:['Arms crossed'],turns:['Look back'],
 punches:['Lunge punch','impact','PAAK',1],kicks:['High kick','slash','FWIP',1],strikes:['Palm strike','impact','BOOM',1],sweeps:['Low sweep','wind','SWEEP',1],blocks:['Block','impact','TOK',1],guards:['Guard'],
 leaps:['Jump','wind','HUP'],flies:['Flying kick','slash','KWAA',1],slashes:['Slash','slash','KAANG',1],draws:['Draw','wind','SHIING'],raises:['Sword high','wind','HUMM'],falls:['Knocked back','impact','THUD'],staggers:['Stagger'],attacks:['Sprint','wind','RAAH',1]};
const MOODS=['calm','angry','grit','shout','smirk','shocked','tired','tears','closed'];
const SWORD=['slashes','draws','raises'];
const NAMES=Object.keys(ALIAS).sort((a,b)=>b.length-a.length).join('|');
const ACT=new RegExp('^('+NAMES+')(?:\\s+x(\\d+))?\\s+(\\w+)(?:\\s+(?:at\\s+|to\\s+)?(.+))?$','i');
const name=w=>ALIAS[String(w||'').toLowerCase().trim()];

export function parseStory(text,title='My story'){
 const story={format:'olorh-story-v1',title,chapters:[]};let chapter,page;
 const needPage=()=>{if(!chapter){chapter={title:'Chapter 1',pages:[]};story.chapters.push(chapter)}if(!page){page={title:'Page '+(chapter.pages.length+1),place:'mountain',beats:[]};chapter.pages.push(page)}return page};
 String(text||'').split(/\r?\n/).forEach((raw,i)=>{const line=raw.trim();if(!line)return;let m;
  const fail=why=>{throw Error('Line '+(i+1)+': '+why+' — "'+line.slice(0,60)+'"')};
  if((m=line.match(/^##\s*(.+?)(?:\s*@\s*(\w+))?$/))){if(!chapter){chapter={title:'Chapter 1',pages:[]};story.chapters.push(chapter)}const place=(m[2]||'mountain').toLowerCase();if(!PLACES[place])fail('unknown place');page={title:m[1],place,beats:[]};chapter.pages.push(page)}
  else if((m=line.match(/^#\s*(.+)$/))){chapter={title:m[1],pages:[]};story.chapters.push(chapter);page=null}
  else if((m=line.match(/^>\s*(.+)$/)))needPage().beats.push({tell:m[1]});
  else if((m=line.match(/^([a-z ]+?)(?:\s+x(\d+))?(?:\s*\((\w+)\))?\s*:\s*(.+)$/i))){const who=name(m[1]);if(!who)fail('I do not know that character');const mood=(m[3]||'calm').toLowerCase();if(!MOODS.includes(mood))fail('unknown face');needPage().beats.push({who,mood,say:m[4],...(m[2]?{count:+m[2]}:{})})}
  else if((m=line.match(ACT))&&ACTIONS[m[3].toLowerCase()]){const to=m[4]?name(m[4]):undefined;if(m[4]&&!to)fail('I do not know the second character');needPage().beats.push({who:name(m[1]),do:m[3].toLowerCase(),...(to?{to}:{}),...(m[2]?{count:+m[2]}:{})})}
  else fail('write "Jin: words", "Jin kicks Elder" or "> what happens"');
 });
 if(!story.chapters.length||story.chapters.some(c=>!c.pages.length))throw Error('Write at least one line of story.');
 return story;
}

const stand=(h,scale,low)=>Math.round(h-(low?170:55)-165*scale);
function person(who,props){const a=makeActor(WHO[who],props);if(who==='soldier')a.name='Black Pine soldier';return a}
// Every shot lists the goals it can satisfy, its price, and how it builds the panel.
const SHOTS={
 wide:{goals:['place'],cost:1,build:()=>({height:760,actors:[]})},
 black:{goals:['place'],cost:3,build:()=>({height:440,background:'Ink black',actors:[]})},
 close:{goals:['face'],cost:1,build:(b,s)=>({height:900,breath:true,actors:[person(b.who,{x:360,y:900,scale:7.4,shot:'close',expression:b.mood,weapon:'none',...s.look(b.who)})]})},
 reply:{goals:['face'],cost:2,need:b=>b.other,build:(b,s)=>({height:1000,actors:[person(b.who,{x:465,y:520,scale:2.2,facing:'left',expression:b.mood,pose:'Stand',weapon:'none',...s.look(b.who)}),person(b.other,{x:150,y:1010,scale:4.6,view:'back',shot:'close',weapon:'none',...s.look(b.other)})]})},
 crowd:{goals:['crowd'],cost:1,build:(b,s)=>({height:880,actors:groupActor(person(b.who,{y:520,scale:2.4,pose:b.do?ACTIONS[b.do][0]:'Guard',expression:b.mood||'angry',weapon:'drawn',...s.look(b.who)}),b.count||6)})},
 solo:{goals:['body'],cost:1,build:(b,s)=>{const h=1000,k=2.8;return{height:h,actors:[person(b.who,{pose:ACTIONS[b.do][0],x:360,y:stand(h,k,true),scale:k,expression:s.mood(b),...s.look(b.who),weapon:SWORD.includes(b.do)?'drawn':'none'})]}}},
 side:{goals:['contact'],cost:1,need:b=>b.to,build:(b,s)=>{const y=stand(980,2.15),w=SWORD.includes(b.do)?'drawn':'none';return{height:980,actors:[person(b.who,{x:225,y:y+30,scale:2.5,facing:'right',view:'side',pose:ACTIONS[b.do][0],expression:'shout',...s.look(b.who),weapon:w}),person(b.to,{x:545,y:y-40,scale:1.85,facing:'left',view:'side',pose:s.reaction(b.do),expression:'grit',...s.look(b.to),weapon:w})]}}},
 shoulder:{goals:['contact'],cost:1.4,need:b=>b.to,build:(b,s)=>({height:1000,actors:[person(b.who,{x:465,y:520,scale:2.2,facing:'left',pose:ACTIONS[b.do][0],expression:'shout',...s.look(b.who),weapon:SWORD.includes(b.do)?'drawn':'none'}),person(b.to,{x:150,y:1010,scale:4.6,view:'back',shot:'close',weapon:'none',...s.look(b.to)})]})},
 eyes:{goals:['contact'],cost:1.6,need:b=>b.to==='jin',build:(b,s)=>({height:1040,pov:SWORD.includes(b.do)?'sword':b.do==='strikes'?'palm':'fists',povCloth:CAST[0].cloth,povSkin:CAST[0].skin,actors:[person(b.who,{x:360,y:480,scale:3,facing:'left',pose:ACTIONS[b.do][0],expression:'shout',...s.look(b.who),weapon:SWORD.includes(b.do)?'drawn':'none'})]})}
};
const goalOf=b=>b.tell?'place':b.count?'crowd':b.say?'face':b.to?'contact':'body';
// Dynamic programming over the page: cheapest sequence of shots where each one meets its beat's goal.
export function planShots(beats){
 let paths=[{cost:0,shots:[]}];
 for(const b of beats){const options=Object.entries(SHOTS).filter(([,s])=>s.goals.includes(goalOf(b))&&(!s.need||s.need(b)));
  paths=options.map(([key,s])=>paths.map(p=>({shots:[...p.shots,key],cost:p.cost+s.cost+(p.shots.at(-1)===key?2.5:0)+(p.shots.at(-2)===key?1:0)})).sort((a,b)=>a.cost-b.cost)[0]);
 }
 return paths.sort((a,b)=>a.cost-b.cost)[0].shots;
}

export function directChapter(story,number=1){
 const n=Math.max(1,Math.min(story.chapters.length,Math.trunc(+number)||1)),chapter=story.chapters[n-1];
 let seed=n*10000;const wounded=new Set(),scarf=new Set();
 const pages=chapter.pages.map((page,pi)=>{
  (page.hurt||[]).forEach(w=>wounded.add(w));(page.heal||[]).forEach(w=>wounded.delete(w));if(page.scarf)scarf.add('jin');
  let last;const beats=page.beats.map(b=>{const other=b.say&&last&&last!==b.who?last:undefined;if(b.who)last=b.to||b.who;return{...b,other}});
  const look=w=>({...(wounded.has(w)?{wounded:true}:{}),...(w==='jin'&&scarf.has('jin')?{scarf:'#8f2e2c'}:{})});
  const tools={look,mood:b=>['falls','staggers'].includes(b.do)?'grit':['stands','walks','waits','bows','turns'].includes(b.do)?'calm':'shout',reaction:d=>d==='blocks'?'Lunge punch':['strikes','flies'].includes(d)?'Launched':['punches','slashes'].includes(d)?'Knocked back':d==='kicks'?'Block':d==='sweeps'?'Jump':'Guard'};
  const scenes=planShots(beats).map((shot,j)=>{const b=beats[j],act=b.do?ACTIONS[b.do]:[],built=SHOTS[shot].build(b,tools);
   const s=makeScene({background:PLACES[page.place],title:page.title+' · '+(j+1),text:b.tell||b.say||'',speaker:b.say?person(b.who,{}).name:'',lettering:b.say?'speech':'caption',effect:act[1]||'none',sfx:act[2]||'',...built,seed:++seed});
   s.actors.forEach((a,k)=>{a.id=`c${n}p${pi}s${j}a${k}`;if(a.groupId)a.groupId=`c${n}p${pi}s${j}g`});return s});
  return{title:String(pi+1).padStart(2,'0')+' · '+page.title,scenes};
 });
 return changeEra({format:'olorh-visual-story-v1',title:story.title,chapter:n,chapterTitle:chapter.title,era:'ancient',assets:[],pages},'ancient');
}
