// Contact-aware illustration poses. These are artistic 2D joint anchors, not a physics simulator.
// Every actor keeps editable layer framing, yaw, and pose; carried object origin derives from its wrists.
const arms=(a,b)=>[...a,...b];
export const contactPoses={
 "cradle-infant":{lean:0,oriented:true,arms:arms([[-74,47],[-70,151],[20,150]],[[74,47],[118,145],[69,145]]),gestures:["support","support"],contact:"infant",size:.90},
 "carry-infant-one-arm":{lean:0,oriented:true,arms:arms([[-74,47],[-70,140],[-78,230]],[[74,47],[127,143],[19,139]]),gestures:["relaxed","support"],contact:"one-arm",size:.90},
 "pass-infant":{lean:0,oriented:true,arms:arms([[-74,47],[-29,131],[80,139]],[[74,47],[122,139],[154,144]]),gestures:["support","support"],contact:"infant",size:1.04},
 "receive-infant":{lean:0,oriented:true,arms:arms([[-74,47],[-38,128],[47,147]],[[74,47],[131,146],[176,144]]),gestures:["support","support"],contact:"infant",size:1.04},
 "offer-small":{lean:0,oriented:true,arms:arms([[-74,47],[-81,144],[-76,232]],[[74,47],[121,143],[174,104]]),gestures:["relaxed","pinch"],contact:"small",size:1.06},
 "receive-small":{lean:0,oriented:true,arms:arms([[-74,47],[-78,144],[-71,232]],[[74,47],[116,141],[166,111]]),gestures:["relaxed","support"],contact:"small",size:1.06},
 "hold-parcel":{lean:0,oriented:true,arms:arms([[-74,47],[-114,142],[-49,166]],[[74,47],[116,143],[49,166]]),gestures:["grip","grip"],contact:"parcel",size:1},
 "pass-parcel":{lean:0,oriented:true,arms:arms([[-74,47],[-31,133],[76,169]],[[74,47],[127,140],[164,169]]),gestures:["grip","grip"],contact:"parcel",size:1},
 "receive-parcel":{lean:0,oriented:true,arms:arms([[-74,47],[-25,137],[84,171]],[[74,47],[121,140],[153,168]]),gestures:["grip","grip"],contact:"parcel",size:1},
 "reach-forward":{lean:6,oriented:true,arms:arms([[-74,47],[-99,140],[-78,221]],[[74,47],[139,80],[222,54]]),gestures:["relaxed","open"]},
 "reach-up":{lean:5,oriented:true,arms:arms([[-74,47],[-101,144],[-86,230]],[[74,47],[117,-47],[93,-144]]),gestures:["relaxed","open"]},
 "crouched":{lean:14,oriented:true,arms:arms([[-74,47],[-94,135],[-46,212]],[[74,47],[128,140],[154,180]]),legs:[[-43,225],[-102,331],[-165,380],[43,225],[130,285],[100,393]],feet:[-22,29],stride:true},
 "seated-forward":{lean:9,oriented:true,arms:arms([[-74,47],[-83,129],[-21,194]],[[74,47],[97,137],[54,205]]),legs:[[-43,225],[-79,305],[-61,488],[43,225],[96,301],[84,490]],seat:true},
 "walking-away":{lean:3,oriented:true,arms:arms([[-74,47],[-84,134],[-128,190]],[[74,47],[116,143],[91,230]]),legs:[[-43,225],[-77,391],[-121,523],[43,225],[91,389],[120,566]],feet:[-29,29],stride:true},
 "support-injured":{lean:-4,oriented:true,arms:arms([[-74,47],[-99,144],[-86,230]],[[74,47],[139,74],[185,30]]),gestures:["relaxed","grip"]},
 "lean-assisted":{lean:16,oriented:true,arms:arms([[-74,47],[-57,117],[-84,195]],[[74,47],[87,142],[115,232]]),legs:[[-43,225],[-68,389],[-40,533],[43,225],[79,371],[100,566]],feet:[-17,24]},
 "sword-ready":{lean:-5,oriented:true,arms:arms([[-74,47],[-96,135],[-57,176]],[[74,47],[105,126],[139,83]]),legs:[[-43,225],[-81,392],[-92,568],[43,225],[78,392],[93,570]],feet:[-26,31],gestures:["relaxed","grip"],blade:28},
 "sword-sweep":{lean:14,oriented:true,arms:arms([[-74,47],[-128,119],[-170,149]],[[74,47],[137,111],[218,68]]),legs:[[-43,225],[-121,369],[-179,553],[43,225],[144,346],[192,543]],feet:[-36,39],stride:true,gestures:["grip","grip"],blade:70},
 "sword-low":{lean:17,oriented:true,arms:arms([[-74,47],[-101,128],[-41,117]],[[74,47],[127,140],[188,183]]),legs:[[-43,225],[-111,373],[-174,555],[43,225],[131,341],[195,533]],feet:[-29,32],stride:true,gestures:["grip","grip"],blade:116},
 "sword-guard":{lean:-8,oriented:true,arms:arms([[-74,47],[-86,123],[23,120]],[[74,47],[112,135],[63,53]]),legs:[[-43,225],[-101,392],[-133,570],[43,225],[99,389],[120,566]],feet:[-29,31],gestures:["grip","grip"],blade:13},
 "sword-lunge":{lean:19,oriented:true,arms:arms([[-74,47],[-141,112],[-185,128]],[[74,47],[148,67],[233,53]]),legs:[[-43,225],[-122,382],[-206,538],[43,225],[165,312],[236,493]],feet:[-32,43],stride:true,gestures:["grip","grip"],blade:62},
 "sword-thrust":{lean:16,oriented:true,arms:arms([[-74,47],[-134,99],[-174,166]],[[74,47],[154,55],[240,47]]),legs:[[-43,225],[-122,365],[-199,543],[43,225],[165,315],[234,504]],feet:[-31,40],stride:true,gestures:["relaxed","grip"],blade:87}
};
export const poseBlueprints=[
 ["cradle-infant","Cradle infant with both arms","rescue"],
 ["carry-infant-one-arm","Carry infant supported in one arm","rescue"],
 ["pass-infant","Hand an infant to another person","handover"],
 ["receive-infant","Take an infant with both hands","handover"],
 ["offer-small","Offer key or small object","handover"],
 ["receive-small","Receive small object","handover"],
 ["hold-parcel","Hold a large parcel","carry"],
 ["pass-parcel","Hand over a large parcel","handover"],
 ["receive-parcel","Accept a large parcel","handover"],
 ["reach-forward","Reach forward with one hand","gesture"],
 ["reach-up","Reach above shoulder","gesture"],
 ["crouched","Low crouch","action"],
 ["seated-forward","Lean forward while seated","dialogue"],
 ["walking-away","Side-on departing stride","walking"],
 ["support-injured","Support another person at shoulder","rescue"],
 ["lean-assisted","Lean with assistance","rescue"],
 ["sword-ready","Fantasy blade ready stance","combat"],
 ["sword-sweep","Fantasy sweep / follow-through silhouette","combat"],
 ["sword-low","Fantasy low cut silhouette","combat"],
 ["sword-guard","Fantasy blade guard silhouette","combat"],
 ["sword-lunge","Fantasy lunge silhouette","combat"],
 ["sword-thrust","Fantasy forward blade silhouette","combat"]
];
export const bodyWidth=l=>({slender:.87,athletic:1,broad:1.13,soft:1.06}[l.bodyBuild]||1)*(1-Math.min(60,Math.abs(Number(l.bodyYaw)||0))/60*.24);
export const figureFit=l=>({'close-up':3.08,portrait:2.36,full:.57}[l.shot]||1.18)*((l.ageGroup==='child')?.76:(l.ageGroup==='teen')?.9:1);
export const figureOrigin=l=>({'close-up':185,portrait:100,full:-166}[l.shot]??25)+(l.ageGroup==='child'&&l.shot!=='full'?45:0);
const norm=([x,y])=>{const d=Math.hypot(x,y)||1;return [x/d,y/d]};
const handCenter=(a,b)=>{let [dx,dy]=norm([b[0]-a[0],b[1]-a[1]]);return[b[0]+dx*12,b[1]+dy*12]};
export function contactHands(l,pose=contactPoses[l.pose]){
 if(!pose)return null;const ww=bodyWidth(l),a=pose.arms.map(([x,y])=>[x*ww,y]);
 return [handCenter(a[1],a[2]),handCenter(a[4],a[5])];
}
export function carriedPropAnchor(l,pose=contactPoses[l.pose]){
 if(!pose)return null;const [far,near]=contactHands(l,pose);
 if(pose.blade!=null)return{x:near[0],y:near[1],angle:pose.blade,scale:1.12};
 if(pose.contact==="small")return{x:near[0]+5,y:near[1]-22,angle:0,scale:pose.size||1};
 if(pose.contact==="one-arm")return{x:near[0]+18,y:near[1]-31,angle:-8,scale:pose.size||1};
 if(pose.contact==="infant")return{x:(far[0]+near[0])/2,y:(far[1]+near[1])/2-31,angle:-6,scale:pose.size||1};
 if(pose.contact==="parcel")return{x:(far[0]+near[0])/2,y:(far[1]+near[1])/2-51,angle:0,scale:pose.size||1};
 return null;
}
// A matched two-shot uses the same prop/contact coordinate on both bodies. Only the giver draws the prop.
// Camera variants change both actors' projection identically, preserving contact through framing.
const pairs={
 "infant-handover":{poseA:"pass-infant",poseB:"receive-infant",prop:"swaddled-infant",camera:"waist"},
 "key-handover":{poseA:"offer-small",poseB:"receive-small",prop:"key",camera:"waist"},
 "parcel-handover":{poseA:"pass-parcel",poseB:"receive-parcel",prop:"parcel",camera:"waist"},
};
export function pairedActors(id,{height=650,frame="medium",first={},second={},center=360}={}){
 const p=pairs[id];if(!p)return [];
 const k=frame==="detail"?1.42:frame==="wide"?.92:1.22,shot="waist",y=height*(frame==="detail"?.39:frame==="wide"?.53:.49);
 const setup=(pose,who,yaw,propStyle)=>({...who,bodyBuild:who.bodyBuild||"athletic",shot,scale:k,pose,bodyYaw:yaw,headYaw:yaw>0?76:-76,headPitch:18,headRoll:yaw>0?8:-8,propSide:"hand",propStyle,rotation:0,flip:false,expression:"calm"});
 let a=setup(p.poseA,first,52,p.prop),b=setup(p.poseB,second,-52,"none");
 for(let l of [a,b]){const c=carriedPropAnchor(l);const scale=figureFit(l)*l.scale;l.x=center-(l.bodyYaw>0?1:-1)*c.x*scale;l.y=y-(figureOrigin(l)+c.y*figureFit(l))*l.scale+185; }
 // Shared object center and the resulting contact rows stay well inside common webtoon caption/border margins.
 return[a,b];
}
export function poseGroundOffset(l){
 const pose=contactPoses[l.pose];if(!pose)return null;
 const feet=pose.legs||[[-44,225],[-47,393],[-49,571],[44,225],[47,393],[49,571]];
 const angle=(pose.lean||0)*Math.PI/180,ww=bodyWidth(l),floor=Math.max(...[feet[2],feet[5]].map(([x,y])=>200+Math.sin(angle)*x*ww+Math.cos(angle)*(y+22-200)));
 return (figureOrigin(l)+figureFit(l)*floor)*l.scale;
}
export function inferInteraction(text){
 const t=String(text??"").toLowerCase();
 const object=/\b(baby|infant|newborn)\b/.test(t)?"infant":/\b(parcel|box|crate|package|large bundle|large object)\b/.test(t)?"parcel":/\b(key|keys|small object|small item|coin|token)\b/.test(t)?"key":null;
 if(!object)return null;
 if(/\b(hand(?:ed|ing|s)?(?:\s+over)?|pass(?:ed|es|ing)?|giv(?:e|es|ing)|gave|transfer(?:red|ring|s)?|offer(?:ed|ing|s)?|receiv(?:e|ed|ing))\b/.test(t))return{formation:object+"-handover",direction:/\b(receiv(?:e|ed|ing)|took|taken)\b/.test(t)?"receive":"give",pose:object==="infant"?(/\breceiv/.test(t)?"receive-infant":"pass-infant"):object==="parcel"?(/\breceiv/.test(t)?"receive-parcel":"pass-parcel"):(/\breceiv/.test(t)?"receive-small":"offer-small"),prop:object==="infant"?"swaddled-infant":object==="parcel"?"parcel":"key",frame:/\b(close.up|insert|detail)\b/.test(t)?"detail":/\b(wide|establishing|long shot)\b/.test(t)?"wide":"medium",object};
 if(/\b(carr(?:y|ied|ying|ies)|hold(?:s|ing)?|held|cradl(?:e|ed|ing))\b/.test(t))return{formation:null,pose:object==="infant"?(/one arm|single arm/.test(t)?"carry-infant-one-arm":"cradle-infant"):object==="parcel"?"hold-parcel":"offer-small",prop:object==="infant"?"swaddled-infant":object==="parcel"?"parcel":"key",object};
 return null;
}
export function matchedContactPair(first,second){
 if(!first||!second||first.type!=="character"||second.type!=="character")return false;
 const map={"pass-infant":["receive-infant","swaddled-infant"],"offer-small":["receive-small","key"],"pass-parcel":["receive-parcel","parcel"]};
 const m=map[first.pose];return !!m&&second.pose===m[0]&&first.propStyle===m[1]&&first.propSide==="hand"&&second.propStyle==="none";
}
