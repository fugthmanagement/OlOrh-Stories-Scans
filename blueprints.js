import{editPatch}from'./edit.js?v=1.14';
import{setPieces,formations,inferStage}from"./stage.js?v=1.14";
import{anatomyParts,bodyPresets}from"./anatomy-study.js?v=1.14";
// Tagged original artistic blueprints. All entries contain editable model patches, not external images.
const bp=(category,id,label,tags,note,patch)=>({category,id,label,tags:[...new Set([category,...tags])],note,patch,features:Object.entries(patch).map(([key,value])=>({key,value}))});
export const eras=["ancient","medieval","renaissance","victorian","modern","futuristic","fantasy"];
export const heads=[
["front","Front",0,0],["quarter-left","Three-quarter left",-45,0],["quarter-right","Three-quarter right",45,0],["profile-left","Profile left",-90,0],["profile-right","Profile right",90,0],["back","Back",180,0],["up","Look up",0,28],["down","Look down",0,-28],["quarter-left-up","Three-quarter left / up",-45,28],["quarter-right-up","Three-quarter right / up",45,28],["quarter-left-down","Three-quarter left / down",-45,-28],["quarter-right-down","Three-quarter right / down",45,-28],["profile-left-up","Profile left / up",-90,25],["profile-right-up","Profile right / up",90,25],["profile-left-down","Profile left / down",-90,-25],["profile-right-down","Profile right / down",90,-25]];
const shapeData=[["angular","Angular jaw","sharp","defined jaw"],["soft","Soft oval","gentle","rounded jaw"],["square","Square jaw","strong","broad jaw"],["slender","Slender face","elegant","narrow chin"],["round","Round face","youthful","full cheeks"]];
const hairData=[
["two-block","Korean two-block",["modern","korean"],"Parted top over clipped sides."],
["comma","Comma hair",["modern","korean"],"Comma-shaped fringe."],
["curtain","Curtain bangs",["modern","korean","fantasy"],"Centre part framing the eyes."],
["wolf-cut","Wolf cut",["modern","futuristic","korean"],"Shaggy layers with a longer nape."],
["murim-half","Murim half-up knot",["ancient","fantasy","medieval","murim"],"Half tied, long back."],
["murim-long","Flowing long hair",["ancient","fantasy","medieval","murim"],"Centre-parted long fall."],
["warrior-tail","High warrior tail",["ancient","fantasy","medieval","modern","murim"],"High tail for action."],
["swept","Side-swept layers",["modern","fantasy"],"Loose asymmetric fringe."],
["long","Long layered hair",["medieval","fantasy","ancient"],"Long fall with swept front."],
["topknot","High topknot",["ancient","medieval","fantasy"],"High tied bun; loose side strands."],
["short","Short cropped hair",["modern","ancient","medieval","futuristic"],"Close cropped sides and soft fringe."],
["braids","Braided crown",["ancient","medieval","fantasy"],"Structured braids and textured length."],
["locs","Full locs",["ancient","modern","fantasy"],"Layered locs with individual strands."],
["bald","Shaved head",["ancient","medieval","renaissance","victorian","modern","futuristic","fantasy"],"No hair silhouette."],
["medieval-page","Medieval pageboy",["medieval"],"Rounded collar-length silhouette; historically inspired."],
["medieval-braid","Medieval wrapped braid",["medieval","fantasy"],"Pinned braid over crown with long braid."],
["viking-braid","Norse-inspired plaits",["medieval","fantasy"],"Temple braids and long tied back hair."],
["roman-crop","Classical curled crop",["ancient"],"Tight short curls; Mediterranean antiquity inspired."],
["egyptian-bob","Classical blunt bob",["ancient","fantasy"],"Squared shoulder-length ends and fringe."],
["renaissance-curls","Renaissance curls",["renaissance"],"Soft shoulder curls and center part."],
["renaissance-updo","Renaissance pinned updo",["renaissance"],"Coiled hair with smooth sides."],
["victorian-bun","Victorian high bun",["victorian"],"Combed back layers and coiled bun."],
["victorian-waves","Victorian waves",["victorian"],"Side-parted waves against temples."],
["pompadour","Modern pompadour",["modern"],"High brushed front and tapered sides."],
["afro","Full rounded afro",["modern","fantasy"],"Voluminous rounded curls."],
["bob","Straight bob",["modern","futuristic"],"Chin-length blunt shape."],
["undercut","Modern undercut",["modern","futuristic"],"Short sides with sweeping longer top."],
["ponytail","High ponytail",["modern","medieval","fantasy"],"Swept-back tied hair with flowing tail."],
["spikes","Future spiked crop",["futuristic","fantasy"],"Angular separated locks."],
["space-buns","Twin buns",["modern","futuristic"],"Two symmetrical coils."]
];
const eyeData=[["auto","Expression-driven"],["almond","Almond eyes"],["narrow","Narrow eyes"],["round","Round eyes"],["sharp","Sharp angled eyes"],["droopy","Downturned eyes"],["wide","Wide dramatic eyes"],["sleepy","Half-lidded eyes"],["closed","Closed eyes"],["wink","Winking eye"],["sparkle","Star-lit eyes"],["heterochromia","Two-tone irises"],["tearful","Tearful eyes"],["determined","Determined eyes"]];
const mouthData=[["auto","Expression-driven"],["neutral","Neutral lips"],["smirk","Side smirk"],["smile","Warm smile"],["grin","Wide toothy grin"],["talking","Speaking"],["shout","Open shout"],["frown","Frown"],["pout","Pursed lips"],["surprised","Small surprised O"],["laugh","Laughing"],["clenched","Clenched teeth"],["whisper","Quiet whisper"],["grimace","Strained grimace"],["bleeding-lip","Bleeding lip (stylized)"]];
const outfitData=[
["robe","Layered robe",["ancient","medieval","fantasy","scholar"],"#914638","#382841","Overlapping robe panels."],
["knight","Plate-armored knight",["medieval","fantasy","knight","armor"],"#abb9c8","#33426c","Layered metal plates, heraldic tabard and belt; stylized."],
["medieval-tunic","Medieval tunic",["medieval","merchant","peasant"],"#607a46","#66452f","Wool-style tunic and belt."],
["royal","Court formalwear",["medieval","renaissance","fantasy","royal"],"#613255","#cfaf69","Decorative layered collar and trim."],
["roman","Classical drapery",["ancient","scholar"],"#d8cba7","#884546","Diagonal draped fabric."],
["renaissance-doublet","Renaissance doublet",["renaissance","noble"],"#45607d","#b89363","Paneled fitted coat and collar."],
["victorian-coat","Victorian coat",["victorian","detective"],"#443943","#c6b792","Long tailored coat and vest."],
["long-coat","Modern long coat",["modern","fantasy","hunter","action"],"#192334","#536779","A continuous draped coat with open lapels and long cloth panels."],
["uniform","Military-inspired uniform",["modern","soldier","military"],"#52654d","#b4a57c","Collared jacket, pockets and epaulets; fictional insignia."],
["school","School uniform",["modern","student","school"],"#364967","#d4d7e3","Blazer, shirt, tie and badge."],
["casual","Modern casual",["modern","civilian"],"#687c91","#26313e","Hoodie-style collar and fabric."],
["suit","Modern formal suit",["modern","business"],"#313440","#d0d2cf","Lapels, shirt, tie and buttons."],
["space-suit","Future expedition suit",["futuristic","astronaut","pilot"],"#718e9d","#50d6de","Segmented suit and luminous accents."],["study","Neutral fitted practice outfit",["all","anatomy","study","uncolored"],"#dedce1","#9c9ca5","Clothed neutral anatomy practice garment."]
];
const poseData=[["standing","Standing","neutral"],["speaking","Speaking gesture","dialogue"],["arms-crossed","Arms crossed","confident"],["seated","Seated","interior"],["pointing","Pointing","gesture"],["reach","Reaching","gesture"],["kneel","Kneeling","rest"],["walking","Walking stride","walking"],["running","Running silhouette","running"],["combat","Stylized action/combat stance","combat"],["guard","Guard silhouette","combat"],["attention","Military attention","military"],["salute","Salute silhouette","military"],["at-ease","At ease","military"],["reading","Reading / studying","school"],["thinking","Thinking gesture","thought"],["bow","Formal bow","medieval"],["jump","Jumping","action"],["relaxed","Natural relaxed stance","neutral"],["dancing","Dancing gesture","movement"],["walking-side","Side-on walking","walking"]];
const propData=[
["none","No prop",["all"],"No carried prop."],["sheathed-sword","Sheathed sword",["medieval","fantasy","knight","sword","cosmetic"],"A decorative scabbard and hilt carried on the back or hip."],
["drawn-sword","Drawn fantasy blade",["modern","fantasy","action","cosmetic"],"Original luminous blade illustration held in a hand, not a physical weapon specification."],
["swaddled-infant","Swaddled infant",["modern","fantasy","rescue","cosmetic"],"Non-graphic rescue bundle held in a character’s arm."],
["book","Book",["ancient","medieval","renaissance","victorian","modern","school","scholar"],"Closed book tucked beside the hand."],
["satchel","Satchel",["medieval","renaissance","victorian","modern","school"],"Shoulder bag."],
["backpack","Backpack",["modern","futuristic","school"],"Travel backpack on back."],
["scroll","Scroll",["ancient","medieval","fantasy","scholar"],"Rolled parchment."],
["staff","Ceremonial staff",["ancient","medieval","fantasy"],"Decorative character staff."],
["shield","Crest shield",["ancient","medieval","fantasy","knight"],"Heraldic decorative shield."],
["phone","Phone",["modern","futuristic"],"Pocket-size device."],
["lantern","Lantern",["medieval","renaissance","victorian","fantasy"],"Glowing handheld light."],
["bouquet","Bouquet",["medieval","renaissance","victorian","modern","fantasy"],"Flowers wrapped in paper."],
["tablet","Data tablet",["modern","futuristic","school"],"Personal screen."],
["briefcase","Briefcase",["victorian","modern","business"],"Small carry case."]
];
const sceneData=[
["palace","Palace hall",["ancient","medieval","renaissance","fantasy"],"Lantern-lit hall and perspective carpet.","#a64c39"],
["mountains","Mountain vista",["all","outside"],"Layered mountain silhouettes.","#758f9b"],
["city","City skyline",["modern","futuristic"],"Distant high-rise windows.","#52678a"],
["room","Private room",["all","interior"],"Window and furniture.","#72535f"],
["void","Dramatic atmosphere",["all"],"Abstract glowing focus.","#57335c"],
["speed","Motion lines",["all","action","combat"],"Illustrative radial action lines.","#81465c"],
["paper","Blank canvas",["all"],"Neutral paper field.","#f9f6ef"],
["school","School classroom",["modern","school","interior","classroom","student"],"Desks, chalkboard and windows.","#8baab1"],
["library","Library interior",["all","scholar","school"],"Perspective shelves and books.","#665943"],
["castle","Medieval castle courtyard",["medieval","fantasy","knight","outside"],"Battlements, gothic arch and paving.","#75879b"],
["village","Medieval village",["medieval","fantasy","merchant"],"Timber houses and stone street.","#b79666"],
["tavern","Medieval tavern",["medieval","fantasy"],"Beamed ceiling and wooden tables.","#96653e"],
["temple","Ancient temple",["ancient","fantasy"],"Stone columns and ceremonial steps.","#c7b498"],
["street","Modern street",["modern","outside"],"Sidewalk, crosswalk and storefronts.","#6b879a"],
["barracks","Fictional military barracks",["modern","military","soldier","interior"],"Bunks, lockers and windows.","#7d8f78"],
["spaceship","Spaceship interior",["futuristic","interior","pilot"],"Viewports, consoles and luminous panels.","#36657a"],
["garden","Garden",["all","outside"],"Path, foliage and flowering trees.","#719675"],
["hospital","Hospital corridor",["modern","interior"],"Hall doors, signs and ceiling lights.","#a0b8c0"],
["office","Office interior",["modern","interior","business"],"Workstations, windows, office chairs.","#8595aa"]
];
export const genres=["medieval-fantasy","murim-wuxia","modern-fantasy","science-fiction","school-life","historical","slice-of-life","military","urban-mystery"];
export const genreLabels={"medieval-fantasy":"Medieval fantasy","murim-wuxia":"Murim / wuxia","modern-fantasy":"Modern fantasy / hunter","science-fiction":"Science fiction","school-life":"School life","historical":"Historical","slice-of-life":"Slice of life","military":"Military fiction","urban-mystery":"Urban mystery"};
const genericGenres=["all"];
const settingGenres={palace:["medieval-fantasy","murim-wuxia","historical"],mountains:["medieval-fantasy","murim-wuxia","historical","modern-fantasy"],city:["modern-fantasy","science-fiction","slice-of-life","urban-mystery","school-life"],room:genericGenres,void:genericGenres,speed:genericGenres,paper:genericGenres,school:["school-life","slice-of-life","modern-fantasy"],library:["historical","school-life","slice-of-life","urban-mystery","medieval-fantasy"],castle:["medieval-fantasy","historical"],village:["medieval-fantasy","historical","murim-wuxia"],tavern:["medieval-fantasy","historical"],temple:["murim-wuxia","historical","medieval-fantasy"],street:["modern-fantasy","science-fiction","school-life","slice-of-life","urban-mystery"],barracks:["military"],spaceship:["science-fiction"],garden:["medieval-fantasy","school-life","slice-of-life","historical","murim-wuxia"],hospital:["modern-fantasy","slice-of-life","urban-mystery","school-life"],office:["modern-fantasy","slice-of-life","urban-mystery"]};
const genreDefault={"medieval-fantasy":"castle","murim-wuxia":"palace","modern-fantasy":"city","science-fiction":"spaceship","school-life":"school","historical":"temple","slice-of-life":"room","military":"barracks","urban-mystery":"street"};
const genreMatchers=[["murim-wuxia",/\b(murim|wuxia|cultivation|martial sect)\b/],["science-fiction",/\b(science fiction|sci.fi|spaceship|starship|futuristic|cyberpunk)\b/],["medieval-fantasy",/\b(medieval fantasy|knight|castle|paladin)\b/],["school-life",/\b(school life|schoolgirl|schoolboy|student|classroom)\b/],["modern-fantasy",/\b(modern fantasy|hunter|system|urban fantasy)\b/],["historical",/\b(historical|ancient|renaissance|victorian)\b/],["slice-of-life",/\b(slice of life|everyday life)\b/],["military",/\b(military|soldier|barracks)\b/],["urban-mystery",/\b(mystery|detective|investigator)\b/]];
const sceneAllowed=(id,genre)=>!genre||genre==="auto"||(settingGenres[id]||[]).includes("all")||(settingGenres[id]||[]).includes(genre);
export const blueprints=[
...heads.map(([id,label,yaw,pitch])=>bp("head",id,label,["all",id,...(yaw===180?["back"]:yaw!==0?["direction",yaw<0?"left":"right"]:["front"]),...(pitch?["pitch",pitch>0?"up":"down"]:[])],`Yaw ${yaw}°, pitch ${pitch}°; eye visibility, face outline, nose and hair perspective.`,{headYaw:yaw,headPitch:pitch})),
...shapeData.map(([id,label,tag,note])=>bp("face",id,label,["all",tag],note,{faceShape:id})),
...hairData.map(([id,label,tags,note])=>bp("hair",id,label,[id,...tags],note,{hairStyle:id})),
...eyeData.map(([id,label])=>bp("eyes",id,label,[id,"all"],"Distinct eyelid, brow and iris geometry.",{eyeStyle:id})),
...mouthData.map(([id,label])=>bp("mouth",id,label,[id,"all"],"Distinct lip and mouth-opening geometry.",{mouthStyle:id})),
...outfitData.map(([id,label,tags,outfit,accent,note])=>bp("outfit",id,label,[id,...tags],note,{outfitStyle:id,outfit,accent})),
...poseData.map(([id,label,tag])=>bp("pose",id,label,[id,tag,"all"],"Artistic body and limb silhouette; editable framing.",{pose:id,shot:"full"})),
...propData.map(([id,label,tags,note])=>bp("prop",id,label,[id,...tags],note,{propStyle:id})),
...sceneData.map(([id,label,tags,note,tint])=>bp("scene",id,label,[id,...tags,...(settingGenres[id]||[])],note,{background:id,tint})),
...anatomyParts.map(b=>bp("part",b.id,b.label,["all",...b.tags],b.note,{partStyle:b.id,render:"line"})),
...setPieces.map(b=>bp("set",b.id,b.label,b.tags,b.note,{setStyle:b.id})),
...formations.map(b=>bp("formation",b.id,b.label,b.tags,b.note,{formationId:b.id})),
...bodyPresets.map(b=>bp("body",b.id,b.label,["all",...b.tags],"Uncolored, clothed human proportion preset.",{...b.patch,render:"line",styleProfile:"figure-study",outfitStyle:"study",skin:"#e8e5e2",hair:"#67656d",eyes:"#4b4b56",outfit:"#dedce1",accent:"#9c9ca5",shot:"full"}))
];
export const categories=[["head","Head direction"],["face","Face shape"],["hair","Hair by era"],["eyes","Eyes"],["mouth","Mouth"],["outfit","Costumes"],["pose","Body poses"],["prop","Illustration props"],["scene","Settings"],["body","Uncolored people"],["part","Body part studies"],["set","Overlay set pieces"],["formation","Multi-character formations"]];
export const entries=c=>blueprints.filter(b=>b.category===c);
export const byId=(c,id)=>blueprints.find(b=>b.category===c&&b.id===id);
export const chooseOptions=c=>entries(c).map(b=>[b.id,b.label]);
export const hairIds=entries("hair").map(x=>x.id),poseIds=entries("pose").map(x=>x.id),sceneIds=entries("scene").map(x=>x.id),eyeIds=entries("eyes").map(x=>x.id),mouthIds=entries("mouth").map(x=>x.id),outfitIds=entries("outfit").map(x=>x.id),propIds=entries("prop").map(x=>x.id),faceIds=entries("face").map(x=>x.id);
const roles=[
["knight",/\b(knight|armou?red knight|paladin)\b/,"medieval","knight","medieval-page","castle","sheathed-sword","guard"],
["student",/\b(student|schoolgirl|schoolboy|pupil)\b/,"modern","school","short","school","book","reading"],
["soldier",/\b(soldier|military|army|officer)\b/,"modern","uniform","short","barracks","none","attention"],
["pilot",/\b(astronaut|pilot|space traveller|space traveler)\b/,"futuristic","space-suit","undercut","spaceship","tablet","standing"],
["scholar",/\b(scholar|sage|monk)\b/,"ancient","robe","topknot","library","scroll","reading"],
["royal",/\b(queen|king|royal|princess|prince)\b/,"medieval","royal","long","palace","none","standing"],
["detective",/\b(detective|investigator)\b/,"victorian","victorian-coat","victorian-waves","street","book","thinking"],
["merchant",/\b(merchant|peasant|vendor)\b/,"medieval","medieval-tunic","medieval-page","village","satchel","standing"]
];
const eraDefaults={ancient:["roman","roman-crop","temple"],medieval:["medieval-tunic","medieval-page","castle"],renaissance:["renaissance-doublet","renaissance-curls","palace"],victorian:["victorian-coat","victorian-waves","library"],modern:["casual","short","city"],futuristic:["space-suit","undercut","spaceship"],fantasy:["robe","long","mountains"]};
const eraAliases=[["ancient",/\b(ancient|classical|roman|egyptian)\b/],["medieval",/\b(medieval|middle ages|norse|viking)\b/],["renaissance",/\brenaissance\b/],["victorian",/\b(victorian|19th century)\b/],["modern",/\b(modern|present day|contemporary)\b/],["futuristic",/\b(futuristic|future|science fiction|sci.fi|cyberpunk)\b/],["fantasy",/\bfantasy\b/]];
const colors=[["blond",/\b(blond[e]?|golden hair|gold hair)\b/,"#e8c479"],["black",/\b(black hair|raven hair|dark hair)\b/,"#24212b"],["brown",/\b(brown hair|brunette|chestnut hair)\b/,"#694733"],["silver",/\b(silver hair|white hair|grey hair|gray hair)\b/,"#d9dbe5"],["red",/\b(red hair|ginger|auburn)\b/,"#a84f36"],["blue",/\bblue hair\b/,"#4868ab"],["purple",/\bpurple hair\b/,"#8b5dba"]];
const eyeColors=[["blue",/\bblue eyes\b/,"#6ab9df"],["green",/\bgreen eyes\b/,"#74b693"],["brown",/\bbrown eyes\b/,"#956c42"],["gold",/\b(gold|golden|amber) eyes\b/,"#d7ac4d"],["grey",/\b(gr[ae]y|silver) eyes\b/,"#a3aeba"]];
const aliases={hair:[["locs",/\b(dreadlocks|dreads|locs)\b/],["afro",/\bafro\b/],["medieval-braid",/\b(wrapped braid|medieval braid)\b/],["viking-braid",/\b(viking braid|norse braid)\b/],["braids",/\bbraids?\b/],["topknot",/\b(topknot|top knot)\b/],["ponytail",/\b(ponytail|pony tail)\b/],["bob",/\bbob\b/],["undercut",/\bundercut\b/],["long",/\blong hair\b/],["short",/\bshort hair\b/],["bald",/\b(bald|shaved head)\b/]],pose:[["walking-side",/\b(side.on walk|walking side.on|side profile walking)\b/],["dancing",/\b(dance|dancing)\b/],["relaxed",/\b(relaxed stance|relaxing)\b/],["walking",/\b(walk|walking|stride)\b/],["running",/\b(run|running)\b/],["combat",/\b(combat|action stance)\b/],["guard",/\bguard stance\b/],["attention",/\b(at attention|military attention|attention)\b/],["salute",/\b(salute|saluting)\b/],["at-ease",/\bat ease\b/],["reading",/\b(reading|studying)\b/],["kneel",/\b(kneeling|kneel)\b/],["seated",/\b(seated|sitting)\b/],["arms-crossed",/\b(arms crossed|crossed arms)\b/],["thinking",/\b(thinking|pondering)\b/],["jump",/\b(jump|jumping)\b/],["bow",/\b(bow|bowing)\b/],["standing",/\bstanding\b/],["speaking",/\b(talking|speaking)\b/]],scene:[["school",/\b(classroom|school interior|schoolroom)\b/],["library",/\blibrary\b/],["castle",/\b(castle|courtyard)\b/],["village",/\bvillage\b/],["tavern",/\btavern\b/],["temple",/\btemple\b/],["spaceship",/\b(spaceship|starship)\b/],["barracks",/\bbarracks\b/],["hospital",/\bhospital\b/],["garden",/\bgarden\b/],["office",/\boffice\b/],["street",/\bstreet\b/],["mountains",/\b(mountain|mountains)\b/],["palace",/\bpalace\b/],["city",/\bcity\b/],["room",/\b(bedroom|private room)\b/]],prop:[["none",/\b(no prop|unarmed|no sword)\b/],["sheathed-sword",/\b(sword|scabbard|sheathed blade)\b/],["book",/\bbook\b/],["scroll",/\bscroll\b/],["backpack",/\bbackpack\b/],["satchel",/\b(satchel|bag)\b/],["staff",/\bstaff\b/],["shield",/\bshield\b/],["phone",/\bphone\b/],["lantern",/\blantern\b/],["bouquet",/\b(flowers|bouquet)\b/],["tablet",/\btablet\b/],["briefcase",/\bbriefcase\b/]],eyes:[["tearful",/\b(tearful|crying eyes|teary eyes)\b/],["determined",/\bdetermined eyes\b/],["narrow",/\bnarrow eyes\b/],["round",/\bround eyes\b/],["almond",/\balmond eyes\b/],["sharp",/\bsharp eyes\b/],["droopy",/\b(droopy|downturned) eyes\b/],["wide",/\bwide eyes\b/],["sleepy",/\b(sleepy|half.lidded) eyes\b/],["closed",/\bclosed eyes\b/],["wink",/\b(wink|winking)\b/],["sparkle",/\b(sparkling|star.lit) eyes\b/],["heterochromia",/\b(heterochromia|two.tone eyes)\b/]],mouth:[["bleeding-lip",/\b(bleeding lip|bloodied lip|bleeding mouth)\b/],["whisper",/\b(whisper|whispering)\b/],["grimace",/\bgrimace\b/],["smirk",/\bsmirk\b/],["smile",/\b(smile|smiling)\b/],["grin",/\bgrin\b/],["talking",/\b(speaking|talking)\b/],["shout",/\b(shouting|shout)\b/],["laugh",/\b(laugh|laughing)\b/],["frown",/\bfrown\b/],["pout",/\bpout\b/],["surprised",/\b(surprised mouth|o mouth)\b/],["clenched",/\bclenched teeth\b/]],face:[["square",/\bsquare (face|jaw)\b/],["soft",/\b(soft face|oval face)\b/],["round",/\bround face\b/],["slender",/\bslender face\b/],["angular",/\b(angular face|sharp jaw)\b/]]};
function matching(category,text){let a=aliases[category]?.find(([,r])=>r.test(text));if(a)return a[0];return entries(category).filter(b=>b.id!=="auto"&&b.id!=="none").sort((a,b)=>b.label.length-a.label.length).find(b=>text.includes(b.label.toLowerCase()))?.id}
export function searchBlueprints({category="all",era="all",genre="all",query=""}={}){let words=query.toLowerCase().trim().split(/\s+/).filter(Boolean);return blueprints.filter(b=>(category==="all"||b.category===category)&&(era==="all"||b.tags.includes(era)||b.tags.includes("all"))&&(genre==="all"||b.category!=="scene"||sceneAllowed(b.id,genre))&&words.every(w=>[b.label,b.id,b.note,...b.tags].join(" ").toLowerCase().includes(w)))}
export const styleProfiles=[["webtoon-color","Manhwa color"],["webtoon-ink","Manhwa grayscale"],["figure-study","Uncolored anatomy study"]];
const bodyPrompts=[["child-study",/\b(child|young child|schoolboy|schoolgirl)\b/],["teen-study",/\b(teen|teenager)\b/],["adult-broad",/\b(broad build|broad shoulders|muscular|stocky)\b/],["adult-soft",/\b(soft build|soft body)\b/],["adult-slim",/\b(slim|slender|lean build)\b/],["adult-athletic",/\bathletic\b/]];
const partPrompts=[["head-study",/\b(head study|cranial study|face study|head blueprint)\b/],["torso-quarter",/\b(three.quarter torso|torso quarter)\b/],["torso-front",/\b(torso study|chest study|front torso)\b/],["arm-bent",/\b(bent arm|arm bend|bent elbow)\b/],["arm-relaxed",/\b(arm study|relaxed arm)\b/],["hand-fist",/\b(closed fist|fist study)\b/],["hand-point",/\b(pointing hand|finger study)\b/],["hand-open",/\b(open palm|open hand|hand study)\b/],["leg-standing",/\b(leg study|standing leg)\b/],["leg-stride",/\b(striding leg|leg stride)\b/],["foot-side",/\b(foot profile|side foot|shoe profile)\b/],["foot-front",/\b(foot study|front foot)\b/],["neck-shoulder",/\b(neck study|shoulder study|clavicle study)\b/],["joint-guides",/\b(joint guide|rig guide|joint placement)\b/],["full-study",/\b(full figure study|human proportion study)\b/]];
export function interpretPrompt(input,options={}){let text=String(input||"").slice(0,500).toLowerCase().replace(/[‐‑–—]/g,"-"),role=roles.find(r=>r[1].test(text)),eraFromText=eraAliases.find(([,r])=>r.test(text))?.[0],era=eras.includes(options.era)?options.era:eraFromText||role?.[2]||"fantasy",genre=genres.includes(options.genre)?options.genre:genreMatchers.find(([,r])=>r.test(text))?.[0]||"auto",base=eraDefaults[era],usesRole=role&&role[2]===era;
let yaw=0,pitch=0;if(/\b(back view|from behind|rear view)\b/.test(text))yaw=180;else if(/\b(left|right)\b/.test(text)){let sign=/\bleft\b/.test(text)?-1:1;yaw=sign*(/\b(profile|side view|side profile)\b/.test(text)?90:45)}else if(/\bprofile\b/.test(text))yaw=90;
if(/\b(look(?:ing)? up|upward|upwards|chin up)\b/.test(text))pitch=28;if(/\b(look(?:ing)? down|downward|downwards|chin down)\b/.test(text))pitch=-28;
let head=[...heads].sort((a,b)=>Math.abs(a[2]-yaw)+Math.abs(a[3]-pitch)-Math.abs(b[2]-yaw)-Math.abs(b[3]-pitch))[0][0];
let hairColor=colors.find(([,r])=>r.test(text)),eyeColor=eyeColors.find(([,r])=>r.test(text)),expression=/\b(angry|furious)\b/.test(text)?"angry":/\b(sad|crying)\b/.test(text)?"sad":/\b(shocked|surprised)\b/.test(text)?"shock":/\b(smiling|happy|laughing)\b/.test(text)?"smile":/\b(talking|speaking)\b/.test(text)?"talking":"calm";
let styleProfile=styleProfiles.some(x=>x[0]===options.styleProfile)?options.styleProfile:/\b(uncolored|uncoloured|line art|lineart|anatomy study|figure study)\b/.test(text)?"figure-study":/\b(grayscale|greyscale|black and white|black-and-white|monochrome|ink only)\b/.test(text)?"webtoon-ink":"webtoon-color",body=bodyPrompts.find(([,r])=>r.test(text))?.[0]||"adult-athletic",studyPart=partPrompts.find(([,r])=>r.test(text))?.[0]||null;let desired={body,head,face:matching("face",text)||"angular",hair:matching("hair",text)||(usesRole?role[4]:base[1]),eyes:matching("eyes",text)||"auto",mouth:matching("mouth",text)||"auto",outfit:matching("outfit",text)||(usesRole?role[3]:base[0]),pose:matching("pose",text)||(usesRole?role[7]:"standing"),prop:matching("prop",text)||(usesRole?role[6]:"none"),scene:matching("scene",text)||(usesRole?role[5]:base[2])};
let explicit={};for(let c of categories.map(x=>x[0]))explicit[c]=matching(c,text);if(genre==="murim-wuxia"&&!explicit.hair&&!usesRole)desired.hair="murim-long";if(genre==="murim-wuxia"&&!explicit.outfit&&!usesRole)desired.outfit="robe";if(studyPart||styleProfile==="figure-study"&&!explicit.outfit&&!role){desired.outfit="study";desired.scene="paper";desired.prop="none";}
let notes=[];if(genres.includes(options.genre)&&!explicit.scene&&!studyPart&&styleProfile!=="figure-study"){desired.scene=genreDefault[genre];notes.push("Setting selected from the chosen genre default.")}if(eras.includes(options.era)&&eraFromText&&eraFromText!==era)notes.push("Explicit era selector overrides conflicting prompt era.");if(genre!=="auto"&&!sceneAllowed(desired.scene,genre)){if(explicit.scene)notes.push("Explicit setting is outside the chosen genre; deliberate setting override retained.");else{desired.scene=genreDefault[genre];notes.push("Setting adjusted to match the chosen genre.")}}for(let c of ["hair","outfit","prop","scene"]){let b=byId(c,desired[c]);if(!b.tags.includes(era)&&!b.tags.includes("all"))notes.push(`${b.label} is outside the chosen era's usual tags; ${explicit[c]?"explicit request retained":"role or setting override retained"}.`)}
if(role&&!usesRole)notes.push(`Role ${role[0]} crosses the selected era; era defaults used unless specific costume is requested.`);
return {input:String(input||"").slice(0,500),era,genre,styleProfile,studyPart,role:role?.[0]||"character",desired,explicit,expression,hairColor:hairColor?.[2]||"#302932",hairColorName:hairColor?.[0]||"dark",eyeColor:eyeColor?.[2]||"#bba66b",eyeColorName:eyeColor?.[0]||"gold",shot:/\b(close.up|portrait|headshot)\b/.test(text)?"portrait":"full",notes}
}
// Forward uniform-cost GOAP. A state contains facts (one per resolved art dependency).
// Every action has explicit preconditions, effects and cost; no layer is emitted until all goals are present.
export function planGoal(prompt,options={}){
const request=interpretPrompt(prompt,options),wanted=request.desired,goals=["era","role","body","head","face","hair","eyes","mouth","outfit","pose","prop","scene","palette","compose"],steps=[];
const actions=[
{fact:"era",name:`Set era: ${request.era}`,requires:[],cost:1},
{fact:"role",name:`Resolve role: ${request.role}`,requires:["era"],cost:1},
...categories.filter(([category])=>!["part","set","formation"].includes(category)).flatMap(([category])=>{const deps={body:["role"],head:["body"],face:["head"],hair:["era","head"],eyes:["face"],mouth:["face"],outfit:["era","role","body"],pose:["role","outfit","body"],prop:["pose","outfit"],scene:["era","role"]};const eraBound=["hair","outfit","prop","scene"].includes(category),locked=!!request.explicit[category]||category==="head"||category==="body";const candidates=entries(category).filter(b=>b.id===wanted[category]||(!locked&&(!eraBound||b.tags.includes(request.era)||b.tags.includes("all"))&&(category!=="scene"||sceneAllowed(b.id,request.genre))));return candidates.map(blueprint=>({fact:category,name:`Select ${blueprint.label}`,requires:deps[category],cost:blueprint.id===wanted[category]?1:blueprint.tags.includes(request.role)?2:3,blueprint}))}),
{fact:"palette",name:`Set ${request.hairColorName} hair / ${request.eyeColorName} eyes`,requires:["hair","eyes"],cost:1},
{fact:"compose",name:"Assemble editable scene layers",requires:goals.filter(x=>x!=="compose"),cost:1}];
const bit=x=>1<<goals.indexOf(x),full=(1<<goals.length)-1,frontier=[{mask:0,cost:0,path:[]}],best=new Map([[0,0]]);
let result=null;while(frontier.length){frontier.sort((a,b)=>a.cost-b.cost||b.path.length-a.path.length);let s=frontier.shift();if(s.mask===full){result=s;break}for(let a of actions){let m=bit(a.fact);if((s.mask&m)||!a.requires.every(f=>s.mask&bit(f)))continue;let n=s.mask|m,c=s.cost+a.cost;if(best.has(n)&&best.get(n)<=c)continue;best.set(n,c);frontier.push({mask:n,cost:c,path:[...s.path,a]})}}
if(!result)throw Error("No compatible composition plan.");let character={name:request.role==="character"?"Planned character":request.role[0].toUpperCase()+request.role.slice(1),era:request.era,genre:request.genre,role:request.role,bodyYaw:Math.max(-55,Math.min(55,(byId("head",wanted.head)?.patch?.headYaw||0)*.62)),bodyBuild:"athletic",expression:request.expression,hair:request.hairColor,eyes:request.eyeColor,shot:request.shot,propSide:"back"},scene={};
for(let a of result.path){if(a.blueprint){if(a.fact==="scene")Object.assign(scene,a.blueprint.patch);else if(a.fact==="body")Object.assign(character,{ageGroup:a.blueprint.patch.ageGroup,bodyBuild:a.blueprint.patch.bodyBuild});else Object.assign(character,a.blueprint.patch);steps.push({...a,tag:a.blueprint.id})}else steps.push(a)}
// Pose presets default to full-body. An explicit close-up is retained and acknowledged.
const edits=editPatch(request.input);if(request.hairColorName!=="dark")delete edits.hair;if(request.eyeColorName!=="gold")delete edits.eyes;Object.assign(character,edits);character.shot=request.shot;character.render=request.styleProfile==="figure-study"?"line":request.styleProfile==="webtoon-ink"?"mono":"color";character.styleProfile=request.styleProfile;character.propSide=/\b(hip|waist)\b/i.test(request.input)?"hip":request.desired.prop==="sheathed-sword"||request.desired.prop==="backpack"?"back":"hand";
if(character.shot==="portrait"&&character.propStyle!=="none")request.notes.push("Portrait framing may crop the prop; change framing to full body to reveal it.");
const resolved=categories.filter(([category])=>!["part","set","formation"].includes(category)).map(([category])=>result.path.find(a=>a.fact===category).blueprint);
const staging=request.studyPart?null:inferStage(prompt,request.genre);if(staging){steps.push({fact:"stage-group",name:"Arrange "+(staging.formation||"foreground")+" and "+(staging.kit||"chosen setting"),requires:["compose","pose","scene"],cost:1});if(staging.formation)resolved.push(byId("formation",staging.formation))}if(request.studyPart){scene.background="paper";scene.tint="#f9f6ef";resolved.push(byId("part",request.studyPart));steps.push({fact:"study-part",name:"Isolate "+byId("part",request.studyPart).label,requires:["head","body","compose"],cost:1});}return {request,character,scene,staging,steps,resolved,tags:[request.era,request.styleProfile,...(request.genre!=="auto"?[request.genre]:[]),request.role,request.hairColorName+" hair",request.eyeColorName+" eyes",...resolved.map(b=>b.category+":"+b.id)],cost:result.cost,statesVisited:best.size,candidateActions:actions.length,notes:request.notes}
}
