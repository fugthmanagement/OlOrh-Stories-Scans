import{pairedActors,inferInteraction}from"./pose-choreography.js?v=1.17";
// Original overlayable set pieces and blocking formations; none of these are baked into a background.
const part=(id,label,tags,note)=>({id,label,tags:["set","overlay",...tags],note});
export const setPieces=[
part("sect-gate","Sect entrance gate",["murim","ancient","sect","faction","courtyard"],"Layered tiled roof and tall timber doors."),
part("timber-pillar","Timber pillar",["murim","medieval","interior","hideout"],"Freestanding wooden architectural column."),
part("paper-screen","Paper room divider",["murim","interior","ancient"],"Translucent paneled screen."),
part("faction-banner","Faction banner",["sect","faction","hideout","medieval","murim"],"Original geometric emblem with hanging cloth."),
part("low-table","Low meeting table",["sect","interior","guild"],"Perspective low table and legs."),
part("bureau-desk","Guild desk",["modern","guild","office"],"Desk and organizer details."),
part("training-dummy","Practice silhouette",["murim","sect","training"],"Nonfunctional illustration of a wooden training figure."),
part("lantern-row","Hanging lanterns",["murim","medieval","interior"],"Warm lantern shapes strung on a beam."),
part("wood-crates","Storage crates",["hideout","camp","medieval"],"Stacked wooden supply crates."),
part("stairs","Stone staircase",["sect","castle","outdoor"],"Perspective stone steps."),
part("bamboo","Bamboo cluster",["murim","forest","outside"],"Tall stalks and ink leaf shapes."),
part("rock-wall","Rocky shelter wall",["hideout","bandit","ruins"],"Uneven shaded stone silhouettes."),
part("command-console","Command console",["science-fiction","guild","interior"],"Decorative luminous control desk."),
part("window-grid","Tall window",["modern","interior","school"],"Framed window with reflected light."),
part("bookshelf","Bookshelf",["library","school","guild"],"Individually editable furniture."),
part("floor-mat","Meeting floor mat",["sect","interior","murim"],"Perspective woven platform."),
part("arch","Stone arch",["medieval","ruins","castle"],"Stone archway with visible block lines."),
part("throne","Formal leader's seat",["medieval","sect","faction"],"Ornate original high-backed seat."),
part("hanging-scroll","Calligraphy-style scroll",["murim","sect","library"],"Blank ornamental scroll with abstract strokes, no copied text."),
part("bedroll","Camp bedroll",["hideout","camp","apocalypse"],"Rolled cloth and bedding.")
];
export const setIds=setPieces.map(x=>x.id);
export const formations=[
{id:"infant-handover",label:"Baby handover · medium two-shot",tags:["all","formation","handover","infant","rescue","contact","camera"],note:"Two facing figures share one swaddled infant; both sets of hands support it."},
{id:"infant-handover-detail",label:"Baby handover · close detail",tags:["all","formation","handover","infant","close-up","camera"],note:"Closer shoulder and hand composition, still editable."},
{id:"key-handover",label:"Key / small object handover",tags:["all","formation","handover","small-object","key","contact","camera"],note:"Giver pinches the object; receiver opens a cupped hand at the contact."},
{id:"parcel-handover",label:"Large parcel handover",tags:["all","formation","handover","large-object","parcel","contact"],note:"Both arms support the same object, with offset shoulders and hands."},
{id:"parcel-handover-wide",label:"Large parcel handover · wide two-shot",tags:["all","formation","handover","parcel","wide","camera"],note:"Wide camera framing preserves shared hand contact."},
{id:"over-shoulder",label:"Dialogue · over shoulder",tags:["all","formation","dialogue","over-shoulder","camera"],note:"Foreground rear-facing shoulder creates depth; far figure addresses them."},
{id:"seated-duo",label:"Two people seated and conversing",tags:["all","formation","dialogue","seated","camera"],note:"Matched seats, turning faces, separate hands."},
{id:"assisted-walk",label:"Support an injured person",tags:["all","formation","rescue","support","walking","camera"],note:"Two figures lean together with shoulder support; not a clinical patient-lifting technique."},
{id:"dialogue-duo",label:"Two-person dialogue",tags:["formation","dialogue","two","facing"],note:"Opposing gaze and asymmetric waist framing."},
{id:"confrontation",label:"Two-person confrontation",tags:["formation","action","two","facing"],note:"Opposing bodies and open negative space."},
{id:"walking-duo",label:"Walking conversation",tags:["formation","two","walking","dialogue"],note:"Two different strides with turned heads."},
{id:"sparring",label:"Stylized paired action",tags:["formation","action","two","combat"],note:"Two illustrated action silhouettes in a broad shot."},
{id:"council",label:"Three-person meeting",tags:["formation","three","faction","dialogue"],note:"Side figures turn toward the central speaker."},
{id:"lineup",label:"Four-person assembly",tags:["formation","four","faction","group"],note:"Staggered scale and silhouette."},
{id:"leader-audience",label:"Leader and disciples",tags:["formation","sect","faction","five","audience"],note:"Leader centered with two pairs facing inward."}
];
export const kits={
"sect-courtyard":{label:"Sect courtyard",genre:"murim-wuxia",background:"palace",pieces:[["sect-gate",360,233,1.5],["stone",0,0,1],["timber-pillar",95,253,1.35],["timber-pillar",625,253,1.35],["faction-banner",555,190,.9],["stairs",360,550,1.2],["bamboo",72,393,.7]]},
"sect-hall":{label:"Sect meeting hall",genre:"murim-wuxia",background:"palace",pieces:[["paper-screen",360,220,1.3],["timber-pillar",85,260,1.2],["timber-pillar",630,260,1.2],["throne",360,386,1],["faction-banner",546,190,.8],["lantern-row",360,81,1.25],["floor-mat",360,532,1.2]]},
"bandit-hideout":{label:"Bandit hideout",genre:"murim-wuxia",background:"tavern",pieces:[["rock-wall",160,250,1.45],["rock-wall",580,251,1.3],["wood-crates",102,480,.9],["lantern-row",355,93,1.2],["low-table",360,504,1],["bedroll",600,520,.7],["faction-banner",570,190,.65]]},
"guild-office":{label:"Hunter guild headquarters",genre:"modern-fantasy",background:"office",pieces:[["window-grid",360,195,1.4],["bureau-desk",360,448,1],["bookshelf",635,360,.85],["faction-banner",90,197,.64],["command-console",115,432,.66]]},
"throne-hall":{label:"Medieval audience hall",genre:"medieval-fantasy",background:"castle",pieces:[["arch",360,230,1.35],["throne",360,410,1],["faction-banner",125,225,.9],["faction-banner",595,225,.9],["lantern-row",360,99,1.3],["floor-mat",360,549,1.15]]},
"war-camp":{label:"Travel and campaign camp",genre:"historical",background:"mountains",pieces:[["rock-wall",85,290,1.1],["wood-crates",600,482,.85],["bedroll",88,522,.8],["low-table",360,525,.8],["faction-banner",615,225,.8]]},
"command-center":{label:"Futuristic faction command center",genre:"science-fiction",background:"spaceship",pieces:[["window-grid",360,153,1.4],["command-console",160,438,1],["command-console",555,438,1],["bureau-desk",360,487,.8],["faction-banner",590,181,.65]]}
};
const P=(d,f="none",s="#282732",w=2.2)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,R=(x,y,w,h,f,s="none",sw=0,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`,E=(x,y,rx,ry,f,s="none",w=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
export function renderSetPiece(l,id){let f=l.fill||"#70584d",a=l.accent||"#c3a26a",s="",type=l.setStyle;switch(type){
case"sect-gate":s+=R(-155,-135,310,260,f,"#33303a",4)+R(-42,-89,84,214,"#39333c",a,3)+P("M-185 -131L-155 -169L-122 -165Q0 -207 122 -165L155 -169L185 -131Q0 -146 -185 -131Z","#354653","#252b34",4)+P("M-149 -154Q0 -178 149 -154M-125 -165Q0 -184 125 -165","none","#a6b2b1",1.5)+R(-15,-35,10,20,a)+R(5,-35,10,20,a)+R(-155,115,310,14,a,"#453e3b",2);break;
case"timber-pillar":s+=R(-16,-180,32,348,f,"#342c32",3)+R(-25,-182,50,18,a,"#342c32",2)+R(-27,156,54,21,a,"#342c32",2)+P("M-8 -157V151 M9 -157V151","none","#9c816c",1.5);break;
case"paper-screen":for(let i=0;i<4;i++){let x=-147+i*73;s+=R(x,-125,69,250,"#e8dcc6dd",f,5)+P(`M${x+23} -123V123 M${x+46} -123V123 M${x} -42H${x+69} M${x} 42H${x+69}`,"none",f,2)}break;
case"faction-banner":s+=P("M-43 -115H43V98L0 127L-43 98Z",f,a,3)+P("M-38 -109L-38 93M38 -109V93","none",a,1.4)+P("M0 -55L25 -18L0 19L-25 -18Z",a,"#3e3435",2)+E(0,-18,8,8,f)+P("M-62 -124H62M-53 -129V-117M53 -129V-117","none","#453f39",5)+P("M-35 109L-21 128M35 109L21 128","none",a,2);break;
case"low-table":case"bureau-desk":{let y=type==="bureau-desk"?-30:-18;s+=P(`M-100 ${y}H82L116 ${y+27}H-118Z`,f,"#3d3438",3)+R(-118,y+27,234,13,a,"#3d3438",2)+P(`M-105 ${y+40}V${y+95} M98 ${y+40}V${y+95}`,"none",f,10);if(type==="bureau-desk")s+=R(-27,y-22,56,27,"#344757","#222e35",2,3)+P(`M0 ${y+5}V${y+17}`,"none","#323f4a",4);break}
case"training-dummy":s+=P("M0 -129V133M-70 -42L70 -42","none",f,13)+E(0,-96,23,28,a,"#483b35",3)+R(-20,-60,40,94,a,"#483b35",3,7)+P("M-40 132H40","none",f,8);break;
case"lantern-row":s+=P("M-160 -21H160","none",f,7);for(let x of [-117,-39,39,117])s+=P(`M${x} -21v18`,"none",f,2)+R(x-19,-4,38,53,"#f1bd77",a,2,9)+P(`M${x-17} 6h34 M${x-17} 38h34 M${x} 49v18`,"none",f,2);break;
case"wood-crates":for(let [x,y,k] of [[-70,25,1],[5,25,1],[0,-46,.86]])s+=`<g transform="translate(${x} ${y}) scale(${k})">`+R(-32,-32,64,64,f,"#42382f",3)+P("M-29 -29L29 29M29 -29L-29 29M-32 -13H32M-32 12H32","none",a,1.7)+"</g>";break;
case"stairs":for(let i=0;i<6;i++){let w=180+i*24,y=-66+i*21;s+=P(`M${-w/2} ${y}h${w}l16 14h${-w-32}Z`,"#929aa0","#4c555e",2)+R(-w/2-16,y+14,w+32,9,"#626c75","#4c555e",1)}break;
case"bamboo":for(let i=0;i<7;i++){let x=-55+i*17;s+=P(`M${x} 127Q${x-15} -30 ${x+16} -132`,"none",i%2?"#50745e":"#6f9666",5);for(let y=-80;y<100;y+=40)s+=P(`M${x} ${y}q-26 -14 -40 -9q17 16 39 12 M${x} ${y+4}q25 -14 41 -9q-19 17 -40 12`,"#61906a","#345f49",1)}break;
case"rock-wall":s+=P("M-148 146L-148 -73L-101 -132L-42 -111L13 -153L79 -133L146 -65L146 146Z","#616b74","#353e49",3)+P("M-101 -132L-64 -63L-112 10L-57 66L-87 146M-42 -111L13 -54L-14 37L45 102M79 -133L60 -57L107 13L77 91L146 113","none","#a4aeb0",2);break;
case"command-console":s+=P("M-86 -48H86L109 18H-109Z","#4b6974","#344350",3)+R(-109,18,218,14,"#263945","#344350",2)+R(-68,-35,61,29,"#79bfcc","#355863",1.8,4)+R(7,-35,61,29,"#79bfcc","#355863",1.8,4)+P("M-90 32V89 M92 32V89","none","#536774",9);break;
case"window-grid":s+=R(-130,-107,260,214,"#9ebac7","#526875",5)+P("M0 -105V105M-128 0H128 M-108 -78L-45 -39 M16 21L97 67","none","#e1e9e9",3);break;
case"bookshelf":s+=R(-72,-140,144,280,f,"#403b40",4);for(let y=-122;y<130;y+=55){s+=P(`M-67 ${y+47}H67`,"none",a,4);for(let i=0;i<8;i++)s+=R(-63+i*15,y+5+(i%2)*5,11,40-(i%2)*5,["#a18c69","#69808b","#a97370","#8a819e"][i%4],"#3f3b43",.8)}break;
case"floor-mat":s+=P("M-128 -36H128L188 56H-188Z",f,a,3)+P("M-112 -22H112L159 43H-159Z","none",a,2);for(let i=0;i<7;i++)s+=P(`M${-80+i*24} -22L${-120+i*40} 43`,"none",a,.65);break;
case"arch":s+=P("M-113 153V-30Q-113 -147 0 -147Q113 -147 113 -30V153H72V-27Q72 -106 0 -106Q-72 -106 -72 -27V153Z","#9ba0a4","#5b6068",3);for(let y=-15;y<155;y+=35)s+=P(`M-113 ${y}H-72M72 ${y}H113`,"none","#65717b",2);break;
case"throne":s+=P("M-55 -151Q0 -184 55 -151L72 57L-72 57Z",f,a,3)+P("M-45 -140Q0 -160 45 -140L54 38H-54Z","none",a,1.5)+P("M-94 33H94V61H-94Z",a,"#463d36",3)+P("M-73 62V129M73 62V129","none",f,12)+P("M-84 15L-62 -5M84 15L62 -5","none",a,7);break;
case"hanging-scroll":s+=R(-42,-111,84,191,"#e8dcc0",a,2)+P("M-56 -115H56M-56 85H56","none",f,7)+P("M-22 -77q22 34 8 53m12 -50l21 28l-17 8m-17 19q13 -15 28 -4M-20 5l35 32l-31 10M14 1l-8 23","none","#776652",2);break;
case"bedroll":s+=R(-82,-24,164,53,f,"#4a4146",3,18)+E(-73,2,24,27,a,"#4a4146",2)+E(-73,2,13,15,f,"#4a4146",1.4)+P("M-59 -21V25M34 -24V29","none",a,3);break;
default:s+=R(-25,-25,50,50,f,a,2,6)}
return `<g data-set-piece="${type}">${s}</g>`}
const matches=[["sect-hall",/\b(sect hall|faction hall|disciples|sect leader)\b/i],["sect-courtyard",/\b(sect|murim courtyard|martial sect)\b/i],["bandit-hideout",/\b(bandit|hideout|gang hideout|faction hideout)\b/i],["guild-office",/\b(guild|hunter headquarters|guild office)\b/i],["throne-hall",/\b(throne|royal audience)\b/i],["war-camp",/\b(camp|war camp)\b/i],["command-center",/\b(command center|command centre|futuristic faction)\b/i]];
export function inferStage(input,genre){let q=String(input||""),kit=matches.find(([,r])=>r.test(q))?.[0]||null;const interaction=inferInteraction(q);let f=interaction?.formation?(interaction.formation==="infant-handover"&&interaction.frame==="detail"?"infant-handover-detail":interaction.formation==="parcel-handover"&&interaction.frame==="wide"?"parcel-handover-wide":interaction.formation):/\b(over.shoulder|from behind shoulder)\b/i.test(q)?"over-shoulder":/\b(seated together|both seated|two people seated)\b/i.test(q)?"seated-duo":/\b(support(?:s|ing)? (?:an? )?injured person|assisted walk)\b/i.test(q)?"assisted-walk":/\b(leader and disciples|disciples|sect council|audience)\b/i.test(q)?"leader-audience":/\b(4 characters|four (?:people|characters|figures|characters together)|lineup)\b/i.test(q)?"lineup":/\b(3 characters|three (?:people|characters|figures|characters together)|meeting|council)\b/i.test(q)?"council":/\b(sparring|duel|two fighting|two combatants)\b/i.test(q)?"sparring":/\b(walking together|walking duo|two people walking)\b/i.test(q)?"walking-duo":/\b(confrontation|face off|two rivals|facing each other)\b/i.test(q)?"confrontation":/\b(two characters|two people|dialogue|conversation|talking together|two talking)\b/i.test(q)?"dialogue-duo":null;if(!f&&kit&&/\b(faction|group|sect|guild)\b/i.test(q))f="council";if(kit&&genre==="science-fiction"&&kit!=="command-center"&&!/\bhideout\b/i.test(q))kit="command-center";return f||kit?{formation:f,kit}:null}
export function formationActors(id,base={},options={}){base=Object.fromEntries(["era","genre","render","styleProfile","role","skin","hair","eyes","outfit","accent","hairStyle","outfitStyle","expression","faceShape","eyeStyle","mouthStyle","headPitch","headRoll","bodyBuild","ageGroup","beard"].filter(k=>base[k]!==undefined).map(k=>[k,base[k]]));const pairId=id.replace(/-(detail|wide)$/,""),frame=id.endsWith("-detail")?"detail":id.endsWith("-wide")?"wide":"medium";
if(["infant-handover","key-handover","parcel-handover"].includes(pairId)){
 const first={...base,name:"Giver",skin:base.skin||"#bd8b70",outfit:base.outfit||"#354a63",hairStyle:base.hairStyle||"two-block"},second={...base,name:"Receiver",skin:"#b8886a",outfit:"#b5c2bf",accent:"#41596a",hairStyle:"short",outfitStyle:"casual"};
 return pairedActors(pairId,{frame,first,second,height:options.height||650});
}
let positions={
"over-shoulder":[[482,370,.86,-45,-25,"speaking","waist"],[155,465,1.44,166,-32,"relaxed","waist"]],
"seated-duo":[[217,360,1.05,54,38,"seated-forward","full"],[503,360,1.02,-54,-38,"seated-forward","full"]],
"assisted-walk":[[233,347,1.13,48,40,"support-injured","full"],[400,353,1.12,-33,-24,"lean-assisted","full"]],
"dialogue-duo":[[210,365,1.18,45,25,"speaking","waist"],[510,380,1.1,-45,-25,"standing","waist"]],
"confrontation":[[205,348,1.2,45,35,"guard","full"],[515,348,1.2,-45,-35,"guard","full"]],
"walking-duo":[[212,345,1.16,35,32,"walking","full"],[505,351,1.08,-30,24,"walking","full"]],
"sparring":[[208,350,1.16,45,38,"combat","full"],[515,345,1.12,-45,-38,"guard","full"]],
"council":[[155,393,.91,48,31,"standing","full"],[360,330,1.12,0,0,"speaking","full"],[565,393,.91,-48,-31,"standing","full"]],
"lineup":[[105,405,.76,35,12,"standing","full"],[271,345,1,12,0,"standing","full"],[449,348,1,-16,0,"at-ease","full"],[615,413,.76,-35,-14,"standing","full"]],
"leader-audience":[[110,430,.72,55,38,"kneel","full"],[240,400,.8,42,29,"standing","full"],[360,300,1.1,0,0,"speaking","full"],[480,400,.8,-42,-29,"standing","full"],[610,430,.72,-55,-38,"kneel","full"]]
}[id]||[];let colors=["#333340","#4a4c59","#4f655e","#61536b","#6c574b"],skins=["#c49373","#b77c58","#d3ac8d","#98694e","#e0b99a"],hairs=base.era==="ancient"?["murim-long","murim-half","warrior-tail"]:base.era==="medieval"?["medieval-page","long","medieval-braid"]:["two-block","comma","curtain","wolf-cut","short"];return positions.map(([x,y,scale,headYaw,bodyYaw,pose,shot],i)=>({...base,name:(id==="leader-audience"&&i===2?"Leader":i===0?"Character A":"Character "+String.fromCharCode(65+i)),x,y,scale,headYaw,bodyYaw,pose,shot,skin:skins[i%skins.length],outfit:colors[i%colors.length],hairStyle:hairs[i%hairs.length],expression:i===0&&id==="dialogue-duo"?"talking":base.expression||"calm",propStyle:"none"}))}
export function kitLayers(id){let kit=kits[id];if(!kit)return[];return kit.pieces.filter(([type])=>setIds.includes(type)).map(([setStyle,x,y,scale])=>({type:"set",setStyle,name:setPieces.find(x=>x.id===setStyle).label,x,y,scale,fill:id.includes("sect")?"#75483e":id==="guild-office"?"#546c7a":"#68594c",accent:"#c6af79",rotation:0,opacity:1,flip:false}))}
