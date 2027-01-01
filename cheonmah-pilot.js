// Cheon-Mah, chapters 1-10. Every panel is assembled with the same scene tools the visual editor exposes.
import {makeActor,makeScene,groupActor,changeEra} from './cheonmah-art.js';
const JIN={name:'Jin Ha'},CAPTAIN={name:'Captain Mok'};
const jin=(p={})=>makeActor(0,{...JIN,weapon:'none',...p});
const elder=(p={})=>makeActor(1,{weapon:'none',...p});
const guard=(p={})=>makeActor(2,p);
const who={j:jin,e:elder,g:guard};
// Camera recipes. "t" is the caption, "o" holds extra scene or actor settings.
const base=(title,bg,o)=>({title,background:bg,lettering:'caption',...o});
const wide=(bg,t='',o={})=>makeScene(base('Wide view',bg,{height:820,text:t,effect:'wind',...o}));
const black=(t,o={})=>makeScene(base('Narration','Ink black',{height:420,text:t,...o}));
// Keep whole bodies in frame: feet sit just above the bottom edge or the bottom caption.
const stand=(h,scale,o)=>Math.round(h-(o.lettering==='bottom'&&o.text?170:55)-165*scale);
const solo=(w,bg,pose,t='',o={},a={})=>{const h=o.height||1000,k=a.scale||2.9;return makeScene(base('Action',bg,{height:h,text:t,actors:[who[w]({pose,x:360,y:stand(h,k,{...o,text:t}),...a,scale:k})],...o}))};
const face=(w,bg,expression,t='',o={},a={})=>makeScene(base('Close up',bg,{height:900,text:t,breath:true,actors:[who[w]({expression,x:360,y:900,scale:7.4,shot:'close',...a})],...o}));
const duel=(bg,l,r,t='',o={})=>{const y=stand(980,2.15,{...o,text:t});return makeScene(base('Third person',bg,{height:980,text:t,actors:[who[l.w||'j']({x:200,y,scale:2.15,facing:'right',...l}),who[r.w||'e']({x:520,y,scale:2.15,facing:'left',...r})],...o}))};
// Over-the-shoulder: the viewer stands just behind one fighter.
const shoulder=(bg,near,far,t='',o={})=>makeScene(base('Over the shoulder',bg,{height:1000,text:t,actors:[who[far.w||'e']({x:470,y:520,scale:2.2,facing:'left',...far}),who[near.w||'j']({x:150,y:1010,scale:4.6,view:'back',shot:'close',...near})],...o}));
// First person: you see your own hands and your opponent.
const pov=(bg,hands,w,a,t='',o={})=>makeScene(base('Your eyes',bg,{height:1040,text:t,pov:hands,actors:[who[w]({x:360,y:480,scale:3,facing:'left',...a})],...o}));
const army=(bg,n,t='',o={},a={})=>makeScene(base('The sect gathers',bg,{height:880,text:t,actors:groupActor(guard({y:520,scale:2.4,pose:'Guard',weapon:'drawn',...a}),n),...o}));
const say={lettering:'speech'},low={lettering:'bottom'};
const hurt={wounded:true,scarf:'#8f2e2c'};

const CHAPTERS=[
['The Bell Beyond the Pass',[
 ['The mountain',[wide('Mountain pass','Beyond the last village, the road climbs into the clouds.',{height:1100}),solo('j','Pine forest','Walk','Nine days on foot. One name to ask for.',low),solo('j','Pine forest','Walk step','',{height:900},{facing:'right',scale:3.4}),face('j','Night sky','tired','Elder Seo lives past that gate.',say),wide('Sect gate','The warning bell.',{prop:'bell',sfx:'DONG',height:760,...low})]],
 ['The gate',[army('Sect gate',4,'Stop. The Black Pine pass is closed.',say),duel('Courtyard',{pose:'Stand'},{w:'g',pose:'Draw',weapon:'drawn'},'I only want the old man.',say),face('j','Night sky','calm','Move. Please.',say),face('g','Blood moon','angry','Then crawl back down.',say,{weapon:'drawn'}),shoulder('Courtyard',{pose:'Guard'},{w:'g',pose:'Sword high',weapon:'drawn',expression:'shout'},'',{sfx:'SHIING'})]],
 ['A single motion',[pov('Stone bridge','palm','g',{pose:'Slash',weapon:'drawn',expression:'shout'},'',{effect:'slash',sfx:'SWISH'}),duel('Stone bridge',{pose:'Palm strike'},{w:'g',pose:'Knocked back',weapon:'drawn',expression:'shocked'},'',{effect:'impact',sfx:'THOOM'}),duel('Stone bridge',{pose:'Stand'},{w:'g',pose:'Kneel',expression:'tired'},'What... was that hand?',say),solo('e','Sect gate','Arms crossed','An old man had been watching the whole time.',low),face('e','Night sky','calm','Who taught you the Empty Palm?',say)]]
]],
['The Question',[
 ['An old roof',[wide('Courtyard','He poured one cup of tea. Not two.'),duel('Courtyard',{pose:'Kneel'},{pose:'Stand'},'My mother taught me. Who taught her?',say),face('e','Night sky','closed','Drink nothing. Ask nothing. Go home.',say),face('j','Night sky','calm','My home burned.',say)]],
 ['Silence',[duel('Courtyard',{pose:'Bow'},{pose:'Arms crossed'},'Three days I will bow, Elder.',say),solo('j','Blood moon','Kneel','The first night it rained.',low),solo('j','Night sky','Kneel','The second night his knees split.',low,{expression:'tired'}),solo('e','Courtyard','Look back','The third morning, the old man walked past him.',low)]],
 ['The wrong word',[shoulder('Courtyard',{pose:'Stand'},{pose:'Look back'},'Tell me who burned my village!',say),face('e','Night sky','calm','Dead people do not need answers.',say),face('j','Blood moon','angry','',{height:760,sfx:'CRACK'}),black('Something inside him stopped bowing.')]]
]],
['If You Will Not Speak',[
 ['The first blow',[face('j','Blood moon','shout','THEN I WILL BEAT IT OUT OF YOU!',say),solo('j','Courtyard','Sprint','',{effect:'wind',sfx:'TAT TAT'}),pov('Courtyard','fists','e',{pose:'Arms crossed'},'He did not even raise his hands.',low),duel('Courtyard',{pose:'Punch',expression:'grit'},{pose:'Bow'},'',{effect:'impact',sfx:'WHOOSH'})]],
 ['One sleeve',[shoulder('Courtyard',{pose:'Punch'},{pose:'Block',expression:'calm'},'Too slow.',say),duel('Courtyard',{pose:'High kick',expression:'shout'},{pose:'Low sweep'},'',{effect:'slash',sfx:'FWIP'}),pov('Night sky','fists','e',{pose:'Palm strike',expression:'calm'},'',{sfx:'PAAK',effect:'impact'}),solo('j','Night sky','Knocked back','The sky and the ground traded places.',low,{expression:'shocked'})]],
 ['Again',[solo('j','Courtyard','Stagger','Again.',say,{expression:'grit',...hurt}),duel('Courtyard',{pose:'Flying kick',expression:'shout',...hurt},{pose:'Block'},'',{effect:'slash',sfx:'KWAA'}),duel('Courtyard',{pose:'Knocked back',expression:'shocked',...hurt},{pose:'Palm strike'},'',{effect:'impact',sfx:'BOOM'}),face('j','Blood moon','grit','Answer... me...',say,hurt)]]
]],
['What the Hands Say',[
 ['Lesson in pain',[solo('e','Night sky','Arms crossed','You fight like a man who wants to die.',say),solo('j','Courtyard','Kneel','I fight like a man with nothing else.',say,{expression:'grit',...hurt}),face('e','Night sky','angry','That is the same thing, boy.',say),wide('Mountain pass','By dawn he had fallen forty-one times.')]],
 ['Forty-two',[solo('j','Courtyard','Guard','This time he did not charge.',low,hurt),duel('Courtyard',{pose:'Guard',...hurt},{pose:'Stand'},'He waited. He watched the old man breathe.'),pov('Courtyard','palm','e',{pose:'Punch',expression:'grit'},'',{sfx:'SHK',effect:'wind'}),duel('Courtyard',{pose:'Palm strike',...hurt},{pose:'Block',expression:'shocked'},'',{effect:'impact',sfx:'TOK'})]],
 ['A torn sleeve',[face('e','Blood moon','shocked','My sleeve...',say),face('j','Night sky','smirk','One answer. You owe me one.',say,hurt),duel('Courtyard',{pose:'Stagger',...hurt},{pose:'Arms crossed'},'Your mother was my disciple.',say),black('Then the ground rushed up.',low)]]
]],
['Fever Night',[
 ['Dream of fire',[wide('Blood moon','The village. The smoke. The black banners.',{effect:'wind'}),army('Blood moon',6,'',{sfx:'FWOOSH'},{expression:'angry'}),face('j','Blood moon','tears','I could not reach her.',say,hurt),black('Her hand opened. The palm was empty.')]],
 ['Waking',[face('j','Ink black','shocked','',{sfx:'HUFF'},hurt),solo('e','Night sky','Kneel','You called for her all night.',say),face('j','Night sky','tears','Did she suffer?',say),face('e','Night sky','closed','...',say)]],
 ['The second truth',[duel('Courtyard',{pose:'Kneel'},{pose:'Look back'},'She left the sect to hide something.',say),face('e','Night sky','calm','A manual. The Heaven Demon Art.',say),face('j','Night sky','shocked','Cheonma...',say),wide('Mountain pass','Far below, torches began to climb.',low)]]
]],
['Black Banners',[
 ['Torches',[wide('Night sky','They had followed him here.',{sfx:'DUM DUM'}),army('Mountain pass',8,'Bring out the woman’s son!',say),solo('e','Sect gate','Stand','Stay inside.',say),face('j','Night sky','angry','You still have not finished answering.',say)]],
 ['At the gate',[shoulder('Sect gate',{w:'e',pose:'Arms crossed'},{w:'g',pose:'Sword high',weapon:'drawn',expression:'shout'},'Old man. Step aside.',say),duel('Sect gate',{w:'e',pose:'Palm strike'},{w:'g',pose:'Knocked back',weapon:'drawn',expression:'shocked'},'',{effect:'impact',sfx:'KOONG'}),army('Sect gate',5,'All of you. At once!',say,{expression:'shout',pose:'Run'}),solo('e','Night sky','Guard','Sixty years had made him tired.',low)]],
 ['One cough',[face('e','Blood moon','grit','Kh—',say,{wounded:true}),solo('e','Courtyard','Kneel','Blood on white hair.',low,{wounded:true}),face('j','Blood moon','shout','GET AWAY FROM HIM!',say,hurt),solo('j','Sect gate','Jump','',{effect:'slash',sfx:'KWAANG'},hurt)]]
]],
['The Borrowed Sword',[
 ['Steel',[solo('j','Courtyard','Draw','The captain’s fallen sword felt heavy.',low,{weapon:'drawn',...hurt}),pov('Courtyard','sword','g',{pose:'Sword high',weapon:'drawn',expression:'shout'},'',{sfx:'SHIING'}),duel('Courtyard',{pose:'Slash',weapon:'drawn',...hurt},{w:'g',pose:'Block',weapon:'drawn',expression:'grit'},'',{effect:'slash',sfx:'KAANG'}),duel('Courtyard',{pose:'Low sweep',weapon:'drawn',...hurt},{w:'g',pose:'Jump',weapon:'drawn'},'',{sfx:'SWEEP',effect:'wind'})]],
 ['Surrounded',[army('Courtyard',7,'He is only one boy!',say,{expression:'angry'}),solo('j','Night sky','Sword high','One boy. One borrowed sword.',low,{weapon:'drawn',...hurt}),shoulder('Courtyard',{pose:'Guard',weapon:'drawn'},{w:'g',pose:'Run',weapon:'drawn',expression:'shout'},''),pov('Courtyard','sword','g',{pose:'Knocked back',weapon:'drawn',expression:'shocked'},'',{effect:'impact',sfx:'CHWAK'})]],
 ['The captain',[face('g','Blood moon','smirk','Your mother begged too.',say,{name:'Captain Mok',face:3}),face('j','Ink black','closed','',{height:760}),face('j','Blood moon','angry','Say that again.',say,hurt),black('The sword began to hum.',low)]]
]],
['The Bridge',[
 ['Running',[wide('Stone bridge','He carried the old man on his back.'),solo('j','Stone bridge','Run','Do not sleep, Elder!',say,hurt),solo('j','Pine forest','Sprint','',{sfx:'TAT TAT',effect:'wind'},hurt),army('Stone bridge',6,'Cut the ropes!',say,{pose:'Run'})]],
 ['The narrow place',[solo('e','Night sky','Stagger','Put me down. Watch my feet.',say,{wounded:true}),duel('Stone bridge',{w:'e',pose:'Palm strike',wounded:true},{w:'j',pose:'Guard',...hurt},'Like water pouring. Not like a hammer.',say),pov('Stone bridge','palm','g',{pose:'Sprint',weapon:'drawn',expression:'shout'},'Pour.',{...say,effect:'wind'}),duel('Stone bridge',{pose:'Palm strike',...hurt},{w:'g',pose:'Knocked back',weapon:'drawn',expression:'shocked'},'',{effect:'impact',sfx:'BOOM'})]],
 ['Side by side',[duel('Stone bridge',{pose:'Punch',expression:'shout',...hurt},{w:'e',pose:'High kick',wounded:true},'Back to back for the first time.',low),face('e','Night sky','smirk','Not terrible.',say,{wounded:true}),face('j','Night sky','smirk','Is that an answer?',say,hurt),wide('Stone bridge','The bridge fell behind them, and the torches with it.',{sfx:'KRAAK'})]]
]],
['The Last Question',[
 ['Snow line',[wide('Mountain pass','Above the clouds there was nowhere left to run.'),solo('e','Mountain pass','Stand','Fight me. Properly.',say,{wounded:true}),face('j','Night sky','shocked','You are half dead.',say),face('e','Blood moon','angry','And you still want your answer.',say,{wounded:true})]],
 ['Master and disciple',[shoulder('Mountain pass',{pose:'Guard'},{pose:'Guard',wounded:true},'Who burned my village?',say),pov('Mountain pass','fists','e',{pose:'Flying kick',expression:'shout',wounded:true},'',{sfx:'FWAA',effect:'wind'}),duel('Mountain pass',{pose:'Block',expression:'grit'},{pose:'Punch',expression:'shout',wounded:true},'',{effect:'slash',sfx:'KWAA'}),duel('Mountain pass',{pose:'Palm strike',expression:'shout'},{pose:'Palm strike',expression:'shout',wounded:true},'',{effect:'impact',sfx:'KOOOONG'})]],
 ['The name',[solo('e','Night sky','Kneel','Good. Now you can survive hearing it.',say,{wounded:true,expression:'smirk'}),face('e','Night sky','tired','The Alliance Lord. My own sworn brother.',say,{wounded:true}),face('j','Ink black','tears','...',say),black('He had his answer. It was not enough.')]]
]],
['Cheonma',[
 ['The manual',[solo('e','Courtyard','Kneel','It was never a book. It was what she taught your body.',say,{wounded:true}),face('j','Night sky','calm','Then teach me the rest.',say),duel('Courtyard',{pose:'Bow'},{pose:'Stand'},'This time the old man bowed back.',low),wide('Mountain pass','One winter passed. Then two.')]],
 ['Forms',[solo('j','Mountain pass','Palm strike','The first form: Empty Palm.',low,{scarf:'#8f2e2c'}),solo('j','Pine forest','High kick','The second: Falling Pine.',low,{scarf:'#8f2e2c'}),solo('j','Night sky','Flying kick','The third: Crossing Heaven.',low,{scarf:'#8f2e2c'}),solo('j','Blood moon','Sword high','The fourth had no name yet.',low,{weapon:'drawn',scarf:'#8f2e2c'})]],
 ['Descent',[face('j','Blood moon','calm','Alliance Lord. I am coming down.',say,{scarf:'#8f2e2c'}),army('Sect gate',8,'Who goes there?!',say),solo('j','Sect gate','Walk','Tell him...',say,{scale:3.5,scarf:'#8f2e2c',weapon:'sheathed'}),face('j','Blood moon','smirk','...Cheonma is here.',say,{scarf:'#8f2e2c'}),black('END OF BOOK ONE')]]
]]
];
export const CHAPTER_TITLES=CHAPTERS.map(c=>c[0]);
export function createChapter(number=1){
 const n=Math.max(1,Math.min(CHAPTERS.length,Math.trunc(+number)||1)),[chapterTitle,pages]=CHAPTERS[n-1];
 let seed=n*1000;
 const p={format:'olorh-visual-story-v1',title:'Cheon-Mah',chapter:n,chapterTitle,era:'ancient',assets:[],pages:pages.map(([title,scenes],i)=>({title:String(i+1).padStart(2,'0')+' · '+title,scenes:scenes.map((s,j)=>{
  const scene=structuredClone(s);scene.seed=++seed;scene.title=title+' · '+(j+1);scene.actors.forEach((a,k)=>{a.id=`c${n}p${i}s${j}a${k}`;if(a.groupId)a.groupId=`c${n}p${i}s${j}g`});
  if(scene.pov){scene.povCloth='#343e53';scene.povSkin='#d1ad94'}return scene})}))};
 return changeEra(p,'ancient');
}
export const createPilot=()=>createChapter(1);
