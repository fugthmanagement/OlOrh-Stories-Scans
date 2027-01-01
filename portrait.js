// Original manhwa-inspired draft head. The hair system and facial landmarks share the same head space.
import{hairCatalog,hairBack,hairFront,hairFromBehind}from"./hair.js?v=1.14";
const ink="#27252d",p=(d,f="none",s=ink,w=1.25,extra="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`,e=(x,y,rx,ry,f,s="none",w=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`,c=(x,y,r,f,s="none",w=0)=>e(x,y,r,r,f,s,w);
const shade=(h,f)=>"#"+[1,3,5].map(i=>{let n=parseInt(h.slice(i,i+2),16);return Math.max(0,Math.min(255,Math.round(f<0?n*(1+f):n+(255-n)*f))).toString(16).padStart(2,"0")}).join("");
const headShape={angular:{w:39,j:20},soft:{w:41,j:25},square:{w:43,j:30},slender:{w:35,j:16},round:{w:44,j:25}};
const eyeStyles={almond:{h:4.5},narrow:{h:2},round:{h:7},sharp:{h:4,tilt:-3},droopy:{h:4,tilt:3},wide:{h:8},sleepy:{h:2.5},closed:{h:0},wink:{h:5},sparkle:{h:6},heterochromia:{h:5},tearful:{h:5,tilt:2},determined:{h:3,tilt:-2}};
function eye(l,x,y,w,style,side,far,id){
 let a=eyeStyles[style]||eyeStyles.almond,h=a.h,tilt=(a.tilt||0)*side,outer=x+side*w,inner=x-side*w;
 if(style==="closed"||(style==="wink"&&side===-1))return p(`M${inner} ${y}Q${x} ${y+4} ${outer} ${y-tilt}`,"none",ink,1.8)+p(`M${outer} ${y-tilt}l${side*3} -2`,"none",ink,1.1);
 let iris=style==="heterochromia"&&side===1?shade(l.eyes,.48):l.eyes,irisR=Math.min(w*.39,h*.83+1.1),ix=x+(far?1.7:1),iy=y-.6;
 const d=`M${inner} ${y+tilt*.3}C${x-side*w*.55} ${y-h*1.7} ${x+side*w*.58} ${y-h*1.45-tilt} ${outer} ${y-tilt}Q${x+side*w*.18} ${y+h*.95} ${inner} ${y+tilt*.3}Z`;
 let s=p(d,"#fff9f3",ink,1)+`<defs><clipPath id="${id}eye${side}">${p(d,"#fff","none",0)}</clipPath></defs><g clip-path="url(#${id}eye${side})">`+e(ix,iy,irisR,irisR,iris,shade(iris,-.5),.65)+e(ix,iy,irisR*.45,irisR*.56,"#22212b")+e(ix-irisR*.21,iy-irisR*.29,Math.max(.65,irisR*.28),Math.max(.65,irisR*.25),"#fff")+e(ix+irisR*.24,iy+irisR*.21,.5,.5,"#e6d9c7")+"</g>"+p(`M${inner} ${y+tilt*.3}C${x-side*w*.55} ${y-h*1.7} ${x+side*w*.58} ${y-h*1.45-tilt} ${outer} ${y-tilt}l${side*2.2} -1`,"none",ink,1.65);
 s+=p(`M${x-side*w*.5} ${y+h*.7+2}Q${x} ${y+h*1.2+1} ${x+side*w*.55} ${y+h*.55+1}`,"none",shade(l.skin,-.32),.55);
 if(style==="tearful")s+=p(`M${outer-side*2} ${y+3}q${side*2} 7 0 11q${-side*2.6} 2 ${-side*2.5} -1Z`,"#c6e3e8","#7eabbc",.7);
 if(style==="sparkle")s+=p(`M${ix-2.5} ${iy}h5m-2.5 -2.5v5`,"none","#fff",.9);
 return s
}
function mouth(l,x,y,style,w=9){let d="",f="none",tooth=false;
 switch(style){case"bleeding-lip":return p(`M${x-w} ${y}Q${x} ${y+1} ${x+w} ${y-1}`,"none",ink,1.25)+p(`M${x+w*.64} ${y+1}q1.5 3.5 .4 7`,"none","#9e4458",1.5)+e(x+w*.55,y+1.6,1.9,.9,"#bc6e77");
 case"smirk":d=`M${x-w} ${y}Q${x} ${y+2} ${x+w} ${y-3}`;break;
 case"smile":d=`M${x-w} ${y-1}Q${x} ${y+2} ${x+w} ${y-2}Q${x+2} ${y+9} ${x-w} ${y-1}Z`;f="#78434c";tooth=true;break;
 case"grin":case"laugh":d=`M${x-w*1.2} ${y-1}Q${x} ${y+2} ${x+w*1.2} ${y-2}Q${x+2} ${y+(style==="laugh"?13:9)} ${x-w*1.2} ${y-1}Z`;f="#6c3545";tooth=true;break;
 case"talking":case"shout":case"surprised":case"whisper":return e(x,y,style==="shout"?8:style==="surprised"?4.2:style==="whisper"?4.5:6.2,style==="shout"?10:style==="surprised"?6:style==="whisper"?1.8:3.4,"#743849",ink,1.05)+e(x,y+2,Math.max(1,w*.2),1.15,"#be7b83");
 case"frown":d=`M${x-w} ${y+2}Q${x} ${y-5} ${x+w} ${y+2}`;break;
 case"pout":return p(`M${x-5.2} ${y}Q${x-2.7} ${y-3} ${x} ${y-1}Q${x+2.7} ${y-3} ${x+5.2} ${y}Q${x} ${y+4} ${x-5.2} ${y}Z`,shade(l.skin,-.22),ink,.8);
 case"clenched":case"grimace":d=`M${x-w} ${y-2}Q${x} ${style==="grimace"?y-5:y-1} ${x+w} ${y-1}L${x+w-2} ${y+4}L${x-w+1} ${y+3}Z`;f="#f8e9dc";break;
 default:d=`M${x-w} ${y}Q${x} ${y+1.8} ${x+w} ${y-.5}`}
 return p(d,f,ink,1.12)+(tooth?p(`M${x-w*.75} ${y-.4}L${x+w*.75} ${y-.8}Q${x} ${y+4} ${x-w*.75} ${y-.4}Z`,"#f8eee4","none",0):"")+p(`M${x-4} ${y+5.8}q4 1.8 8 -.3`,"none",shade(l.skin,-.22),.68)
}
const expressionEye={calm:"almond",angry:"sharp",smile:"almond",shock:"wide",sad:"droopy",closed:"closed",talking:"almond"},expressionMouth={calm:"neutral",angry:"clenched",smile:"smile",shock:"surprised",sad:"frown",closed:"neutral",talking:"talking"};
export function renderPortrait(l,id){
 let rawYaw=Math.max(-180,Math.min(180,+l.headYaw||0)),pitch=Math.max(-40,Math.min(40,+l.headPitch||0)),roll=+l.headRoll||0,sign=rawYaw<0?-1:1,yaw=Math.abs(rawYaw),v=Math.min(1,yaw/90),rear=yaw>115,pro=yaw>=70,shape=headShape[l.faceShape]||headShape.angular,w=shape.w,jaw=shape.j,eyeY=-57-pitch*.24,noseY=-36-pitch*.37,mouthY=-22-pitch*.43,chin=-8-pitch*.27,shift=v*16,skin=l.skin,baseHair=l.hair,skinF=`url(#${id}portraitSkin)`,hairF=`url(#${id}portraitHair)`,shadow=shade(skin,-.22),light=shade(skin,.35),eyeStyle=l.eyeStyle==="auto"?expressionEye[l.expression]||"almond":l.eyeStyle,mouthStyle=l.mouthStyle==="auto"?expressionMouth[l.expression]||"neutral":l.mouthStyle,hStyle=hairCatalog[l.hairStyle]?l.hairStyle:"short";
 let s=`<defs><linearGradient id="${id}portraitSkin" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="${light}"/><stop offset=".58" stop-color="${skin}"/><stop offset="1" stop-color="${shadow}"/></linearGradient><linearGradient id="${id}portraitHair" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="${shade(baseHair,.3)}"/><stop offset=".36" stop-color="${baseHair}"/><stop offset="1" stop-color="${shade(baseHair,-.39)}"/></linearGradient></defs><g data-head-yaw="${rawYaw}" data-head-pitch="${pitch}" data-portrait="webtoon" transform="rotate(${roll} 0 4) scale(${sign} 1) scale(1.45)">`;
 if(l.hairLayer==="back")return s+(rear?"":hairBack(hStyle,hairF,v))+"</g>";
 if(rear){s+=p("M-35 -77Q-37 -111 0 -114Q37 -111 35 -77L31 -41Q23 -20 12 -10H-12Q-23 -20 -31 -41Z",skinF,ink,1.6)+hairFromBehind(hStyle,hairF);return s+"</g>"}
 if(l.hairLayer!=="front")s+=hairBack(hStyle,hairF,v);
 if(pro){
 let sx=w*.87;s+=p(`M-32 -77Q-39 -109 -2 -116Q30 -118 ${sx} -90L${sx-1} ${eyeY-9}L${sx+12} ${noseY-1}Q${sx+14} ${noseY+3} ${sx+3} ${noseY+5}L${sx+3} ${mouthY-5}L${sx+7} ${mouthY-1}L${sx+1} ${mouthY+3}Q${sx+5} ${chin-3} ${sx-12} ${chin}L-7 ${chin+1}Q-27 -17 -34 -44Z`,skinF,ink,1.65)+p("M-31 -66Q-45 -73 -44 -57Q-43 -45 -32 -44Z",skinF,ink,1.2)+p("M-39 -63Q-33 -66 -35 -52","none",shadow,.85)+p(`M-31 -47Q-20 -25 2 ${chin-3}L-8 ${chin+1}Q-28 -20 -31 -41Z`,shadow,"none",0,' opacity=".45"')+p(`M${sx-20} ${eyeY-10}Q${sx-12} ${eyeY-15} ${sx-3} ${eyeY-9}`,"none",ink,1.85)+eye(l,sx-11,eyeY,8.4,eyeStyle,1,false,id)+p(`M${sx+3} ${noseY+5}l-5 -.8`,"none",ink,1)+mouth(l,sx-1,mouthY,mouthStyle,4.7);
 }else{
 let left=-w+v*6,right=w+v*4,cx=shift*.5,farL=-jaw+v*9,farR=jaw+v*7;
 s+=p(`M${left} ${eyeY-4}Q${left-12} ${eyeY-15} ${left-12} ${eyeY+11}Q${left-9} ${eyeY+22} ${left} ${eyeY+22}Z`,skinF,ink,1.2)+p(`M${left-9} ${eyeY+2}Q${left-1} ${eyeY-6} ${left-4} ${eyeY+15}`,"none",shadow,.85);
 if(v<.25)s+=p(`M${right} ${eyeY-4}Q${right+12} ${eyeY-15} ${right+11} ${eyeY+11}Q${right+8} ${eyeY+22} ${right} ${eyeY+22}Z`,skinF,ink,1.2);
 s+=p(`M${left} -80C${left-2} -106 ${cx-17} -116 ${cx} -116C${cx+20} -116 ${right+2} -103 ${right} -80L${right-2} -43Q${right-7} -25 ${farR} -15L${cx+6} ${chin}Q${cx} ${chin+3} ${cx-6} ${chin}L${farL} -15Q${left+8} -26 ${left+2} -43Z`,skinF,ink,1.65)+p(`M${left} -79Q${left+3} -51 ${left+13} -35Q${left+20} -24 ${cx-6} ${chin-4}L${farL} -15Q${left+8} -26 ${left+2} -43Z`,shadow,"none",0,' opacity=".44"')+p(`M${shift+8} -96Q${right-2} -100 ${right-8} -78Q${shift+16} -67 ${shift+5} -75Z`,light,"none",0,' opacity=".42"')+p(`M${shift-1} ${eyeY-5}Q${shift+1} ${noseY-8} ${shift+7} ${noseY-2}M${shift+7} ${noseY-2}q-1 3 -5 3l-3 -.4`,"none",shade(skin,-.45),.95);
 for(let side of [-1,1]){let far=side===1&&v>.18,ex=side*17+shift*.72,ey=eyeY,ew=far?10*(1-v*.56):10.7,by=ey-9,tilt=l.expression==="angry"?side*3:l.expression==="sad"?-side*3:0;s+=p(`M${ex-ew} ${by-tilt}Q${ex-side*2} ${by-4} ${ex+ew} ${by+tilt}`,"none",shade(baseHair,-.42),2)+eye(l,ex,ey,ew,eyeStyle,side,far,id)}
 s+=mouth(l,shift*.85,mouthY,mouthStyle,8.9-v*1.8);
 if(pitch>15)s+=p(`M${cx-12} ${chin-2}Q${cx} ${chin+8} ${cx+13} ${chin-2}Q${cx} ${chin+3} ${cx-12} ${chin-2}Z`,shadow,"none",0,' opacity=".5"');
 // Sparse cel-shading details under cheekbone and lip, not heavy angular polygons.
 s+=p(`M${left+8} ${noseY+5}q3 5 7 8M${left+10} ${noseY+5}l4 5`,"none",shadow,.55,' opacity=".68"');
 }
 if(l.beard)s+=p("M-31 -42Q-25 -21 -12 -24L-17 -12Q-5 -6 0 -14Q5 -6 17 -12L12 -24Q25 -21 31 -42L28 -4Q15 13 3 37L0 27L-3 37Q-15 13 -28 -4Z",hairF,ink,1.45)+p("M-20 -16Q-15 5 -6 23M20 -16Q15 5 6 23","none",shade(baseHair,.27),.8);
 s+=hairFront(hStyle,hairF,v);
 if(l.injury==="nosebleed"&&!rear){const nx=pro?w*.87+1:shift+3;s+=p(`M${nx} ${noseY+3}q-2.4 4 -1 7l-.5 5`,"none","#962f43",1.4)}
 return s+"</g>"
}
