import {drownedScene,harborScene,bansheeQueen,facelessPuppet,glassCreature,energySlash,queenAttack,keyFor,seeded} from "./cinematic-art.js?v=1.17";
import{pairedActors}from"./pose-choreography.js?v=1.17";
// Original manuscript continuity director. Source anchors apply only to the original imported Mael story.
// A saved/local project already normalized has different panel IDs; its editable choices are never redrawn.
const inRange=(a,lo,hi)=>a>=lo&&a<=hi;
const sourceIds=/^maelstory-([123])-b-/;
export const directedSceneIds=["guild-white","guild-remote","guild-report","guild-drowned","clinic","clinic-porter","clinic-status","clinic-phone","clinic-hand","clinic-window","travel-report","travel-montage","haiti-storm","haiti-ruins","haiti-rooftop","haiti-shelter","haiti-airstrip","haiti-rescue","haiti-child","haiti-memorial","haiti-camp","haiti-school","haiti-church","haiti-rebuild","haiti-coast","haiti-portal","haiti-bunker","haiti-lab","haiti-containment","haiti-alarm","haiti-sky","haiti-brokenblade","haiti-burden","busan-harbor","busan-barrier","busan-ops","nest-drowned","nest-puppet","nest-thread","nest-horde","nest-mechanic","nest-queen","nest-bubbles","nest-release","nest-fall","nest-battle","nest-core","nest-collapse","nest-rescue","council-black","council-report","guild-hall"];
export function directStoryPanel(p,presets=[],story){
 const match=sourceIds.exec(p.id||"");if(story!=="maelstory"||!match||!Number.isInteger(p.sourceAnchor))return p;
 const n=+match[1],a=p.sourceAnchor,H=p.height||650,t=String(p.sourceText||"");
 const nonfig=(p.layers||[]).filter(l=>!["character","hand","set","image"].includes(l.type)),cast=[];
 const actor=(name,x=360,y=H*.64,extra={})=>{
  const old=(p.layers||[]).find(l=>l.type==="character"&&l.name===name)||(Array.isArray(presets)?presets.find(l=>l?.name===name):null);if(!old)return;
  cast.push({...old,type:"character",id:p.id+"-direct-"+cast.length,x,y,scale:.85,shot:"waist",pose:"standing",expression:"calm",headYaw:0,bodyYaw:0,headRoll:0,headPitch:0,rotation:0,opacity:1,flip:false,propStyle:"none",...extra});
 };
 const hand=(skin="#a66c52",x=360,y=H*.66,scale=2.45,gesture="open")=>cast.push({type:"hand",name:"Source hand detail",id:p.id+"-direct-hand",x,y,scale,rotation:0,opacity:1,flip:false,skin,sleeve:"#4c5863",gesture});
 const result=(storyScene,background="room",motif="none",more={})=>({...p,storyScene,background,motif,crowd:false,layers:[...cast,...nonfig.map(l=>{if(l.type!=="bubble"||l.kind==="caption")return l;if(n===2&&[116,120,124,131,150].includes(a)){const x=Math.min(705-(l.width||300)/2,510);return {...l,x,speaker:"Banshee Queen",tail:"right",tailTargetX:555}}const speaker=cast.find(c=>c.type==="character"&&c.name===l.speaker)||cast.filter(c=>c.type==="character"&&c.expression==="talking").length===1&&cast.find(c=>c.type==="character"&&c.expression==="talking");return speaker?{...l,speaker:speaker.name,tailTargetX:speaker.x,tail:speaker.x<l.x-12?"left":speaker.x>l.x+12?"right":"center"}:{...l,speaker:"",tail:"none",tailTargetX:undefined}})],...more});
 const cheon=(x,y,extra={})=>actor("Cheon Ito Kabouke",x,y,{outfitStyle:"suit",outfit:"#192334",propStyle:"sheathed-sword",propSide:"hip",...extra});
 if(n===1&&(inRange(a,57,81)||inRange(a,86,96)||inRange(a,215,222))){
  if(inRange(a,69,70)||a===73||a===74||a===76||a===87||a===89){
   const remote=a===73?"Marcus Crowe":"Elias Stormwell";actor(remote,360,H*.56,{shot:"portrait",scale:.8,expression:"talking",outfitStyle:"casual"});
   return result("guild-remote","office");
  }
  if(inRange(a,215,222))return result("guild-drowned","office");
  if([57,58,59,60,61,62,63,79,80,81,86,88,91,92,93,94,95].includes(a)){
   if(![58,80,81,91,92,93,94,95].includes(a))cheon(a===59?360:260,H*.57,{shot:"waist",scale:a===59?1.11:1.0,pose:"at-ease",expression:a===86||a===88?"talking":"calm"});
   if(a===57){actor("Victor Hale",535,H*.67,{outfitStyle:"suit",pose:"seated",headYaw:-45,scale:.61});actor("Yuna Baek",115,H*.67,{pose:"seated",headYaw:40,scale:.63});}
  }else if([67,68,72,78,90].includes(a))actor("Victor Hale",360,H*.54,{outfitStyle:"suit",pose:a===72?"pointing":"seated",expression:[68,72,78,90].includes(a)?"talking":"calm",scale:.9});
  else if(a===71)actor("Yuna Baek",360,H*.57,{pose:"seated",expression:"talking",headYaw:-30});
  else if(a===75)actor("Nadine Saint-Fleur",360,H*.57,{pose:"seated",expression:"talking"});
  else if(a===77)actor("Han Seojun",552,H*.58,{shot:"full",scale:.66,expression:"talking",headYaw:-40});
  return result([64,65,66,81,90,96].includes(a)?"guild-report":"guild-white","office");
 }
 if(n===1&&a===97){
  if(/interface|treatment steps/i.test(t)&&!(/dying C-Rank/i.test(t)))return result("clinic-status","hospital");
  actor("Mael Pierre",150,H*.57,{headYaw:45,bodyYaw:30,shot:"full",scale:.76});
  actor("C-Rank porter",452,H*.64,{pose:"at-ease",shot:"waist",rotation:90,scale:.65,expression:"closed"});
  return result("clinic-porter","hospital");
 }
 if(n===1&&inRange(a,98,116)){return result("clinic-status","void")}
 if(n===1&&inRange(a,277,329)){
  if(inRange(a,281,286)||inRange(a,305,310)||a===280||a===303)return result("clinic-status","hospital");
  if(inRange(a,319,322)||inRange(a,327,328))return result("clinic-phone","hospital");
  if(a===278||a===313||a===325){hand("#a66c52",360,H*.67,2.4,a===325?"open":"relaxed");return result("clinic-hand","hospital");}
  if(a===316)return result("clinic-window","hospital");
  if([317,318,323,324,326].includes(a)){actor("Mael Pierre",340,H*.58,{pose:"reading",propStyle:"phone",propSide:"hand",headPitch:22});return result("clinic","hospital");}
  if([279,289,290,299,302,304,315].includes(a)){
   actor("Volunteer",380,H*.56,{pose:"seated",shot:a===279||a===315?"portrait":"full",scale:a===279||a===315?.96:.83,injury:a===279?"nosebleed":"",headYaw:-20,expression:a===315?"sad":a===299?"talking":"calm",eyeStyle:a===315?"tearful":"auto",mouthStyle:a===279?"neutral":"auto"});
  }else if([277,288,292,293,300,301,311,312,314,329].includes(a)){
   actor("Volunteer",180,H*.62,{pose:"seated",shot:"full",headYaw:45,bodyYaw:25,scale:.88,expression:a===312?"shock":"calm"});
   actor("Mael Pierre",490,H*.55,{shot:"full",scale:.86,headYaw:-45,bodyYaw:-28,pose:a===288||a===301||a===314?"speaking":"standing",expression:a===311?"closed":a===288||a===301||a===314?"talking":"calm"});
   if(a===277||a===288||a===312)actor("Clinic doctor",615,H*.48,{shot:"waist",scale:.57,headYaw:-40,pose:"reading",propStyle:"tablet",propSide:"hand",expression:a===312?"talking":"calm"});
  }else if(a===287)actor("Mael Pierre",360,H*.55,{shot:"portrait",scale:1,expression:"sad",headYaw:-20});
  // Risks and previous loss are exposition, not a fabricated seizure or additional victims.
  return result("clinic","hospital");
 }
 if(n===1&&(a===82&&/Haitian First Guild|Ghana/i.test(t)||a===123)){
  if(a===123&&/Victor scrolled/i.test(t))actor("Victor Hale",155,H*.59,{outfitStyle:"suit",pose:"seated",expression:"talking",headYaw:40,scale:.8});
  return result(a===123?"travel-report":"travel-montage",a===123?"office":"street");
 }
 if(n===1&&inRange(a,223,276)){
  if(inRange(a,264,276)){
   cheon(230,H*.65,{shot:"full",pose:"walking",headYaw:35,scale:.87});
   if(a===266||a===267||a===276)actor("Jisoo Han",490,H*.64,{shot:"full",pose:"walking",headYaw:-35,expression:a===267?"talking":"calm",scale:.84});
   return result("guild-hall","office");
  }
  const remote={230:"Elias Stormwell",232:"Marcus Crowe",234:"Aiko Min-Seo Kabouke",247:"Elias Stormwell",260:"Elias Stormwell"}[a];
  if(remote){actor(remote,360,H*.55,{shot:"portrait",scale:.84,expression:"talking"});return result("guild-remote","office")}
  if([224,225,250].includes(a))actor("Nadine Saint-Fleur",360,H*.59,{pose:"standing",expression:"talking"});
  else if([226,228,229,244,246].includes(a))actor("Jisoo Han",360,H*.59,{expression:"talking",pose:"reading",propStyle:"tablet",propSide:"hand"});
  else if([227,252].includes(a))actor("Yuna Baek",360,H*.59,{expression:"talking",pose:"seated"});
  else if([231,256,258].includes(a))actor("Victor Hale",360,H*.59,{outfitStyle:"suit",expression:"talking",pose:"reading",propStyle:"tablet",propSide:"hand"});
  else if(a===233)actor("Han Seojun",560,H*.60,{shot:"full",scale:.8});
  else if(![223,236,237,238,239,240,241,255].includes(a))cheon(350,H*.59,{shot:"waist",expression:[243,245,249,251,254,259,262].includes(a)?"talking":"calm",pose:[261,263].includes(a)?"walking":"standing"});
  return result(inRange(a,235,241)?"guild-report":a===248?"guild-drowned":"guild-white","office");
 }
 if(n===2){
  const hero=(x=220,y=H*.66,extra={})=>actor("Cheon Ito Kabouke",x,y,{outfitStyle:"long-coat",outfit:"#192334",accent:"#283745",shot:"full",scale:1.15,headYaw:60,bodyYaw:42,propStyle:"sheathed-sword",propSide:"hip",...extra});
  const fighting=(x=210,y=H*.59,extra={})=>hero(x,y,{shot:"full",pose:"sword-ready",propStyle:"drawn-sword",propSide:"hand",expression:"angry",headYaw:72,bodyYaw:52,...extra});
  if(inRange(a,28,60)){
   if(a===34||a===35||a===37||a===45||a===53){actor("Min Jae",350,H*.59,{pose:"reading",expression:a===35||a===37?"talking":"calm",outfitStyle:"uniform",headYaw:35});return result("busan-barrier","street")}
   if(inRange(a,39,43)||a===47||a===48||a===50||a===54){actor("Operations officer",350,H*.59,{pose:"reading",expression:"talking",propStyle:"tablet",propSide:"hand"});return result("busan-ops","office")}
   if([33,36,38,44,46,49,51,56,57,59,60].includes(a))hero(a>=57?350:210,H*.64,{shot:a===36||a===38||a===46?"waist":"full",scale:a===51?.98:1.15,headYaw:a===44?40:a>=57?165:35,headPitch:a===44?-20:0,pose:a===51?"reach":a>=57?"walking":"standing",expression:[36,38,46,49].includes(a)?"talking":"calm"});
   return result("busan-harbor","street");
  }
  if(inRange(a,61,103)){
   if(a<=66||a===83){if(a>=64)hero(300,H*.61,{headYaw:45,rotation:a===64||a===65?-23:0,pose:"standing",scale:1.12});return result("nest-drowned","void")}
   if(inRange(a,67,75)){
    if([69,73,74,75].includes(a))fighting(190,H*.64,{pose:a===69?"reach":"guard",expression:"calm"});
    else if(a===70)hero(190,H*.65);
    return result("nest-puppet","void");
   }
   if(inRange(a,76,82)){if([76,77,78].includes(a))fighting(210,H*.64);if(a===81||a===82)hero(240,H*.62,{shot:"waist",propStyle:"drawn-sword",propSide:"hand",headPitch:20,expression:a===82?"talking":"calm"});return result("nest-thread","void")}
   if(inRange(a,84,89)){if(a===88||a===89)fighting(200,H*.65,{pose:a===88?"walking":"guard",expression:"calm"});return result("nest-horde","void")}
   if([90,91,94,97,99,102].includes(a))fighting(220,H*.66);
   else if([100,101,103].includes(a))hero(200,H*.65,{propStyle:"drawn-sword",propSide:"hand"});
   return result("nest-mechanic","void");
  }
  if(inRange(a,104,110)){
   actor(a>=109?"Min Jae":"Monitoring technician",350,H*.61,{shot:"waist",pose:"reading",expression:a===105?"shock":"talking"});return result("busan-ops","office");
  }
  if(inRange(a,111,172)){
   if(inRange(a,111,122)){
    if([111,117,118,121].includes(a))hero(190,H*.67,{shot:a===118?"waist":"full",expression:a===118?"talking":"calm",propStyle:"drawn-sword",propSide:"hand"});
    return result("nest-queen","void");
   }
   if(inRange(a,123,135)){if([124,125,132,133,134].includes(a))hero(180,H*.67,{shot:"full",pose:a===133||a===134?"guard":"standing",propStyle:"drawn-sword",propSide:"hand"});return result("nest-bubbles","void")}
   if(inRange(a,136,143)){fighting(175,H*.67,{pose:a===136||a===137?"walking":"guard",expression:"calm"});return result("nest-release","void")}
   if(inRange(a,144,148)){if(a===146)fighting(190,H*.65,{expression:"calm"});return result("nest-fall","void")}
   if(inRange(a,149,152)){if(a!==149)hero(200,H*.64,{shot:a===152?"waist":"full",propStyle:"drawn-sword",propSide:"hand",expression:a===152?"talking":"calm"});return result("nest-queen","void")}
   if(inRange(a,153,166)){
    if(a>=159){const pose={159:"sword-ready",160:"sword-sweep",161:"sword-sweep",162:"sword-low",163:"sword-guard",164:"sword-lunge",165:"sword-guard",166:"sword-sweep"}[a];
     fighting(a===164?175:210,H*.53,{pose,scale:a===159?1.08:a===164?1.02:1.15,headPitch:a===162?17:0,expression:a===159?"calm":"angry",eyeStyle:a===159?"almond":"determined",mouthStyle:a===159?"neutral":"clenched"});
    }
    return result("nest-battle","void")}

   if(a===167||a===168||a===169||a===170){if(a===167)fighting(190,H*.55,{pose:"sword-thrust",expression:"calm"});return result("nest-core","void")}
   hero(270,H*.65,{pose:"walking",propStyle:"sheathed-sword"});return result("nest-collapse","void");
  }
  if(inRange(a,173,185)){
   if(a===183){
    const pair=pairedActors("infant-handover",{height:H,first:{bodyBuild:"athletic"},second:{bodyBuild:"athletic"}});
    hero(pair[0].x,pair[0].y,{...pair[0],outfitStyle:"long-coat",outfit:"#192334",accent:"#283745"});
    actor("Clinic doctor",pair[1].x,pair[1].y,{...pair[1],outfitStyle:"medic",outfit:"#677b82",accent:"#d1d5cd",expression:"calm"});
   }else if(a===176||a===180||a===181||a===182){hero(340,H*.44,{shot:"waist",scale:a===182?1.29:1.12,pose:"carry-infant-one-arm",bodyYaw:26,headYaw:35,headPitch:7,propStyle:"swaddled-infant",propSide:"hand"})}
   else if(a===184){hero(525,H*.42,{shot:"full",pose:"walking-away",scale:.65,headYaw:150,bodyYaw:60,propStyle:"sheathed-sword",propSide:"hip"});actor("Clinic doctor",238,H*.60,{shot:"waist",scale:1.18,pose:"cradle-infant",outfitStyle:"medic",outfit:"#677b82",accent:"#d1d5cd",headYaw:20,headPitch:12,bodyYaw:15,propStyle:"swaddled-infant",propSide:"hand"})}
   return result("nest-rescue","street");
  }
  if(inRange(a,191,388)){
   const byAnchor={205:"Cheon Ito Kabouke",206:"Elias Stormwell",207:"Victor Hale",208:"Yuna Baek",211:"Nadine Saint-Fleur",212:"Jean-Rafael Moreau",215:"Director Kwon",216:"Travis Bell",218:"Nadine Saint-Fleur",225:"Nadine Saint-Fleur",226:"Nadine Saint-Fleur",228:"Travis Bell",234:"Victor Hale",239:"Victor Hale",241:"Elias Stormwell",248:"Yuna Baek",256:"Yuna Baek",262:"Han Seojun",264:"Elias Stormwell",266:"Han Seojun",274:"Han Seojun",285:"Jean-Rafael Moreau",295:"Victor Hale",297:"Elias Stormwell",303:"Elias Stormwell",320:"Cheon Ito Kabouke",321:"Cheon Ito Kabouke",325:"Cheon Ito Kabouke",329:"Cheon Ito Kabouke",341:"Operations officer",343:"Cheon Ito Kabouke",345:"Operations officer",348:"Elias Stormwell",349:"Nadine Saint-Fleur",350:"Jean-Rafael Moreau",356:"Operations officer",358:"Director Kwon",364:"Operations officer",366:"Victor Hale",368:"Operations officer",372:"Cheon Ito Kabouke",377:"Cheon Ito Kabouke",382:"Nadine Saint-Fleur",384:"Cheon Ito Kabouke",385:"Cheon Ito Kabouke",386:"Director Kwon",387:"Cheon Ito Kabouke",388:"Cheon Ito Kabouke"};
   const allowed=["Cheon Ito Kabouke","Elias Stormwell","Victor Hale","Yuna Baek","Nadine Saint-Fleur","Jean-Rafael Moreau","Director Kwon","Travis Bell","Operations officer",...(a>=262?["Han Seojun"]:[])],report=inRange(a,351,355)||a===369||a===370||a===373||a===374||a===375;
   let names=[byAnchor[a],...(p.layers||[]).filter(l=>l.type==="character").map(l=>l.name)].filter((x,i,z)=>allowed.includes(x)&&z.indexOf(x)===i).slice(0,2);
   if(byAnchor[a])names=[byAnchor[a]];
   if([209,210,213,232,297].includes(a)||report)names=[];
   if(a>=205)for(const [i,who] of names.entries())actor(who,names.length>1?i?500:220:360,H*.57,{shot:"waist",scale:names.length>1?.75:.90,pose:["Victor Hale","Jean-Rafael Moreau","Han Seojun","Operations officer"].includes(who)?"standing":"seated",outfitStyle:who==="Victor Hale"?"suit":presets.find(x=>x.name===who)?.outfitStyle||"suit",expression:/(said|asked|“|‘)/.test(t)?"talking":"calm",propStyle:who==="Nadine Saint-Fleur"?"tablet":"none",propSide:"hand",headYaw:names.length>1?i?-40:40:0});
   return result(report?"council-report":"council-black","office");
  }
 }
 if(n===3){
  const young=(x=360,y=H*.63,extra={})=>actor("Cheon Ito Kabouke · 2014",x,y,{ageGroup:"teen",bodyBuild:"slender",outfitStyle:"long-coat",outfit:"#333b4d",propStyle:"sheathed-sword",propSide:"hip",...extra});
  const mael=(x=360,y=H*.63,extra={})=>actor("Mael Pierre · 2014",x,y,{ageGroup:"child",bodyBuild:"slender",outfitStyle:"casual",propStyle:"book",propSide:"hand",...extra});
  const detail=String(p.cameraNote||p.title||"");
  if(inRange(a,11,57)){
   if(a<=17)return result("haiti-storm","street");
   if(inRange(a,32,37)){if(a!==34&&a!==37)actor("Haitian reporter",340,H*.59,{shot:"waist",scale:.9,pose:"speaking",expression:a===36?"shock":"talking",headYaw:a===36?-45:10});return result("haiti-rooftop","street")}
   if(inRange(a,45,48)){if(a===45||a===46)actor("Child in shelter",350,H*.65,{ageGroup:"child",shot:"waist",expression:a===46?"talking":"sad",headPitch:-15});return result("haiti-shelter","room")}
   if(a===57)return result("haiti-alarm","void");
   return result("haiti-ruins","street");
  }
  if(inRange(a,58,83)){
   if(a<=63)return result("haiti-airstrip","street");
   if(a===69||a===70||a===73||a===76||a===80){actor("Operations officer",194,H*.65,{shot:"waist",scale:.9,expression:"talking",pose:"speaking",headYaw:45});if(a===69||a===76)young(505,H*.64,{shot:"waist",headYaw:-40,scale:.88});}
   else if([72,74,75].includes(a)){if(/detail|close-up/i.test(detail)||p.motif==="detail"){hand("#b8876f",360,H*.68,2.65,"grip")}else{actor("Operations officer",190,H*.61,{pose:"reach",headYaw:45,scale:.76});young(510,H*.61,{headYaw:-45,scale:.84});}}
   else if(a!==78)young(a===77?202:360,H*.63,{shot:[64,71,77,81,83].includes(a)?"full":"waist",scale:a===68?1.05:.88,pose:a===71||a===83?"walking":a===81||a===82?"combat":"standing",expression:a===68?"sad":a===79?"talking":"calm",headYaw:a===77?150:a===68?-30:15});
   return result(a<=70?"haiti-airstrip":"haiti-ruins","street");
  }
  if(inRange(a,84,115)){
   if(a===89){
    if(/hospital/i.test(detail))return result("haiti-rescue","street");
    if(/under Cheon|street rescue|way out/i.test(detail)||p.sourceKind==="source passage"){young(230,H*.62,{shot:"full",pose:"kneel",scale:.85});for(let i=0;i<3;i++)actor("Child in shelter",378+i*100,H*.72,{shot:"full",ageGroup:"child",scale:.63,pose:i===1?"kneel":"standing",headYaw:-25,expression:"sad"});}
    return result("haiti-rescue","street");
   }
   if(a===103)return result("haiti-storm","street");
   if(a===106&&/broken sword close-up/i.test(detail))return result("haiti-brokenblade","street");
   if(a===106)return result("haiti-burden","street");
   if(a===104||a===105||a===106)young(a===106?250:360,H*.64,{shot:"full",pose:"walking",scale:.83,expression:"sad",propStyle:a===106?"none":"sheathed-sword"});
   else if(a===107){actor("Haitian healer · 2014",140,H*.61,{shot:"full",scale:.66,expression:"sad"});actor("Armored boy · 2014",340,H*.65,{ageGroup:"child",shot:"full",scale:.85});mael(530,H*.65,{shot:"full",scale:.83})}
   else if(a===108)actor("Haitian healer · 2014",360,H*.64,{shot:"waist",expression:"sad"});
   else if(a===109)actor("Armored boy · 2014",360,H*.64,{ageGroup:"child",shot:"full",scale:.94,expression:"sad"});
   else if(inRange(a,110,115))mael(360,H*.65,{shot:a===110||a===111?"waist":"portrait",pose:"reading",headPitch:12,expression:"sad",scale:1});
   else if([87,88,90,91,92,93,94,95,96,97,98,99,100,101,102].includes(a))young(340,H*.65,{shot:"full",scale:.8,expression:"sad"});
   return result(inRange(a,110,115)?"haiti-child":"haiti-ruins","street");
  }
  if(inRange(a,116,125))return result("haiti-memorial","street");
  if(inRange(a,126,141)){
   let m=/school|classroom/i.test(detail)?"haiti-school":/church/i.test(detail)?"haiti-church":/government/i.test(detail)?"haiti-rebuild":"haiti-camp";
   if(/medics|teachers|engineers|drivers|children|members/i.test(detail)){actor("Haitian healer · 2014",220,H*.61,{shot:"full",scale:.69,headYaw:40});actor("Civilian",500,H*.63,{shot:"full",scale:.69,headYaw:-40});}
   return result(m,m==="haiti-school"||m==="haiti-church"?"room":"street");
  }
  if(inRange(a,142,158)){
   let m=a>=154?"haiti-containment":/portal/i.test(detail)?"haiti-portal":/bunker/i.test(detail)?"haiti-bunker":/lab/i.test(detail)?"haiti-lab":/containment/i.test(detail)?"haiti-containment":"haiti-coast";
   if(/memorial|embassies/i.test(detail))m="haiti-memorial";
   return result(m,"city");
  }
  if(inRange(a,159,184)){
   if([164,165,166,169,171,173,175].includes(a)&&!/detail/i.test(detail))actor("Monitoring technician",320,H*.61,{shot:"waist",pose:"reading",scale:.82,expression:a===164?"shock":"talking",headYaw:25});
   if([167,168,170,172,174].includes(a))actor("Operations officer",360,H*.61,{shot:"waist",pose:"speaking",expression:"talking",headYaw:-25});
   if([179,180,181,182,184].includes(a)&&!/detail/i.test(detail))actor("Senior scientist",360,H*.59,{shot:"waist",pose:a===181?"reach":"standing",expression:a===184?"talking":"shock"});
   return result("haiti-alarm","office");
  }
  if(inRange(a,185,193))return result("haiti-sky","void");
 }
 return p;
}
const R=(x,y,w,h,f,s="none",sw=0,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const P=(d,f,s="#20232d",sw=2)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
const E=(x,y,rx,ry,f,s="none",sw=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"})[c]);
const T=(x,y,t,size=20,color="#edf4ff",weight=700)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}">${esc(t)}</text>`;
function clinical(h,window=true,id="clinic"){
 const floor=h*.68,seed=seeded(id),sky=id+"sky",shine=id+"shine";
 let s=`<defs><linearGradient id="${sky}" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#d1cab5"/><stop offset="1" stop-color="#8f9690"/></linearGradient><radialGradient id="${shine}" cx="20%" cy="38%" r="80%"><stop stop-color="#f0d3a0" stop-opacity=".56"/><stop offset="1" stop-color="#f3d4a0" stop-opacity="0"/></radialGradient></defs>`+R(0,0,720,h,`url(#${sky})`)+P(`M0 0L152 ${h*.13}H603L720 0V${h*.78}L603 ${floor}H152L0 ${h*.78}Z`,"none","#686e69",1.4)+P(`M0 0L152 ${h*.13}V${floor}L0 ${h*.78}Z`,"#a8a699","#777e73",1.8)+P(`M720 0L603 ${h*.13}V${floor}L720 ${h*.78}Z`,"#7b8a86","#626c66",1.8)+P(`M0 ${h*.78}L152 ${floor}H603L720 ${h*.78}V${h}H0Z`,"#787d76","#616c69",1.6);
 // Interrupted mortar and soft warm window light indicate real concrete block walls.
 for(let j=0;j<7;j++){const yy=h*.17+j*(h*.48/7);s+=P(`M155 ${yy}h445`,"none","#626d655d",1.2);for(let i=0;i<6;i++){const x=166+i*89+(j%2)*32;if(x<598)s+=P(`M${x} ${yy}v${h*.068}`,"none","#777d706a",.9)}}
 for(const x of [-40,134,291,442,593,758])s+=P(`M410 ${floor}L${x} ${h}`,"none","#515e59",1.3);for(const f of [.18,.37,.65,.88])s+=P(`M0 ${floor+(h-floor)*f}H720`,"none","#a5a79b44",1.1);
 if(window){s+=P(`M20 ${h*.21}L133 ${h*.25}V${h*.51}L20 ${h*.55}Z`,"#e4cfab","#5f645e",4)+P(`M25 ${h*.46}L128 ${h*.39}V${h*.51}L25 ${h*.544}Z`,"#768e79","none",0);for(let x=33;x<133;x+=24)s+=P(`M${x} ${h*.23}V${h*.535}`,"none","#59636a",3)+P(`M22 ${h*.36}L131 ${h*.38}`,"none","#67746d",3);s+=R(0,0,720,h,`url(#${shine})`)+P(`M28 ${h*.55}L133 ${h*.51} 440 ${h*.81} 324 ${h*.89}Z`,"#f2d6a538","none",0);}
 // bedside shelves and medical kit rest against actual wall plane, no window overlays over the patient.
 s+=P(`M555 ${h*.51}h96l33 22 -100 5Z`,"#b9c3b8","#556e69",2.2)+P(`M584 ${h*.51+27}h100v${h*.09}H584Z`,"#8a9c93","#4d6463",2)+P(`M584 ${h*.60}V${h*.83}M674 ${h*.60}V${h*.83}`,"none","#435858",5)+R(601,h*.475,38,h*.035,"#e0ddd0","#6c7774",1.6);
 for(let i=0;i<11;i++){const x=seed()*720,y=floor+(h-floor)*seed();s+=P(`M${x} ${y}h${4+seed()*18}`,"none","#abb6ad45",.8)}return s;
}
function display(x,y,w,h,lines,theme="red"){
 const red=theme==="red",c=red?"#f889a8":"#a6d8ee",bg=red?"#171421":"#15293c",s2=red?"#663347":"#426780";
 let s=P(`M${x} ${y+12}l12 -12H${x+w-12}l12 12V${y+h-12}l-12 12H${x+12}l-12 -12Z`,bg,s2,2.2)+P(`M${x+12} ${y+18}h24m${w-70} 0h22M${x+12} ${y+h-17}h24m${w-70} 0h22`,"none",c,2.2)+R(x+13,y+25,w-26,2,s2);
 const lineGap=Math.min(42,(h-54)/(lines.length+1));lines.forEach((line,i)=>{const size=Math.min(24,(w-44)/(Math.max(1,line.length)*.65)),yy=y+h/2+(i-(lines.length-1)/2)*lineGap+size*.30;s+=T(x+w/2,yy,line,size,i===0?"#e7e4f3":c,i===0?800:600);if(i<lines.length-1)s+=R(x+28,yy+9,w-56,.7,s2)});
 // quiet telemetry accents along the frame, no mock data replacing manuscript lines
 for(let i=0;i<4;i++)s+=R(x+18+i*12,y+h-21,7,3,i===0?c:s2);return s;
}
function uppercase(t){return String(t).split(/\n/).map(x=>x.replace(/[*#]/g,"").trim()).filter(x=>x&&/[A-Z]/.test(x)&&x===x.toUpperCase()).slice(0,5)}
function meeting(h,mode,p){
 const id=keyFor(p)+"meeting",floor=h*.67;let s=`<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#273c50"/><stop offset=".72" stop-color="#758e99"/><stop offset="1" stop-color="#4f6b7b"/></linearGradient></defs>`+R(0,0,720,h,`url(#${id})`)+P(`M0 0L142 ${h*.13}H578L720 0V${h*.78}L578 ${floor}H142L0 ${h*.78}Z`,"none","#263d4e",2.2)+P(`M0 0L142 ${h*.13}V${floor}L0 ${h*.78}Z`,"#415d6d","#243d4d",2)+P(`M720 0L578 ${h*.13}V${floor}L720 ${h*.78}Z`,"#354e60","#273d4d",2)+P(`M0 0H720L578 ${h*.13}H142Z`,"#30495a")+P(`M0 ${h*.78}L142 ${floor}H578L720 ${h*.78}V${h}H0Z`,"#344954","#526b74",1.5);
 for(const x of [15,183,351,519,687])s+=P(`M360 ${floor}L${x} ${h}`,"none","#6e85904d",1.2);
 // Shades and narrow side windows avoid a showroom of identical classroom frames.
 s+=P(`M23 ${h*.17}L118 ${h*.21}V${h*.53}L23 ${h*.61}Z`,"#86a8b5","#243e52",3)+P(`M28 ${h*.19}L78 ${h*.21} 28 ${h*.41}Z`,"#c2d9dc66","none",0)+P(`M74 ${h*.19}V${h*.57}M24 ${h*.38}L118 ${h*.37}`,"none","#516f7f",2)+P(`M603 ${h*.21}L695 ${h*.17}V${h*.61}L603 ${h*.53}Z`,"#5b7b8b","#223b4e",3)+P(`M645 ${h*.19}V${h*.57}M603 ${h*.38}L695 ${h*.38}`,"none","#304f61",2)+P(`M234 ${h*.055}H484L465 ${h*.086}H255Z`,"#a5c4cd","#677e86",1.6);
 s+=R(154,h*.155,412,h*.30,"#12283d","#20384a",5,4)+P(`M157 ${h*.155}H565V${h*.18}H157Z`,"#3b596c","none",0);
 if(mode==="guild-remote"){s+=R(160,h*.166,400,h*.275,"#263a50")+P(`M166 ${h*.23}L240 ${h*.17}M530 ${h*.18}l-48 ${h*.16}`,"none","#6c86a1",3.5);s+=T(360,h*.20,"REMOTE FEED",19)}
 else if(mode==="guild-drowned"){s+=R(162,h*.168,396,h*.274,"#152b3b");for(let x=175;x<545;x+=68)s+=P(`M${x} ${h*.18}v${h*.16}l23 -16v-${h*.16}Z`,"#294d60","#587e99",2);s+=P(`M180 ${h*.39}Q370 ${h*.28} 550 ${h*.43}`,"none","#6dabc5",3)}
 else if(mode==="guild-report"){const text=String(p.sourceText||""),line=/ABSENT|gray name|name was gray/i.test(text)?["MAEL PIERRE — ABSENT"]:/artificial status/i.test(text)?["ARTIFICIAL STATUS WINDOW"]:["KOREAN FIRST GUILD","SECURE REPORT"];s+=display(166,h*.17,388,h*.27,line,"blue")}
 else s+=T(360,h*.29,"KOREAN FIRST GUILD",26)+T(360,h*.36,"SECURE MEETING",16);
 // Asymmetric chair backs behind a single conference table. Foreground table remains an overlay for seated people.
 for(const [x,k] of [[86,.92],[215,.80],[503,.80],[641,.97]])s+=P(`M${x-29*k} ${h*.58}q0 -${h*.09} ${30*k} -${h*.10}q${30*k} 0 ${30*k} ${h*.10}V${h*.74}h${-60*k}Z`,"#243944","#142b38",2)+P(`M${x-21*k} ${h*.59}V${h*.70}M${x+21*k} ${h*.59}V${h*.70}`,"none","#6d8790",1.8);
 return s;
}
export function renderDirectedBackground(p){
 const mode=p.storyScene,h=p.height,text=String(p.sourceText||"");if(!directedSceneIds.includes(mode))return null;
 let s="";
 if(mode.startsWith("travel-")||mode.startsWith("haiti-"))return renderTravel(p);
 if(mode.startsWith("nest-")||mode.startsWith("busan-")||mode.startsWith("council-")||mode==="guild-hall")return renderCombat(p);
 if(mode.startsWith("guild-"))s=meeting(h,mode,p);
 else{
  s=clinical(h,mode!=="clinic-status"&&mode!=="clinic-phone",keyFor(p)+"clinic");
  if(mode==="clinic-porter"){s+=P(`M245 ${h*.59}H615L674 ${h*.79}H280Z`,"#e4e7de","#5e6b6d",4)+R(280,h*.79,394,h*.055,"#809391")+R(294,h*.84,12,h*.12,"#50585c")+R(650,h*.84,12,h*.12,"#50585c")}
  else if(mode==="clinic-status"){
   const lines=uppercase(text),fallback=p.sourceAnchor===99?["MODELED DISTRIBUTED","AWAKENING ASSISTANCE WINDOW"]:/blood pressure|organ damage|treatment steps|porter/i.test(text)?["BLOOD PRESSURE","MANA FLOW","ORGAN DAMAGE","STAMINA COLLAPSE","RECOMMENDED TREATMENT"]:["ARTIFICIAL STATUS WINDOW"];
   s+=R(0,0,720,h,"#180e1eb8")+display(97,h*.29,526,Math.max(h*.33,108+(lines.length||fallback.length)*27),lines.length?lines:fallback);
  }else if(mode==="clinic-phone"){
   const lines=uppercase(text);s+=R(0,0,720,h,"#201c25b0")+R(175,h*.17,370,h*.68,"#111821","#72828b",5,32)+display(192,h*.23,336,h*.51,lines.length?lines:["ENCRYPTED PACKET"],"blue")+E(360,h*.79,16,6,"#85929b");
  }else if(mode==="clinic-window"){
   s+=R(0,0,720,h,"#c5b28d")+R(66,h*.16,588,h*.66,"#232c34","#82745d",7)+R(78,h*.19,564,h*.57,"#c9bc9b");
   for(let i=0;i<4;i++){let x=145+i*138,y=h*.55+(i%2)*20;s+=P(`M${x-42} ${y+110}q42 -90 84 0v50h-84Z`,["#7b777a","#536a69","#b39770","#6f4863"][i],"#303238",2)+E(x,y,34,42,"#a16c4f","#44372d",2)+P(`M${x-34} ${y-3}q-12 -45 34 -48q46 3 34 50q-17 -26 -34 -27q-12 22 -34 25Z`,"#322a28")+E(x-12,y+4,3,4,"#272633")+E(x+12,y+4,3,4,"#272633")}
   for(let x=92;x<654;x+=69)s+=R(x,h*.18,9,h*.60,"#505253");s+=R(78,h*.43,564,9,"#505253");
  }else if(mode==="clinic"){s+=R(147,h*.60,96,h*.2,"#5c5f62","#292f36",3,12)+P(`M162 ${h*.79}v${h*.13}M226 ${h*.79}v${h*.13}`,"none","#394047",6);}
 }
 return `<g data-story-scene="${mode}">${s}</g>`;
}
export function renderDirectedOverlay(p){
 const m=p.storyScene,h=p.height;
 if(m==="council-black"||m==="council-report")return `<g data-scenery-overlay="circular-black-table">${E(360,h*.84,367,h*.19,"#202831","#7b8a95",3)}${E(360,h*.80,335,h*.16,"#303a45","#546775",2)}${(p.sourceAnchor===209||p.sourceAnchor===213||p.sourceAnchor===232)?T(360,h*.81,p.sourceAnchor===209?"HAN SEOJUN — EMPTY SEAT":"MAEL PIERRE — EMPTY SEAT",21,"#bac6cf"):""}</g>`;
 if(m==="guild-white"||m==="guild-report"||m==="guild-drowned")return `<g data-scenery-overlay="white-table">${P(`M166 ${h*.76}H554L710 ${h*.94}H10Z`,"#d9e2df","#709093",2.5)+P(`M177 ${h*.765}H543L577 ${h*.80}L142 ${h*.80}Z`,"#f7eee17d","none",0)+P(`M137 ${h*.82}L580 ${h*.82}M77 ${h*.89}L640 ${h*.89}`,"none","#98b3b46b",1.2)}${P(`M10 ${h*.94}H710v${h*.035}H10Z`,"#adb8bc","#6c777c",2)}</g>`;
 if(m==="guild-remote")return `<g data-scenery-overlay="remote-screen-frame">${R(99,h*.11,522,h*.08,"#1b283c","#728da3",2,4)}${T(360,h*.16,"REMOTE FEED",18)}${R(99,h*.80,522,h*.075,"#1b283c","#728da3",2,4)}</g>`;
 if(m==="clinic-hand"&&p.sourceAnchor===325)return `<g data-scenery-overlay="black-red-mana">${E(360,h*.62,126,74,"none","#a8274e",5)}${E(360,h*.62,150,88,"none","#e04364",2)}</g>`;
 
 return "";
}
// Distinct locations use architecture and source-specific silhouette inserts, not generic city/office backdrops.
function gateRift(x,y,r,color="#d34b66"){let s=E(x,y,r,r*.54,"#231b30",color,8);for(let i=0;i<7;i++){const k=(i-3)*.24;s+=P(`M${x+r*k} ${y-r*.47}l${r*.13} ${r*.24}l${-r*.18} ${r*.23}`,"none",color,2.2)}return s}
function debris(h,sky="#a67479",dark=false){
 let floor=h*.65,s=R(0,0,720,h,sky);
 for(let i=0;i<9;i++){let x=i*92-30,y=h*(.28+((i*11)%7)*.035),w=100+(i%3)*12;
  s+=P(`M${x} ${floor}V${y+40}l17 -22l25 15l17 -36l17 29l${w-76} -12V${floor}Z`,dark?"#38404f":"#6c6163","#40404c",2);
  for(let yy=y+68;yy<floor-20;yy+=35)for(let xx=x+13;xx<x+w-15;xx+=34)s+=R(xx,yy,17,21,dark?"#121b2a":"#3a3b43");
 }
 s+=P(`M0 ${floor}L720 ${floor}V${h}H0Z`,dark?"#36343c":"#8a7972","none",0);
 for(let i=0;i<11;i++){let x=(i*151)%730,y=floor+(i*43)%(h-floor||1);s+=P(`M${x} ${y}l${26+i%4*6} -12l18 16l-30 9Z`,["#5c555b","#b69a8e","#463e4b"][i%3],"#4f444b",1.5)}
 for(let i=0;i<6;i++){let x=35+i*126;s+=P(`M${x} ${floor+15}q-22 -60 4 -110q18 -45 -10 -94`,"none","#aaa0a47a",9)}
 return s;
}
function miniFigure(x,y,k=1,cloth="#514f62",skin="#a97d61",back=true){
 return `<g transform="translate(${x} ${y}) scale(${k})">${E(0,0,19,4,"#24242c88")}${P("M-10 -45l-2 41h9l3 -29 4 29h9l-2 -41Z","#333b46")}${P("M-15 -73q15 -13 30 0l-3 30h-24Z",cloth)}${P("M-14 -70l-6 26 5 3 9 -22m20 -7l6 26 -5 3 -9 -22",cloth)}${E(0,-85,12,15,skin,"#41343a",1.5)}${P("M-12 -84q-5 -21 12 -20q17 0 12 20l-12 -10Z","#29262f")}${back?"":E(-4,-86,1.5,1.8,"#282730")+E(4,-86,1.5,1.8,"#282730")}</g>`;
}
function tent(x,y,w,h){return P(`M${x} ${y}l${w*.48} -${h}l${w*.52} ${h}Z`,"#c5a880","#6f675c",3)+P(`M${x+w*.48} ${y-h}L${x+w*.6} ${y}L${x+w*.34} ${y}Z`,"#776b60","#544d45",2)+P(`M${x+w*.48} ${y-h}L${x-10} ${y+20}m${w*.48+10} -${h+20}L${x+w+10} ${y+20}`,"none","#665a54",1.6)}
function renderTravel(p){
 const mode=p.storyScene,h=p.height,a=p.sourceAnchor,t=String(p.sourceText||""),detail=String(p.cameraNote||"");let s="";
 if(mode.startsWith("travel-")){
  s=R(0,0,720,h,"#283a45")+R(30,h*.19,660,h*.60,"#12212d","#6b8a95",3,8);
  s+=P(`M80 ${h*.39}l95 -55 80 23 26 55 -37 32 -18 85 -54 -45 -40 -73Z M300 ${h*.35}l75 -55 90 28 10 37 -43 20 -15 85 -47 23 -46 -61Z M479 ${h*.32}l125 -15 42 48 -45 35 -42 -8 -38 34 -43 -52Z`,"#416d69","#5c8583",2);
  const sites=mode==="travel-report"?["NORTHERN GHANA","CAP-HAITIEN","REFUGEE CAMP OUTSIDE MANAUS","PORT-AU-PRINCE"]:["GHANA · HAITI · NIGERIA","RURAL BRAZIL · COASTAL INDONESIA"];
  let y=h*.50;sites.forEach((label,i)=>{s+=R(308,y+i*28,365,25,"#142a36d9","#496775",1,3)+T(490,y+18+i*28,label,17)});s+=T(360,h*.30,mode==="travel-report"?"VICTOR’S REPORT":"THE LIVING ARCHIVE",27);
 }else if(mode==="haiti-storm"||mode==="haiti-sky"){
  s=debris(h,"#3c3049",true);
  for(let i=0;i<6;i++)s+=P(`M-70 ${h*.10+i*31}Q${180+i*45} ${h*.03+i*35} 790 ${h*.21+i*30}L790 ${h*.27+i*35}Q250 ${h*.21+i*32} -70 ${h*.32+i*29}Z`,["#482943","#63304f","#5b385f"][i%3],"none",0);
  if(a>=14||mode==="haiti-sky")s+=gateRift(358,h*.34,195,a===189?"#28212e":a===190?"#a93757":"#9562c8");
  if(a===193)s+=E(360,h*.34,33,13,"#c4afda","none")+E(360,h*.34,7,11,"#191525");
 }else if(mode==="haiti-ruins"||mode==="haiti-rescue"||mode==="haiti-child"||mode==="haiti-memorial"){
  s=debris(h,mode==="haiti-child"?"#a0928f":"#947779");
  if(mode==="haiti-rescue"&&/hospital/i.test(detail))s+=P(`M112 ${h*.66}V${h*.29}h182l23 -26l67 29l37 -15l175 14v${h*.34}H112Z`,"#b3a8a2","#5c535a",4)+R(290,h*.46,145,h*.27,"#383944","#68626a",4)+P(`M343 ${h*.38}h38m-19 -19v38`,"none","#a65560",9);
  if(mode==="haiti-memorial"){
   s+=R(50,h*.27,620,h*.47,"#b5a6a1","#6b6064",4);
   for(let i=0;i<7;i++)for(let j=0;j<5;j++){let x=78+i*84,y=h*.34+j*32;s+=P(`M${x} ${y}q12 -6 55 0m-52 7h38`,"none","#7c6b70",1.7)}
  }
  // Historical monster silhouettes are depicted only in the explicit disaster passage.
  if(inRange(a,18,27)||a===78||a===89){const x=545,y=h*.49;s+=P(`M${x-92} ${y+55}Q${x-70} ${y-32} ${x-18} ${y-38}l20 -51l30 40q66 4 81 101l-42 -22l12 59l-48 -12l-20 -61l-22 76l-47 1l14 -59Z`,"#35313f","#1b1a27",4)+P(`M${x-14} ${y-24}l46 -10l-14 50l-23 3Z`,"#847d8b","#39343f",3)}
  if(inRange(a,49,55)||a===90)for(let i=0;i<5;i++)s+=miniFigure(50+i*145,h*.88,.9+(i%3)*.15,["#637474","#975b64","#7f766a"][i%3],"#9f6a4f",false);
 }else if(mode==="haiti-burden"){
  s=debris(h,"#81737d")+R(0,0,720,h,"#2e2a3590");
  s+=E(350,h*.83,100,15,"#262834");
  const y=h*.78;
  s+=P(`M314 ${y-185}q33 -27 66 0l18 94l-28 7l14 81h-26l-14 -61l-16 61h-26l17 -79l-33 -4Z`,"#253040","#151c29",3)+E(351,y-202,25,31,"#94796f","#252630",3)+P(`M326 ${y-205}q2 -38 25 -36q24 5 26 37Z`,"#1c2636");
  s+=P(`M280 ${y-156}Q373 ${y-188} 424 ${y-144}l45 48l-20 11l-42 -26l-72 -9l-58 33l-18 -20Z`,"#48515d","#222934",3)+E(274,y-149,21,23,"#786d6b","#292a33",3)+P(`M304 ${y-172}l40 43l83 -27M384 ${y-167}l17 -52l18 10l-25 49`,"none","#a8a4a1",5);
 }else if(mode==="haiti-brokenblade"){
  s=debris(h,"#91858a")+R(0,0,720,h,"#22252e88");
  s+=P(`M158 ${h*.75}L240 ${h*.59}l42 19l-98 151Z`,"#5c505a","#282834",5)+P(`M212 ${h*.60}l93 52l-16 27l-92 -53Z`,"#c0a9a0","#3b3942",4)+P(`M266 ${h*.60}L486 ${h*.27}l30 18l-32 21l4 30l-42 -2l-152 284Z`,"#9aafb9","#334250",4)+P(`M280 ${h*.608}L483 ${h*.31}`,"none","#dce9e7",4);
 }else if(mode==="haiti-rooftop"){
  s=debris(h,"#8c7889");s+=P(`M0 ${h*.67}L720 ${h*.57}V${h}H0Z`,"#77737b","#4c4953",4)+P(`M0 ${h*.69}L720 ${h*.59}`,"none","#343340",6);
  if(a===37)for(let i=0;i<28;i++)s+=P(`M0 ${i*h/28}H720`,"none",i%2?"#24222c":"#9997a6",3+(i%4)*2);
 }else if(mode==="haiti-shelter"||mode==="haiti-church"||mode==="haiti-school"){
  s=R(0,0,720,h,"#676769")+P(`M0 ${h*.65}H720V${h}H0Z`,"#958477","#504b4c",2);
  if(mode==="haiti-school"){s+=R(74,h*.18,570,h*.23,"#556969","#353e40",5)+P(`M370 ${h*.18}l-40 40 90 36 -70 34`,"none","#949b93",4);for(let i=0;i<3;i++)s+=P(`M${80+i*215} ${h*.60}h150l32 41h-205Z`,"#9d7c63","#595458",4)}
  else{s+=P(`M74 ${h*.70}V${h*.29}Q74 ${h*.1} 200 ${h*.10}Q320 ${h*.12} 320 ${h*.29}V${h*.70}Z`,"#303744","#aaa29b",5)+P(`M410 ${h*.66}V${h*.23}l44 -48 50 34 42 -55 110 49V${h*.66}Z`,"#877b73","#44454a",4)+P(`M480 ${h*.48}h110v11h-110Z`,"#7b5e54")}
  if(mode==="haiti-shelter")for(let i=0;i<3;i++)s+=miniFigure(92+i*260,h*.88,.95,"#6b626c","#a97358",false);
 }else if(mode==="haiti-airstrip"){
  s=debris(h,"#a99b97");
  s+=P(`M230 ${h*.61}H460L720 ${h}H0Z`,"#54555d","#817d80",3)+P(`M360 ${h*.67}L356 ${h*.80}M360 ${h*.89}L360 ${h}`,"none","#d8cda6",7)+P(`M210 ${h*.69}l90 30 -75 34 45 50`,"none","#2c2c37",5);
  // Small propeller aircraft grounded on the damaged highway.
  const y=h*.50;
  s+=P(`M${96} ${y+30}L${238} ${y+11}L${355} ${y-23}l155 23l47 25l-32 36H213Z`,"#bebdc0","#343744",4)+P(`M381 ${y-18}l-6 -62l-34 -9l-15 70Z`,"#999ba5","#3b3d49",4)+P(`M345 ${y+18}l-176 63l58 12l213 -49Z`,"#d2c9c4","#444650",4)+P(`M434 ${y+3}l50 12l9 22h-63Z`,"#496773","#303f4d",3)+E(230,y+73,17,18,"#252a35")+E(476,y+69,17,18,"#252a35")+P(`M556 ${y+26}v-68m0 68v68`,"none","#393c47",6);
  if(a===63)for(let i=0;i<27;i++){const row=Math.floor(i/9),x=104+(i%9)*64+row*12;s+=miniFigure(x,h*(.70+row*.085),.46+row*.09,"#33424f","#997458",true)}
 }else if(mode==="haiti-camp"||mode==="haiti-rebuild"){
  s=debris(h,"#c1a599");if(mode==="haiti-camp"){s+=tent(30,h*.78,315,h*.33)+tent(355,h*.72,260,h*.25);s+=R(270,h*.79,133,42,"#8e755e","#4f4746",3)}
  else{s+=R(140,h*.23,430,h*.45,"#c4b6a0","#77716d",4)+P(`M105 ${h*.23}L355 ${h*.10}L610 ${h*.23}Z`,"#aba2a0","#6e676a",4);for(let x=165;x<564;x+=86)s+=R(x,h*.29,26,h*.37,"#e0d5bb","#706e69",2)}
 }else if(mode==="haiti-coast"||mode==="haiti-portal"||mode==="haiti-bunker"||mode==="haiti-lab"||mode==="haiti-containment"){
  s=R(0,0,720,h,"#9cb5c8")+R(0,h*.42,720,h*.59,"#6f9aab")+P(`M0 ${h*.62}L720 ${h*.38}V${h}H0Z`,"#a3abac","#78898d",2);
  if(mode==="haiti-coast"){for(let i=0;i<5;i++){let x=55+i*135,y=h*(.38+(i%3)*.045);s+=R(x,y,106,h*.24,"#d2d9da","#626f7a",3)+R(x+14,y+12,78,h*.12,"#74a6bb","#4b6677",2);s+=P(`M${x} ${y}l26 -27h60l20 27Z`,"#617c90","#4e626e",2)}s+=P(`M0 ${h*.86}L720 ${h*.68}`,"none","#e4e6d8",9)}
  else if(mode==="haiti-portal"){s+=E(360,h*.47,180,200,"#29485f","#82f2e8",12)+E(360,h*.47,132,149,"#172c45","#4f8ba9",7)+P(`M110 ${h*.79}H610L720 ${h*.95}H0Z`,"#667b83","#354957",4)}
  else if(mode==="haiti-bunker"||mode==="haiti-containment"){s+=P(`M65 ${h*.82}V${h*.35}L360 ${h*.15}L655 ${h*.35}V${h*.82}Z`,"#7e929b","#435562",4)+R(220,h*.39,280,h*.43,"#344658","#a5b0b4",6);for(let x=233;x<500;x+=55)s+=R(x,h*.42,8,h*.37,"#6d8796");if(mode==="haiti-containment"){for(let x=75;x<650;x+=60)s+=P(`M${x} ${h*.82}v-${h*.24}l25 -14v${h*.24}`,"none","#5a737d",4);s+=T(360,h*.31,"RESTRICTED RUIN ZONE",23)}}
  else{s+=R(32,h*.16,656,h*.53,"#ced6d9","#526875",4)+R(136,h*.28,450,h*.22,"#72a6bd","#4f6473",3);for(let x=90;x<630;x+=140)s+=R(x,h*.72,112,72,"#647f90","#445863",3,5)}
 }else if(mode==="haiti-alarm"){
  s=R(0,0,720,h,"#232c3a")+R(0,h*.70,720,h*.30,"#303b47");
  if(a===176)s+=R(0,0,720,h,"#11151b");
  else{for(let i=0;i<3;i++){let x=32+i*224;s+=R(x,h*.19,204,h*.32,"#421c2d","#ca4b63",4,3);for(let j=0;j<5;j++){let yy=h*.25+j*22;s+=P(`M${x+16} ${yy}h${(j*37+80)%140+30}`,"none","#df7886",3)}}s+=P(`M0 ${h*.70}H720L690 ${h*.78}H30Z`,"#465473","#1c2638",3)}
  if(a===178||a===57){const l=uppercase(t);s+=display(52,h*.25,616,h*.45,l.length?l:["GATE SIGNAL DETECTED"],"red")}
  if(a===164&&/detail/i.test(detail))s+=E(371,h*.67,106,35,"#79544977")+R(422,h*.56,60,36,"#dfd5c8","#5a5455",3,8);
 }
 return `<g data-story-scene="${mode}">${s}</g>`;
}
function drowned(p,core=false){return drownedScene(p,core)}
function puppet(x,y,k=1,pose="normal"){return facelessPuppet(x,y,k,pose)}
function monster(x,y,k=1,kind=0){return glassCreature(x,y,k,kind)}
function queen(x,y,k=1,wings=false,variant=0,id="queen"){return bansheeQueen(x,y,k,wings,variant,id)}
function slash(h,x1=50,y1=.76,x2=676,y2=.35){return energySlash(h,x1,y1,x2,y2,.37)}
function bubbles(h,phase="held",anchor=123){
 let s=`<g data-civilians="${phase}">`;if(phase==="held"&&inRange(anchor,126,129)){
  let x=360,y=h*.57;s+=E(x,y,115,152,"#111b2dbb","#677e9f",5);
  if(anchor===129){s+=miniFigure(x,y+105,1.8,"#806372","#9d785d",false)+E(x+20,y-8,23,34,"#ddd4c5","#7e797a",2)}
  else s+=miniFigure(x,y+100,anchor===126?1.55:2.0,anchor===128?"#8e8c6c":"#647986","#ac8369",false);
 }else{for(let i=0;i<26;i++){const row=Math.floor(i/7),x=58+(i%7)*101+(row%2)*9,y=h*(.30+row*.14);if(phase==="held"){s+=P(`M520 ${h*.38}Q${x} ${h*.20} ${x} ${y}`,"none","#15121d",2)+E(x,y,26,36,"#0c1524bb","#6985a3",1.9)+miniFigure(x,y+24,.50,"#8c8293","#a88976",false)}else if(phase==="severed"){s+=P(`M${x-18} ${y-17}q-12 2 -20 -14M${x+17} ${y+12}l22 14`,"none","#7c93a6",2)+E(x,y,26,36,"none","#7c93a6",1.7)+miniFigure(x,y+24,.50,"#8d8793","#a88976",false)}else if(phase==="softfall"){let yy=y+h*.08;s+=`<g transform="rotate(${(i%3-1)*18} ${x} ${yy})">${miniFigure(x,yy,.54,"#8c8293","#a88976",false)}</g>`+P(`M${x-15} ${yy-74}v38`,"none","#9fc1d6",1.5);}else{let yy=h*.70+row*h*.06;s+=E(x,yy,33,8,"#152631")+P(`M${x-24} ${yy}q12 -11 31 -6l18 9l-43 2Z`,"#736f82","#273844",1.5)+E(x-22,yy-4,8,8,"#a88976","#34404b",1.2)}}}return s+"</g>";
}
function renderCombat(p){
 const mode=p.storyScene,h=p.height,a=p.sourceAnchor,t=String(p.sourceText||"");let s="";
 if(mode==="busan-harbor"||mode==="busan-barrier"||mode==="nest-rescue"){
  s=harborScene(p);
  if(a===31||a===32||a===52)for(let i=0;i<5;i++)s+=miniFigure(40+i*87+(i%2)*16,h*(.77+(i%3)*.035),.56+(i%3)*.11,"#334454","#b58f73",true)
 }else if(mode==="busan-ops"||mode==="guild-hall"){
  s=R(0,0,720,h,"#374b5e")+R(0,h*.67,720,h*.33,"#293642");if(mode==="guild-hall"){s+=P(`M100 0L240 ${h*.44}V${h*.67}L50 ${h}M620 0L480 ${h*.44}V${h*.67}L670 ${h}`,"none","#9bb2bf",5)+R(260,h*.21,200,h*.42,"#78919e","#29394e",5)+R(350,h*.21,5,h*.42,"#3d5464");if(a===273)s+=R(0,0,720,15,"#d65c73")}
  else for(let i=0;i<3;i++){let x=35+i*226;s+=R(x,h*.20,202,h*.31,"#17394e","#7f9cb0",4)+P(`M${x+14} ${h*.37}l37 -30 25 17 25 -48 29 63 39 -15`,"none","#8cdef3",3)+(i===1?T(x+101,h*.28,"BUSAN",20):"")+R(x+15,h*.54,172,h*.15,"#455f70","#253746",3)}
 }else if(mode==="council-black"||mode==="council-report"){
  s=R(0,0,720,h,"#212d3c")+R(0,h*.64,720,h*.36,"#161d29");for(const x of [45,675])s+=R(x-17,0,34,h*.82,"#344759","#152333",3);
  for(let i=0;i<3;i++){let x=120+i*170;s+=R(x,h*.16,140,h*.27,"#234454","#5e87a1",2)+P(`M${x+12} ${h*.23}h115m-115 28h75m-75 27h100`,"none","#89a6bc",2)}
  for(let i=0;i<7;i++){let x=40+i*104;s+=R(x,h*.51,62,h*.22,"#293746","#101925",2,9)}
  if(mode==="council-report"){const lines=uppercase(t);s+=R(75,h*.18,570,h*.39,"#182c40","#829aa9",4)+P(`M141 ${h*.38}l102 -36l65 12l55 -22l44 12l72 -32l65 35l-85 32l-91 2l-89 22l-74 -15Z`,"#507b7a","#82a6a3",2)+E(360,h*.38,22,22,"#d94466aa","#ff7186",4);if(lines.length)s+=display(79,h*.16,562,h*.42,lines,"red")}
  if(a===207||a===366)for(let i=0;i<3;i++){let x=480+i*56,y=h*.40+(i%2)*22;s+=P(`M${x} ${y}l-26 -20l4 27l22 10l21 -10l5 -27Z`,"#afc6d6","#496775",2)}
  if(a===206||a===303)s+=P(`M470 ${h*.62}l17 -19l-8 -15l24 -24`,"none","#a5dbff",3);
  if(a===208||a===256)s+=R(472,h*.63,33,46,"#9be0e766","#b9e3e8",3,4);
 }else{
  const core=/queen|bubbles|release|fall|battle|core|collapse/.test(mode);s=drowned(p,core);
  if(mode==="nest-puppet"){
   s+=P(`M415 ${h*.58}L636 ${h*.60}L650 ${h*.72}H412Z`,"#31485b","#6d899a",3)+P(`M430 ${h*.59}h178v${h*.07}H430Z`,"#91a5b0","#304657",3)+E(447,h*.73,19,20,"#172a3b")+E(616,h*.73,19,20,"#172a3b");
   s+=puppet(535,h*.58,a===68?1.4:1.10);if(a===74)s+=slash(h,100,.76,382,.50);
  }else if(mode==="nest-thread"){
   if(a<=79){s+=puppet(525,h*.61,1.06);s+=P(`M520 ${h*.42}Q432 ${h*.38} 398 ${h*.49}`,"none","#10131c",5)+P(`M371 ${h*.50}Q331 ${h*.48} 292 ${h*.54}`,"none","#11151e",5)}else if(a===80)s+=E(520,h*.76,80,26,"#c0c4c8aa","#617c90",3);
   if(inRange(a,76,79))s+=slash(h,126,.80,443,.39);
  }else if(mode==="nest-horde"){const row=[[317,.62,.45],[391,.64,.51],[480,.64,.49],[570,.67,.63],[302,.75,.8],[620,.75,.9],[468,.80,.88],[708,.85,1.14]];for(const [i,[x,y,k]] of row.entries())s+=monster(x,h*y,k,i%2);}
  else if(mode==="nest-mechanic"){
   if(a<=99)s+=monster(540,h*.63,1.33,a>=96?1:0);
   if([96,97].includes(a))s+=E(540,h*.51,145,114,"none","#7dd2f9",6);
   if([100,101,102,103].includes(a))s+=P(`M40 ${h*.45}L210 ${h*.30}L400 ${h*.52}L640 ${h*.17}`,"none","#6889af",7);
   if([90,91,92,94,95,97,99,102].includes(a))s+=slash(h);
  }else if(mode==="nest-queen"){
   const solo=!p.layers.some(l=>l.type==="character"),shot=a===114?{x:360,y:h*.68,k:Math.min(1.08,h/470)}:a===115?{x:360,y:h*.87,k:Math.min(1.60,h/385)}:a===116?{x:360,y:h*1.11,k:Math.min(2.23,h/300)}:solo?{x:360,y:h*.68,k:Math.min(1.10,h/470)}:{x:524,y:h*.65,k:1.0};
   s+=queen(shot.x,shot.y,shot.k,false,a%3,keyFor(p)+"queen");
  }
  else if(mode==="nest-bubbles"){if(!inRange(a,126,129))s+=queen(558,h*.57,.76,false,a%3,keyFor(p)+"queen");s+=bubbles(h,"held",a);if(a===134)s+=slash(h,60,.80,250,.63)}
  else if(mode==="nest-release"){s+=queen(555,h*.59,.79,false,a%3,keyFor(p)+"queen");s+=bubbles(h,a===143?"severed":"held",a);if(a===142||a===143)s+=slash(h)}
  else if(mode==="nest-fall"){s+=bubbles(h,a===148?"landed":a===144?"severed":"softfall",a);if(a===146)s+=slash(h,60,.68,670,.60)}
  else if(mode==="nest-battle"){
   const shot=a===153?{x:360,y:h*.90,k:Math.min(1.8,h/350),v:3}:a===154?{x:565,y:h*.57,k:.62}:a===155?{x:360,y:h*.62,k:.99}:a===156?{x:395,y:h*.65,k:1.09}:a===157?{x:360,y:h*.90,k:Math.min(1.65,h/365)}:a===158?{x:370,y:h*.67,k:1.10}:a===159?{x:558,y:h*.57,k:.72}:a===166?{x:522,y:h*.66,k:1.05}: {x:528+(a%3-1)*13,y:h*(.62+(a%2)*.025),k:Math.min(1.02,h/490)};
   s+=queen(shot.x,shot.y,shot.k,a>=155,shot.v??a%3,keyFor(p)+"queen");s+=queenAttack(p);
  }
  else if(mode==="nest-core"){if(a===167)s+=slash(h,60,.78,530,.28);if(a>=169)s+=P(`M335 ${h*.19}l20 35l-21 28l42 35l-18 37`,"none","#e3f7ff",5)}
  else if(mode==="nest-collapse")for(let i=0;i<8;i++){let x=48+i*90,y=h*(.23+(i%4)*.083);s+=P(`M${x} ${y}l31 -19l-8 58l-33 -9Z`,"#425f74","#162c43",2)}
 }
 return `<g data-story-scene="${mode}">${s}</g>`;
}
