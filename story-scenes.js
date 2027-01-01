// Original manuscript continuity director. Source anchors apply only to the original imported Mael story.
// A saved/local project already normalized has different panel IDs; its editable choices are never redrawn.
const inRange=(a,lo,hi)=>a>=lo&&a<=hi;
const sourceIds=/^maelstory-([123])-b-/;
export const directedSceneIds=["guild-white","guild-remote","guild-report","guild-drowned","clinic","clinic-porter","clinic-status","clinic-phone","clinic-hand","clinic-window","travel-report","travel-montage","haiti-storm","haiti-ruins","haiti-rooftop","haiti-shelter","haiti-airstrip","haiti-rescue","haiti-child","haiti-memorial","haiti-camp","haiti-school","haiti-church","haiti-rebuild","haiti-coast","haiti-portal","haiti-bunker","haiti-lab","haiti-containment","haiti-alarm","haiti-sky","haiti-brokenblade"];
export function directStoryPanel(p,presets=[],story){
 const match=sourceIds.exec(p.id||"");if(story!=="maelstory"||!match||!Number.isInteger(p.sourceAnchor))return p;
 const n=+match[1],a=p.sourceAnchor,H=p.height||650,t=String(p.sourceText||"");
 const nonfig=(p.layers||[]).filter(l=>!["character","hand","set","image"].includes(l.type)),cast=[];
 const actor=(name,x=360,y=H*.64,extra={})=>{
  const old=(p.layers||[]).find(l=>l.type==="character"&&l.name===name)||presets.find(l=>l.name===name);if(!old)return;
  cast.push({...old,type:"character",id:p.id+"-direct-"+cast.length,x,y,scale:.85,shot:"waist",pose:"standing",expression:"calm",headYaw:0,bodyYaw:0,headRoll:0,headPitch:0,rotation:0,opacity:1,flip:false,propStyle:"none",...extra});
 };
 const hand=(skin="#a66c52",x=360,y=H*.66,scale=2.45,gesture="open")=>cast.push({type:"hand",name:"Source hand detail",id:p.id+"-direct-hand",x,y,scale,rotation:0,opacity:1,flip:false,skin,sleeve:"#4c5863",gesture});
 const result=(storyScene,background="room",motif="none",more={})=>({...p,storyScene,background,motif,crowd:false,layers:[...cast,...nonfig.map(l=>{if(l.type!=="bubble"||l.kind==="caption")return l;const speaker=cast.find(c=>c.type==="character"&&c.name===l.speaker)||cast.filter(c=>c.type==="character"&&c.expression==="talking").length===1&&cast.find(c=>c.type==="character"&&c.expression==="talking");return speaker?{...l,speaker:speaker.name,tailTargetX:speaker.x,tail:speaker.x<l.x-12?"left":speaker.x>l.x+12?"right":"center"}:{...l,speaker:"",tail:"none",tailTargetX:undefined}})],...more});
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
 if(n===3){
  const young=(x=360,y=H*.63,extra={})=>actor("Cheon Ito Kabouke · 2014",x,y,{ageGroup:"teen",bodyBuild:"slender",outfitStyle:"uniform",outfit:"#333b4d",propStyle:"sheathed-sword",propSide:"hip",...extra});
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
function clinical(h,window=true){
 let s=R(0,0,720,h,"#9d9a90")+R(0,h*.69,720,h*.31,"#817e76");
 for(let y=0;y<h*.69;y+=38){s+=P(`M0 ${y}H720`,"none","#777d78",1);for(let x=(y/38%2)*42;x<720;x+=84)s+=P(`M${x} ${y}v38`,"none","#777d78",1)}
 s+=P(`M0 ${h*.72}L720 ${h*.72}M360 ${h*.7}L180 ${h}M360 ${h*.7}L570 ${h}`,"none","#6e706f",1.6);
 if(window){s+=R(24,h*.18,195,h*.31,"#f4d293","#554f43",5)+P(`M24 ${h*.42}L219 ${h*.30}V${h*.49}H24Z`,"#7d9a72","none",0);for(let x=36;x<219;x+=33)s+=R(x,h*.18,5,h*.31,"#565a5d");s+=R(24,h*.32,195,5,"#565a5d")}
 s+=R(554,h*.50,126,h*.14,"#b8b8ad","#525a58",3,3)+P(`M562 ${h*.64}V${h*.83}M670 ${h*.64}V${h*.83}`,"none","#434b4e",6)+R(583,h*.465,38,h*.035,"#e7e3d3","#62646a",2);
 return s;
}
function display(x,y,w,h,lines,theme="red"){
 const red=theme==="red",c=red?"#ff596e":"#86d4f1",bg=red?"#200d19":"#112839";
 let s=R(x,y,w,h,bg,c,3,4)+P(`M${x+12} ${y+18}h28M${x+w-12} ${y+18}h-28M${x+12} ${y+h-17}h28M${x+w-12} ${y+h-17}h-28`,"none",c,3);
 const lineGap=Math.min(46,(h-30)/(lines.length+1));lines.forEach((line,i)=>{let size=Math.min(25,(w-28)/(Math.max(1,line.length)*.62));s+=T(x+w/2,y+h/2+(i-(lines.length-1)/2)*lineGap+size*.32,line,size,c)});
 return s;
}
function uppercase(t){return String(t).split(/\n/).map(x=>x.replace(/[*#]/g,"").trim()).filter(x=>x&&/[A-Z]/.test(x)&&x===x.toUpperCase()).slice(0,5)}
function meeting(h,mode,p){
 let s=R(0,0,720,h,"#536775")+R(0,h*.65,720,h*.35,"#303946");
 for(let x=14;x<720;x+=145){s+=R(x,h*.10,132,h*.35,"#7f9aa5","#334756",3)+P(`M${x+4} ${h*.13}l95 ${h*.18}`,"none","#b8ccd0",2);}
 s+=R(140,h*.15,440,h*.32,"#122e45","#28333d",6,4);
 if(mode==="guild-remote"){s+=R(145,h*.155,430,h*.31,"#26334a")+P(`M155 ${h*.23}L240 ${h*.15}M530 ${h*.17}l-50 ${h*.17}`,"none","#6c86a1",6);s+=T(360,h*.20,/Marcus/.test(p.sourceText||"")?"REMOTE FEED":"REMOTE FEED",19)}
 else if(mode==="guild-drowned"){s+=R(155,h*.17,410,h*.28,"#152637");for(let x=175;x<565;x+=62)s+=P(`M${x} ${h*.17}v${h*.18}l23 -18v-${h*.18}Z`,"#294d60","#587e99",2);s+=P(`M180 ${h*.39}Q370 ${h*.28} 560 ${h*.43}`,"none","#6dabc5",5)}
 else if(mode==="guild-report"){
  const text=String(p.sourceText||""),line= /ABSENT|gray name|name was gray/i.test(text)?["MAEL PIERRE — ABSENT"]:/artificial status/i.test(text)?["ARTIFICIAL STATUS WINDOW"]:["KOREAN FIRST GUILD","SECURE REPORT"];
  s+=display(150,h*.16,420,h*.30,line,"blue");
 }else s+=T(360,h*.29,"KOREAN FIRST GUILD",26)+T(360,h*.36,"SECURE MEETING",16);
 for(const x of [86,214,502,630])s+=R(x-32,h*.53,64,h*.23,"#303946","#151c27",3,12);
 return s;
}
export function renderDirectedBackground(p){
 const mode=p.storyScene,h=p.height,text=String(p.sourceText||"");if(!directedSceneIds.includes(mode))return null;
 let s="";
 if(mode.startsWith("travel-")||mode.startsWith("haiti-"))return renderTravel(p);
 if(mode.startsWith("guild-"))s=meeting(h,mode,p);
 else{
  s=clinical(h,mode!=="clinic-status"&&mode!=="clinic-phone");
  if(mode==="clinic-porter"){s+=P(`M245 ${h*.59}H615L674 ${h*.79}H280Z`,"#e4e7de","#5e6b6d",4)+R(280,h*.79,394,h*.055,"#809391")+R(294,h*.84,12,h*.12,"#50585c")+R(650,h*.84,12,h*.12,"#50585c")}
  else if(mode==="clinic-status"){
   const lines=uppercase(text),fallback=p.sourceAnchor===99?["MODELED DISTRIBUTED","AWAKENING ASSISTANCE WINDOW"]:/blood pressure|organ damage|treatment steps|porter/i.test(text)?["BLOOD PRESSURE","MANA FLOW","ORGAN DAMAGE","STAMINA COLLAPSE","RECOMMENDED TREATMENT"]:["ARTIFICIAL STATUS WINDOW"];
   s+=R(0,0,720,h,"#180e1ecc")+display(65,h*.23,590,h*.47,lines.length?lines:fallback);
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
 if(m==="guild-white"||m==="guild-report"||m==="guild-drowned")return `<g data-scenery-overlay="white-table">${P(`M166 ${h*.76}H554L710 ${h*.94}H10Z`,"#e6e6e0","#aeb8ba",3)}${P(`M10 ${h*.94}H710v${h*.035}H10Z`,"#adb8bc","#6c777c",2)}</g>`;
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
