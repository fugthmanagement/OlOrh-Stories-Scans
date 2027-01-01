// Original manuscript continuity director. Source anchors apply only to the original imported Mael story.
// A saved/local project already normalized has different panel IDs; its editable choices are never redrawn.
const inRange=(a,lo,hi)=>a>=lo&&a<=hi;
const sourceIds=/^maelstory-([123])-b-/;
export const directedSceneIds=["guild-white","guild-remote","guild-report","guild-drowned","clinic","clinic-porter","clinic-status","clinic-phone","clinic-hand","clinic-window"];
export function directStoryPanel(p,presets=[],story){
 const match=sourceIds.exec(p.id||"");if(story!=="maelstory"||!match||!Number.isInteger(p.sourceAnchor))return p;
 const n=+match[1],a=p.sourceAnchor,H=p.height||650,t=String(p.sourceText||"");
 const nonfig=(p.layers||[]).filter(l=>!["character","hand","set"].includes(l.type)),cast=[];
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
 if(mode.startsWith("guild-"))s=meeting(h,mode,p);
 else{
  s=clinical(h,mode!=="clinic-status"&&mode!=="clinic-phone");
  if(mode==="clinic-porter"){s+=P(`M245 ${h*.59}H615L674 ${h*.79}H280Z`,"#e4e7de","#5e6b6d",4)+R(280,h*.79,394,h*.055,"#809391")+R(294,h*.84,12,h*.12,"#50585c")+R(650,h*.84,12,h*.12,"#50585c")}
  else if(mode==="clinic-status"){
   const lines=uppercase(text),fallback=/blood pressure|organ damage|treatment steps|porter/i.test(text)?["BLOOD PRESSURE","MANA FLOW","ORGAN DAMAGE","STAMINA COLLAPSE","RECOMMENDED TREATMENT"]:["ARTIFICIAL STATUS WINDOW"];
   s+=R(0,0,720,h,"#180e1ecc")+display(65,h*.23,590,h*.47,lines.length?lines:fallback);
  }else if(mode==="clinic-phone"){
   const lines=uppercase(text);s+=R(0,0,720,h,"#201c25b0")+R(175,h*.17,370,h*.68,"#111821","#72828b",5,32)+display(192,h*.23,336,h*.51,lines.length?lines:["ENCRYPTED PACKET"],"blue")+E(360,h*.79,16,6,"#85929b");
  }else if(mode==="clinic-window"){
   s+=R(0,0,720,h,"#c5b28d")+R(66,h*.16,588,h*.66,"#232c34","#82745d",7)+R(78,h*.19,564,h*.57,"#c9bc9b");
   for(let i=0;i<4;i++){let x=145+i*138,y=h*.55+(i%2)*20;s+=P(`M${x-42} ${y+110}q42 -90 84 0v50h-84Z`,["#7b777a","#536a69","#b39770","#6f4863"][i],"#303238",2)+E(x,y,34,42,"#a16c4f","#44372d",2)+P(`M${x-34} ${y-3}q-12 -45 34 -48q46 3 34 50q-17 -26 -34 -27q-12 22 -34 25Z`,"#322a28")+E(x-12,y+4,3,4,"#272633")+E(x+12,y+4,3,4,"#272633")}
   for(let x=92;x<654;x+=69)s+=R(x,h*.18,9,h*.60,"#505253");s+=R(78,h*.43,564,9,"#505253");
  }else if(mode==="clinic"){s+=R(147,h*.52,96,h*.2,"#5c5f62","#292f36",3,12)+P(`M162 ${h*.70}v${h*.20}M226 ${h*.70}v${h*.20}`,"none","#394047",6);}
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
