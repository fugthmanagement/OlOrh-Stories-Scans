// Beginner-manwha illustration rig: 7-head adult proportions and connected, tapered limbs.
// Coordinates are local to the neck. The older compact figure remains readable from saved data.
const INK="#24232e",p=(d,f="none",s=INK,w=2)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,el=(x,y,rx,ry,f,s="none",w=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`,c=(x,y,r,f,s="none",w=0)=>el(x,y,r,r,f,s,w),r=(x,y,w,h,f,s="none",sw=0,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const tint=(h,f)=>"#"+[1,3,5].map(i=>{let n=parseInt(h.slice(i,i+2),16);return Math.max(0,Math.min(255,Math.round(f<0?n*(1+f):n+(255-n)*f))).toString(16).padStart(2,"0")}).join("");
const grad=(id,col)=>`<linearGradient id="${id}" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="${tint(col,.38)}"/><stop offset=".38" stop-color="${col}"/><stop offset=".78" stop-color="${tint(col,-.13)}"/><stop offset="1" stop-color="${tint(col,-.36)}"/></linearGradient>`;
const url=id=>`url(#${id})`,fmt=a=>a.map(x=>Math.round(x*10)/10).join(" "),add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,k)=>a.map(v=>v*k),unit=a=>mul(a,1/(Math.hypot(...a)||1)),normal=a=>[-a[1],a[0]],mid=(a,b,k=.5)=>add(a,mul(sub(b,a),k));
const line=(a,b,col,w)=>p(`M${fmt(a)}L${fmt(b)}`,"none",col,w);
const rig={
standing:{lean:0,arms:[[-79,47],[-103,143],[-105,235],[79,47],[103,143],[105,235]],legs:[[-44,225],[-47,393],[-49,571],[44,225],[47,393],[49,571]]},
speaking:{lean:-2,arms:[[-78,46],[-100,144],[-94,238],[78,46],[110,133],[156,84]]},
"arms-crossed":{lean:0,arms:[[-79,47],[-100,140],[31,125],[79,47],[100,144],[-30,156]]},
seated:{lean:-4,arms:[[-76,47],[-88,132],[-55,223],[76,47],[91,134],[62,219]],legs:[[-44,225],[-94,313],[-83,506],[44,225],[92,311],[83,507]],seat:true},
pointing:{lean:5,arms:[[-77,47],[-94,141],[-100,238],[77,47],[163,60],[253,41]]},
reach:{lean:3,arms:[[-77,47],[-126,36],[-151,-53],[77,47],[126,36],[147,-62]]},
kneel:{lean:5,arms:[[-77,47],[-99,137],[-48,221],[77,47],[97,130],[65,216]],legs:[[-45,225],[-101,385],[-17,458],[45,225],[101,334],[151,486]],seat:true},
walking:{lean:4,arms:[[-75,48],[-118,148],[-138,222],[75,48],[123,129],[91,204]],legs:[[-43,225],[-75,379],[-111,546],[43,225],[87,382],[109,569]],feet:[-30,35],stride:true},
running:{lean:13,arms:[[-76,48],[-118,111],[-37,89],[76,48],[122,121],[189,50]],legs:[[-44,225],[-118,360],[-201,365],[44,225],[111,315],[76,476]],feet:[-25,39],stride:true},
combat:{lean:-6,arms:[[-76,48],[-143,101],[-178,40],[76,48],[126,107],[101,21]],legs:[[-44,225],[-112,374],[-148,540],[44,225],[120,380],[173,562]],feet:[-29,34],stride:true},
guard:{lean:2,arms:[[-76,48],[-120,123],[-49,100],[76,48],[110,133],[42,116]],legs:[[-44,225],[-76,388],[-88,566],[44,225],[70,395],[93,572]],feet:[-20,29]},
attention:{lean:0,arms:[[-76,47],[-79,144],[-76,238],[76,47],[79,144],[76,238]],legs:[[-40,225],[-25,392],[-21,571],[40,225],[25,392],[21,571]],feet:[-16,17]},
salute:{lean:0,arms:[[-77,47],[-89,143],[-83,233],[77,47],[153,83],[39,-70]],legs:[[-42,225],[-30,392],[-26,571],[42,225],[30,392],[26,571]]},
"at-ease":{lean:0,arms:[[-77,47],[-104,153],[-42,241],[77,47],[104,153],[42,241]],legs:[[-43,225],[-61,393],[-78,571],[43,225],[61,393],[78,571]],feet:[-19,20]},
reading:{lean:-3,arms:[[-77,47],[-109,139],[-35,133],[77,47],[108,139],[38,133]]},
thinking:{lean:-4,arms:[[-77,47],[-99,155],[22,156],[77,47],[106,132],[28,-8]]},
bow:{lean:21,arms:[[-77,47],[-99,148],[-48,237],[77,47],[99,148],[48,237]]},
jump:{lean:-9,arms:[[-77,47],[-134,-6],[-173,-89],[77,47],[136,-6],[177,-80]],legs:[[-44,225],[-103,347],[-62,448],[44,225],[126,309],[181,420]],feet:[-20,35],stride:true},
relaxed:{lean:-4,arms:[[-77,47],[-91,149],[-69,224],[77,47],[103,151],[63,190]],legs:[[-43,225],[-45,396],[-47,571],[43,225],[65,391],[72,555]],feet:[-15,29]},
dancing:{lean:11,arms:[[-77,47],[-141,8],[-117,-79],[77,47],[144,122],[206,88]],legs:[[-44,225],[-107,379],[-132,503],[44,225],[103,359],[42,548]],feet:[-39,30]},
"walking-side":{lean:7,arms:[[-76,47],[-102,145],[-62,236],[76,47],[119,139],[82,219]],legs:[[-43,225],[-64,375],[-139,520],[43,225],[100,377],[156,550]],feet:[-23,37],stride:true}
};
function strip(points,widths,fill,shadow,light,far=false){
  const [a,b,d]=points,u=unit(sub(b,a)),v=unit(sub(d,b)),na=normal(u),nb=normal(unit(add(u,v))),nd=normal(v),jlen=1/Math.max(.65,Math.abs(nb[0]*na[0]+nb[1]*na[1]));let w=widths.map(x=>x*(far?.88:1));
  const a1=add(a,mul(na,w[0])),a2=sub(a,mul(na,w[0])),b1=add(b,mul(nb,w[1]*jlen)),b2=sub(b,mul(nb,w[1]*jlen)),d1=add(d,mul(nd,w[2])),d2=sub(d,mul(nd,w[2]));
  const aB=mid(a1,b1,.54),bD=mid(b1,d1,.47),dB=mid(d2,b2,.52),ba=mid(b2,a2,.43);
  const roundStart=add(a,mul(u,-w[0]*.48));
  let outline=`M${fmt(a1)}Q${fmt(aB)} ${fmt(mid(a1,b1,.83))}Q${fmt(b1)} ${fmt(mid(b1,d1,.18))}Q${fmt(bD)} ${fmt(d1)}Q${fmt(add(d,mul(v,w[2]*.17)))} ${fmt(d2)}Q${fmt(dB)} ${fmt(mid(d2,b2,.82))}Q${fmt(b2)} ${fmt(mid(b2,a2,.18))}Q${fmt(ba)} ${fmt(a2)}Q${fmt(roundStart)} ${fmt(a1)}Z`;
  let edge=`M${fmt(a2)}Q${fmt(ba)} ${fmt(b2)}Q${fmt(dB)} ${fmt(d2)}L${fmt(sub(d,mul(nd,w[2]*.18)))}Q${fmt(sub(b,mul(nb,w[1]*.23)))} ${fmt(sub(a,mul(na,w[0]*.29)))}Z`;
  let hilA=add(mid(a,b,.2),mul(na,w[0]*.45)),hilB=add(mid(a,b,.80),mul(na,w[1]*.48)),hilD=add(mid(b,d,.76),mul(nd,w[2]*.46));
  // No outline across the shoulder or hip root, so the limb flows out of the body; the silhouette ink still wraps the outside.
  const open=`M${fmt(mid(a1,b1,.5))}L${fmt(mid(a1,b1,.83))}Q${fmt(b1)} ${fmt(mid(b1,d1,.18))}Q${fmt(bD)} ${fmt(d1)}Q${fmt(add(d,mul(v,w[2]*.17)))} ${fmt(d2)}Q${fmt(dB)} ${fmt(mid(d2,b2,.82))}Q${fmt(b2)} ${fmt(mid(b2,a2,.18))}L${fmt(mid(b2,a2,.5))}`;
  let s=p(outline,fill,"none",0)+p(edge,shadow,"none",0)+p(open,"none",INK,2.1)+p(`M${fmt(hilA)}Q${fmt(hilB)} ${fmt(add(b,mul(nb,w[1]*.4)))}Q${fmt(hilD)} ${fmt(hilD)}`,"none",light,1.5);
  // Fold lines follow the bent joint, not separate robot-like circular pieces.
  const f1=add(b,mul(nb,w[1]*.74)),f2=sub(add(b,mul(v,9)),mul(nb,w[1]*.62)),f3=add(f1,mul(u,-10)),f4=add(f2,mul(v,14));
  return s+p(`M${fmt(f1)}Q${fmt(b)} ${fmt(f2)}M${fmt(f3)}L${fmt(mid(f3,f2,.33))}M${fmt(f4)}L${fmt(mid(f4,f1,.36))}`,"none",shadow,1.7);
}
function boot(l,knee,ankle,toe,far){const v=unit(sub(ankle,knee)),s=far?.9:1,side=toe<0?-1:1,x=ankle[0],y=ankle[1],a=[x-14*s,y-22*s],b=[x+14*s,y-22*s],toeX=x+toe*s+(side*25*s);let fill=l.outfitStyle==="space-suit"?"#404d5d":l.outfitStyle==="knight"?"#626d78":"#2f303b";if(l.shoes)fill=l.shoes;return p(`M${fmt(a)}L${fmt(b)}Q${x+16*s} ${y-4*s} ${x+18*s} ${y+6*s}Q${toeX-side*9*s} ${y+7*s} ${toeX} ${y+12*s}Q${toeX+side*8*s} ${y+20*s} ${toeX-side*2*s} ${y+22*s}L${x-side*18*s} ${y+22*s}Q${x-side*25*s} ${y+18*s} ${x-side*18*s} ${y+6*s}Z`,fill,INK,2.6)+p(`M${x-side*16*s} ${y+14*s}Q${x} ${y+18*s} ${toeX} ${y+17*s}M${x-10*s} ${y-8*s}L${x+10*s} ${y-7*s}`,"none",tint(fill,.35),1.7)+p(`M${x-15*s} ${y+21*s}H${toeX}`,"none","#1e2430",3);}
function leg(l,pts,toe,fill,far){let shade=tint(l.outfit,-.31),hl=tint(l.outfit,.29);
if(l.pants){fill=far?tint(l.pants,-.2):l.pants;shade=tint(l.pants,-.31);hl=tint(l.pants,.29)}let s=strip(pts,[31,22,14],fill,shade,hl,far)+boot(l,pts[1],pts[2],toe,far);
if(l.outfitStyle==="knight"){let k=pts[1],a=pts[2],v=unit(sub(a,k)),n=normal(v),k1=add(k,mul(n,17)),k2=sub(k,mul(n,17)),a1=add(mid(k,a,.8),mul(n,12)),a2=sub(mid(k,a,.8),mul(n,12));s+=p(`M${fmt(k1)}Q${fmt(add(k,mul(v,-19)))} ${fmt(k2)}L${fmt(a2)}Q${fmt(mid(k,a,.93))} ${fmt(a1)}Z`,"#9eacb9","#3a4653",2)+p(`M${fmt(mid(k,a,.13))}L${fmt(mid(k,a,.77))}`,"none","#d9e0e6",2)}
if(l.outfitStyle==="space-suit"){let k=pts[1],a=pts[2],q=mid(k,a,.3);s+=p(`M${fmt(add(q,[-10,0]))}L${fmt(add(mid(k,a,.8),[-7,0]))}`,"none",l.accent,2.3)}
return s}
function torso(l,fill,bodyW=1){const fw=x=>x*bodyW;let col=l.outfit,accent=l.accent;
let s=p(`M${fw(-18)} -15L${fw(-18)} 17Q${fw(-62)} 22 ${fw(-82)} 44Q${fw(-96)} 62 ${fw(-79)} 98Q${fw(-69)} 125 ${fw(-56)} 168Q${fw(-46)} 183 ${fw(-60)} 217L${fw(-62)} 248Q0 263 ${fw(62)} 248L${fw(60)} 217Q${fw(46)} 183 ${fw(56)} 168Q${fw(69)} 125 ${fw(79)} 98Q${fw(96)} 62 ${fw(82)} 44Q${fw(62)} 22 ${fw(18)} 17L${fw(18)} -15Z`,fill,INK,2.7)+p(`M${fw(-79)} 62Q${fw(-69)} 125 ${fw(-56)} 168Q${fw(-46)} 183 ${fw(-60)} 217L${fw(-62)} 248Q${fw(-31)} 257 0 254Q${fw(-23)} 231 ${fw(-32)} 201Q${fw(-32)} 170 ${fw(-46)} 132Z`,tint(col,-.26),"none",0)+p(`M${fw(21)} 28Q${fw(57)} 41 ${fw(66)} 61Q${fw(67)} 94 ${fw(43)} 110L${fw(24)} 104Q${fw(48)} 71 ${fw(21)} 28Z`,tint(col,.22),"none",0)+p(`M${fw(-42)} 181Q${fw(-15)} 194 ${fw(22)} 183M${fw(45)} 161L${fw(27)} 186M${fw(-48)} 220L${fw(-27)} 232`,"none",tint(col,-.34),1.7);
const z=(d,f,scol=INK,w=2)=>p(d,f,scol,w);
switch(l.outfitStyle){
case"study":s+=z("M-26 25Q0 49 26 25L43 46L34 162Q0 179 -34 162L-43 46Z",tint(col,.08),"#85838f",1.3)+p("M0 49V180 M-35 94Q0 103 35 94 M-30 162Q0 173 30 162","none","#a2a0a9",1.1);break;case"space-suit":s+=z("M-31 24Q0 7 31 24L47 42L26 57H-26L-47 42Z","#4a586b")+z("M-66 48Q0 25 66 48L64 95L44 148Q0 164 -44 148L-64 95Z",tint(col,.10),"#364351",2)+z("M-42 60Q0 47 42 60L46 102L23 132H-23L-46 102Z","#394955","#232e3b",2)+r(-23,81,46,28,"#70d4db","#2e5b6c",1.8,6)+r(-15,88,15,7,"#d8f7ee")+p("M-65 58L-45 149L-39 177 M65 58L45 149L39 177 M-36 169Q0 180 36 169","none",accent,2.6)+p("M-58 155L-52 189 M58 155L52 189","none",tint(col,-.34),2);break;
case"knight":s+=z("M-79 40Q-59 18 -34 29L-20 52L-67 82L-88 67Z","#b7c2cc","#384755",2.2)+z("M79 40Q59 18 34 29L20 52L67 82L88 67Z","#b7c2cc","#384755",2.2)+z("M-60 45Q0 26 60 45L69 96L49 158Q0 179 -49 158L-69 96Z",tint(col,.08),"#3a4654",2.4)+z("M-53 58Q0 42 53 58L55 95L0 114L-55 95Z","#c6d1d9","#627481",1.7)+z("M-41 118L41 118L35 179L0 211L-35 179Z",accent,"#293548",2)+p("M-53 101L0 121L53 101 M-48 121L-29 130 M48 121L29 130 M-70 45L-49 34 M70 45L49 34","none","#e2e4e4",2)+z("M0 132L14 155L0 181L-14 155Z","#d1b57d","#615d54",1.3);break;
case"long-coat":s+=z("M-30 26L0 72L30 26L44 52L16 127L0 156L-16 127L-44 52Z",tint(col,-.20),INK,2)+z("M-30 29L-10 58L-35 82L-16 179L-61 56Z",tint(col,.12),INK,2)+z("M30 29L10 58L35 82L16 179L61 56Z",tint(col,.12),INK,2)+p("M-46 167l27 9M46 167l-27 9M0 157V242","none",tint(col,.35),1.6);break;
case"uniform":s+=z("M-30 27L0 58L30 27L46 38L22 75L0 67L-22 75L-46 38Z",accent)+r(-59,83,32,32,tint(col,.09),INK,1.7,4)+r(27,83,32,32,tint(col,.09),INK,1.7,4)+r(-85,37,38,12,accent,INK,1.2,3)+r(47,37,38,12,accent,INK,1.2,3)+p("M0 69V221","none",tint(col,-.38),1.7);for(let i=0;i<5;i++)s+=c(0,84+i*25,2.5,"#d9c9a0",INK,.8);break;
case"school":case"suit":case"victorian-coat":case"renaissance-doublet":s+=z("M-29 27L0 140L29 27L53 48L43 223L0 242L-43 223L-53 48Z",fill)+z("M-21 27L21 27L13 158L-13 158Z","#e8e5e0",INK,1.5)+z("M-7 43L7 43L5 57L12 139L0 158L-12 139L-5 57Z",accent,INK,1.2)+z("M-31 29L-11 57L-35 74L-15 165L-59 55Z",tint(col,.1),INK,1.7)+z("M31 29L11 57L35 74L15 165L59 55Z",tint(col,.1),INK,1.7)+p("M-45 176H-19M45 176H19","none",tint(col,-.36),1.6);if(l.outfitStyle==="school")s+=z("M43 93H60V110L52 116L43 110Z","#c2b480",INK,1);for(let i=0;i<3;i++)s+=c(0,165+i*25,2.5,"#c6b582",INK,.7);break;
case"casual":s+=z("M-39 28L0 57L39 28L44 61L0 98L-44 61Z",accent)+p("M-16 57L-15 135 M16 57L15 128","none","#cfc7bd",1.8)+r(-40,158,80,43,tint(col,-.14),INK,1.5,10)+p("M-40 173L-28 185 M40 173L28 185","none",tint(col,-.32),1.8);break;
case"royal":s+=z("M-40 24L0 64L40 24L59 48L0 107L-59 48Z",accent)+p("M-65 49L0 115L65 49M-57 58L0 129L57 58","none","#d9c18a",2.5)+c(0,113,8,"#d4b774",INK,1.4);break;
case"roman":s+=z("M-57 33L-19 29L61 187L42 233L-61 75Z",accent)+p("M-43 44L49 210","none",tint(accent,.39),2.3);break;
case"medieval-tunic":s+=z("M-21 27L0 49L21 27L36 39L0 79L-36 39Z",accent)+p("M-10 48L10 65 M10 48L-10 65","none","#d5b689",1.5);break;
default:s+=z("M-26 23L0 62L26 23L51 45L14 127L-14 127L-51 45Z",accent)}
// Horizontal belt wraps around waist in perspective; avoid a rectangular robot torso.
if(!["school","suit","victorian-coat","casual","study"].includes(l.outfitStyle))s+=z("M-54 182Q0 196 54 182L56 198Q0 210 -56 198Z",tint(accent,-.32),INK,1.6)+r(-12,192,24,12,"#c2a870","#544e46",1.2,2);
return s}
function arm(l,pts,fill,far,hand,id,side){const skin=url(id+"skin"),col=l.outfit,w=far?[20,15,10]:[23,16,11],s=strip(pts,w,fill,tint(col,-.27),tint(col,.32),far);let q=pts[2],v=unit(sub(q,pts[1])),center=add(q,mul(v,12)),angle=Math.atan2(v[1],v[0])*180/Math.PI+90,gesture=l.pose==="pointing"&&side===1?"point":l.pose==="reach"||l.pose==="salute"||l.pose==="dancing"?"open":["combat","guard","running"].includes(l.pose)?"fist":"relaxed";
let folds=p(`M${fmt(sub(q,mul(v,11)))}L${fmt(q)}`,"none",tint(col,.36),2);if(l.outfitStyle==="space-suit"||l.outfitStyle==="knight")folds+=p(`M${fmt(add(mid(pts[1],q,.65),[-7,0]))}L${fmt(add(mid(pts[1],q,.93),[-5,0]))}`,"none",l.outfitStyle==="space-suit"?l.accent:"#d1dbe2",2);
return s+folds+`<g transform="translate(${fmt(center)}) rotate(${angle}) scale(${far?.31:.34})">${hand({skin:l.skin,sleeve:l.outfit,gesture},id+"anatomyhand"+side)}</g>`}
function positionedProp(l,id,prop,where,wrist){if(l.propStyle==="none"||l.propSide!==where)return "";if(where==="back"){const scale=l.propStyle==="sheathed-sword"?1.58:1.3;return `<g transform="translate(13 50) scale(${scale})">${prop(l,id,where)}</g>`}if(where==="hip")return `<g transform="translate(-12 90) scale(1.08)">${prop(l,id,where)}</g>`;let s=l.propStyle==="tablet"?1.35:1.12;return `<g transform="translate(${wrist[0]-99*s} ${wrist[1]-116*s+13}) scale(${s})">${prop(l,id,where)}</g>`}
export function renderAnatomy(l,id,hand,renderHead,prop){
 let fill=url(id+"out"),dark=url(id+"outfar"),bodyW={slender:.87,athletic:1,broad:1.13,soft:1.06}[l.bodyBuild]||1,yaw=Math.max(-60,Math.min(60,Number(l.bodyYaw)||0)),yawSign=yaw<0?-1:1,turn=Math.abs(yaw)/60;
 let base={...rig.standing,...rig[l.pose]},sideFlip=yaw<0&&["walking","walking-side","running","combat","pointing","dancing","jump"].includes(l.pose),poseSide=sideFlip?-1:1,lean=(base.lean||0)*poseSide,turnW=1-turn*.24,bodyFlip=sideFlip?-1:1;
 const fit=l.shot==="close-up"?3.08:l.shot==="portrait"?2.36:l.shot==="full"?.57:1.18;
 const oy=l.shot==="close-up"?185:l.shot==="portrait"?100:l.shot==="full"?-166:25;
 let arms=base.arms.map(([x,y])=>[x*bodyW*turnW,y]),legs=base.legs.map(([x,y])=>[x*bodyW*turnW,y]),farSide=yawSign>0?-1:1,nearSide=-farSide,legFor=side=>legs.slice(side===-1?0:3,side===-1?3:6),armFor=side=>arms.slice(side===-1?0:3,side===-1?3:6),toe=side=>(base.feet||[-18,28])[side===-1?0:1];
 let age=l.ageGroup||"adult",youthScale=age==="child"?.76:age==="teen"?.9:1,headScale=age==="child"?.77:age==="teen"?.68:.62;let s=`<defs>${grad(id+"skin",l.skin)}${grad(id+"hair",l.hair)}${grad(id+"out",l.outfit)}${grad(id+"outfar",tint(l.outfit,-.20))}</defs><g data-anatomy="adult-v2" data-outfit="${l.outfitStyle}" data-pose="${l.pose}" data-body-yaw="${yaw}" transform="translate(0 ${oy+(age==="child"&&l.shot!=="full"?45:0)}) scale(${fit*youthScale})">`;
 // Grounding shadow is drawn only for full framing, and anatomical height is independent of heads.
 if(l.shot==="full"&&!["jump","running"].includes(l.pose)){const a=legs[2],b=legs[5],bottom=Math.max(a[1],b[1])+23;s+=el((a[0]+b[0])/2,bottom,Math.max(39,Math.abs(a[0]-b[0])*.6+26),9,"#16192366")}
 s+=`<g transform="scale(${bodyFlip} 1) rotate(${lean} 0 200)">`+positionedProp(l,id,prop,"back",arms[5])+arm(l,armFor(farSide),dark,true,hand,id,farSide);
 if(l.shot==="full"&&l.outfitStyle==="long-coat"){const flare=base.stride?66:24;s+=p(`M-62 200Q-78 308 ${-68-flare} 448L-50 428L-13 274L14 274L52 430L${70+flare*.38} 450Q80 318 62 200Z`,fill,INK,2.9)+p(`M-50 220Q-53 329 ${-48-flare*.5} 405M50 220Q51 327 ${53+flare*.2} 410`,"none",tint(l.outfit,.27),2)}
 if(l.shot==="full"){s+=leg(l,legFor(farSide),toe(farSide),dark,true)+leg(l,legFor(nearSide),toe(nearSide),fill,false)}
 // The torso silhouette covers the hip/shoulder joints, so limbs read as connected anatomy.
 const hx=bodyFlip*200*Math.sin(lean*Math.PI/180),hy=200*(1-Math.cos(lean*Math.PI/180)),headAt=inner=>`<g transform="translate(${hx} ${hy}) rotate(${lean*.1}) scale(${headScale})">${inner}</g>`;
 s=s.replace(/(<g transform="scale\(-?1 1\) rotate\([^"]*\)">)/,m=>headAt(renderHead({...l,hairLayer:"back"},id+"bk"))+m);
 s+=`<g transform="scale(${turnW} 1) skewY(${yaw*.085})">`+torso(l,fill,bodyW)+p("M-17 -9L-17 20Q0 38 17 20L17 -9Z",url(id+"skin"),INK,2.2)+"</g>";
 // Front shoulder and forearm overlap the torso, with hand/palm in the same pose.
 s+=positionedProp(l,id,prop,"hand",armFor(nearSide)[2])+arm(l,armFor(nearSide),fill,false,hand,id,nearSide);
 if(l.propSide==="back"&&["sheathed-sword","backpack"].includes(l.propStyle))s+=p("M-58 29L-47 25Q4 111 56 181L45 191Q-3 117 -58 29Z","#6d5a48",INK,1.7)+p("M-49 31L50 183","none","#a38b71",1.1);
 s+=positionedProp(l,id,prop,"hip",arms[5]);
 if(l.pose==="reading"&&l.propStyle==="none")s+=p("M-54 111Q-17 98 0 119Q17 98 54 111L46 151Q15 139 0 158Q-15 139 -46 151Z","#e8d7ad",INK,2.3)+p("M0 119V158 M-40 121L-11 128 M40 121L11 128","none","#968775",1.3);
 s+="</g>"; // head independently turns/pitches/rolls, and remains realistic in relation to the body.
 // Render head at ~110px tall against ~620px neck-to-sole, approximately 6.8–7 head heights.
 s+=headAt(renderHead({...l,hairLayer:"front"},id))+"</g>";
 return s;
}
