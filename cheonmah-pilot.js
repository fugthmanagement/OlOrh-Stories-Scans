// Original Chapter 1 scene directions: the same scene tools are used by the visual composer.
// A scene remains editable (camera, background, actors, props, effects, lettering).
import {makeActor,makeScene,groupActor,changeEra} from './cheonmah-art.js';
export function createPilot(){
 const hero=(props)=>makeActor(0,{name:'Jin Ha',...props});
 const guard=(props)=>makeActor(2,props);
 const elder=(props)=>makeActor(1,props);
 const sc=(seed,title,props)=>makeScene({seed,title,...props});
 const p={format:'olorh-visual-story-v1',title:'Cheon-Mah',chapter:1,chapterTitle:'The Bell Beyond the Pass',era:'ancient',assets:[],pages:[
 {title:'01 · The mountain',scenes:[
 sc(401,'Morning above the Black Pine pass',{height:1000,background:'Mountain pass',effect:'wind',text:'At the northern edge of the martial world, the road disappeared into the clouds.'}),
 sc(404,'The road through the pines',{height:740,background:'Pine forest',actors:[hero({x:352,y:395,scale:1.55,pose:'Walk',weapon:'sheathed'})],lettering:'bottom'}),
 sc(407,'The warning bell',{height:620,background:'Sect gate',prop:'bell',text:'DONG…',lettering:'bottom',effect:'wind'}),
 sc(410,'A traveler sees the gate',{height:850,background:'Mountain pass',actors:[hero({x:355,y:610,scale:4.8,shot:'close',pose:'Look back',facing:'left',weapon:'none'})],text:'That is not the hour bell.',lettering:'speech'})
 ]},
 {title:'02 · The gate',scenes:[
 sc(501,'The guards bar the road',{height:850,background:'Sect gate',actors:groupActor(guard({y:490,scale:1.98,pose:'Guard',weapon:'sheathed'}),4),text:'Stop. The Black Pine Sect has closed this pass.',lettering:'speech'}),
 sc(504,'Jin Ha stands across from the captain',{height:740,background:'Courtyard',actors:[hero({x:191,y:432,scale:1.68,pose:'Stand'}),guard({x:525,y:426,scale:1.7,facing:'left',pose:'Draw'})],text:'Let the medicine cart through.',lettering:'speech'}),
 sc(507,'The stranded medicine cart',{height:640,background:'Village road',prop:'transport',actors:[guard({x:170,y:350,scale:1.2,pose:'Walk',weapon:'none'})],text:'The village has only one night left.',lettering:'bottom'}),
 sc(510,'The captain reaches for steel',{height:850,background:'Sect gate',actors:[guard({x:345,y:590,scale:4.6,shot:'close',pose:'Draw',weapon:'drawn',face:3})],effect:'wind',text:'Then you can wait with them.',lettering:'speech'})
 ]},
 {title:'03 · A single motion',scenes:[
 sc(601,'The captain lunges',{height:800,background:'Stone bridge',actors:[guard({x:490,y:475,scale:1.8,facing:'left',pose:'Slash',weapon:'drawn'}),hero({x:215,y:500,scale:1.9,pose:'Guard',weapon:'sheathed'})],effect:'wind'}),
 sc(604,'Jin sweeps his sleeve and arrests the blade',{height:800,background:'Stone bridge',actors:[hero({x:252,y:473,scale:2.0,pose:'Slash',weapon:'none'}),guard({x:493,y:475,scale:1.8,facing:'left',pose:'Guard',weapon:'drawn'})],effect:'slash'}),
 sc(607,'Steel drops; the guard kneels',{height:800,background:'Stone bridge',actors:[hero({x:250,y:477,scale:1.8,pose:'Stand',weapon:'sheathed'}),guard({x:520,y:492,scale:1.6,facing:'left',pose:'Kneel',weapon:'none'})],effect:'impact',text:'CLANG',lettering:'bottom'}),
 sc(610,'An elder watches from the gate',{height:920,background:'Sect gate',actors:[elder({x:365,y:605,scale:4.8,shot:'close',pose:'Stand',weapon:'none'})],text:'Who taught you the Empty Palm?',lettering:'speech'})
 ]}
 ]};
 return changeEra(p,'ancient');
}
