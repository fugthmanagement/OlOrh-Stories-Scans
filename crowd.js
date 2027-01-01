import{renderFigure}from'./figure.js?v=1.16';
import{hand}from'./art.js?v=1.16';
// Background crowd chosen by a small forward uniform-cost GOAP, then drawn as flat inked extras.
// Windows are [x, y, width, height]; y and height are fractions of panel height.
const windows={school:[[457,.06,229,.35]],office:[[30,.06,320,.35],[370,.06,320,.35]],barracks:[[280,.08,160,.29]],
 street:[0,1,2,3,4].map(i=>[i*145+12,.32,110,.10]),village:[0,1,2,3,4].map(i=>[i*160-37,.28+(i%2)*.07,26,.07]),
 castle:[[55,.19,90,.18],[577,.19,90,.18]],hospital:[[50,.21,51,.13],[265,.21,51,.13],[480,.21,51,.13]]};
const open=["street","village","city","palace","castle","garden","tavern","temple"],indoor=["school","office","library","hospital","barracks","spaceship"];
export const actions=[
 {name:"passersby",needs:["public"],gives:"ground",cost:1,count:8,poses:["walk","talk"]},
 {name:"coworkers",needs:["indoor"],gives:"ground",cost:2,count:5,poses:["stand","talk"]},
 {name:"onlookers",needs:["alarm"],gives:"ground",cost:.5,count:9,poses:["point","stand"]},
 {name:"windowWatchers",needs:["windows"],gives:"window",cost:1},
 {name:"noWindows",needs:[],gives:"window",cost:5},
 {name:"farRow",needs:["ground"],gives:"depth",cost:1}];
export function planCrowd(facts){const goals=["ground","window","depth"],frontier=[{have:new Set(facts),cost:0,path:[]}],seen=new Set;
 while(frontier.length){frontier.sort((a,b)=>a.cost-b.cost);const s=frontier.shift();if(goals.every(g=>s.have.has(g)))return s.path;
  const key=[...s.have].sort().join();if(seen.has(key))continue;seen.add(key);
  for(const a of actions)if(!s.have.has(a.gives)&&a.needs.every(f=>s.have.has(f)))frontier.push({have:new Set([...s.have,a.gives]),cost:s.cost+a.cost,path:[...s.path,a]})}
 return []}
const colors=["#46536b","#6b4a55","#4d6258","#7a6650","#5a5578","#39434f"],skins=["#caa087","#a97a5f","#8a5e48","#dcb59b"],hairs=["#1e1a22","#4a352b","#7a5a35","#5c5f6b"];
const rng=seed=>{let n=[...String(seed)].reduce((v,k)=>(v*31+k.charCodeAt(0))>>>0,7);return()=>(n=(n*1664525+1013904223)>>>0)/4294967296};
function eraOf(panel){const l=(panel.layers||[]).find(l=>l.type==="character"&&l.era);if(l)return l.era;return ["castle","village","tavern"].includes(panel.background)?"medieval":["temple","palace"].includes(panel.background)?"ancient":panel.background==="spaceship"?"futuristic":"modern"}
// Extras use the same figure rig as the cast, so clothes, trousers, shoes, faces and ink match.
const wear={ancient:["roman"],medieval:["medieval-tunic"],fantasy:["medieval-tunic","robe"],renaissance:["renaissance-doublet"],victorian:["victorian-coat"],modern:["casual","casual","suit"],futuristic:["space-suit","uniform"]};
const byPlace={school:["school"],office:["suit","casual"],barracks:["uniform"],hospital:["uniform","casual"]};
const hairStyles=["short","bob","ponytail","swept","braids","long","topknot","undercut"],pants=["#2b2a36","#3b4256","#4a3f36","#55585f"],shoes=["#241f22","#4a3327","#d9d6ce"];
function outfitsFor(panel,era){const cast=(panel.layers||[]).filter(l=>l.type==="character");const murim=cast.some(l=>l.genre==="murim-wuxia");if(murim)return["robe"];if(era==="modern"&&byPlace[panel.background])return byPlace[panel.background];return wear[era]||wear.modern}
function person(x,y,k,pose,rand,era,outfits,id){const pick=a=>a[Math.floor(rand()*a.length)],yaw=pick([-45,-20,0,20,45]);
 const l={era,shot:"full",pose:pose==="walk"?"walking":pose==="talk"?"speaking":pose==="point"?"pointing":"standing",outfitStyle:pick(outfits),outfit:pick(colors),accent:pick(["#d2bdad","#c6af79","#aebfd0"]),pants:pick(pants),shoes:pick(shoes),skin:pick(skins),hair:pick(hairs),hairStyle:pick(hairStyles),eyes:"#4b3a2e",faceShape:pick(["angular","soft","square","slender","round"]),eyeStyle:"auto",mouthStyle:"auto",expression:pick(["calm","calm","smile"]),headYaw:yaw,bodyYaw:Math.round(yaw*.6),headPitch:0,headRoll:0,bodyBuild:pick(["slender","athletic","broad","soft"]),ageGroup:"adult",propStyle:"none",propSide:"hip",beard:false};
 const sc=k*.34,feet=y+112*k;
 return `<g data-extra="${l.outfitStyle}" transform="translate(${x.toFixed(1)} ${(feet-172*sc).toFixed(1)}) scale(${sc.toFixed(3)})">${renderFigure(l,id,hand)}</g>`}
export function renderCrowd(panel,id){const bg=panel.background,h=panel.height,text=String(panel.sourceText||"");
 if(!open.includes(bg)&&!indoor.includes(bg))return "";if(/\b(alone|empty|deserted|no one|nobody|private|unoccupied|secret meeting)\b/i.test(text))return "";if(indoor.includes(bg)&&panel.crowd!==true&&!/\b(crowd|people|crew|workers|team|students|staff|guards|soldiers|patients|attendees|classmates|colleagues)\b/i.test(text))return "";
 const facts=[open.includes(bg)?"public":"indoor"];if(windows[bg])facts.push("windows");if(/\b(alarm|scream|crowd|panic|gate|explo)/i.test(text))facts.push("alarm");
 const era=eraOf(panel),outfits=outfitsFor(panel,era);let uid=0;const plan=planCrowd(facts),rand=rng([bg,panel.sourceAnchor,panel.sourceStart,panel.sourceText,panel.cameraNote].join("|")),ground=plan.find(a=>a.gives==="ground");let s="";
 if(plan.some(a=>a.name==="windowWatchers"))windows[bg].forEach(([x,y,w,hh],i)=>{const n=w>150?3:1,c=id+"win"+i;s+=`<clipPath id="${c}"><rect x="${x}" y="${h*y}" width="${w}" height="${h*hh}"/></clipPath><g clip-path="url(#${c})">`;
  const k=Math.min(1,h*hh/75,w/48);for(let j=0;j<n;j++)s+=person(x+w*(j+.5)/n,h*(y+hh)-22*k,k,"stand",rand,era,outfits,id+"x"+uid++);s+="</g>"});
 if(ground){
  const liveCast=(panel.layers||[]).filter(l=>l.type==="character");
  const centers=[50,150,560,655],extras=[];for(let i=centers.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[centers[i],centers[j]]=[centers[j],centers[i]]}
  const count=Math.min(ground.count+3,11);
  for(let i=0;i<count;i++){
   const cx=centers[Math.floor(rand()*centers.length)],deep=i<Math.ceil(count*.58),k=(deep?.35:.66)+rand()*(deep?.24:.30),feet=h*((deep?.59:.68)+rand()*(deep?.08:.10));
   let x=cx+(rand()-.5)*95;if(liveCast.some(l=>Math.abs(l.x-x)<(deep?28:76)&&l.y+170*l.scale>feet-20)){if(i%2===0)continue;x=x<360?30+rand()*65:625+rand()*65;}
   extras.push({x,feet,k,op:deep?.50:.82,pose:ground.poses[Math.floor(rand()*ground.poses.length)]});
  }
  extras.sort((a,b)=>a.feet-b.feet);for(const v of extras)s+=`<g opacity="${v.op}" data-crowd-depth="${v.k<.65?'far':'middle'}"><ellipse cx="${v.x.toFixed(1)}" cy="${v.feet.toFixed(1)}" rx="${(v.k*23).toFixed(1)}" ry="${(v.k*4).toFixed(1)}" fill="#203443" opacity=".45"/>${person(v.x,v.feet-112*v.k,v.k,v.pose,rand,era,outfits,id+"x"+uid++)}</g>`;
 }
 return `<g data-crowd="${plan.map(a=>a.name).join(" ")}">${s}</g>`}
