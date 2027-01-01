// Reusable scene tools. All output (reader, editor, print, pose previews) uses this renderer.
export const ERAS={
 ancient:{label:'Ancient Wuxia',sky:['#587c8d','#c2d5cf'],ground:'#374b42',outfit:'wrapped robes',travel:'horse cart',weapon:'jian sword',architecture:'timber gate'},
 medieval:{label:'Medieval',sky:['#6d8093','#d4c9af'],ground:'#4b5142',outfit:'tunic and cloak',travel:'wagon',weapon:'longsword',architecture:'stone keep'},
 modern:{label:'Modern',sky:['#446881','#d6e1e2'],ground:'#3b464e',outfit:'street jacket',travel:'motorcar',weapon:'training baton',architecture:'concrete checkpoint'},
 future:{label:'Future',sky:['#352c63','#aaa4d5'],ground:'#34354f',outfit:'utility armor',travel:'hover car',weapon:'light staff',architecture:'metal station'}
};
export const BACKGROUNDS=['Mountain pass','Pine forest','Sect gate','Stone bridge','Courtyard','Village road'];
export const POSES=['Stand','Walk','Run','Guard','Draw','Slash','Kneel','Look back'];
export const CAST=[
 {name:'Jin Ha',skin:'#d1ad94',hair:'#222536',cloth:'#343e53',trim:'#cdb38a',face:0,hairStyle:'tied',tags:['traveler','martial artist','young adult']},
 {name:'Elder Seo',skin:'#b69a81',hair:'#d9dce0',cloth:'#39494b',trim:'#bda77a',face:1,hairStyle:'long',tags:['elder','teacher','white hair']},
 {name:'Black Pine guard',skin:'#bc9d86',hair:'#28282b',cloth:'#4a5355',trim:'#a45547',face:2,hairStyle:'short',tags:['sect','uniform','guard']}
];
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const hue=(s,f='#344455')=>/^#[a-f\d]{6}$/i.test(s||'')?s:f;
const path=(d,f='none',s='#18232d',w=1.6,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const ellipse=(x,y,rx,ry,fill,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const line=(a,b,c,d,col,w=1,op=1)=>path(`M${a} ${b}L${c} ${d}`,'none',col,w,`opacity="${op}"`);
export function rng(seed){let a=(+seed||1)>>>0;return()=>{a=(1664525*a+1013904223)>>>0;return a/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
function terrain(scene,h,r,era,id,preview=false){
 const w=720, base=h*.73, m=scene.background, sky=era.sky, forest=m==='Pine forest',gate=m==='Sect gate'||m==='Courtyard'||m==='Village road',bridge=m==='Stone bridge';
 let art=`<rect width="720" height="${h}" fill="url(#${id}sky)"/>`;
 art+=ellipse(525,h*.19,78,78,'#daefe5','opacity=".55"')+ellipse(525,h*.19,117,96,'#edeee0','opacity=".09"');
 for(let j=0;j<55;j++){let x=r()*760,y=h*(.08+r()*.27);art+=ellipse(x,y,20+r()*100,5+r()*11,'url(#'+id+'fog)',`opacity="${.04+r()*.09}"`)}
 for(let k=0;k<4;k++){
  const y=base-k*6, density=12+k*3, peaks=[];for(let i=0;i<=density;i++){let xx=-35+i*790/density,high=(.1+r()*.27)*(1-k*.13);peaks.push([xx,y-h*high-(k===0?h*.16:0)])}
  const rough=[];for(let i=0;i<peaks.length-1;i++){const [x,a]=peaks[i],[x2,b]=peaks[i+1];rough.push([x,a]);for(let j=1;j<=8;j++){let t=j/9;rough.push([x+(x2-x)*t+(r()-.5)*5,a+(b-a)*t+(r()-.5)*(k+1)*8])}}rough.push(peaks.at(-1));
  const d='M-50 '+y+' '+rough.map(p=>'L'+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ')+' L770 '+(h+50)+'H-50Z';
  art+=path(d,['#b7ccd0','#8eafb5','#587d84','#35535e'][k],'none',0,`opacity="${k===3?.92:.90}"`);
  for(let i=0;i<peaks.length-1;i++){let [x,p]=peaks[i],[x2,p2]=peaks[i+1];art+=path(`M${x} ${p}l${(x2-x)*.14} ${(y-p)*.23} ${(x2-x)*.14} ${(y-p)*.22}L${x2} ${y}l${-25-k*4} 0Z`,k===0?'#dce4de':'#243b45','none',0,`opacity="${.12+k*.05}"`);
  for(let j=0;j<(preview?5:20);j++){const t=r(),xx=x+(x2-x)*t,top=p+(p2-p)*t,yy=top+12+r()*(y-top-10),z=3+r()*19;art+=path(`M${xx} ${yy}l${z*.18} ${z*.32} -${z*.13} ${z*.19} ${z*.38} ${z*.55}`,'none',j%3?'#213e48':'#c8d9d3',.55+(k*.15),`opacity="${.07+k*.06}"`)}}
 
 }
 for(let i=0;i<24;i++){let y=h*(.32+r()*.42),x=r()*800-40;art+=ellipse(x,y,50+r()*165,3+r()*13,'url(#'+id+'fog)',`opacity="${.05+r()*.15}"`)}
 art+=path(`M-10 ${base+24} Q120 ${base-36} 230 ${base+4}T500 ${base-15}T730 ${base+4}V${h+2}H-10Z`,era.ground,'#24353b',2);
 if(gate||bridge||m==='Mountain pass'||m==='Village road'){
  let y=base+8;
  art+=path(`M330 ${y}Q370 ${y-16} 397 ${y}L620 ${h}H80Z`,'#858d83','none',0);
  for(let i=0;i<12;i++){let t=i/12,yy=y+(h-y)*t*t,ww=40+t*t*260;art+=path(`M${360-ww} ${yy}q${ww*.7} -7 ${ww*2} 0`,'none','#505b58',1.2,'opacity=".65"');art+=line(340+t*45,yy,310+t*70,yy+(h-y)*.06,'#515c59',1,.7)}
 }
 if(forest||m==='Mountain pass'||bridge||gate){for(let i=0;i<15;i++){let x=i<7?r()*170:550+r()*170,y=base+20+r()*(h-base)*.35,z=(.32+r()*.72)*(forest?1.4:1);art+=pine(x,y,z,r)}}
 if(gate){
  let yy=base-145;
  if(scene.era==='modern'||scene.era==='future'){
   art+=path(`M98 ${yy+20}H622V${base+1}H98Z`,'#536371','#192b36',3)+path(`M80 ${yy+10}H640l-10 26H90Z`,'#2d3949','#16232e',3);
   for(let x=124;x<620;x+=75)art+=path(`M${x} ${yy+62}h48v40h-48Z`,'#97b6c6','#192d38',2);
  }else if(scene.era==='medieval'){
   art+=path(`M100 ${yy}H620V${base}H100Z`,'#858178','#4b4842',3);
   for(let x=100;x<620;x+=52)art+=path(`M${x} ${yy-24}h30v27h-30Z`,'#92958a','#4a4a45',2);
  }else{
   art+=path(`M160 ${yy+34}H560V${base}H160Z`,'#886c55','#332d29',3);
   for(let x=170;x<560;x+=55)art+=path(`M${x} ${yy+42}v${base-yy-42}`,'none','#4b3a30',6);
   art+=path(`M70 ${yy+24}Q175 ${yy+21} 210 ${yy-48}Q360 ${yy-17} 510 ${yy-48}Q550 ${yy+21} 650 ${yy+24}Q360 ${yy+65} 70 ${yy+24}Z`,'#26383b','#101c24',3);
   for(let i=0;i<34;i++){let x=92+i*16;art+=path(`M${x} ${yy+29}l${(360-x)*.13} -30`,'none','#5c7474',1.2)}
  }
  art+=path(`M310 ${base}v-87q50 -78 100 0v87Z`,'#151f26','#3b4746',3);
  if(scene.era==='ancient')art+=path(`M342 ${yy+55}h36v44h-36Z`,'#292c2e','#e0b278',2)+line(350,yy+67,370,yy+86,'#ddc59c',2);
 }
 if(bridge){for(let side of [-1,1]){let x=360+side*40,xx=360+side*260;art+=line(x,base,xx,h-12,'#382f29',9);for(let t=0;t<=1;t+=.2){let a=x+(xx-x)*t,b=base+(h-base-12)*t;art+=line(a,b-32,a,b,'#493d34',6)}art+=line(x,base-32,xx,h-44,'#8d7760',5)}}
 // Layered, individually drawn rock texture, patches of grass, ink strokes, and drifting mist.
 for(let i=0;i<(preview?220:1000);i++){let x=r()*720,y=base+r()*(h-base),z=.2+1.1*(y-base)/(h-base);if(x>360-(y-base)*.85-30&&x<360+(y-base)*.85+30&&!forest){if(i%3===0)art+=line(x,y,x+z*(4+r()*10),y+z*2,'#545952',.7,.6);continue}
 const dx=(r()-.5)*17*z,dy=(4+r()*18)*z;
 art+=path(`M${x.toFixed(1)} ${y.toFixed(1)}q${(dx*.3).toFixed(1)} ${(-dy*.7).toFixed(1)} ${dx.toFixed(1)} ${(-dy).toFixed(1)}`,'none',pick(r,['#223938','#203635','#77907a','#536d54']),.55+z*.5,`opacity="${.4+r()*.5}"`);
 }
 for(let i=0;i<75;i++){let x=r()*720,y=base+r()*(h-base),z=1+r()*6;art+=path(`M${x} ${y}q${z} ${-z*1.4} ${2*z} ${-z*.35}l${z*.5} ${z*.6}z`,'#657469','#2b3c3b',.7)}
 if(scene.prop==='transport')art+=transport(scene.era,380,base+64);
 if(scene.prop==='bell')art+=`<g transform="translate(460 ${base-105})">`+path('M-16 -66H16L12 -51H-12Z','#998c61','#3c3735')+line(0,-90,0,-64,'#4c4136',4)+path('M-34 -2Q-23 -20 -22 -42Q0 -69 22 -42Q23 -20 34 -2Q0 12 -34 -2Z','#93805b','#282b2d',3)+path('M-32 -2Q0 9 32 -2M-23 -32Q0 -23 23 -32','none','#d1bf87',2)+ellipse(0,7,5,7,'#353434')+'</g>';
 if(scene.backgroundArt&&/^data:image\/png;base64,[\w+/=]+$/.test(scene.backgroundArt))art+=`<image href="${scene.backgroundArt}" width="720" height="${h}" preserveAspectRatio="xMidYMid slice"/>`;
 if(scene.propArt&&/^data:image\/png;base64,[\w+/=]+$/.test(scene.propArt))art+=`<image href="${scene.propArt}" x="400" y="${base-100}" width="210" height="180" preserveAspectRatio="xMidYMid meet"/>`;
 return art;
}
function pine(x,y,z,r){let out=`<g transform="translate(${x} ${y}) scale(${z})">`+path('M-10 0Q-1 -126 13 -204L23 -196Q3 -109 7 0Z','#514d42','#293535',2);for(let i=0;i<9;i++){let yy=-22-i*18,xx=(9-i)*7,sign=i%2?-1:1;out+=path(`M5 ${yy}q${sign*xx} -15 ${sign*(xx+23)} -26`,'none','#3d4540',4);for(let j=0;j<14;j++){let a=sign*(r()*xx+8),b=yy-r()*20;out+=path(`M${a-21} ${b}q9 -17 21 -8q16 -17 31 9q-22 13 -52 -1Z`,pick(r,['#274b47','#3a6255','#25433f','#536f5d']),'#243b39',.7)}}return out+'</g>'}
function transport(era,x,y){let s=`<g transform="translate(${x} ${y})">`;if(era==='modern'||era==='future'){s+=path('M-105 0l14-30 42-8 25-32h61l40 35 26 10v25Z',era==='future'?'#727ea9':'#849498','#222d36',3)+path('M-28 -63h60l32 28h-110Z','#c4d7db','#394c59',2);for(const a of [-65,70])s+=ellipse(a,0,20,20,'#222b33')+ellipse(a,0,9,9,'#a6afb5')}else{s+=path('M-80 -30H55V4H-80Z','#887055','#302b28',3)+path('M-84 -30Q-70 -90 48 -75L58 -30Z','#c4b38d','#4e493d',3)+ellipse(-47,4,24,24,'#594a39','stroke="#d0ba8c" stroke-width="4"')+ellipse(31,4,24,24,'#594a39','stroke="#d0ba8c" stroke-width="4"')+path('M58 -10L92 -25 116 -42Q128 -89 151 -73L170 -54 154 -36 140 -43 132 -14 139 24 131 24 120 -8 107 28 99 27 105 -10 87 -9Z','#766354','#302b28',2)}return s+'</g>'}
function face(a,r,look){
 const skin=hue(a.skin), hair=hue(a.hair), elder=a.face%8===1||a.face%8===5, lean=a.face%8===2||a.face%8===6, jaw=elder?27:lean?21:25-(a.face>=4?2:0), x=look?7:0;
 let s=path('M-19 -25L-21 13Q-13 26 0 27Q14 26 20 12L19 -24Z',skin,'#24262a',1.5);
 s+=path('M-22 -17Q-35 -27 -31 -7Q-28 7 -21 3M23 -17Q35 -26 30 -6Q27 6 23 3',skin,'#383237',1.3);
 s+=path(`M-25 -41Q-12 -56 12 -52Q34 -42 29 -12L${jaw} 9Q14 21 4 27L-5 27Q-18 19 -${jaw} 6Z`,skin,'#22242b',1.7);
 s+=path('M4 -48Q22 -43 26 -27Q26 -16 22 -5Q19 9 16 14Q9 23 4 26Q4 19 1 14Q5 7 7 2Z','#795f58','none',0,'opacity=".55"')+path('M-24 -19L-14 -10 -8 -3 -16 7 -24 -2Z','#8d6e60','none',0,'opacity=".27"');
 for(let i of [-1,1]){let xx=i*(a.face>=4?11:12)+x*.35;const eyeScale=look&&i===1?.74:1;const lift=lean?2:0;
 s+=`<g transform="translate(${xx*(1-eyeScale)} 0) scale(${eyeScale} 1)">`+path(`M${xx-9} ${-17+lift}q7 -3.8 15 -1.2l2 2q-7 -2.6 -17 .4Z`,hair,'#242630',.45);
 s+=path(`M${xx-9} -9q6 -5 10 -4q4 0 6 3q-7 4 -16 1Z`,'#eee3d6','#282b31',1.1)+ellipse(xx,-10,2.35,2.7,'#676251')+ellipse(xx,-10,1.2,2.1,'#151b24')+ellipse(xx+.6,-11,.55,.6,'#fff');
 s+=path(`M${xx-8} -6q6 3 13 0`,'none','#795e55',.7);
 if(elder)s+=path(`M${xx-9} -1q5 4 14 4M${xx-10} 3q4 2 9 2`,'none','#78625b',.8);s+='</g>'
 }
 s+=path(`M${x+1} -13q-1 7 -4 12 -2 3 0 4q3 2 7 -1`,'none','#51403e',.75)+path('M-3 -12Q-4 -3 -8 0L-3 5 2 4 5 1Z','#8c6b60','none',0,'opacity=".3"')+path('M-9 12q8 -2 10 -1q4 1 8 0q-8 3 -18 1Z','#a27b70','#4f3c3c',.55)+path('M-6 15q7 2 12 -1','none','#805d56',.45);
 for(let i=0;i<14;i++){let sx=-24+i*.78,sy=5+i*.38;s+=path(`M${sx} ${sy}l2.8 4`,'none','#765c56',.32,'opacity=".52"');s+=path(`M${-sx} ${sy}l-2.6 4`,'none','#765c56',.32,'opacity=".48"')}
 for(let i=0;i<8;i++){let sx=9+i*1.4,sy=-6+i*.65;s+=line(sx,sy,sx+1.8,sy+1.7,'#735950',.37,.5)}
 if(elder){for(let i=0;i<5;i++)s+=path(`M-13 ${-32+i*3}q13 -2 27 0`,'none','#7f6960',.55)}
 if(elder){s+=path('M-25 5Q-20 17 -10 13Q-5 11 0 12Q9 11 16 16L25 5Q23 29 0 37Q-20 28 -25 5Z',hair,'#45474c',.9);for(let i=0;i<20;i++){let x=-19+i*2;s+=path(`M${x} ${18+Math.abs(x)*.1}q${-x*.18} 9 ${-x*.25} 14`,'none','#9da0a4',.6)}}
 if(a.hairStyle==='long'||a.hairStyle==='tied'){s+=path('M-24 -44Q-46 -12 -27 39Q-47 31 -47 7Q-54 -23 -29 -48L-9 -57Z',hair,'#20232c',1.4)+path('M18 -47Q36 -21 29 5Q30 30 49 39Q38 15 44 -1Q51 -40 17 -54Z',hair,'#222630',1.4)}
 if(a.hairStyle==='tied')s+=path('M15 -49Q26 -71 38 -66Q47 -58 38 -47Q29 -40 20 -42Z',hair,'#171e28',1.8)+line(22,-48,37,-45,'#ba8d65',3);
 s+=path('M-30 -12Q-37 -35 -18 -49Q0 -65 23 -48Q37 -39 31 -13Q25 -23 22 -26Q16 -33 13 -38Q15 -25 8 -23Q2 -31 -2 -43Q-8 -32 -16 -24Q-22 -20 -24 -9Q-25 -19 -23 -32Z',hair,'#1b222d',1.5);
 for(let i=0;i<26;i++){let t=i/25,xx=-28+56*t;s+=path(`M${xx*.67} ${-48-7*Math.sin(t*Math.PI)}Q${xx*.95+4*Math.sin(t*3)} ${-48+9*Math.sin(t*5)} ${xx+t*4} ${-29+9*Math.sin(t*8)}`,'none',elder?'#a5abb0':'#5c6572',.29,'opacity=".68"')}
 s+=path('M-22 -41Q-13 -52 0 -52Q-11 -47 -12 -40Q-18 -38 -22 -41ZM10 -47Q21 -42 25 -32L23 -28Q20 -39 10 -47Z',elder?'#f5f4f0':'#747c87','none',0,'opacity=".28"');
 if(a.hairStyle!=='short'){for(let i=0;i<21;i++){let z=i/20;s+=path(`M${-23-z*9} -39Q${-36-z*10} -7 ${-27-z*13} ${15+z*20}`,'none',elder?'#b9bec4':'#59626c',.33,'opacity=".55"');s+=path(`M${19+z*10} -43Q${36+z*7} -15 ${31+z*16} ${16+z*23}`,'none',elder?'#b9bec4':'#59626c',.34,'opacity=".55"')}}
 if(a.face%8===3||a.face%8===7)s+=path(a.face%8===7?'M-15 -6l8 14':'M15 -6l-9 14','none','#81564c',1.2);
 return s;
}
const limbs={
 Stand:[[-31,20,-39,72], [31,20,40,72],[-18,97,-20,160],[18,97,21,160]],
 Walk:[[-37,21,-49,48],[41,15,27,57],[-27,90,-45,153],[32,96,53,141]],
 Run:[[-49,8,-28,-19],[53,4,36,35],[-34,86,-71,116],[34,69,3,131]],
 Guard:[[-45,10,-17,-7],[46,15,17,-9],[-31,106,-52,152],[36,103,56,150]],
 Draw:[[-36,16,-8,37],[45,8,58,-19],[-31,103,-43,156],[31,98,46,156]],
 Slash:[[-49,7,-80,-10],[40,0,80,-43],[-38,97,-69,141],[47,89,70,154]],
 Kneel:[[-39,26,-15,59],[37,26,15,59],[-45,100,-20,125],[50,100,75,122]],
 'Look back':[[-31,22,-40,71],[36,20,50,57],[-22,100,-40,155],[26,103,27,155]]
};
function actor(a,era,r,id){
 const cloth=hue(a.cloth), trim=hue(a.trim), skin=hue(a.skin),pose=limbs[a.pose]||limbs.Stand,close=a.shot==='close',scale=+a.scale||1,turn=a.facing==='left'?-1:1;
 const draw=a.weapon==='drawn';let out=`<g transform="translate(${+a.x||360} ${+a.y||380}) scale(${scale*turn} ${scale})">`;
 if(a.art&&/^data:image\/png;base64,[\w+/=]+$/.test(a.art))return out+`<image href="${a.art}" x="-100" y="-110" width="200" height="290"/></g>`;
 if(!close)out+=ellipse(0,166,49,8,'#131c22','opacity=".43"');
 // Back hair, layered robe, perspective folds, segmented sleeves and anatomically placed hands.
 if(a.hairStyle!=='short')out+=path('M-15 -40Q-62 -24 -43 23Q-36 49 -53 72Q-29 67 -23 49Q-19 25 -17 9L18 -40Q51 -18 44 18Q41 42 62 70Q31 63 23 47Q17 24 15 6Z',hue(a.hair),'#20252b',1.3);
 function limb(x0,y0,x1,y1,x2,y2,w,col,leg=false){
  let s=path(`M${x0} ${y0}L${x1} ${y1}L${x2} ${y2}`,'none','#20252e',w+3);
  s+=path(`M${x0} ${y0}L${x1} ${y1}L${x2} ${y2}`,'none',col,w);
  s+=path(`M${x0+2} ${y0-1}Q${x1+2} ${y1-1} ${x2+2} ${y2-1}`,'none','#9ea2a8',.58,'opacity=".46"');
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
 s+=path(`M${x1+nx*w*.45} ${y1+ny*w*.45}Q${x1+dx*.35+nx*w*.45} ${y1+dy*.35+ny*w*.45} ${x2+nx*w*.45} ${y2+ny*w*.45}L${x2+nx*w*.12} ${y2+ny*w*.12}Q${x1+dx*.25+nx*w*.05} ${y1+dy*.25+ny*w*.05} ${x1+nx*w*.45} ${y1+ny*w*.45}Z`,'#171e29','none',0,'opacity=".45"');
 for(let j=0;j<7;j++){let t=.21+j*.1,xx=x1+dx*t,yy=y1+dy*t;s+=path(`M${xx+nx*w*.38} ${yy+ny*w*.38}q${dx*.06-nx*w*.25} ${dy*.06-ny*w*.25} ${dx*.12-nx*w*.40} ${dy*.12-ny*w*.4}`,'none','#a9aca8',.46,'opacity=".25"')}
  for(let j=0;j<4;j++){let t=.18+j*.18,xx=x1+(x2-x1)*t,yy=y1+(y2-y1)*t;s+=line(xx-w*.27,yy-2,xx+w*.25,yy+2,'#1a232a',.9,.55)}
  if(leg){s+=path(`M${x2-10} ${y2-11}l21 -2 7 17 -31 3q-7 -5 3 -17Z`,'#252b31','#111a23',2)+line(x2-7,y2-8,x2+9,y2-10,trim,2)}
  else{s+=path(`M${x2-7} ${y2-8}q-6 4 -3 11l5 6 8 -1 4 -5 -2 -8 -5 -4Z`,skin,'#29292e',1.15);for(let j=0;j<3;j++)s+=line(x2-2+j*3,y2+1,x2-3+j*3,y2+5,'#73564c',.65)}
  return s;
 }
 out+=limb(-14,59,...pose[2],23,'#2a323c',true)+limb(14,59,...pose[3],23,'#303843',true);
 const ancient=era===ERAS.ancient||era===ERAS.medieval, skirt=ancient?104:66;
 out+=path(`M-29 45Q-46 72 -50 ${skirt}Q-20 ${skirt+13} -7 ${skirt-4}L7 62L22 ${skirt-1}Q39 ${skirt+4} 53 ${skirt-4}L30 44Z`,cloth,'#1b252d',2);
 out+=path(`M-29 53Q-38 80 -50 ${skirt}L-23 ${skirt-4}L-13 67Z`,'#202a35','none',0,'opacity=".65"')+path(`M21 53L28 ${skirt-8}L49 ${skirt-4}L38 74Z`,'#91a1a4','none',0,'opacity=".2"');
 for(let j=0;j<5;j++){let x=-35+j*16;out+=path(`M${x*.65} 58Q${x} ${skirt-17} ${x+3} ${skirt-3}`,'none','#172631',1,'opacity=".8"')}
 out+=limb(-27,-4,...pose[0],24,cloth)+limb(27,-4,...pose[1],24,cloth);
 out+=path('M-33 -10Q-13 -19 -10 -22H10Q14 -19 33 -10L28 10 24 43 31 52Q0 64 -31 52L-24 42 -28 10Z',cloth,'#222831',2);
 out+=path('M-10 -22L8 6 20 -17 26 -14 7 27 -17 -16Z',trim,'#242d32',1.1)+path('M-29 -8L-22 -17 10 26 25 42 19 49 -9 25Z',trim,'#27343a',1.2);
 out+=path('M-30 43Q0 49 30 43L31 56Q0 62 -31 56Z',trim,'#202831',1.7)+path('M-7 47l7-4 8 4v9l-8 5-7-5Z','#534d43','#e9d5a3',1.5)+ellipse(0,52,3,3,'#d7b87d');
 for(let j=0;j<5;j++){let x=-26+j*12;out+=path(`M${x} 12q${-x*.17} 18 ${-x*.3} 28`,'none','#192630',.9,'opacity=".75"')}
 for(let i=0;i<13;i++){let y=14+i*2.4;out+=path(`M-24 ${y}l3 2M24 ${y}l-3 2`,'none','#b9b6a3',.36,'opacity=".5"')}
 for(let i=0;i<11;i++){let x=-28+i*5.6;out+=path(`M${x} 50l3 4`,'none','#66534a',.55,'opacity=".7"')}
 if(!ancient)out+=path('M0 9V42M-19 24h10M12 24h10','none','#cdd0ce',1.2);
 if(era===ERAS.medieval)out+=path('M-32 -8Q0 -5 32 -8L27 14 -26 14Z','#716b60','#26313a',1.2)+ellipse(0,2,4,4,trim);
 if(era===ERAS.future)out+=path('M-30 -8L-13 -13 -8 8 -27 14Z M30 -8L13 -13 8 8 27 14Z','#687a8c','#1e2731',1.2)+path('M-17 19h34l-3 14h-28Z','#293a4c','#87c9c5',1.3);
 out+=`<g transform="translate(${a.pose==='Look back'?5:0} ${close?-13:-24}) scale(${close?1.10:.77})">`+face(a,r,a.pose==='Look back')+'</g>';
 if(draw||a.weapon==='sheathed'){let [,,x,y]=pose[1];if(!draw){x=-23;y=50}let ang=draw?(a.pose==='Slash'?60:a.pose==='Guard'?-35:12):-145;out+=`<g transform="translate(${x} ${y}) rotate(${ang})">`+path('M-3 -15H3V10H-3Z','#403738','#171c25',1.3)+path('M-10 -13H10v4H-10Z',trim,'#2f3033',1)+path(era===ERAS.modern?'M-4 -15V-80Q0 -84 4 -80V-15Z':era===ERAS.future?'M-4 -15V-105Q0 -115 4 -105V-15Z':'M-4 -15V-105L0 -120 4 -105V-15Z',draw?(era===ERAS.future?'#a1fff1':'#dce4e7'):'#343d44','#18242b',1.3)+line(0,-20,0,-107,draw?'#879eaa':'#b9a77d',1.3)+'</g>'}
 return out+'</g>';
}
function wrap(s,max=31){const rows=[''];for(const word of String(s||'').split(/\s+/)){if(rows.at(-1)&&rows.at(-1).length+word.length>max)rows.push(word);else rows[rows.length-1]+=(rows.at(-1)?' ':'')+word}return rows.slice(0,6)}
function lettering(text,kind,h){if(!text)return '';const lines=wrap(text,36),y=kind==='bottom'?h-28-lines.length*27:24,w=Math.min(620,Math.max(245,Math.max(...lines.map(x=>x.length))*13+46)),x=(720-w)/2,hh=lines.length*27+34;return `<g>`+path(`M${x} ${y+4}l7 -4 ${w-15} 2 8 5 -3 ${hh-11} -8 5 -${w-14} -3 -5 -5Z`,'#fcfaf2','#191d25',2.8)+(kind==='speech'?path(`M${x+w*.6} ${y+hh-1}l22 28 -4 -29`,'#fcfaf2','#191d25',2):'')+`<text x="360" y="${y+27}" text-anchor="middle" font-family="Georgia,serif" font-size="22" font-weight="600" fill="#1e2027">`+lines.map((l,i)=>`<tspan x="360" dy="${i?27:0}">${E(l)}</tspan>`).join('')+'</text></g>'}
let serial=0;
export function renderScene(scene,{preview=false}={}){
 const h=Math.max(360,Math.min(1100,+scene.height||760)),r=rng(scene.seed),era=ERAS[scene.era]||ERAS.ancient,id='ink'+(++serial);
 let art=terrain(scene,h,r,era,id,preview);
 for(const a of [...(scene.actors||[])].sort((a,b)=>a.y-b.y))art+=actor(a,era,r,id);
 if(scene.effect==='slash'){
  art+=`<g opacity=".88">`+path(`M-60 ${h*.8}Q260 ${h*.09} 780 ${h*.12}Q300 ${h*.2} -30 ${h*.92}Z`,'#e79060','none',0)+path(`M-40 ${h*.78}Q285 ${h*.12} 780 ${h*.14}Q285 ${h*.20} -20 ${h*.88}Z`,'#fff1bf','none',0)+'</g>';
 }
 if(scene.effect==='wind'||scene.effect==='slash')for(let i=0;i<58;i++){let x=r()*720,y=r()*h;art+=line(x,y,x+22+r()*60,y-8-r()*15,i%3?'#e4ece5':'#e5b784',.7+r()*1.2,.18+r()*.4)}
 if(scene.effect==='impact'){for(let i=0;i<36;i++){let angle=r()*Math.PI*2,rad=45+r()*135;art+=line(360+Math.cos(angle)*rad,h*.53+Math.sin(angle)*rad,360+Math.cos(angle)*(rad+30),h*.53+Math.sin(angle)*(rad+30),'#eac68f',2,.8)}}
 art+=`<rect width="720" height="${h}" fill="url(#${id}vignette)" pointer-events="none"/><rect width="720" height="${h}" filter="url(#${id}grain)" opacity=".10" pointer-events="none"/>`;
 if(!preview)art+=lettering(scene.text,scene.lettering,h);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 ${h}" width="720" height="${h}" role="img" aria-label="${E(scene.title||scene.background)}"><defs><linearGradient id="${id}sky" x2=".1" y2="1"><stop stop-color="${era.sky[0]}"/><stop offset="1" stop-color="${era.sky[1]}"/></linearGradient><radialGradient id="${id}fog"><stop stop-color="#eef5ef" stop-opacity=".9"/><stop offset="1" stop-color="#d5e3e0" stop-opacity="0"/></radialGradient><radialGradient id="${id}vignette"><stop offset=".48" stop-color="#101a2a" stop-opacity="0"/><stop offset="1" stop-color="#101a2a" stop-opacity=".45"/></radialGradient><filter id="${id}grain" x="0" y="0" width="100%" height="100%"><feTurbulence baseFrequency=".66" numOctaves="3" seed="${(+scene.seed||1)%100}" type="fractalNoise"/><feColorMatrix type="saturate" values="0"/></filter></defs>${art}</svg>`;
}
export function makeActor(preset=0,props={}){return {...CAST[preset%CAST.length],id:'a'+Math.random().toString(36).slice(2),pose:'Stand',x:360,y:410,scale:1.9,shot:'full',facing:'right',weapon:'sheathed',...props}}
export function groupActor(a,count=4){return Array.from({length:Math.max(2,Math.min(8,count))},(_,i)=>({...a,id:a.id+'-'+i,groupId:'group-'+a.id,name:a.name+' '+(i+1),face:(a.face+i)%8,x:360+(i-(count-1)/2)*(510/Math.max(count-1,1)),y:a.y+(i%2)*18,scale:a.scale*Math.min(.8,3/count),tags:[...a.tags,'formation']}))}
export function makeScene(values={}){return {title:'New panel',background:'Mountain pass',era:'ancient',height:740,seed:Date.now()%100000,actors:[],text:'',lettering:'caption',prop:'none',effect:'none',...values}}
export function changeEra(project,era){if(!ERAS[era])throw Error('Unknown era');project.era=era;for(const p of project.pages)for(const s of p.scenes){s.era=era;for(const a of s.actors){a.outfit=ERAS[era].outfit;a.equipment=ERAS[era].weapon} s.technology=ERAS[era].travel;s.architecture=ERAS[era].architecture}return project}
