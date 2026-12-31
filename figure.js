// Original 2D vector rig. This is an illustrative pose library, not a physical anatomical model.
const ink="#211e29",p=(d,f="none",s=ink,w=2)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,el=(x,y,rx,ry,f,s="none",w=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`,c=(x,y,r,f,s="none",w=0)=>el(x,y,r,r,f,s,w),r=(x,y,w,h,f,s="none",sw=0,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const shade=(h,f)=>"#"+[1,3,5].map(i=>{let n=parseInt(h.slice(i,i+2),16);return Math.max(0,Math.min(255,Math.round(f<0?n*(1+f):n+(255-n)*f))).toString(16).padStart(2,"0")}).join("");
const grad=(id,col)=>`<linearGradient id="${id}" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="${shade(col,.49)}"/><stop offset=".48" stop-color="${col}"/><stop offset="1" stop-color="${shade(col,-.39)}"/></linearGradient>`;
const url=id=>`url(#${id})`;
const line=(a,b,col,w)=>p(`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`,"none",col,w);
const capsule=(a,b,col,w)=>line(a,b,ink,w+4)+line(a,b,col,w);
const opposite=(v)=>[-v[0],v[1]];
const hairLong=new Set(["long","braids","locs","medieval-page","medieval-braid","viking-braid","egyptian-bob","renaissance-curls","victorian-waves","bob","ponytail"]);
function braid(x,y,end,col,scale=1){let s="";for(let i=0;i<Math.ceil((end-y)/13);i++){let yy=y+i*13;s+=el(x+((i%2)?4:-4)*scale,yy,9*scale,12*scale,col,ink,1.4)}return s+r(x-7*scale,end-4,14*scale,7*scale,"#c2a46c",ink,1,2)}
function curls(cx,cy,rx,ry,col,count=18,hairColor="#302932"){let s=el(cx,cy,rx,ry,col,ink,2);for(let i=0;i<count;i++){let t=i*2*Math.PI/count,x=cx+Math.cos(t)*rx*.88,y=cy+Math.sin(t)*ry*.82;s+=c(x,y,12+(i%3)*2,col,ink,1.2)+p(`M${x-6} ${y-2}q8 -9 13 2`,"none",shade(hairColor,.39),1.3)}return s}
function hairBack(l,fill,view){let h=l.hairStyle,shift=view*10;if(h==="bald")return "";let s="";
if(h==="ponytail")s+=p(`M32 -152Q105 -166 110 -104Q105 -42 154 39Q103 28 76 -16Q54 -75 38 -99Z`,fill,ink,2.5)+p("M66 -125Q101 -72 96 -39Q111 -7 133 17","none",shade(l.hair,.36),2);
if(h==="topknot"||h==="victorian-bun"||h==="renaissance-updo")s+=el(9+shift,h==="victorian-bun"?-188:h==="renaissance-updo"?-157:-168,h==="topknot"?29:h==="victorian-bun"?35:42,h==="topknot"?29:h==="victorian-bun"?39:23,fill,ink,2.5)+p("M-7 -186Q22 -166 2 -149 M10 -190Q39 -171 16 -148","none",shade(l.hair,.36),2);
if(h==="space-buns")s+=c(-54,-160,27,fill,ink,2)+c(57,-160,27,fill,ink,2);
if(h==="afro")return curls(shift,-106,87,80,fill,27,l.hair);
if(hairLong.has(h)){let bottom=["bob","egyptian-bob"].includes(h)?27:h==="medieval-page"?18:104;let wide=h==="renaissance-curls"?87:75;s+=p(`M${-wide+shift} -126Q-93 -58 -83 -14L${-wide-15} ${bottom}Q-34 ${bottom+18} 4 ${bottom-8}Q43 ${bottom+16} ${wide+17} ${bottom-9}Q83 -46 ${wide+shift} -125Q12 -195 ${-wide+shift} -126Z`,fill,ink,2.4);
if(h==="renaissance-curls"||h==="victorian-waves")for(let side of [-1,1])for(let i=0;i<5;i++)s+=el(side*(62+i%2*7)+shift,-57+i*28,13,19,fill,ink,1.4)+p(`M${side*65+shift} ${-65+i*28}q${side*11} 12 0 23`,"none",shade(l.hair,.4),1.8);
if(["braids","medieval-braid","viking-braid","locs"].includes(h)){for(let j=0;j<(h==="locs"?4:2);j++){s+=braid(-52-j*7,-45,100-j*11,fill,.7)+braid(58+j*8,-52,110-j*12,fill,.8)}}else for(let side of [-1,1])s+=p(`M${side*53} -109Q${side*72} 8 ${side*58} ${bottom-5} M${side*67} -90Q${side*87} 21 ${side*73} ${bottom-5}`,"none",shade(l.hair,.33),2);
}return s}
function hairFront(l,fill,view,eyeY,back){let h=l.hairStyle,highlight=shade(l.hair,.43);if(h==="bald")return "";if(h==="afro")return "";let fx=view*18,cap=`M${-67+fx} -99Q-88 -150 -41 -174Q16 -201 65 -156Q89 -130 ${60+fx} -95L${47+fx} -130Q7 -143 -29 -129L${-54+fx} -98Z`;
let s="";if(back)return p("M-65 -94Q-84 -173 0 -188Q84 -170 65 -93L58 -37Q1 -17 -58 -36Z",fill,ink,2.6)+p("M-33 -169Q-41 -89 -29 -39 M8 -176Q23 -100 15 -35 M39 -163Q55 -105 41 -45","none",highlight,2);
switch(h){
case"short":case"roman-crop":s=p(cap,fill,ink,2.5);if(h==="roman-crop"){for(let i=0;i<8;i++)s+=c(-52+i*15+fx,-142-(i%3)*6,13,fill,ink,1.4)}break;
case"medieval-page":s=p(`M-66 -91Q-78 -170 -17 -181Q54 -188 70 -123L68 -73L52 -70L50 -125Q17 -141 -10 -126L-42 -126L-50 -72L-68 -74Z`,fill,ink,2.5)+p("M-43 -126L43 -126 M-41 -119L43 -119","none",highlight,1.4);break;
case"medieval-braid":case"braids":case"viking-braid":s=p(cap,fill,ink,2);for(let i=0;i<8;i++)s+=el(-50+i*14+fx,-142-Math.sin(i*Math.PI/7)*20,12,9,fill,ink,1.5);if(h==="viking-braid")s+=braid(65,-128,-26,fill,.65)+braid(-58,-120,-42,fill,.6);if(h==="medieval-braid"){s+=p("M-61 -125Q-14 -178 44 -146Q65 -132 62 -112","none","#b8a078",2.5);for(let i=0;i<5;i++)s+=c(-30+i*18,-158-i%2*5,3,"#e3c78c",ink,.7)}break;
case"locs":for(let i=0;i<10;i++){let x=-65+i*14+fx,low=eyeY-16-(i%3)*7+(i===0||i===9?15:0);s+=p(`M${x-10} -123Q${x-16} -172 ${x+4} ${-175-i%4*4}Q${x+26} -158 ${x+12} -124L${x+13} ${low}Q${x+1} ${low+9} ${x-4} ${low-9}Z`,fill,ink,1.8)}break;
case"egyptian-bob":s=p("M-70 -86Q-82 -170 -20 -180Q61 -187 74 -118L70 -15L48 -15L50 -120L-51 -120L-49 -15L-71 -15Z",fill,ink,2.5)+p("M-45 -118H45 M-62 -99V-22 M63 -99V-22","none",highlight,1.8)+p("M-71 -23H-49M48 -23H70","none","#c7a66c",3);break;case"bob":s=p("M-72 -92Q-83 -175 -9 -182Q63 -176 74 -118L67 -39L41 -56L50 -129Q14 -111 -17 -123L-54 -94L-47 -44L-69 -37Z",fill,ink,2.5)+p("M-63 -99L-59 -48 M63 -102L57 -55","none",highlight,2);break;
case"topknot":case"victorian-bun":case"renaissance-updo":case"ponytail":case"space-buns":s=p(`M-68 -94Q-84 -157 -26 -176Q30 -199 65 -151Q84 -127 62 -94L45 -125Q29 -150 0 -144Q-40 -139 -54 -93Z`,fill,ink,2.5)+p("M-56 -135Q-30 -168 -6 -169 M5 -171Q38 -155 54 -132","none",highlight,2);break;
case"renaissance-curls":case"victorian-waves":s=p(cap,fill,ink,2.5);for(let side of [-1,1])for(let i=0;i<4;i++)s+=el(side*(17+i*15)+fx,-155+i%2*5,17,15,fill,ink,1.4);break;
case"pompadour":s=p("M-65 -91Q-88 -150 -42 -164Q-12 -211 60 -190Q92 -177 75 -145L58 -106L49 -142Q12 -120 -27 -138L-51 -101Z",fill,ink,2.5)+p("M-43 -162Q10 -195 57 -177 M-30 -153Q13 -175 52 -160","none",highlight,2);break;
case"undercut":s=p("M-65 -87L-66 -135L-45 -155L-40 -102Z",shade(l.hair,-.3),ink,2)+p("M-45 -133Q-23 -191 55 -178Q89 -174 71 -124L50 -96L49 -136Q11 -110 -39 -122Z",fill,ink,2.5);break;
case"spikes":s=p("M-69 -94L-86 -157L-54 -145L-42 -191L-17 -166L11 -206L23 -171L64 -192L58 -158L89 -156L63 -97L43 -128L16 -114L18 -145L-14 -113L-17 -140L-49 -105Z",fill,ink,2.5);break;
default:s=p("M-67 -91Q-94 -153 -34 -177Q25 -201 66 -153Q93 -111 70 -84L60 -112Q53 -142 37 -150Q28 -103 -8 -93L7 -144Q-16 -120 -37 -94L-27 -135Q-54 -122 -64 -91Z",fill,ink,2.5);
}
if(!["locs","braids","medieval-braid","viking-braid"].includes(h))s+=p(`M${-48+fx} -141Q${-25+fx} -167 ${6+fx} -168 M${24+fx} -166Q${43+fx} -155 ${55+fx} -140`,"none",highlight,1.7);return s}
function eye(l,x,y,w,style,far,side){let h={almond:8,narrow:3.5,round:13,sharp:7,droopy:8,wide:16,sleepy:3,closed:0,wink:9,sparkle:11,heterochromia:10}[style]??8;let tilt=style==="sharp"?side*-4:style==="droopy"?side*4:0;if(style==="closed"||(style==="wink"&&side===-1))return p(`M${x-w} ${y}Q${x} ${y+6} ${x+w} ${y}`,"none",ink,3);
let iris=style==="heterochromia"&&side===1?shade(l.eyes,.48):l.eyes,ir=Math.min(w*.45,h*.76),xx=x+(far?1.2:2);let d=`M${x-w} ${y+tilt}Q${x} ${y-h*1.85} ${x+w} ${y-tilt}Q${x} ${y+h*1.1} ${x-w} ${y+tilt}Z`;
return p(d,"#fff6f1",ink,1.9)+el(xx,y-1,ir,ir,iris,ink,.9)+c(xx,y-1,ir*.43,"#171822")+c(xx+ir*.29,y-1-ir*.26,Math.max(.75,ir*.24),"#fff")+(style==="sparkle"?p(`M${xx-3} ${y-1}h6m-3 -3v6`,"none","#fff",1.7):"")}
function mouth(l,x,y,style,scale=1){let w=15*scale,d="",f="none",tooth=false;
switch(style){case"smirk":d=`M${x-w} ${y}q${w} 5 ${w*2} -6`;break;case"smile":d=`M${x-w} ${y-2}Q${x} ${y+20*scale} ${x+w} ${y-3}Q${x} ${y+5} ${x-w} ${y-2}Z`;f="#602e3b";tooth=true;break;case"grin":case"laugh":d=`M${x-w*1.25} ${y-3}Q${x} ${y+4} ${x+w*1.25} ${y-4}Q${x+5} ${y+(style==="laugh"?29:22)*scale} ${x-w*1.25} ${y-3}Z`;f="#602e3b";tooth=true;break;case"talking":case"shout":case"surprised":return el(x,y,style==="surprised"?7*scale:style==="shout"?15*scale:11*scale,(style==="shout"?15:style==="surprised"?9:6)*scale,"#612e3e",ink,2)+el(x,y+3*scale,Math.max(2,w*.32),2*scale,"#bc776f");case"frown":d=`M${x-w} ${y+3}Q${x} ${y-9} ${x+w} ${y+3}`;break;case"pout":return p(`M${x-8} ${y}Q${x-4} ${y-6} ${x} ${y-2}Q${x+4} ${y-6} ${x+8} ${y}Q${x} ${y+8} ${x-8} ${y}Z`,shade(l.skin,-.25),ink,1.6);case"clenched":d=`M${x-w} ${y-3}L${x+w} ${y-4}L${x+w-3} ${y+6}L${x-w+2} ${y+5}Z`;f="#f5e9dd";break;default:d=`M${x-w} ${y}Q${x} ${y+3} ${x+w} ${y-1}`}
return p(d,f,ink,2)+(tooth?p(`M${x-w*.77} ${y-1}L${x+w*.77} ${y-1}Q${x} ${y+7} ${x-w*.77} ${y-1}Z`,"#f7eee4","none",0):"")}
function renderHead(l,id){let yaw=Number(l.headYaw)||0,pitch=Number(l.headPitch)||0,roll=Number(l.headRoll)||0,sign=yaw<0?-1:1,view=Math.min(1,Math.abs(yaw)/90),back=Math.abs(yaw)>115,skin=url(id+"skin"),hair=url(id+"hair"),light=shade(l.skin,.33),shadow=shade(l.skin,-.26);let faceW={angular:62,soft:64,square:69,slender:55,round:70}[l.faceShape]||62,cheek={angular:35,soft:42,square:49,slender:28,round:45}[l.faceShape]||35;
let baseY=-83-pitch*.42,noseY=-55-pitch*.5,mouthY=-27-pitch*.62,chin=-pitch*.32,fx=view*30;
let s=`<g data-head-yaw="${yaw}" data-head-pitch="${pitch}" transform="rotate(${roll} 0 12) translate(${pitch*.06} ${pitch*.12}) scale(${sign} 1)">`+hairBack(l,hair,view);
if(back){s+=p("M-64 -116Q-60 -157 0 -161Q60 -157 64 -116L59 -45Q50 -15 18 5L-18 5Q-50 -15 -59 -45Z",skin,ink,2.5)+hairFront(l,hair,view,baseY,true);return s+"</g>"}
if(view>.82){let x=faceW*.85;s+=p(`M-52 -117Q-49 -163 3 -169Q57 -166 ${x} -121L${x-2} ${baseY-14}L${x+17} ${noseY-1}L${x+4} ${noseY+8}L${x+3} ${mouthY-6}L${x+7} ${mouthY-1}L${x+1} ${mouthY+5}Q${x+5} ${chin-6} ${x-20} ${chin}L-8 ${chin+4}Q-38 -16 -51 -53Z`,skin,ink,2.7)+p("M-50 -103Q-77 -118 -76 -79Q-71 -52 -48 -56Z",skin,ink,2.4)+p("M-64 -91Q-54 -97 -55 -76","none",shadow,2)+p(`M-43 -63Q-25 -39 3 ${chin-7}L-12 ${chin+2}Q-45 -15 -48 -49Z`,shadow,"none",0)+p(`M${x-28} ${baseY-16}Q${x-14} ${baseY-23} ${x-3} ${baseY-15}`,"none",ink,3.3);
let es=l.eyeStyle==="auto"?l.expression==="closed"?"closed":l.expression==="shock"?"wide":l.expression==="angry"?"sharp":"almond":l.eyeStyle;s+=eye(l,x-17,baseY,11,es,false,1)+mouth(l,x-3,mouthY,l.mouthStyle==="auto"?(l.expression==="talking"?"talking":l.expression==="smile"?"smile":"neutral"):l.mouthStyle,.5);s+=p(`M${x+1} ${noseY+8}l-7 -1`,"none",ink,1.5);
}else{let left=-faceW+view*11,right=faceW+view*5,tip=-2+fx*.55,farCheek=-cheek+view*13;
s+=p(`M${left} ${baseY-8}Q${left-22} ${baseY-24} ${left-18} ${baseY+20}Q${left-14} ${baseY+39} ${left} ${baseY+39}Z`,skin,ink,2.3);
if(view<.2)s+=p(`M${right} ${baseY-8}Q${right+20} ${baseY-24} ${right+16} ${baseY+23}Q${right+12} ${baseY+38} ${right} ${baseY+39}Z`,skin,ink,2.3);
s+=p(`M${left} -116Q${left+8} -162 ${fx*.4} -166Q${right-5} -162 ${right} -115L${right-2} -56Q${right-8} -26 ${cheek+view*9} -13L${tip+10} ${chin+2}Q${tip} ${chin+8} ${tip-10} ${chin+2}L${farCheek} -14Q${left+8} -32 ${left+1} -58Z`,skin,ink,2.8)+p(`M${left+1} -107L${left+9} -58Q${left+22} -23 ${tip-8} ${chin-8}L${tip-10} ${chin+2}L${farCheek} -13Q${left+8} -32 ${left+1} -58Z`,shadow,"none",0)+p(`M${fx+17} -134Q${right-12} -140 ${right-10} -105L${fx+13} ${baseY-13}Z`,light,"none",0)+p(`M${fx-3} ${baseY-14}L${fx+6} ${noseY}L${fx+15} ${noseY+4}L${fx+7} ${noseY+7}L${fx-3} ${noseY+5}`,"none",ink,1.9);
let es=l.eyeStyle==="auto"?(l.expression==="closed"?"closed":l.expression==="shock"?"wide":l.expression==="angry"?"sharp":l.expression==="sad"?"droopy":"almond"):l.eyeStyle;
for(let side of [-1,1]){let far=side===1&&view>.13,x=side*28+fx*.7,w=far?17*(1-view*.8):17,by=baseY-16,delta=l.expression==="angry"?side*6:l.expression==="sad"?-side*5:0;s+=p(`M${x-w} ${by-delta}Q${x} ${by-4} ${x+w} ${by+delta}`,"none",ink,4)+eye(l,x,baseY,w,es,far,side)}
let ms=l.mouthStyle==="auto"?({calm:"neutral",angry:"clenched",smile:"smile",shock:"surprised",sad:"frown",closed:"neutral",talking:"talking"}[l.expression]||"neutral"):l.mouthStyle;s+=mouth(l,fx*.8,mouthY,ms,1-view*.23)+p(`M${fx*.8-7} ${mouthY+14}q9 4 17 -1`,"none",shadow,1.5);
if(pitch>12)s+=p(`M${tip-18} ${chin-3}Q${tip} ${chin+17} ${tip+20} ${chin-3}Q${tip} ${chin+5} ${tip-18} ${chin-3}Z`,shadow,"none",0);
}
if(l.beard)s+=p(`M-43 ${noseY-4}Q-29 ${mouthY-10} -16 ${mouthY-7}L-23 ${chin-9}Q2 ${chin-6} 19 ${chin-9}L13 ${mouthY-7}Q28 ${mouthY-10} 45 ${noseY-4}L36 12Q18 34 0 68Q-23 34 -37 12Z`,hair,ink,2.3)+p("M-28 4L-13 37 M14 2L7 45 M26 -2L18 26","none",shade(l.hair,.4),1.5);
s+=hairFront(l,hair,view,baseY,false);return s+"</g>"}
const poseRig={
standing:{arms:[[-96,101],[-91,176],[96,101],[91,176]],legs:[[-40,194],[-40,282],[40,194],[40,282]]},
speaking:{arms:[[-96,101],[-91,176],[111,104],[159,72]]},
"arms-crossed":{arms:[[-100,102],[41,90],[100,102],[-40,119]]},
seated:{arms:[[-98,99],[-66,157],[98,99],[66,157]],legs:[[-83,177],[-70,271],[83,177],[70,271]]},
pointing:{arms:[[-96,101],[-91,176],[120,67],[179,53]]},
reach:{arms:[[-90,90],[-142,45],[90,90],[145,44]]},
kneel:{arms:[[-95,88],[-53,155],[95,88],[55,160]],legs:[[-91,203],[-76,270],[56,198],[105,247]]},
walking:{arms:[[-105,98],[-142,141],[87,98],[53,161]],legs:[[-91,202],[-117,255],[72,204],[113,269]]},
running:{arms:[[-101,78],[-53,37],[110,105],[153,77]],legs:[[-79,183],[-147,202],[83,187],[137,254]],lean:12},
combat:{arms:[[-122,86],[-119,38],[122,86],[133,40]],legs:[[-86,192],[-126,260],[83,192],[124,270]],lean:-8},
guard:{arms:[[-101,93],[-58,122],[101,93],[60,121]],legs:[[-55,195],[-75,281],[55,195],[75,281]]},
attention:{arms:[[-79,111],[-78,180],[79,111],[78,180]],legs:[[-20,201],[-22,282],[20,201],[22,282]]},
salute:{arms:[[-83,110],[-78,180],[128,76],[71,-58]],legs:[[-28,198],[-30,282],[28,198],[30,282]]},
"at-ease":{arms:[[-101,107],[-44,158],[101,107],[44,158]],legs:[[-54,197],[-65,281],[54,197],[65,281]]},
reading:{arms:[[-97,111],[-25,112],[97,111],[25,112]]},
thinking:{arms:[[-93,99],[-32,132],[99,103],[36,-6]]},
bow:{arms:[[-99,94],[-46,156],[99,94],[46,156]],lean:18},
jump:{arms:[[-122,47],[-156,-18],[122,47],[156,-18]],legs:[[-91,179],[-117,235],[85,173],[135,210]],lean:-9}
};
function prop(l,id,where){let mode=l.propStyle;if(mode==="none"||!mode||l.propSide!==where)return "";let f=l.accent,s="";let gx=where==="back"?(mode==="sheathed-sword"?83:48):where==="hip"?70:99,gy=where==="back"?47:where==="hip"?148:116;
s+=`<g data-prop="${mode}" transform="translate(${gx} ${gy})">`;
switch(mode){
case"sheathed-sword":s+=`<g transform="rotate(${where==="back"?25:-30})">`+p("M-9 -117L9 -117L12 181Q8 192 0 197Q-8 191 -12 181Z","#3a3545","#201d25",2.5)+r(-9,-118,18,12,"#b6a06a",ink,1,2)+r(-7,148,14,17,"#b6a06a",ink,1,2)+r(-5,-155,10,37,"#71604b",ink,1.5,3)+p("M-20 -118Q0 -112 20 -118L20 -111L-20 -111Z","#d4b779",ink,1.5)+c(0,-159,7,"#d4b779",ink,1.3)+p("M-3 -151L4 -145L-3 -139L4 -133L-3 -127","none","#c4ad72",1.5)+"</g>";break;
case"book":s+=r(-21,-29,43,59,"#7d4945",ink,2.4,4)+r(-16,-24,34,48,"#d9ceab")+r(-15,-27,34,48,"#784944",ink,1.2,2)+p("M-7 -12H12 M-7 -5H12","none","#e0c58d",2);break;
case"scroll":s+=r(-17,-32,34,64,"#e8d0a4",ink,2,4)+el(0,-31,17,5,"#bfa07b",ink,1.5)+el(0,31,17,5,"#d5b98f",ink,1.5)+r(-17,-2,34,5,"#a44742");break;
case"backpack":case"satchel":s+=r(-35,-42,67,84,"#6d5141",ink,3,15)+r(-31,-24,59,25,shade("#6d5141",.22),ink,1.5,8)+r(-16,10,33,24,"#8f7352",ink,1.3,4)+r(-6,-14,12,10,"#d1b276",ink,1);break;
case"shield":s+=p("M-39 -44L39 -44L37 12Q22 48 0 62Q-22 48 -37 12Z","#8798aa",ink,3)+p("M-29 -34L29 -34L27 11Q14 39 0 48Q-14 39 -27 11Z",f,"#d6b87b",3)+p("M0 -23L16 6L0 33L-16 6Z","#d6b87b",ink,1.2);break;
case"staff":s+=r(-5,-113,10,245,"#745839",ink,2,4)+c(0,-122,14,"#d6bf83",ink,2)+c(0,-122,7,"#f5dfac");break;
case"phone":case"tablet":{let w=mode==="tablet"?60:29,h=mode==="tablet"?51:55;s+=r(-w/2,-h/2,w,h,"#262c37",ink,2,5)+r(-w/2+4,-h/2+5,w-8,h-12,"#73b9c5",ink,1,2)+p(`M${-w/2+8} ${-h/2+12}H${w/2-8}`,"none","#d2f3e8",2);break}
case"lantern":s+=el(0,-26,13,13,"none","#47372e",3)+r(-20,-20,40,43,"#f4c27c","#493a36",3,4)+p("M-18 -20H18L13 -31H-13Z","#6d5239",ink,2)+p("M-11 -18V21 M11 -18V21","none","#745a3f",2);break;
case"bouquet":for(let i=0;i<5;i++){let x=-23+i*12,y=-27-(i%2)*12;s+=p(`M0 38L${x} ${y}`,"none","#4d825d",3)+c(x,y,10,i%2?"#f0d9b2":"#b95d78",ink,1.2)+c(x,y,3,"#c7a65e")}s+=p("M-24 3L0 47L26 3Z","#d8c0a4",ink,1.4);break;
case"briefcase":s+=r(-35,-20,70,49,"#655048",ink,2.5,5)+p("M-14 -21V-32H14V-21","none",ink,4)+p("M-35 -4H35","none","#ab967f",2);break}
return s+"</g>"}
function costume(l,id){let body=url(id+"out"),accent=l.accent,s="";switch(l.outfitStyle){
case"knight":s+=p("M-93 44Q-63 24 -42 37L-23 62L-66 94L-101 75Z","#b6c5d0",ink,2.5)+p("M93 44Q63 24 42 37L23 62L66 94L101 75Z","#b6c5d0",ink,2.5)+p("M-59 47Q0 31 59 47L72 91L50 132L0 145L-50 132L-72 91Z",body,ink,3)+p("M-48 56Q0 42 48 56L55 87L0 106L-55 87Z","#cddce0",ink,1.7)+p("M-56 92L0 111L56 92M-45 106L0 124L45 106","none","#6b7886",2)+p("M-29 47L29 47L25 138L0 162L-25 138Z",accent,ink,2)+p("M0 64L13 87L0 110L-13 87Z","#d9b977","#66583d",1.4)+p("M-83 50L-53 44L-45 56L-75 74M83 50L53 44L45 56L75 74","none","#eef0e9",2.8);break;
case"school":case"suit":case"victorian-coat":case"renaissance-doublet":s+=p("M-32 32L0 135L32 32L60 53L49 130L0 142L-49 130L-60 53Z",body,ink,2.4)+p("M-21 33L21 33L17 111L-17 111Z","#e8e5df",ink,1.6)+p("M-7 42L7 42L5 52L12 109L0 127L-12 109L-5 52Z",accent,ink,1.3)+p("M-33 36L-13 58L-39 77L-20 116L-63 58Z",body,ink,1.8)+p("M33 36L13 58L39 77L20 116L63 58Z",body,ink,1.8);if(l.outfitStyle==="school")s+=p("M45 82H61V99L53 104L45 99Z","#c5b67f",ink,1.1);if(l.outfitStyle==="renaissance-doublet")s+=p("M-58 60L-35 110 M58 60L35 110","none","#cfb780",3);for(let i=0;i<3;i++)s+=c(0,114+i*14,2.6,"#c9b17c",ink,1);break;
case"uniform":s+=p("M-30 32L0 64L30 32L49 44L22 76L0 72L-22 76L-49 44Z",accent,ink,2)+r(-56,76,30,24,shade(l.outfit,.12),ink,1.7,3)+r(26,76,30,24,shade(l.outfit,.12),ink,1.7,3)+r(-85,42,35,11,accent,ink,1.4,2)+r(50,42,35,11,accent,ink,1.4,2)+p("M0 73V144","none",ink,2);for(let i=0;i<4;i++)s+=c(0,84+i*15,2.7,"#d1c093",ink,.6);break;
case"space-suit":s+=p("M-32 30H32L54 55L64 120L32 145H-32L-64 120L-54 55Z",body,ink,2.5)+r(-43,58,86,55,"#344a59",ink,2,10)+r(-29,69,58,28,accent,ink,1.5,4)+r(-10,78,20,8,"#d9faeb")+p("M-54 59L-61 112M54 59L61 112M-29 124H29","none",accent,4);break;
case"casual":s+=p("M-39 33L0 62L39 33L50 57L0 93L-50 57Z",accent,ink,2)+p("M-15 51L-14 112M15 51L14 105","none","#d4cbbb",1.8)+r(-31,106,62,28,shade(l.outfit,-.16),ink,1.5,8);break;
case"royal":s+=p("M-43 29L0 68L43 29L62 50L0 102L-62 50Z",accent,ink,1.9)+p("M-66 52L0 107L66 52M-58 64L0 122L58 64","none","#f1d18e",2.4)+c(0,108,10,"#d1ad65",ink,1.8);break;
case"roman":s+=p("M-57 36L-22 35L65 124L43 149L-61 66Z",accent,ink,2)+p("M-43 46L50 134","none",shade(accent,.36),2);break;
case"medieval-tunic":s+=p("M-21 31L0 56L21 31L37 44L0 80L-37 44Z",accent,ink,1.8)+p("M-10 51L10 64M10 51L-10 64","none","#d4b17a",1.4);break;
default:s+=p("M-27 12L0 51L27 12L56 40L13 112L-13 112L-56 40Z",accent,ink,2)}
return s}
export function renderFigure(l,id,hand){let skin=url(id+"skin"),out=url(id+"out"),s=`<defs>${grad(id+"skin",l.skin)}${grad(id+"hair",l.hair)}${grad(id+"out",l.outfit)}</defs>`,shot=l.shot,fit=shot==="close-up"?2.45:shot==="portrait"?1.7:shot==="full"?.82:1.12,oy=shot==="close-up"?185:shot==="portrait"?110:shot==="full"?-70:35;let rig={...poseRig.standing,...poseRig[l.pose]},a=rig.arms,legs=rig.legs,lean=rig.lean||0;
s+=`<g data-outfit="${l.outfitStyle}" data-pose="${l.pose}" transform="translate(0 ${oy}) scale(${fit}) rotate(${lean} 0 112)">`+prop(l,id,"back");
if(shot==="full"){for(let side of [-1,1]){let i=side===-1?0:2,hip=[side*38,133],k=legs[i],f=legs[i+1];s+=capsule(hip,k,out,40)+capsule(k,f,out,31)+p(`M${f[0]-18} ${f[1]-10}L${f[0]+18} ${f[1]-10}L${f[0]+27} ${f[1]+13}Q${f[0]+29} ${f[1]+20} ${f[0]+15} ${f[1]+20}L${f[0]-22} ${f[1]+20}Z`,"#252732",ink,2.3);if(l.outfitStyle==="knight")s+=el(k[0],k[1],20,16,"#a8b8c5",ink,2)}}
s+=p("M-26 -17L-26 28L-78 42Q-90 48 -91 83L-75 152L-61 178L62 178L75 152L91 83Q91 48 78 42L26 28L26 -17Z",out,ink,3)+p("M-17 -5V24L0 42L17 24V-5Z",skin,ink,2)+costume(l,id)+p("M-69 137Q0 147 69 137L66 151Q0 160 -66 151Z",shade(l.accent,-.34),ink,1.8)+r(-12,142,24,12,"#c7ad70",ink,1.4,3);
for(let side of [-1,1]){let i=side===-1?0:2,sh=[side*76,58],elbow=a[i],wrist=a[i+1];s+=capsule(sh,elbow,out,30)+capsule(elbow,wrist,out,25);if(l.outfitStyle==="knight"){s+=el(elbow[0],elbow[1],15,13,"#b8c8d2",ink,1.7)+el(sh[0],sh[1],24,17,"#becbd2",ink,2)}
const angle=Math.atan2(wrist[1]-elbow[1],wrist[0]-elbow[0])*180/Math.PI-90,gesture=l.pose==="pointing"&&side===1?"point":l.pose==="reach"?"open":l.pose==="combat"||l.pose==="guard"?"fist":"relaxed";
s+=`<g transform="translate(${wrist[0]} ${wrist[1]}) rotate(${angle}) scale(.19)">${hand({skin:l.skin,sleeve:l.outfit,gesture},id+"hand"+side)}</g>`}
if(l.propSide==="back"&&["sheathed-sword","backpack"].includes(l.propStyle))s+=p("M-62 45L-49 38L65 138L53 148Z","#705c48",ink,1.5);s+=prop(l,id,"hip")+prop(l,id,"hand");
if(l.pose==="reading"&&l.propStyle==="none")s+=p("M-45 101Q-14 91 0 109Q14 91 45 101L40 133Q11 121 0 138Q-11 121 -40 133Z","#e7d7b3",ink,2.2)+p("M0 109V138 M-31 108L-9 113 M31 108L9 113","none","#95876d",1.3);
s+=renderHead(l,id)+"</g>";return s}
export function useEnhanced(l){return !!(l.headYaw||l.headPitch||l.headRoll||l.faceShape&&l.faceShape!=="angular"||l.eyeStyle&&l.eyeStyle!=="auto"||l.mouthStyle&&l.mouthStyle!=="auto"||l.outfitStyle&&l.outfitStyle!=="robe"||l.propStyle&&l.propStyle!=="none"||!["swept","long","topknot","short","braids","locs","bald"].includes(l.hairStyle)||!["standing","speaking","arms-crossed","seated","pointing","reach","kneel"].includes(l.pose))}
