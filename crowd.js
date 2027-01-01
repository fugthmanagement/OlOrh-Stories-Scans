// Background crowd chosen by a small forward uniform-cost GOAP, then drawn as flat inked extras.
// Windows are [x, y, width, height]; y and height are fractions of panel height.
const windows={school:[[457,.06,229,.35]],office:[[30,.06,320,.35],[370,.06,320,.35]],barracks:[[280,.08,160,.29]],
 street:[0,1,2,3,4].map(i=>[i*145+12,.32,110,.10]),village:[0,1,2,3,4].map(i=>[i*160-37,.28+(i%2)*.07,26,.07]),
 castle:[[55,.19,90,.18],[577,.19,90,.18]],hospital:[[50,.21,51,.13],[265,.21,51,.13],[480,.21,51,.13]]};
const open=["street","village","city","palace","castle","garden","tavern","temple"],indoor=["school","office","library","hospital","barracks","spaceship"];
export const actions=[
 {name:"passersby",needs:["public"],gives:"ground",cost:1,count:11,poses:["walk","talk"]},
 {name:"coworkers",needs:["indoor"],gives:"ground",cost:2,count:7,poses:["stand","talk"]},
 {name:"onlookers",needs:["alarm"],gives:"ground",cost:.5,count:13,poses:["point","stand"]},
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
const looks={ancient:{coats:["#8d4449","#d8cdb6","#6d5a48","#4d6258"],robe:1,hat:"knot"},medieval:{coats:["#6d5a48","#5b6245","#7a4a3c","#4a4f63"],robe:1,hat:"hood"},fantasy:{coats:["#514a86","#3f6660","#7a4a5c","#6d5a48"],robe:1,hat:"hood"},renaissance:{coats:["#6e2a34","#33584a","#4a3f6b"],robe:0,hat:"cap"},victorian:{coats:["#2f303b","#4a3b35","#37465a"],robe:0,hat:"top"},modern:{coats:colors,robe:0},futuristic:{coats:["#5b6b7c","#48586a","#6b7b86"],robe:0,hat:"visor"}};
function person(x,y,k,pose,rand,era="modern"){const look=looks[era]||looks.modern;const pick=a=>a[Math.floor(rand()*a.length)],coat=pick(look.coats),skin=pick(skins),hair=pick(hairs),o='stroke="#15111b" stroke-width="2.5" stroke-linejoin="round"';
 const legs=pose==="walk"?"M-12 58L-24 112H-11L0 72L11 112H24L12 58Z":"M-14 58L-13 112H-2L0 70L2 112H13L14 58Z";
 const arm=pose==="point"?"M14 4L52 -16L55 -8L18 20Z":pose==="talk"?"M14 6L34 30L26 38L12 24Z":"M15 6L27 56L18 58L11 20Z";
 const hat={knot:`<circle cy="-38" r="6" fill="${hair}" ${o}/>`,hood:rand()<.6?`<path d="M-18 -12Q-22 -42 0 -40Q22 -42 18 -12Q12 -32 0 -31Q-12 -32 -18 -12Z" fill="${coat}" ${o}/>`:"",cap:`<path d="M-18 -28Q0 -46 18 -28Z" fill="${coat}" ${o}/>`,top:`<path d="M-17 -29H17M-11 -29V-48H11V-29Z" fill="#24232b" ${o}/>`,visor:`<path d="M-12 -22H12V-16H-12Z" fill="#70d4db"/>`}[look.hat]||"";
 const gown=look.robe?`<path d="M-15 30L-23 104Q0 112 23 104L15 30Z" fill="${coat}" ${o}/>`:"";
 return `<ellipse cx="${x.toFixed(1)}" cy="${(y+112*k).toFixed(1)}" rx="${(27*k).toFixed(1)}" ry="${(6*k).toFixed(1)}" fill="#0d0b12" opacity=".45"/><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(rand()<.5?-k:k).toFixed(2)} ${k.toFixed(2)})"><path d="${legs}" fill="#2b2a36" ${o}/><path d="M-17 2Q0 -8 17 2L15 62H-15Z" fill="${coat}" ${o}/>${gown}<path d="${arm}" fill="${coat}" ${o}/><circle cy="-19" r="14" fill="${skin}" ${o}/><path d="M-15 -19Q-17 -38 2 -36Q18 -34 15 -16Q6 -29 -15 -19Z" fill="${hair}" ${o}/>${hat}</g>`}
export function renderCrowd(panel,id){const bg=panel.background,h=panel.height,text=String(panel.sourceText||"");
 if(!open.includes(bg)&&!indoor.includes(bg))return "";if(/\b(alone|empty|deserted|no one|nobody|private|unoccupied|secret meeting)\b/i.test(text))return "";if(indoor.includes(bg)&&!windows[bg]&&!/\b(crowd|people|crew|workers|team|students|staff|guards|soldiers|patients)\b/i.test(text))return "";
 const facts=[open.includes(bg)?"public":"indoor"];if(windows[bg])facts.push("windows");if(/\b(alarm|scream|crowd|panic|gate|explo)/i.test(text))facts.push("alarm");
 const era=eraOf(panel),plan=planCrowd(facts),rand=rng([bg,panel.sourceAnchor,panel.sourceStart,panel.sourceText,panel.cameraNote].join("|")),ground=plan.find(a=>a.gives==="ground");let s="";
 if(plan.some(a=>a.name==="windowWatchers"))windows[bg].forEach(([x,y,w,hh],i)=>{const n=w>150?3:1,c=id+"win"+i;s+=`<clipPath id="${c}"><rect x="${x}" y="${h*y}" width="${w}" height="${h*hh}"/></clipPath><g clip-path="url(#${c})">`;
  const k=Math.min(1,h*hh/75,w/48);for(let j=0;j<n;j++)s+=person(x+w*(j+.5)/n,h*(y+hh)-22*k,k,"stand",rand,era);s+="</g>"});
 if(ground){const row=(n,base,k,op)=>{let r="";for(let i=0;i<n;i++)r+=person((i+.2+rand()*.6)*720/n,h*base+rand()*14-112*k,k,ground.poses[Math.floor(rand()*ground.poses.length)],rand,era);return `<g opacity="${op}">${r}</g>`};
  if(plan.some(a=>a.name==="farRow"))s+=row(ground.count,.6,.62,.75);s+=row(Math.ceil(ground.count*.6),.72,.95,1)}
 return `<g data-crowd="${plan.map(a=>a.name).join(" ")}">${s}</g>`}
