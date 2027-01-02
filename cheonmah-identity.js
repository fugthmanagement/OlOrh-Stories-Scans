// Identity: every character keeps one face and one body, and no two people in a crowd look alike.
// A face is derived from the character's name (or stored as `dna` when a crowd assigns it),
// so the same person looks the same on every panel, page and chapter.
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};
const rand=seed=>{let x=seed||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}};
const BEARDS=['none','none','stubble','goatee','moustache','full'];
export const GEAR=['band','fringe','helmet','straw','knot','bald'];
// [low, high] for every measured feature.
const RANGE={w:[.9,1.12],jaw:[.82,1.22],chin:[.86,1.14],eye:[.76,1.2],tilt:[-2.5,2.5],gap:[.86,1.16],brow:[.6,1.7],nose:[.72,1.4],mouth:[.74,1.3],tall:[.93,1.07],bulk:[.92,1.14]};
const HAIR_COLORS=['#15131a','#222536','#2b1d14','#3a2a24','#4a3626','#101018','#33302f'];
export function rollFace(seed){const r=rand(seed),d={};for(const[k,[a,b]]of Object.entries(RANGE))d[k]=Math.round((a+(b-a)*r())*100)/100;
 d.beard=BEARDS[Math.floor(r()*BEARDS.length)];d.mole=r()<.22?Math.floor(r()*4)+1:0;d.freckles=r()<.12;d.skin=Math.round((r()*.34-.12)*100)/100;d.gear=Math.floor(r()*GEAR.length);d.hairColor=HAIR_COLORS[Math.floor(r()*HAIR_COLORS.length)];d.shoe=SHOES[Math.floor(r()*SHOES.length)];return d}
export const SHOES=['boot','cloth','sandal','bare','greave'];
const NAMED_SHOES={Sheonma:'cloth','Elder Seo':'sandal','Captain Mok':'greave','Lord Baek':'boot','Yun Hwa':'cloth',Bo:'bare',Mina:'sandal',Wol:'boot','Han Seol':'boot'};
export const shoeOf=a=>a.footwear||NAMED_SHOES[a.name]||faceOf(a).shoe||'boot';
// Named cast: designed by hand so the leads never resemble each other.
const calm={beard:'none',mole:0,freckles:false,skin:0};
const NAMED={
 Sheonma:{...calm,w:1,jaw:1,chin:1,eye:1,tilt:-1.6,gap:1,brow:1.1,nose:.95,mouth:.95,tall:1.02,bulk:1.04},
 'Elder Seo':{...calm,w:.96,jaw:1.05,chin:1.08,eye:.82,tilt:1.4,gap:.96,brow:1.2,nose:1.3,mouth:1,tall:.95,bulk:.94},
 'Captain Mok':{...calm,w:1.08,jaw:1.16,chin:.98,eye:.8,tilt:-2.4,gap:1.08,brow:1.7,nose:1.3,mouth:1.25,beard:'stubble',tall:1.06,bulk:1.14,scars:['brow']},
 'Lord Baek':{...calm,w:.91,jaw:.86,chin:1.14,eye:.78,tilt:-2.5,gap:.9,brow:.7,nose:1.15,mouth:.85,beard:'goatee',tall:1.05,bulk:.94},
 'Yun Hwa':{...calm,w:.97,jaw:.95,chin:.98,eye:1.08,tilt:.8,gap:1,brow:.8,nose:.8,mouth:.9,tall:.97,bulk:.94},
 Bo:{...calm,w:1.07,jaw:1.16,chin:.88,eye:1.12,tilt:1.6,gap:1.1,brow:1.2,nose:.74,mouth:1.18,freckles:true,skin:.14,tall:1,bulk:1.08},
 Mina:{...calm,w:.96,jaw:.9,chin:.92,eye:1.2,tilt:-1,gap:.94,brow:.6,nose:.72,mouth:.8,mole:2,tall:.95,bulk:.93},
 Wol:{...calm,w:.94,jaw:.86,chin:1.06,eye:.96,tilt:-2.2,gap:.95,brow:.75,nose:.9,mouth:1.05,mole:3,tall:1.04,bulk:.96},
 'Han Seol':{...calm,w:.93,jaw:.9,chin:1.04,eye:.9,tilt:.2,gap:1.06,brow:1,nose:1,mouth:.82,skin:-.1,tall:1.03,bulk:1}
};
export function faceOf(a={}){return a.dna||NAMED[a.name]||rollFace(hash((a.name||'extra')+'|'+(a.face||0)))}
// How different two faces look, roughly 0 (twins) to 10.
export function faceDistance(a,b){let n=0;for(const[k,[lo,hi]]of Object.entries(RANGE))n+=Math.abs(a[k]-b[k])/(hi-lo)*.6;
 return n+(a.beard!==b.beard?1.2:0)+(a.gear!==b.gear?1.4:0)+(a.mole!==b.mole?.4:0)+(Math.abs(a.skin-b.skin)>.1?.6:0)+(a.hairColor!==b.hairColor?.4:0)}
// A crowd: each member is re-rolled until he is clearly different from everyone already chosen.
export function distinctFaces(key,count){const chosen=[];for(let i=0;i<count;i++){let best,score=-1;
  for(let t=0;t<60;t++){const d=rollFace(hash(key+'|'+i+'|'+t));d.gear=(i+(hash(key)%GEAR.length))%GEAR.length;
   const s=chosen.length?Math.min(...chosen.map(c=>faceDistance(c,d))):9;if(s>score){score=s;best=d}if(s>4.2)break}
  chosen.push(best)}return chosen}
// ---- Memory: what has permanently happened to a character by a given chapter.
export const SCARS=['brow','cheek','eye','lip','nose','chest'];
export const emptyLedger=()=>({scars:{},lost:{},outfit:{},shut:{}});
export function remember(ledger,b){if(!b.who)return ledger;
 if(b.scar)ledger.scars[b.who]=[...new Set([...(ledger.scars[b.who]||[]),b.scar])];
 if(b.lose){const had=ledger.lost[b.who];ledger.lost[b.who]=had&&had!==b.lose?'both':b.lose}
 if(b.wear)ledger.outfit[b.who]=b.wear;
 if(b.eyes)ledger.shut[b.who]=b.eyes==='closes';
 return ledger}
export const isStateBeat=b=>!!(b.scar||b.lose||b.wear||b.eyes);
