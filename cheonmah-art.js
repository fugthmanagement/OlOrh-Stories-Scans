import {distinctFaces} from './cheonmah-identity.js';
import {drawWorld} from './cheonmah-world.js';
import {impact} from './cheonmah-impact.js';
// Reusable scene tools. All output (reader, editor, print, pose previews) uses this renderer.
import{figure,povHands,POSES,EXPRESSIONS,mix,headPoint}from'./cheonmah-figure.js';
export {POSES,EXPRESSIONS};
export const ERAS={
 ancient:{label:'Ancient Wuxia',sky:['#a9bac6','#e9e6da'],ground:'#77766a',outfit:'wrapped robes',travel:'horse cart',weapon:'jian sword',architecture:'timber gate'},
 medieval:{label:'Medieval',sky:['#6d8093','#d4c9af'],ground:'#4b5142',outfit:'tunic and cloak',travel:'wagon',weapon:'longsword',architecture:'stone keep'},
 modern:{label:'Modern',sky:['#446881','#d6e1e2'],ground:'#3b464e',outfit:'street jacket',travel:'motorcar',weapon:'training baton',architecture:'concrete checkpoint'},
 future:{label:'Future',sky:['#352c63','#aaa4d5'],ground:'#34354f',outfit:'utility armor',travel:'hover car',weapon:'light staff',architecture:'metal station'}
};
export const BACKGROUNDS=['Mountain pass','Pine forest','Sect gate','Stone bridge','Courtyard','Village road','Night sky','Ink black','Blood moon','Burning village','Training cave','Alliance hall'];
export const VIEWS=['none','fists','palm','sword'];
export const CAST=[
 {name:'Sheonma',shape:'hero',skin:'#d1ad94',hair:'#222536',cloth:'#343e53',trim:'#cdb38a',face:0,hairStyle:'tied',tags:['traveler','martial artist','young adult']},
 {name:'Elder Seo',shape:'elder',skin:'#b69a81',hair:'#d9dce0',cloth:'#39494b',trim:'#bda77a',face:1,hairStyle:'long',tags:['elder','teacher','white hair']},
 {name:'Black Pine guard',shape:'soldier',skin:'#bc9d86',hair:'#28282b',cloth:'#4a5355',trim:'#a45547',face:2,hairStyle:'short',tags:['sect','uniform','guard']},
 {name:'Captain Mok',shape:'brute',skin:'#b08c76',hair:'#1c1a1f',cloth:'#3a2326',trim:'#c0973f',face:3,hairStyle:'tied',tags:['captain','villain','scar']},
 {name:'Lord Baek',shape:'lord',skin:'#c9a58c',hair:'#14121a',cloth:'#191419',trim:'#d2a64f',face:2,hairStyle:'long',tags:['lord','villain','alliance']},
 {name:'Yun Hwa',shape:'female',skin:'#dbb7a0',hair:'#201820',cloth:'#6b2f3d',trim:'#e3c9a0',face:0,hairStyle:'long',tags:['mother','memory']},
 {name:'Bo',shape:'child',age:'child',skin:'#c99f86',hair:'#2a2430',cloth:'#5f6b3c',trim:'#d9c596',face:2,hairStyle:'short',tags:['brother','child']},
 {name:'Mina',shape:'female',age:'child',skin:'#dbb7a0',hair:'#2b1d1c',cloth:'#a8566b',trim:'#f0d9b0',face:0,hairStyle:'long',tags:['sister','child']},
 {name:'Wol',shape:'female',skin:'#d3ac95',hair:'#15101a',cloth:'#7d1620',trim:'#1b1418',face:0,hairStyle:'tied',tags:['demon sect','loyalist']},
 {name:'Han Seol',shape:'hero',skin:'#cfa98f',hair:'#5a4636',cloth:'#dfe3e6',trim:'#5b7fae',face:2,hairStyle:'tied',tags:['white alliance','righteous','swordsman']},
 {name:'Shadow Master',shape:'spirit',skin:'#5b2a96',hair:'#5b2a96',cloth:'#5b2a96',trim:'#5b2a96',face:0,hairStyle:'long',tags:['spirit','demon master','teacher']}
];
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const hue=(s,f='#344455')=>/^#[a-f\d]{6}$/i.test(s||'')?s:f;
const path=(d,f='none',s='#18232d',w=1.6,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const ellipse=(x,y,rx,ry,fill,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const line=(a,b,c,d,col,w=1,op=1)=>path(`M${a} ${b}L${c} ${d}`,'none',col,w,`opacity="${op}"`);
export function rng(seed){let a=(+seed||1)>>>0;return()=>{a=(1664525*a+1013904223)>>>0;return a/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
function dramatic(m,h,r,id){
 const black=m==='Ink black',blood=m==='Blood moon';
 let art=`<rect width="720" height="${h}" fill="${black?'#030305':blood?'#2a0508':'#0a1428'}"/>`;
 if(black){for(let i=0;i<40;i++)art+=line(360+(r()-.5)*40,h*.5,r()*720,r()*h,'#1b2236',.6+r()*2,.5);return art}
 art+=ellipse(360,h*.36,330,h*.36,'url(#'+id+'fog)',`opacity="${blood?.22:.55}"`);
 if(blood)art+=ellipse(360,h*.3,190,190,'#a3141b')+ellipse(360,h*.3,150,150,'#c8282a','opacity=".7"');
 for(let i=0;i<(black?0:420);i++){const x=r()*720,y=r()*h;art+=ellipse(x.toFixed(0),y.toFixed(0),(1+r()*(blood?7:2)).toFixed(1),(1+r()*(blood?6:2)).toFixed(1),blood?'#9d0f16':'#cfe4ff',`opacity="${(.1+r()*.4).toFixed(2)}"`)}
 for(let i=0;i<26;i++){const x=r()*760-20,y=r()*h;art+=path(`M${x} ${y}q${40+r()*90} ${-30+r()*60} ${90+r()*140} ${-20+r()*40}`,'none',blood?'#12020a':'#03070f',6+r()*26,`opacity="${.25+r()*.4}"`)}
 return art;
}
function special(m,h,r){
 const base=h*.7,fire=m==='Burning village',hall=m==='Alliance hall';
 let art=`<rect width="720" height="${h}" fill="${fire?'#3a0d08':hall?'#1a0f14':'#0d1116'}"/>`;
 if(fire){art+=ellipse(360,base,460,h*.4,'#d9531c','opacity=".55"')+ellipse(360,base,260,h*.24,'#ffb347','opacity=".45"');
  for(let i=0;i<7;i++){const x=i*115-30+r()*30,w=90+r()*50,t=base-70-r()*110;art+=path(`M${x} ${base+40}V${t+50}L${x+w/2} ${t}L${x+w} ${t+50}V${base+40}Z`,'#160806','#050202',3);
   for(let j=0;j<6;j++){const fx=x+r()*w,fy=t+20+r()*50,z=18+r()*40;art+=path(`M${fx} ${fy}q${-z*.6} ${-z*.5} 0 ${-z*1.6}q${z*.1} ${z*.6} ${z*.5} ${z*.8}q${z*.3} ${z*.5} ${-z*.5} ${z*.8}Z`,pick(r,['#ff7a1f','#ffb02e','#e23b12']),'none',0,'opacity=".9"')}}
  for(let i=0;i<70;i++)art+=ellipse(r()*720,r()*h,1+r()*3,1+r()*3,'#ffd27a',`opacity="${.3+r()*.6}"`)}
 else if(hall){for(let i=0;i<6;i++){const x=i<3?20+i*95:490+(i-3)*95;art+=path(`M${x} 0h34V${base+30}h-34Z`,'#4a1418','#0a0405',3)+path(`M${x+6} 0V${base}`,'none','#a8393a',3)}
  art+=path(`M250 ${base-190}H470V${base}H250Z`,'#2a1a1e','#d2a64f',3)+path(`M290 ${base-150}Q360 ${base-230} 430 ${base-150}L410 ${base}H310Z`,'#6d1a20','#d2a64f',3)+ellipse(360,base-165,34,34,'#d2a64f')+ellipse(360,base-165,22,22,'#1a0f14');
  for(const x of [215,505])art+=ellipse(x,base-120,16,22,'#ff9d3c')+ellipse(x,base-120,60,70,'#ff9d3c','opacity=".14"')}
 else{let d=`M0 0H720V${h}`;for(let x=720;x>=0;x-=40)d+=`L${x} ${h*.08+r()*h*.16}`;art+=ellipse(360,base-120,230,260,'#31566a','opacity=".5"')+path(d+'L0 '+h*.9+'Z','none');
  let top='M0 0H720';for(let x=720;x>=0;x-=36)top+=`L${x} ${40+r()*h*.2}`;art+=path(top+'Z','#1c242b','#05070a',3);
  for(const [x,s] of [[0,1],[720,-1]])art+=path(`M${x} 0L${x+s*110} ${h*.2} ${x+s*70} ${h*.45} ${x+s*130} ${base} ${x+s*90} ${h}H${x}Z`,'#222b33','#05070a',3);
  for(let i=0;i<5;i++){const x=150+r()*420,y=base-40-r()*180;art+=path(`M${x} ${y}l10 -30 12 28 -10 12Z`,'#7fe3ff','#0a2a36',2)+ellipse(x+11,y-8,40,40,'#7fe3ff','opacity=".12"')}}
 art+=path(`M0 ${base+30}Q360 ${base-6} 720 ${base+30}V${h}H0Z`,fire?'#1b0c08':hall?'#2b1a1d':'#1b2228','#05070a',3);
 for(let i=0;i<60;i++){const t=r(),x=r()*720,y=base+35+t*(h-base-40),w=12+t*50;art+=path(`M${x} ${y}l${w*.4} ${-4-t*6} ${w*.6} ${3+t*4}`,'none',hall?'#7c5a3a':'#46525c',1+t,'opacity=".6"')}
 return art;
}
function customBackground(scene,h){return scene.backgroundArt&&/^data:image\/png;base64,[\w+/=]+$/.test(scene.backgroundArt)?`<image href="${scene.backgroundArt}" width="720" height="${h}" preserveAspectRatio="xMidYMid slice"/>`:''}
function terrain(scene,h,r,era,id,preview=false){
 if(['Burning village','Training cave','Alliance hall'].includes(scene.background))return special(scene.background,h,r)+customBackground(scene,h);
 if(['Night sky','Ink black','Blood moon'].includes(scene.background))return dramatic(scene.background,h,r,id)+customBackground(scene,h);
 const w=720, base=h*.73, m=scene.background, sky=era.sky, forest=m==='Pine forest',gate=m==='Sect gate'||m==='Courtyard'||m==='Village road',bridge=m==='Stone bridge';
 let art=`<rect width="720" height="${h}" fill="url(#${id}sky)"/>`;
 art+=ellipse(525,h*.19,120,100,'#fffaf0','opacity=".35"');
 for(let j=0;j<55;j++){let x=r()*760,y=h*(.08+r()*.27);art+=ellipse(x,y,20+r()*100,5+r()*11,'url(#'+id+'fog)',`opacity="${.04+r()*.09}"`)}
 for(let k=0;k<4;k++){
  const y=base-k*6, density=12+k*3, peaks=[];for(let i=0;i<=density;i++){let xx=-35+i*790/density,high=(.1+r()*.27)*(1-k*.13);peaks.push([xx,y-h*high-(k===0?h*.16:0)])}
  const rough=[];for(let i=0;i<peaks.length-1;i++){const [x,a]=peaks[i],[x2,b]=peaks[i+1];rough.push([x,a]);for(let j=1;j<=8;j++){let t=j/9;rough.push([x+(x2-x)*t+(r()-.5)*5,a+(b-a)*t+(r()-.5)*(k+1)*8])}}rough.push(peaks.at(-1));
  const d='M-50 '+y+' '+rough.map(p=>'L'+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ')+' L770 '+(h+50)+'H-50Z';
  art+=path(d,['#c3ced4','#a7b7bd','#8a9d9f','#6d8283'][k],'none',0,`opacity="${k===3?.92:.90}"`);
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
 if(m!=='Pine forest')for(let i=0;i<(preview?30:150);i++){const t=r(),y=base+14+t*(h-base),z=.25+t*1.2,x=360+(r()-.5)*(90+t*520),w=(14+r()*30)*z;art+=path(`M${x} ${y}l${w*.3} ${-5*z} ${w*.5} ${z} ${w*.2} ${6*z} ${-w*.55} ${4*z}Z`,pick(r,['#6d7678','#7d8583','#596466']),'#1b252a',1,'opacity=".8"')+path(`M${x+w*.2} ${y}l${w*.2} ${4*z} ${-w*.06} ${3*z}`,'none','#131b20',.9)}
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
 art+=customBackground(scene,h);
 if(scene.prop==='scroll'||scene.prop==='pill')art+=relic(scene.prop,h);
 if(scene.propArt&&/^data:image\/png;base64,[\w+/=]+$/.test(scene.propArt))art+=`<image href="${scene.propArt}" x="400" y="${base-100}" width="210" height="180" preserveAspectRatio="xMidYMid meet"/>`;
 return art;
}
// The two things the story turns on, drawn large for their own panel.
function relic(kind,h){const y=h*.56;if(kind==='pill')return ellipse(360,y,190,190,'#b3122e','opacity=".22"')+ellipse(360,y,130,130,'#e0243c','opacity=".3"')+ellipse(360,y,78,78,'#17101a','stroke="#05040a" stroke-width="7"')+ellipse(360,y+8,30,34,'#ff5a4a','opacity=".85"')+ellipse(360,y+12,12,16,'#ffe2a8')+ellipse(332,y-30,18,10,'#ffffff','opacity=".7"');
 return `<g transform="translate(360 ${y}) rotate(-9)">`+path('M-210 -105H210V105H-210Z','#ead9ae','#241610',6)+[-140,-75,-10,55,120].map(x=>path(`M${x} -70q26 18 4 40t8 42t-6 48`,'none','#7a1520',9)).join('')+[-232,208].map(x=>path(`M${x} -130h24v260h-24Z`,'#5a3624','#1c0f0a',5)).join('')+path('M-210 -8H210v26H-210Z','#a81f2c','#3a0a10',3)+'</g>'}
function pine(x,y,z,r){let out=`<g transform="translate(${x} ${y}) scale(${z})">`+path('M-10 0Q-1 -126 13 -204L23 -196Q3 -109 7 0Z','#514d42','#293535',2);for(let i=0;i<9;i++){let yy=-22-i*18,xx=(9-i)*7,sign=i%2?-1:1;out+=path(`M5 ${yy}q${sign*xx} -15 ${sign*(xx+23)} -26`,'none','#3d4540',4);for(let j=0;j<14;j++){let a=sign*(r()*xx+8),b=yy-r()*20;out+=path(`M${a-21} ${b}q9 -17 21 -8q16 -17 31 9q-22 13 -52 -1Z`,pick(r,['#274b47','#3a6255','#25433f','#536f5d']),'#243b39',.7)}}return out+'</g>'}
function transport(era,x,y){let s=`<g transform="translate(${x} ${y})">`;if(era==='modern'||era==='future'){s+=path('M-105 0l14-30 42-8 25-32h61l40 35 26 10v25Z',era==='future'?'#727ea9':'#849498','#222d36',3)+path('M-28 -63h60l32 28h-110Z','#c4d7db','#394c59',2);for(const a of [-65,70])s+=ellipse(a,0,20,20,'#222b33')+ellipse(a,0,9,9,'#a6afb5')}else{s+=path('M-80 -30H55V4H-80Z','#887055','#302b28',3)+path('M-84 -30Q-70 -90 48 -75L58 -30Z','#c4b38d','#4e493d',3)+ellipse(-47,4,24,24,'#594a39','stroke="#d0ba8c" stroke-width="4"')+ellipse(31,4,24,24,'#594a39','stroke="#d0ba8c" stroke-width="4"')+path('M58 -10L92 -25 116 -42Q128 -89 151 -73L170 -54 154 -36 140 -43 132 -14 139 24 131 24 120 -8 107 28 99 27 105 -10 87 -9Z','#766354','#302b28',2)}return s+'</g>'}
function wrap(s,max=31){const rows=[''];for(const word of String(s||'').split(/\s+/)){if(rows.at(-1)&&rows.at(-1).length+word.length>max)rows.push(word);else rows[rows.length-1]+=(rows.at(-1)?' ':'')+word}return rows.slice(0,6)}
function ragged(x,y,w,h,r){const pts=[];const edge=(ax,ay,bx,by)=>{const n=Math.max(4,Math.round(Math.hypot(bx-ax,by-ay)/14));for(let i=0;i<n;i++){const t=i/n;pts.push((ax+(bx-ax)*t+(r()-.5)*5).toFixed(1)+' '+(ay+(by-ay)*t+(r()-.5)*5).toFixed(1))}};edge(x,y,x+w,y);edge(x+w,y,x+w,y+h);edge(x+w,y+h,x,y+h);edge(x,y+h,x,y);return 'M'+pts.join('L')+'Z'}
// The speaker is found by name; the bubble moves over them and its tail points at their head.
export function speakerPoint(scene,h){const who=String(scene.speaker||'').toLowerCase();if(!who)return null;const list=(scene.actors||[]).filter(a=>String(a.name||'').toLowerCase().startsWith(who));
 const a=list.find(x=>x.view!=='back')||list[0];if(!a)return null;let {x,y,r}=headPoint(a);const c=scene.camera;
 if(c){const z=+c.z||1,t=(+c.tilt||0)*Math.PI/180,dx=(x-(+c.x||360))*z,dy=(y-(+c.y||h/2))*z;x=360+dx*Math.cos(t)-dy*Math.sin(t);y=h/2+dx*Math.sin(t)+dy*Math.cos(t);r*=z}
 return{x,y,r}}
function lettering(text,kind,h,r,who,at,bubble){if(!text)return '';const lines=wrap(String(text).toUpperCase(),24),lh=37,w=Math.min(660,Math.max(260,Math.max(...lines.map(x=>x.length))*20+64)),hh=lines.length*lh+36,x=at?Math.max(14,Math.min(706-w,at.x-w/2)):(720-w)/2,y=kind==='bottom'||(at&&at.y-at.r<hh+30&&at.y<h*.6)?h-hh-26:26;
 let tail='';if(kind==='speech'&&at){const below=at.y>y+hh/2,ey=below?y+hh-6:y+6,bx=Math.max(x+44,Math.min(x+w-44,at.x)),ty=below?Math.max(ey+18,Math.min(at.y-at.r-6,ey+150)):Math.min(ey-18,Math.max(at.y+at.r+6,ey-150)),tx=Math.max(16,Math.min(704,bx+(at.x-bx)*.85));tail=`M${bx-18} ${ey}L${tx} ${ty}L${bx+18} ${ey}`}
 const box=kind==='speech'?`M${x+42} ${y}H${x+w-42}Q${x+w} ${y} ${x+w} ${y+hh/2}Q${x+w} ${y+hh} ${x+w-42} ${y+hh}H${x+42}Q${x} ${y+hh} ${x} ${y+hh/2}Q${x} ${y} ${x+42} ${y}Z`:ragged(x,y,w,hh,r);
 // Shouts get a spiked burst; thoughts get a dashed outline with no spoken tail.
 const spiked=()=>{let d='';const n=34,cx=x+w/2,cy=y+hh/2;for(let i=0;i<n;i++){const q=i/n*Math.PI*2,k=i%2?1.22:1.04;d+=(i?'L':'M')+(cx+Math.cos(q)*w/2*k).toFixed(0)+' '+(cy+Math.sin(q)*hh/2*k*1.08).toFixed(0)}return d+'Z'};
 const dashed=bubble==='thought'&&kind==='speech';
 return '<g'+(bubble?' data-bubble="'+(dashed?'thought':'shout')+'"':'')+'>'+(tail&&!dashed?path(tail,'#fff','#08090d',4):'')+path(dashed?box:bubble==='shout'&&kind==='speech'?spiked():box,kind==='speech'?'#fff':'#141722',kind==='speech'?'#08090d':'#e8d9b0',4.5,dashed?'stroke-dasharray="10 9"':'')+`<text text-anchor="middle" font-family="'Comic Neue','Arial Narrow',Arial,sans-serif" font-size="30" font-weight="800" font-style="italic" fill="${kind==='speech'?'#08090d':'#f3ecd8'}">`+lines.map((l,i)=>`<tspan x="${x+w/2}" y="${y+46+i*lh}">${E(l)}</tspan>`).join('')+'</text>'+(who?nametag(who,x,y):'')+'</g>'}
function nametag(who,x,y){const t=String(who).slice(0,18).toUpperCase(),w=t.length*13+30,left=Math.max(12,x+10);return `<rect x="${left}" y="${y-18}" width="${w}" height="30" rx="7" fill="#08090d" stroke="#fff" stroke-width="2"/><text x="${left+w/2}" y="${y+4}" text-anchor="middle" font-family="Arial,sans-serif" font-size="19" font-weight="800" fill="#ffd98a">${E(t)}</text>`}
function sfx(text,h){if(!text)return '';const t=E(String(text).slice(0,14).toUpperCase());return `<g font-family="Impact,'Arial Black',sans-serif" font-style="italic" font-weight="900" paint-order="stroke" stroke="#08090d" stroke-width="11" stroke-linejoin="round" fill="#fff"><text x="26" y="${h*.6}" font-size="62" transform="rotate(-16 100 ${h*.6})">${t}</text></g>`}
function star(x,y,big,small,n,fill,r){const p=[];for(let i=0;i<n*2;i++){const q=i/(n*2)*Math.PI*2,d=(i%2?small:big)*(.7+r()*.6);p.push((x+Math.cos(q)*d).toFixed(1)+' '+(y+Math.sin(q)*d).toFixed(1))}return path('M'+p.join('L')+'Z',fill,'none',0)}
function clash(scene,h,r){const [a,b]=scene.actors,two=b&&b.view!=='back',x=two?a.x+(b.x-a.x)*.68:a.x+(a.facing==='left'?-70:70)*a.scale,y=two?(a.y+b.y)/2-8*b.scale:a.y-25*a.scale,hot=scene.effect==='slash';
 let s=`<g data-clash="1">`+`<g style="mix-blend-mode:screen" opacity=".7">`+star(x,y,66,18,11,hot?'#ff7a3c':'#ffb84a',r)+star(x,y,34,9,9,'#fff3d8',r)+'</g>';
 for(let i=0;i<22;i++){const q=r()*Math.PI*2,d=60+r()*110,z=3+r()*7;s+=path(`M${x+Math.cos(q)*d} ${y+Math.sin(q)*d}l${z} ${z*.4} ${-z*.5} ${z}Z`,i%2?'#1c1418':'#fff1bf','none',0)}
 return s+'</g>'}
function focus(h,r){let s='';for(let i=0;i<70;i++){const q=r()*Math.PI*2,c=Math.cos(q),n=Math.sin(q),w=.008+r()*.014,d=.72+r()*.25;s+=`M${(360+c*360*d).toFixed(0)} ${(h/2+n*h/2*d).toFixed(0)}L${(360+Math.cos(q-w)*900).toFixed(0)} ${(h/2+Math.sin(q-w)*900).toFixed(0)}L${(360+Math.cos(q+w)*900).toFixed(0)} ${(h/2+Math.sin(q+w)*900).toFixed(0)}Z`}return `<path d="${s}" fill="#0b0d14" opacity=".55"/>`}
// Motion dust, sword arcs, inner-force glow and fire embers.
function vfx(scene,h,r){let s='';const A=(scene.actors||[]).filter(a=>a.shot!=='close'&&a.view!=='back');
 for(const a of A){const z=a.scale,dir=a.facing==='left'?-1:1,foot=a.y+163*z;
  if(['Run','Sprint','Low sweep','Knocked back','Flying kick'].includes(a.pose))for(let i=0;i<14;i++)s+=ellipse((a.x-dir*(20+r()*90)*z).toFixed(1),(foot-r()*18*z).toFixed(1),((6+r()*14)*z).toFixed(1),((3+r()*7)*z).toFixed(1),'#e9dfc8',`opacity="${(.18+r()*.3).toFixed(2)}"`);
  if(['Slash','High kick','Flying kick','Low sweep'].includes(a.pose)){const cx=a.x+dir*30*z,cy=a.y+(a.pose==='Low sweep'?130:a.pose==='Slash'?20:85)*z,R=95*z;for(const [w,c,o] of [[14,'#8fd8ff',.18],[5,'#dff6ff',.35],[1.5,'#ffffff',.6]])s+=path(`M${cx-dir*R*.4} ${cy-R*.9}Q${cx+dir*R*1.25} ${cy-R*.3} ${cx-dir*R*.1} ${cy+R*.7}`,'none',c,w*z/2,`opacity="${o}"`)}
  if(a.pose==='Palm strike'){const x=a.x+dir*88*z,y=a.y-30*z;for(const [q,o] of [[44,.18],[30,.3],[16,.75]])s+=ellipse(x,y,q*z,q*z,'#9fe4ff',`opacity="${o}"`);for(let i=1;i<4;i++)s+=path(`M${x+dir*i*13*z} ${y-(24+i*9)*z}q${dir*18*z} ${(24+i*9)*z} 0 ${(48+i*18)*z}`,'none','#dff6ff',3.5,`opacity="${.8-i*.18}"`)}}
 if(['Burning village','Blood moon'].includes(scene.background))for(let i=0;i<55;i++){const x=r()*720,y=r()*h,q=1+r()*3.5;s+=ellipse(x.toFixed(1),y.toFixed(1),q*2.6,q*2.6,'#ff8a3a','opacity=".2"')+ellipse(x.toFixed(1),y.toFixed(1),q*.7,q,'#ffd98a')}
 return s}
// Battle panels drop the scenery behind a flat colour wash with speed lines, like printed manhwa action pages.
function backdrop(scene,h,r){const white=scene.effect==='impact'&&scene.seed%2===0,cx=360,cy=h*.46;
 let s=`<rect width="720" height="${h}" fill="${white?'#f4eeee':scene.seed%3?'#4a0d1c':'#241238'}" opacity="${white?.94:.9}"/>`;
 if(!white)for(let i=0;i<9;i++){const x=r()*800-40,y=r()*h,w=80+r()*160;s+=path(`M${x} ${y}l${w*.4} ${-w} ${w*.2} ${w*.6} ${w*.5} ${-w*.2} ${-w*.3} ${w*1.1}Z`,i%2?'#1d0610':'#6b1c2e','none',0,'opacity=".7"')}
 let d='';for(let i=0;i<110;i++){const q=r()*Math.PI*2,w=.003+r()*.012,n=150+r()*220;d+=`M${(cx+Math.cos(q)*n).toFixed(0)} ${(cy+Math.sin(q)*n).toFixed(0)}L${(cx+Math.cos(q-w)*950).toFixed(0)} ${(cy+Math.sin(q-w)*950).toFixed(0)}L${(cx+Math.cos(q+w)*950).toFixed(0)} ${(cy+Math.sin(q+w)*950).toFixed(0)}Z`}
 return s+`<path d="${d}" fill="${white?'#3a1a2c':'#c98a8a'}" opacity="${white?.5:.4}"/>`}
// One thick silhouette line, a hard shadow side and a rim light on every character.
function cel(id,rim,deep){const one=(name,dx)=>`<filter id="${id}${name}" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="7" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="1" xChannelSelector="R" yChannelSelector="G" result="ink"/><feMorphology in="ink" operator="dilate" radius="1.1" result="grown"/><feOffset in="grown" dx=".5" dy=".9" result="fat"/><feMerge result="sil"><feMergeNode in="fat"/><feMergeNode in="grown"/></feMerge><feFlood flood-color="#180818"/><feComposite in2="sil" operator="in" result="line"/><feOffset in="ink" dx="${dx}" dy="0" result="o1"/><feComposite in="ink" in2="o1" operator="out" result="b1"/><feFlood flood-color="${deep}" flood-opacity=".34"/><feComposite in2="b1" operator="in" result="shade"/><feTurbulence type="fractalNoise" baseFrequency=".02 .45" seed="3" result="grain"/><feColorMatrix in="grain" type="matrix" values="0 0 0 0 .07 0 0 0 0 .02 0 0 0 0 .08 0 0 0 6 -3.3" result="strokes"/><feComposite in="strokes" in2="b1" operator="in" result="hatch"/><feOffset in="ink" dx="0" dy="3" result="o2"/><feComposite in="ink" in2="o2" operator="out" result="b2"/><feFlood flood-color="${rim}" flood-opacity=".5"/><feComposite in2="b2" operator="in" result="light"/><feMerge><feMergeNode in="line"/><feMergeNode in="ink"/><feMergeNode in="shade"/><feMergeNode in="hatch"/><feMergeNode in="light"/></feMerge></filter>`;return one('celR',10)+one('celL',-10)}
const LIGHT={'Mountain pass':['#2f7fd6','#ffb46a','#bfe4ff'],'Pine forest':['#0f8a78','#f2d36b','#c8ffd8'],'Sect gate':['#5a63d8','#ff9d6a','#d8dcff'],'Stone bridge':['#1f86c4','#ffc27a','#c4efff'],'Courtyard':['#3d74d0','#ff9f5a','#ffe0bd'],'Village road':['#2b95d0','#ffc861','#fff0c4'],'Night sky':['#241c8a','#3f7bd8','#8fc4ff'],'Ink black':['#140f30','#5a2a78','#c9a4ff'],'Blood moon':['#7a0620','#ff4a3a','#ff9a8a'],'Burning village':['#8a1030','#ff8a1e','#ffc46a'],'Training cave':['#0a4a80','#21d0c8','#8ffff0'],'Alliance hall':['#6a1838','#e89a3a','#ffd9a0']};
const wash=(id,h,mode,o)=>`<rect width="720" height="${h}" fill="url(#${id}grade)" style="mix-blend-mode:${mode}" opacity="${o}" pointer-events="none"/>`;
// Mid-ground set dressing so no panel is an empty field.
function props(scene,h,r){const b=scene.background,y=h*.73;let s='';const box=(x,yy,w,ht,c)=>path(`M${x} ${yy}h${w}v${ht}h${-w}Z`,c,'#1a0d14',2);
 if(b==='Village road'||b==='Burning village'){const hot=b==='Burning village';for(const [x,z] of [[10,1.15],[150,.75],[500,.8],[610,1.2]]){const w=110*z,t=y-85*z;s+=box(x,t,w,85*z,hot?'#3a1a16':'#9a6f4a')+path(`M${x-18*z} ${t+4}L${x+w/2} ${t-55*z}L${x+w+18*z} ${t+4}Z`,hot?'#1f0d10':'#5a3a30','#1a0d14',2)+box(x+w*.38,y-45*z,w*.24,45*z,'#2a1712');if(hot)for(let i=0;i<6;i++){const fx=x+r()*w,fy=t-10-r()*30;s+=path(`M${fx} ${fy}q-18 -20 2 -52q4 24 16 30q8 16 -8 26Z`,i%2?'#ff9a2a':'#ffd45c','none',0,'opacity=".9"')}}}
 else if(b==='Alliance hall'||b==='Sect gate'||b==='Courtyard'){for(const x of [24,132,560,668]){s+=box(x,y-230,28,230,'#6a2430')+box(x-8,y-240,44,16,'#2a1018');s+=ellipse(x+14,y-180,17,22,'#ffb347')+ellipse(x+14,y-180,30,36,'#ffb347','opacity=".18"')}}
 else if(b==='Stone bridge'){for(let x=0;x<=720;x+=80)s+=box(x-6,y-60,12,60,'#4a4650');s+=path(`M0 ${y-52}Q360 ${y-20} 720 ${y-52}`,'none','#6a4a30',7)}
 else if(b!=='Training cave'){for(const x of [40,110,620,690])s+=path(`M${x-34} ${y+8}q4 -46 30 -50q36 2 40 50Z`,'#4a5560','#141a24',2.5)}
 return s}
// Dark foreground shapes at the edges give every panel depth.
function frame(scene,h,r){const b=scene.background;let s='';const c={'Pine forest':'#06201c','Burning village':'#1c0508','Training cave':'#04121c','Night sky':'#07061c','Alliance hall':'#1c0710'}[b]||'#0d1a1c';
 for(const side of [0,1]){const X=v=>side?720-v:v;
  if(b==='Training cave')s+=path(`M${X(-10)} 0L${X(120)} 0L${X(46)} ${h*.24}L${X(30)} ${h*.09}L${X(-10)} ${h*.4}ZM${X(-10)} ${h}L${X(34)} ${h*.7}L${X(76)} ${h}Z`,c,'none',0);
  else if(b==='Burning village'||b==='Alliance hall')s+=path(`M${X(-10)} 0H${X(26)}L${X(38)} ${h}H${X(-10)}ZM${X(-10)} ${h*.05}L${X(150)} -10H${X(205)}L${X(-10)} ${h*.11}Z`,c,'none',0);
  else{for(let i=0;i<10;i++){const x=r()*110,y=r()*h*.1;s+=path(`M${X(x)} ${y}q${(side?-1:1)*22} -14 ${(side?-1:1)*52} 8q${(side?1:-1)*24} 14 ${(side?1:-1)*52} -8Z`,c,'none',0,'opacity=".45"')}for(let i=0;i<7;i++){const x=r()*70,y=h-r()*40;s+=path(`M${X(x-16)} ${h}L${X(x)} ${y-30}L${X(x+12)} ${h}Z`,c,'none',0)}}}
 return s}
let serial=0,artStyle='painted';
// 'clean' is flat colour with one even ink line on a pale background, like a printed colour comic.
export function setArtStyle(value){artStyle=value==='clean'?'clean':'painted';return artStyle}
const flatLine=id=>['celL','celR'].map(n=>`<filter id="${id}${n}" x="-15%" y="-15%" width="130%" height="130%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.4" result="grown"/><feFlood flood-color="#17131a"/><feComposite in2="grown" operator="in" result="line"/><feMerge><feMergeNode in="line"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`).join('')+`<filter id="${id}flat"><feColorMatrix type="saturate" values="1.8"/></filter>`;
export function renderScene(scene,{preview=false}={}){
 const h=Math.max(360,Math.min(1100,+scene.height||760)),r=rng(scene.seed),era=ERAS[scene.era]||ERAS.ancient,id='ink'+(++serial),clean=artStyle==='clean';
 const light=LIGHT[scene.background]||LIGHT.Courtyard;
 const built=scene.world&&!preview;
 let art=built?drawWorld(scene.world,h):terrain(scene,h,r,era,id,preview);
 const mood={'Night sky':'#7488b8','Ink black':'#8d93ab','Blood moon':'#c98a86','Burning village':'#f0a877','Training cave':'#8fb3c4','Alliance hall':'#d6a98c'}[scene.background]||'#e6ded0';
 if(!preview&&clean)art=`<g filter="url(#${id}flat)">${art}</g>`;
 if(!preview&&!clean)art=`<g filter="url(#${id}far)">${art}</g>`+wash(id,h,'overlay',.9)+wash(id,h,'soft-light',.6);
 const key=ERAS[scene.era]?scene.era:'ancient';
 const fight=!preview&&(scene.effect==='impact'||scene.effect==='slash');
 if(!preview&&!built)art+=props(scene,h,r);
 if(fight)art+=backdrop(scene,h,r);
 else if(clean)art+=`<rect width="720" height="${h}" fill="#dff1ff" opacity=".2"/>`;
 for(const a of [...(scene.actors||[])].sort((a,b)=>a.y-b.y))art+=preview?figure(a,key,rng((+scene.seed||1)+a.face*97+7)):`<g filter="url(#${id}${a.facing==='left'?'celL':'celR'})">${figure(a,key,rng((+scene.seed||1)+a.face*97+7))}</g>`;
 if(fight&&(scene.actors||[]).length)art+=clash(scene,h,r);
 if(scene.hit&&!preview)art+=impact(scene.hit,h,rng((+scene.seed||1)*13+5));
 if(!preview)art+=vfx(scene,h,r)+(clean?'':frame(scene,h,r));
 const cam=scene.camera;if(cam&&!preview)art=`<g transform="translate(360 ${h/2}) rotate(${+cam.tilt||0}) scale(${+cam.z||1}) translate(${-(+cam.x||360)} ${-(+cam.y||h/2)})">${art}</g>`;
 if(VIEWS.includes(scene.pov)&&scene.pov!=='none')art+=povHands(scene.pov,h,scene.povCloth,scene.povSkin,key);
 if(scene.breath){const a=(scene.actors||[])[0];if(a)for(let i=0;i<14;i++)art+=ellipse((a.x+(i%2?1:-1)*(8+r()*38)*a.scale).toFixed(1),(a.y-56*a.scale+r()*16*a.scale).toFixed(1),(3+r()*10)*a.scale*.5,(2+r()*5)*a.scale*.5,'#eaf4ff',`opacity="${(.03+r()*.07).toFixed(2)}"`)}
 if(scene.effect==='slash'){
  for(const [d,c,o] of [[0,light[2],.4],[55,light[1],.3]])art+=path(`M-80 ${h*.72+d}Q200 ${h*.06+d} 800 ${h*.3+d}Q230 ${h*.1+d} -80 ${h*.72+d}Z`,c,'none',0,`opacity="${o}" style="mix-blend-mode:screen"`);
 }
 if(scene.effect==='wind'||scene.effect==='slash')for(let i=0;i<58;i++){let x=r()*720,y=r()*h;art+=line(x,y,x+22+r()*60,y-8-r()*15,i%3?'#e4ece5':'#e5b784',.7+r()*1.2,.18+r()*.4)}
 if(scene.effect==='impact'){for(let i=0;i<14;i++){let angle=r()*Math.PI*2,rad=45+r()*135;art+=line(360+Math.cos(angle)*rad,h*.53+Math.sin(angle)*rad,360+Math.cos(angle)*(rad+30),h*.53+Math.sin(angle)*(rad+30),'#eac68f',2,.8)}}
 if(fight)art=`<g transform="rotate(${scene.seed%2?-4:4} 360 ${h/2}) translate(360 ${h/2}) scale(1.1) translate(-360 ${-h/2})">${art}</g>`+focus(h,r);
 if(!preview&&!clean){art+=wash(id,h,'soft-light',.75)+wash(id,h,'multiply',.14);
  art+=`<rect y="${h*.6}" width="720" height="${h*.4}" fill="url(#${id}bounce)" style="mix-blend-mode:screen" pointer-events="none"/>`}
 if(!clean)art+=`<rect width="720" height="${h}" fill="url(#${id}vignette)" pointer-events="none"/><rect width="720" height="${h}" filter="url(#${id}grain)" opacity=".10" pointer-events="none"/>`;
 if(!preview)art+=sfx(scene.sfx,h)+lettering(scene.text,scene.lettering,h,r,scene.speaker,speakerPoint(scene,h),scene.bubble);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 ${h}" width="720" height="${h}" role="img" aria-label="${E(scene.title||scene.background)}"><defs>${clean?flatLine(id):cel(id,light[2],light[0])}<linearGradient id="${id}grade" x2="0" y2="1"><stop stop-color="${light[0]}"/><stop offset="1" stop-color="${light[1]}"/></linearGradient><linearGradient id="${id}bounce" x2="0" y2="1"><stop stop-color="${light[1]}" stop-opacity="0"/><stop offset="1" stop-color="${light[1]}" stop-opacity=".4"/></linearGradient><linearGradient id="${id}sky" x2=".1" y2="1"><stop stop-color="${era.sky[0]}"/><stop offset="1" stop-color="${era.sky[1]}"/></linearGradient><radialGradient id="${id}fog"><stop stop-color="#eef5ef" stop-opacity=".9"/><stop offset="1" stop-color="#d5e3e0" stop-opacity="0"/></radialGradient><radialGradient id="${id}vignette"><stop offset=".48" stop-color="#101a2a" stop-opacity="0"/><stop offset="1" stop-color="#101a2a" stop-opacity=".25"/></radialGradient><filter id="${id}far" x="-2%" y="-2%" width="104%" height="104%"><feGaussianBlur stdDeviation="1.3"/><feColorMatrix type="saturate" values="1.5"/></filter><filter id="${id}grain" x="0" y="0" width="100%" height="100%"><feTurbulence baseFrequency=".66" numOctaves="3" seed="${(+scene.seed||1)%100}" type="fractalNoise"/><feColorMatrix type="saturate" values="0"/></filter></defs>${art}</svg>`;
}
export function makeActor(preset=0,props={}){return {...CAST[preset%CAST.length],id:'a'+Math.random().toString(36).slice(2),pose:'Stand',x:360,y:410,scale:1.9,shot:'full',facing:'right',weapon:'sheathed',...props}}
export function groupActor(a,count=4){const n=Math.max(2,Math.min(8,count)),faces=distinctFaces(a.name,n);return Array.from({length:n},(_,i)=>({...a,dna:faces[i],id:a.id+'-'+i,groupId:'group-'+a.id,name:a.name+' '+(i+1),face:(a.face%4===1?[1,5]:[0,2,3,4,6,7])[(Math.max(0,[0,2,3,4,6,7].indexOf(a.face))+i)%(a.face%4===1?2:6)],x:360+(i-(count-1)/2)*(510/Math.max(count-1,1)),y:a.y+(i%2)*18,scale:a.scale*Math.min(.8,3/count),tags:[...a.tags,'formation']}))}
export function makeScene(values={}){return {title:'New panel',background:'Mountain pass',era:'ancient',height:740,seed:Date.now()%100000,actors:[],text:'',lettering:'caption',prop:'none',effect:'none',...values}}
export function changeEra(project,era){if(!ERAS[era])throw Error('Unknown era');project.era=era;for(const p of project.pages)for(const s of p.scenes){s.era=era;for(const a of s.actors){a.outfit=ERAS[era].outfit;a.equipment=ERAS[era].weapon} s.technology=ERAS[era].travel;s.architecture=ERAS[era].architecture}return project}
