// Plain-words character editing: "make her hair silver, red jacket, white shoes, black pants, ponytail".
export const palette={black:"#211f27",white:"#f1eee8",grey:"#8b8d96",gray:"#8b8d96",silver:"#d9dbe5",red:"#b23b3b",crimson:"#8e2438",pink:"#d96f9a",orange:"#d97a32",yellow:"#e0c248",gold:"#d4ad52",blonde:"#e8c479",blond:"#e8c479",green:"#4f8a5b",teal:"#2f7f83",blue:"#3f63a8",navy:"#263459",purple:"#7650a3",violet:"#7650a3",brown:"#6d4a33",tan:"#b9976a",beige:"#d8c6a5",maroon:"#6e2a34"};
const parts={hair:"hair",eyes:"eyes",eye:"eyes",skin:"skin",shoes:"shoes",shoe:"shoes",boots:"shoes",sneakers:"shoes",pants:"pants",trousers:"pants",jeans:"pants",legs:"pants",clothes:"outfit",clothing:"outfit",outfit:"outfit",shirt:"outfit",jacket:"outfit",coat:"outfit",robe:"outfit",dress:"outfit",armor:"outfit",armour:"outfit",top:"outfit",trim:"accent",collar:"accent",tie:"accent",belt:"accent",accent:"accent"};
const shapes={hairStyle:{"long hair":"long","short hair":"short",ponytail:"ponytail",bob:"bob",braids:"braids",topknot:"topknot",bald:"bald",afro:"afro",locs:"locs",undercut:"undercut",spikes:"spikes",spiky:"spikes"},faceShape:{"round face":"round","square face":"square","square jaw":"square","soft face":"soft","slender face":"slender","sharp face":"angular","angular face":"angular"},eyeStyle:{"narrow eyes":"narrow","round eyes":"round","sharp eyes":"sharp","wide eyes":"wide","sleepy eyes":"sleepy","closed eyes":"closed"},bodyBuild:{slim:"slender",slender:"slender",muscular:"broad",broad:"broad",athletic:"athletic"},outfitStyle:{"space suit":"space-suit","knight armor":"knight","school uniform":"school",suit:"suit",robe:"robe",uniform:"uniform",casual:"casual",tunic:"medieval-tunic"},expression:{smile:"smile",smiling:"smile",angry:"angry",sad:"sad",shocked:"shock",calm:"calm"}};
const names=Object.keys(palette).join("|"),nouns=Object.keys(parts).join("|");
export function editPatch(input){const t=String(input||"").toLowerCase(),patch={};
 const set=(noun,color)=>{patch[parts[noun]]=color.startsWith("#")?color:palette[color]};
 const c=`(#[0-9a-f]{6}|\\b(?:${names})\\b)`;
 const rest=t.replace(new RegExp(`${c}[ -](?:(?:long|short|leather) )?(${nouns})\\b`,"g"),(all,color,noun)=>{set(noun,color);return ","});
 for(const m of rest.matchAll(new RegExp(`\\b(${nouns})\\b(?: colou?r)?(?: to| is| should be|:)? ${c}`,"g")))set(m[1],m[2]);
 for(const [key,map] of Object.entries(shapes))for(const [word,value] of Object.entries(map))if(new RegExp(`\\b${word}\\b`).test(t))patch[key]=value;
 return patch}

