import{HAIRS,hairArt}from'./cheonmah-hair.js';
import{faceOf,shoeOf,GEAR}from'./cheonmah-identity.js';
// Character tool: anatomy, poses, faces and first-person hands. Used by reader, editor and exports.
const P=(d,fill='none',stroke='#0b0e16',w=1.4,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${Math.round(w*55)/100}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const f=n=>Math.round(n*10)/10;
const okColor=(c,d)=>/^#[a-f\d]{6}$/i.test(c||'')?c:d;
export const mix=(c,to,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-t)+parseInt(to.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');

// Joints: elbow, hand for far (L) and near (R) arm; knee, ankle for far and near leg.
// Feet rest on y=160. The figure faces right; "facing:left" mirrors it.
const pose=(aL,aR,lL,lR,o={})=>({aL,aR,lL,lR,lean:0,hip:0,drop:0,...o});
export const RIG={
 Stand:pose([[-30,0],[-28,34]],[[34,-2],[20,22]],[[-16,104],[-27,160]],[[18,102],[18,160]],{lean:-3}),
 Walk:pose([[-20,2],[-8,34]],[[22,1],[16,34]],[[-18,103],[-38,157]],[[22,100],[29,160]],{lean:4}),
 'Walk step':pose([[-31,0],[-40,30]],[[32,0],[42,27]],[[2,102],[-14,148]],[[12,106],[12,160]],{lean:5}),
 Run:pose([[-40,-8],[-36,-36]],[[34,6],[54,-14]],[[-34,94],[-66,122]],[[34,88],[30,152]],{lean:19}),
 Sprint:pose([[-46,-22],[-68,-8]],[[40,-4],[52,-34]],[[-42,88],[-82,108]],[[44,78],[48,140]],{lean:30,drop:6}),
 Guard:pose([[-18,8],[8,-18]],[[34,6],[42,-26]],[[-34,104],[-48,160]],[[32,100],[42,160]],{drop:12,lean:5}),
 Draw:pose([[-24,14],[-2,30]],[[30,12],[6,34]],[[-34,104],[-50,160]],[[36,98],[44,160]],{drop:16,lean:14}),
 Slash:pose([[-42,-2],[-66,14]],[[38,-30],[72,-46]],[[-40,100],[-66,160]],[[44,94],[48,160]],{drop:18,lean:15}),
 'Sword high':pose([[-4,-58],[10,-84]],[[34,-62],[20,-88]],[[-26,104],[-38,160]],[[28,102],[38,160]],{drop:8,lean:-4}),
 Punch:pose([[-36,6],[-24,-8]],[[50,-20],[88,-26]],[[-36,102],[-58,160]],[[38,98],[42,160]],{drop:14,lean:16}),
 'Palm strike':pose([[-36,10],[-40,34]],[[46,-28],[76,-38]],[[-40,100],[-68,160]],[[40,94],[46,160]],{drop:18,lean:12}),
 Block:pose([[-6,-14],[22,-46]],[[42,-16],[24,-52]],[[-30,104],[-46,160]],[[28,102],[36,160]],{drop:12,lean:-8}),
 'High kick':pose([[-42,-6],[-60,14]],[[26,6],[38,-22]],[[-8,106],[-18,160]],[[52,46],[98,12]],{lean:-22}),
 'Low sweep':pose([[-40,14],[-54,44]],[[34,22],[40,56]],[[-40,104],[-30,158]],[[48,96],[94,154]],{drop:50,lean:18}),
 'Flying kick':pose([[-44,-26],[-68,-34]],[[36,-2],[58,-20]],[[-24,94],[-56,80]],[[46,66],[92,72]],{lean:-10,drop:-14}),
 Jump:pose([[-40,-36],[-50,-66]],[[40,-34],[52,-64]],[[-36,80],[-24,122]],[[34,72],[40,116]],{drop:-22}),
 'Knocked back':pose([[-18,-40],[-6,-68]],[[46,-22],[66,-48]],[[10,96],[42,128]],[[36,88],[76,108]],{lean:-36,drop:6}),
 Stagger:pose([[-30,12],[-26,46]],[[14,14],[2,6]],[[-10,106],[-40,158]],[[30,102],[22,160]],{lean:17,drop:12}),
 Kneel:pose([[-26,28],[-10,58]],[[32,22],[30,56]],[[-24,150],[-62,145]],[[40,106],[38,160]],{drop:52,lean:8}),
 Crouch:pose([[-30,14],[-6,40]],[[34,22],[48,52]],[[-42,124],[-26,160]],[[40,118],[22,160]],{drop:46,lean:22}),
 'Bend down':pose([[-16,18],[-4,52]],[[32,14],[34,52]],[[-6,106],[-22,160]],[[22,104],[14,160]],{drop:12,lean:58}),
 Bow:pose([[-8,2],[22,2]],[[32,-2],[26,-2]],[[-14,106],[-19,160]],[[14,106],[19,160]],{lean:32}),
 'Lunge punch':pose([[-44,-4],[-30,-22]],[[54,-34],[96,-38]],[[-46,96],[-88,150]],[[54,92],[52,160]],{lean:30,drop:16}),
 'Rising kick':pose([[-44,-18],[-70,-4]],[[-4,8],[-34,24]],[[-2,108],[-16,160]],[[54,18],[92,-36]],{lean:-34}),
 'Rising slash':pose([[-40,8],[-62,30]],[[46,-52],[62,-94]],[[-46,100],[-72,158]],[[42,90],[48,160]],{lean:8,drop:14}),
 'Dive strike':pose([[-48,-52],[-72,-70]],[[48,-6],[78,14]],[[-48,62],[-88,60]],[[46,84],[34,128]],{lean:38,drop:-16}),
 Launched:pose([[-44,-44],[-66,-22]],[[30,-58],[58,-72]],[[-6,92],[30,120]],[[46,60],[86,80]],{lean:-52,drop:-8,rot:-24}),
 Lying:pose([[-30,4],[-30,34]],[[30,0],[8,24]],[[-12,104],[-16,160]],[[16,104],[12,160]],{down:true}),
 'Dead sprawl':pose([[-52,-46],[-70,-66]],[[50,6],[66,40]],[[-40,104],[-56,156]],[[30,104],[52,158]],{down:true}),
 'Dead twisted':pose([[-22,-52],[10,-76]],[[38,14],[16,44]],[[-30,92],[6,132]],[[34,110],[64,150]],{down:true,lean:10,rot:14}),
 'Dead curled':pose([[-6,8],[22,26]],[[34,6],[20,34]],[[20,82],[-10,128]],[[44,92],[16,140]],{down:true,lean:26,rot:-12}),
 'Dead reach':pose([[-30,-62],[-34,-96]],[[30,-60],[22,-94]],[[-18,106],[-34,158]],[[22,100],[14,156]],{down:true,rot:6}),
 'Dead folded':pose([[-40,4],[-58,30]],[[42,-28],[70,-40]],[[-14,104],[-18,158]],[[46,82],[20,122]],{down:true,rot:-8}),
 'Dead slumped':pose([[-34,16],[-38,60]],[[34,18],[30,62]],[[10,146],[62,160]],[[34,140],[92,158]],{drop:60,lean:-14,slump:true}),
 Sit:pose([[-36,6],[-7,40]],[[36,6],[7,40]],[[-66,144],[18,154]],[[66,144],[-18,157]],{drop:64,lotus:true}),
 'Arms crossed':pose([[-27,10],[14,2]],[[27,14],[-14,8]],[[-19,104],[-30,160]],[[17,103],[20,160]],{lean:-5}),
 'Look back':pose([[-24,4],[-22,38]],[[28,2],[34,34]],[[-18,104],[-28,158]],[[16,104],[22,160]],{lean:-3})
};
export const POSES=Object.keys(RIG);
export const EXPRESSIONS=['calm','angry','grit','shout','smirk','shocked','tired','tears','closed'];

function shape(a,b,wa,wb){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
 const pt=(p,w,s)=>`${f(p[0]+nx*w/2*s)} ${f(p[1]+ny*w/2*s)}`,mid=[a[0]+dx*.45,a[1]+dy*.45],mw=(wa+wb)/2*1.1;
 return `M${pt(a,wa,1)}Q${pt(mid,mw,1)} ${pt(b,wb,1)}L${pt(b,wb,-1)}Q${pt(mid,mw,-1)} ${pt(a,wa,-1)}Z`}
function limb(points,widths,fill,line){
 const parts=[];for(let i=0;i<points.length-1;i++)parts.push(shape(points[i],points[i+1],widths[i],widths[i+1]));
 const dots=(stroke)=>points.map((p,i)=>stroke&&!i?'':`<circle cx="${p[0]}" cy="${p[1]}" r="${f(widths[i]/2*.96)}" fill="${stroke?line:fill}"${stroke?` stroke="${line}" stroke-width="2"`:''}/>`).join('');
 const root=(a,b,wa,wb)=>{const d=shape(a,b,wa,wb),m=d.match(/^M(.+?)Q(.+?) (\S+ \S+)L(\S+ \S+)Q(\S+ \S+) (.+)Z$/);return m?`M${m[2]} ${m[3]}M${m[4]}Q${m[5]} ${m[6]}`:d};
 let out=parts.map((d,i)=>i?P(d,line,line,2):P(root(points[0],points[1],widths[0],widths[1]),'none',line,2)).join('')+dots(true)+parts.map(d=>P(d,fill,'none',0)).join('')+dots(false);
 const [a,b]=points.slice(-2);out+=P(shape(a,b,widths.at(-2)*.35,widths.at(-1)*.35),'#05070d','none',0,'opacity=".1"');
 return out}
function hand(p,prev,skin,open){const hang=!open&&Math.abs(Math.atan2(p[1]-prev[1],p[0]-prev[0])-Math.PI/2)<1;const ang=Math.atan2(p[1]-prev[1],p[0]-prev[0])*180/Math.PI;
 let s=`<g transform="translate(${p[0]} ${p[1]}) rotate(${f(ang)})${hang?' scale(1 -1)':''}">`;
 if(open){s+=P('M-3 -7L6 -9 12 -10 19 -9 13 -6 22 -5 22 -2 14 -2 23 0 22 3 13 2 20 5 18 7 8 7 -3 6Z',skin,'#241a1c',1.1)+P('M1 -6q3 -8 9 -9q1 3 -3 5l-1 4',skin,'#241a1c',1)}
 else{s+=P('M-3 -7L6 -8 12 -6 13 5 8 8 -3 6Z',skin,'#241a1c',1.2)+P('M7 -7l1 13M10 -6l1 10M-1 -3q6 1 5 7','none','#5a3a36',.8)}
 return s+'</g>'}
// The foot turns with the shin: flat when planted, pointed in the air, toes tucked under when kneeling.
export function footAngle(k,a){const shin=Math.atan2(a[1]-k[1],a[0]-k[0])*180/Math.PI;
 if(k[1]>=138&&a[1]>=136&&a[0]<k[0]-10)return{angle:68,flip:false};
 if(a[1]>=148)return{angle:0,flip:false};
 const raw=shin-90+40;return{angle:((raw+540)%360)-180,flip:false}}
// Footwear designs. Side profile: ankle at (0,0), heel behind, toe ahead, sole at y=8. Front: toe toward the viewer.
function footDesign(kind,color,trim,skin,front){const ink='#06080e',straw='#b99556';
 if(front){const base=d=>P(d,kind==='sandal'||kind==='bare'?skin:color,ink,1.6);
  let s=base('M-8 -8Q0 -11 8 -8L11 1Q15 5 13 8Q0 12 -13 8Q-15 5 -11 1Z');
  if(kind==='bare')s+=P('M-7 6v3M-3 7v3M1 7v3M5 6v3','none','#6a3a34',.9);
  else if(kind==='sandal')s+=P('M-13 8Q0 12 13 8L12 12Q0 15 -12 12Z',straw,ink,1.2)+P('M-9 0L0 7 9 0M0 7v3','none','#5a3a20',1.6);
  else{s+=P('M-13 8Q0 12 13 8L12 11Q0 15 -12 11Z',kind==='cloth'?'#d8d0bc':'#0b0c12',ink,1)+P('M-6 -2Q0 5 6 -2M0 2v6','none',trim,1.2);if(kind==='greave')s+=P('M-9 -30Q0 -35 9 -30L8 -8Q0 -4 -8 -8Z','#5b616c',ink,1.4)+P('M0 -32V-6','none','#aab2bf',1)}
  return s}
 if(kind==='bare')return P('M-6 -12L6 -12L8 -2Q17 0 22 3Q25 6 21 8L-4 8Q-10 6 -7 -1Z',skin,ink,1.4)+P('M16 3l1 5M20 4v4M-2 1q4 2 3 6','none','#6a3a34',.8);
 if(kind==='sandal')return P('M-6 -12L6 -12L8 -2Q17 0 22 3L21 7L-6 7Q-9 2 -7 -2Z',skin,ink,1.3)+P('M-10 7L24 6Q26 10 22 11L-9 11Z',straw,ink,1.3)+P('M-5 -3L9 7M7 -1L2 7M-6 -9h12','none','#5a3a20',1.8);
 if(kind==='cloth')return P('M-7 -10Q0 -13 7 -10L8 -3Q14 -3 20 1Q27 1 25 7L-7 7Q-11 1 -7 -4Z',color,ink,1.5)+P('M-8 7L25 7Q24 11 19 11L-7 11Z','#d8d0bc',ink,1.1)+P('M-5 -6Q3 -2 10 -2M-7 -12l14 4M7 -14l-14 5M-7 -19l14 4','none',trim,1.4);
 let s=P('M-7 -22Q0 -25 7 -22L8 -6Q13 -2 19 0Q25 2 24 7L-8 7Q-11 0 -8 -8Z',color,ink,1.6)+P('M-9 7H25L23 11H5L3 9H-1L-2 12H-9Z','#0b0c12',ink,1)+P('M-7 -17Q0 -15 7 -18M8 -6Q4 0 8 7M12 -1q3 2 3 6','none',trim,1.3);
 if(kind==='greave')s+=P('M-5 -34Q3 -38 10 -33L9 -10Q2 -6 -3 -10Z','#5b616c',ink,1.4)+P('M3 -35V-9M-4 -26H9M-4 -17H9','none','#aab2bf',1);
 return s}
function boot(k,a,kind,color,trim,skin,front){const {angle}=footAngle(k,a),flat=front&&angle===0&&a[1]>=148;
 return `<g data-foot="${kind}" transform="translate(${a[0]} ${a[1]-(flat?0:1)}) rotate(${f(angle)})">`+footDesign(kind,color,trim,skin,flat)+'</g>'}

// Cross-legged seat: knees rest wide on the floor, shins cross in front, one bare sole turned up on each thigh.
function lotusLegs(cloth,trim,line,skin,boots){const dark=mix(cloth,'#000000',.22),foot=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s} 1) rotate(-10)">`+P('M-14 -3Q-6 -9 6 -7Q16 -5 17 0Q14 6 2 6Q-10 7 -14 -3Z',boots,'#06080e',1.4)+P('M-9 -1Q0 2 11 -1','none',trim,1.2)+'</g>';
 return P('M-20 98Q-50 112 -74 136Q-86 156 -62 164Q-30 168 0 162Q30 168 62 164Q86 156 74 136Q50 112 20 98Z',dark,line,1.6)
 +P('M62 164Q30 166 -30 150Q-38 140 -24 136Q20 140 70 138Q84 154 62 164Z',dark,line,1.6)
 +P('M-62 164Q-30 166 30 150Q38 140 24 136Q-20 140 -70 138Q-84 154 -62 164Z',cloth,line,1.6)
 +foot(25,144,1)+foot(-25,147,-1)
 +P('M-18 102Q-28 122 -58 146M18 102Q28 122 58 146M-6 110Q-2 128 -12 138M8 112Q6 128 14 136','none','#05070d',1.2,'opacity=".6"')
 +P('M-74 137Q-52 133 -28 146M74 137Q52 133 28 146','none',trim,1.8)}

// Tapered hair lock: root, curve control, tip.
const lock=(x,y,cx,cy,tx,ty,w,fill,line='#05070d')=>P(`M${f(x-w)} ${f(y)}Q${f(cx-w*.7)} ${f(cy)} ${f(tx)} ${f(ty)}Q${f(cx+w*.7)} ${f(cy+2)} ${f(x+w)} ${f(y)}Z`,fill,line,.7);
const strand=(x,y,cx,cy,tx,ty,color,w=.55,o=.85)=>P(`M${x} ${y}Q${cx} ${cy} ${tx} ${ty}`,'none',color,w,`opacity="${o}"`);

// Overlapping hair pieces share one outline: lines where locks meet or start are erased.
const merge=(pieces,line='#05070d',w=2.4)=>{const re=/<path d="([^"]+)" fill="([^"]+)"/g,list=[...pieces.matchAll(re)];
 return list.map(m=>`<path d="${m[1]}" fill="${line}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round"/>`).join('')+list.map(m=>`<path d="${m[1]}" fill="${m[2]}" stroke="none"/>`).join('')};

// Each character type has its own skull, eyes, brows and hairline.
const SHAPES={
 child:{w:1.06,jaw:16,jy:10,chin:20,cw:6,eye:1.35,tilt:0,brow:.5},
 hero:{w:1,jaw:14.5,jy:14,chin:24.5,cw:3.5,eye:1,tilt:0,brow:.8},
 elder:{w:1,jaw:18,jy:13,chin:24,cw:5,eye:.75,tilt:1,brow:1},
 female:{w:.98,jaw:13.5,jy:13,chin:23,cw:3,eye:1.22,tilt:-1,brow:.45},
 brute:{w:1.16,jaw:22,jy:15,chin:25,cw:10,eye:.72,tilt:-2,brow:1.7},
 lord:{w:.9,jaw:13,jy:10,chin:27,cw:2,eye:.6,tilt:-3.5,brow:.7},
 soldierA:{w:1.08,jaw:20,jy:12,chin:22,cw:7,eye:1.1,tilt:1,brow:1.3},
 soldierB:{w:.92,jaw:15,jy:9,chin:25,cw:3,eye:.9,tilt:2,brow:.8},
 soldierC:{w:1.14,jaw:21,jy:15,chin:24,cw:9,eye:.8,tilt:-1,brow:1.5}
};
const shapeOf=a=>a.age==='child'?SHAPES.child:SHAPES[a.shape]||(a.shape==='soldier'?SHAPES[['soldierA','soldierB','soldierC'][a.face%3]]:SHAPES.hero);
// The character's own skull: type shape bent by personal measurements.
const skull=a=>{const K=shapeOf(a),d=faceOf(a),kid=a.age==='child';return{...K,w:K.w*d.w,jaw:K.jaw*(kid?1:d.jaw),chin:K.chin*(kid?1:d.chin),tilt:K.tilt+d.tilt,brow:K.brow*d.brow}};
const skinOf=a=>{const base=okColor(a.skin,'#d2a88e'),t=faceOf(a).skin,live=mix(base,t>0?'#5a3320':'#f8e4d8',Math.abs(t));return a.dead?mix(live,'#7d8896',.45):live};
// A dead face: slack jaw, eyes shut or rolled up blank, blood from the mouth.
function deadFace(a,x,mouthY){let s='';for(const i of x)if(a.dead.eyes==='blank')s+=P(`M${i-5.5} 0Q${i} -5 ${i+5.5} -1Q${i} 2.5 ${i-5.5} 0Z`,'#c9ced2','#3a2a30',1.2)+`<circle cx="${i+1}" cy="-2.6" r="1.5" fill="#5f6670"/>`+P(`M${i-6} 4q6 3 12 0`,'none','#5a4a66',1);
  else s+=P(`M${i-5.5} -1Q${i} 2.5 ${i+5.5} -1M${i-3} 1.2l-1 3M${i+2} 1.4l1 3`,'none','#17101a',1.6)+P(`M${i-5} 5q5 2 10 0`,'none','#5a4a66',1);
 return s+P(`M-4 ${mouthY}Q0 ${mouthY-2.5} 4 ${mouthY}Q3 ${mouthY+5} 0 ${mouthY+5}Q-3 ${mouthY+5} -4 ${mouthY}Z`,'#2a0a0e','#1a0608',1)+P(`M2 ${mouthY+3}q3 5 1 13q-1 4 1 6q-5 -2 -4 -7Z`,'#7d0d14','none',0)}
const hasScar=(a,k)=>(a.scars||faceOf(a).scars||[]).includes(k);
// Permanent scars. `side` keeps a scar on the same side of the face when the body is mirrored.
function faceScars(a,side,gap){let s='';const line=(d,st)=>P(d,'none','#b4554c',1.7)+P(st,'none','#8c3a36',.8),x=9*gap*side;
 if(hasScar(a,'brow'))s+=line(`M${f(x+side*1)} -16L${f(x+side*5)} -2`,`M${f(x)} -11l5 -2M${f(x+side*2)} -6l5 -2`);
 if(hasScar(a,'eye'))s+=line(`M${f(x-side*3)} -16L${f(x+side*3)} 14`,`M${f(x-5)} -8l9 -2M${f(x-3)} 6l9 -2M${f(x-2)} 11l8 -2`);
 if(hasScar(a,'cheek'))s+=line(`M${f(-side*7)} 6L${f(-side*18)} 13`,`M${f(-side*10)} 5l-1 5M${f(-side*14)} 8l-1 5`);
 if(hasScar(a,'lip'))s+=line('M3 11L7 20','M3 15l5 -2');
 if(hasScar(a,'nose'))s+=line('M-8 2Q0 -1 8 4','M-3 -1l-1 5M3 -1l-1 5');
 return s}
const shineBand=c=>P('M-19 -23Q-9 -33 2 -33Q13 -33 20 -23','none',c,2.4,'opacity=".42"')+P('M-14 -32Q-20 -22 -21 -10M12 -33Q20 -24 21 -12','none',c,.8,'opacity=".55"');
const topKnot=hair=>P('M-9 -38C-15 -50 -4 -57 5 -54C15 -51 14 -43 9 -38Z',hair,'#05070d',1)+P('M3 -53C22 -60 30 -44 27 -30C24 -40 18 -46 9 -46Z',hair,'#05070d',.9)+P('M-8 -42q8 -4 16 0l-1 6q-7 -3 -14 0Z','#8d2f2c','#14070a',1);
// Head is drawn around (0,0): crown at -30, chin at 28.
export function head(a,r,{back=false}={}){
 const D=faceOf(a),sold=a.shape==='soldier',skin=skinOf(a),hair=sold?D.hairColor:okColor(a.hair,'#161a28'),elder=a.shape==='elder';
 const ex=a.eyesShut?'closed':EXPRESSIONS.includes(a.expression)?a.expression:'calm';
 const K=skull(a),fem=a.shape==='female',brute=a.shape==='brute',lord=a.shape==='lord';
 const rim=elder?'#ffffff':'#6f93c9',shade=mix(skin,'#4a2430',.45),styled=HAIRS[a.hairStyle]?hairArt(a.hairStyle,back?'back':'front',hair,rim):null,long=!styled&&a.hairStyle!=='short';
 let s=styled?styled.behind:'';
 // hair mass behind the head
 if(fem&&!back)s+=P('M-20 -24C-36 -6 -29 20 -34 40C-37 54 -43 62 -50 66C-38 69 -29 64 -24 55C-22 63 -18 68 -11 71C-16 54 -12 32 -12 8L12 8C12 32 16 54 11 71C18 68 22 63 24 55C29 64 38 69 50 66C43 62 37 54 34 40C29 20 36 -6 20 -24Z',hair,'#05070d',1.1)+P('M-27 4C-22 24 -30 44 -36 58M-19 14C-16 34 -22 48 -17 62M27 4C22 24 30 44 36 58M19 14C16 34 22 48 17 62','none',rim,.8,'opacity=".4"');
 else if(long&&!sold&&!brute&&!back&&!fem)s+=P(elder?'M-22 -18C-32 2 -24 26 -32 52C-22 50 -18 44 -16 36C-14 46 -10 50 -6 52L-10 8L10 8L6 52C10 50 14 46 16 36C18 44 22 50 32 52C24 26 32 2 22 -18Z':'M-22 -18C-31 0 -23 16 -31 30C-24 30 -20 28 -18 24C-18 32 -15 36 -10 39L-11 8L11 8L10 39C15 36 18 32 18 24C20 28 24 30 31 30C23 16 31 0 22 -18Z',hair,'#05070d',1.1)+P('M-23 0C-20 12 -23 20 -27 27M23 0C20 12 23 20 27 27','none',rim,.8,'opacity=".4"');

 const kid=a.age==='child'||a.shape==='child',soft=fem||kid;
 if(!back&&!styled&&a.hairStyle==='tied'&&!sold&&!brute)s+=topKnot(hair);
 if(back&&styled){return s+P('M-19 -8Q-20 -28 0 -28Q20 -28 19 -8Q19 14 10 20L-10 20Q-19 14 -19 -8ZM-19 -4q-8 -4 -6 6q2 7 7 5M19 -4q8 -4 6 6q-2 7 -7 5',skin,'#241a1c',1.2)+styled.front}
 if(back){const low=fem?60:long?36:14;s+=P(long?`M-23 -8C-27 -40 27 -40 23 -8C25 12 22 ${low-22} 30 ${low}Q20 ${low-2} 14 ${low-10}Q14 ${low+2} 4 ${low+8}Q2 ${low-6} -4 ${low-8}Q-8 ${low+2} -18 ${low+4}Q-14 ${low-6} -16 ${low-12}Q-22 ${low} -30 ${low}C-22 ${low-22} -25 12 -23 -8Z`:'M-22 -6C-27 -40 27 -40 22 -6Q20 12 8 16Q0 12 -8 16Q-20 12 -22 -6Z',hair,'#05070d',1.2)+P(`M-8 -32C-18 -14 -14 8 -16 ${low-14}M8 -32C18 -14 14 8 16 ${low-14}M0 -30C3 -8 -3 14 1 ${low-8}`,'none',rim,.9,'opacity=".5"')+P('M-17 -22Q0 -32 17 -22','none',rim,2.2,'opacity=".4"');if(a.hairStyle==='tied')s+=topKnot(hair);return s}
 // face: a smooth oval that closes in a soft chin; ears stay small and close
 const chin=K.chin,jaw=K.jaw,cw=K.cw;
 if(!fem)s+=P('M-18.5 -3q-5 -3 -4.5 4q1 7 5.5 6M18.5 -3q5 -3 4.5 4q-1 7 -5.5 6',skin,'#5a3436',.9);
 s+=P(`M-19 -12C-19 -36 19 -36 19 -12C19.5 0 18.5 ${K.jy-5} ${jaw} ${K.jy}Q${cw+4} ${chin} 0 ${chin}Q${-cw-4} ${chin} ${-jaw} ${K.jy}C-18.5 ${K.jy-5} -19.5 0 -19 -12Z`,skin,'#3a2226',1);
 s+=P(`M-19 -12C-12 -6 -6 -10 0 -12C6 -8 13 -7 19 -12L18 -26 -18 -26Z`,shade,'none',0,'opacity=".22"')+P(`M18.6 -6C19 4 17 ${K.jy-4} ${jaw} ${K.jy}Q${cw+4} ${chin} 1 ${chin}Q11 ${K.jy} 13.5 5Z`,shade,'none',0,'opacity=".16"');
 const angry=ex==='angry'||ex==='grit'||ex==='shout',wide=ex==='shocked',shut=ex==='closed',heavy=ex==='tired'||ex==='tears'||ex==='smirk'||elder;
 const open=(fem?7.4:kid?8.4:lord?4:brute?4.4:elder?4.6:5.8)*(wide?1.3:angry?.82:heavy?.68:1)*D.eye,iris=elder?'#c0392f':a.eyes||'#5b3524';
 for(const i of [-1,1]){const x=f(i*9*D.gap),y=-1,ew=Math.min(1.12,Math.max(.86,D.eye)),inner=f(x-i*5.4*ew),outer=f(x+i*6*ew),top=f(y-open*.62),bot=f(y+open*.42),tilt=f(-i*K.tilt*2);
  const by=y-open*.62-(fem?5:4),bi=f(by+(angry?3.6:ex==='tears'||ex==='tired'?-2.4:wide?-2:.8)),bo=f(by+(angry?-2.2:ex==='tears'?1.6:wide?-2:.2));
  s+=P(`M${f(x-i*6)} ${bi}Q${x} ${f(by-2)} ${f(x+i*7.5)} ${f(+bo+.6)}Q${x} ${f(by-2+(soft?.9*D.brow:K.brow*1.9))} ${f(x-i*6)} ${f(+bi+(soft?D.brow:K.brow*1.8))}Z`,elder?'#e9e9ee':mix(hair,'#000000',.2),'none',0,soft?'opacity=".85"':'');
  if(a.dead)continue;
  s+=`<g transform="rotate(${tilt} ${x} ${y})">`;
  if(shut){s+=P(`M${inner} ${y}Q${x} ${f(y+3.4)} ${outer} ${f(y-.6)}`,'none','#120c14',1.9)+'</g>';continue}
  s+=P(`M${inner} ${f(y+.6)}Q${x} ${top} ${outer} ${f(y-1.2)}Q${f(x+i*3.6)} ${bot} ${x} ${bot}Q${f(x-i*3.8)} ${bot} ${inner} ${f(y+.6)}Z`,'#fbf7f2','none',0);
  const rx=f(Math.min(3.4,open*.44)*(wide?.75:1)),ry=f(Math.min(3.7,open*.47)*(wide?.75:1)),cy=f(y-open*.04);
  s+=`<ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${iris}"/><ellipse cx="${x}" cy="${f(+cy-.5)}" rx="${f(rx*.55)}" ry="${f(ry*.6)}" fill="#0c0708"/><ellipse cx="${x}" cy="${f(+cy+ry*.55)}" rx="${f(rx*.62)}" ry="${f(ry*.28)}" fill="${elder?'#ff9c80':'#c98a55'}" opacity=".75"/><circle cx="${f(x-1.2)}" cy="${f(+cy-ry*.38)}" r="${f(rx*.34)}" fill="#fff"/><circle cx="${f(x+1.2)}" cy="${f(+cy+ry*.3)}" r="${f(rx*.16)}" fill="#fff"/>`;
  s+=P(`M${inner} ${f(y+.6)}Q${x} ${f(y-open*.72)} ${outer} ${f(y-1.2)}L${f(x+i*(fem?8.6:7.2))} ${f(y-(fem?3.2:2.2))}L${f(x+i*5.4)} ${f(y-.2)}Q${x} ${f(y-open*.45)} ${inner} ${f(y+.6)}Z`,'#150d12','#150d12',fem?.8:.6);
  s+=strand(f(x-i*2),f(+bot+.3),x,f(+bot+1),f(x+i*4.6),f(y+open*.22),'#5a3030',.6,.7)+(soft?strand(f(x-i*3),f(y-open*.72-1),x,f(y-open*.72-2.2),f(x+i*4),f(y-open*.6-1),'#7a4a48',.55,.6):'');
  s+='</g>';
  if(ex==='tears')s+=P(`M${f(x+i*3)} 3q${i*1.6} 7 0 13q${-i*.4} 4 ${i*1.2} 6`,'none','#dff2ff',1.7,'opacity=".9"')+`<circle cx="${f(x+i*4)}" cy="23" r="1.7" fill="#e8f6ff"/>`;
 }
 s+=`<g transform="translate(0 6) scale(${D.nose}) translate(0 -6)">`+(soft?P('M1.2 7.2q1.2 1.5 -1.2 2.2','none','#9a5a54',1):P('M1.6 1L3.2 8.6Q2 10.4 -.4 9.8','none','#8a4e4c',1)+(D.nose>1.12?P('M-3.4 9.6q1.6 1.8 3.4 .6q1.8 1.2 3.4 -.6','none','#8a4e4c',.8):''))+'</g>';
 s+=`<g transform="translate(0 15.5) scale(${D.mouth} 1) translate(0 -15.5)">`;
 const m=a.dead?'dead':ex==='tears'?'grit':ex;
 if(m==='dead')s+=deadFace(a,[f(-9*D.gap),f(9*D.gap)],15);
 else if(m==='shout')s+=P('M-4.5 13.6Q0 12.6 4.5 13.6Q3.5 19.4 0 19.6Q-3.5 19.4 -4.5 13.6Z','#4a1a1e','#2a1015',.9)+P('M-3.6 13.9Q0 13.2 3.6 13.9L3 15.2H-3Z','#f6f1e8','none',0);
 else if(m==='grit')s+=P('M-5 14.4Q0 13.4 5 14.4L3.8 17Q0 18 -3.8 17Z','#f3eee3','#2a1015',.9);
 else if(m==='shocked')s+=P('M-1.8 15q1.8 -1.8 3.6 0q0 3.4 -1.8 3.4t-1.8 -3.4Z','#4a1a1e','#2a1015',.9);
 else{const curve=m==='smirk'?'M-4.5 15.8Q1 16.8 5.5 13.6':m==='angry'?'M-4.5 16.6Q0 14 4.5 16.6':'M-4.4 15Q0 16.6 4.4 15';
  if(soft)s+=P('M-4.4 15Q-2 13.6 0 14.6Q2 13.6 4.4 15Q2.4 18.8 0 18.8Q-2.4 18.8 -4.4 15Z',fem?'#d4636f':'#c97f78','none',0,'opacity=".85"')+P('M-1.8 17q1.8 .8 3.6 0','none','#ffd9d6',.9,'opacity=".8"');
  s+=P(curve,'none','#6a2630',1.1)+strand(-1.6,20,0,20.6,1.6,20,'#9a5a54',.6,.6)}
 s+='</g>';
 const grown=!soft&&!elder&&!brute;
 if(grown&&D.beard==='stubble')for(let i=0;i<60;i++){const u=-1+2*r(),y=11+r()*(chin-12);s+=`<circle cx="${f(u*jaw*(1-(y-11)/(chin*1.3)))}" cy="${f(y)}" r=".5" fill="#2a1a1c" opacity=".55"/>`}
 if(grown&&(D.beard==='moustache'||D.beard==='goatee'||D.beard==='full'))s+=P('M0 11.4Q-5 10.6 -10 15.6Q-4 13.4 0 13.6Q4 13.4 10 15.6Q5 10.6 0 11.4Z',hair,'#05070d',.6);
 if(grown&&D.beard==='goatee')s+=P(`M-4.5 20Q0 18.6 4.5 20L2 ${f(chin+7)}L0 ${f(chin+9)}L-2 ${f(chin+7)}Z`,hair,'#05070d',.7);
 if(grown&&D.beard==='full')s+=P(`M${-jaw} ${K.jy-4}Q${-cw-2} 24 -6 18Q0 21.5 6 18Q${cw+2} 24 ${jaw} ${K.jy-4}Q${jaw-2} ${f(chin+4)} 4 ${f(chin+7)}L0 ${f(chin+5)} -4 ${f(chin+7)}Q${2-jaw} ${f(chin+4)} ${-jaw} ${K.jy-4}Z`,hair,'#05070d',.9);
 if(D.mole){const[mx,my]=[[-11,8],[11,7],[6,19],[-13,-6]][D.mole-1];s+=`<circle cx="${mx}" cy="${my}" r="1.1" fill="#4a241e"/>`}
 if(D.freckles)for(let i=0;i<14;i++)s+=`<circle cx="${f((i%2?1:-1)*(5+r()*9))}" cy="${f(4+r()*6)}" r=".65" fill="#8a4a30" opacity=".7"/>`;
 if(soft||a.shape==='hero')s+=`<ellipse cx="-11.5" cy="8" rx="4.6" ry="2.4" fill="#e8717c" opacity="${soft?.26:.1}"/><ellipse cx="11.5" cy="8" rx="4.6" ry="2.4" fill="#e8717c" opacity="${soft?.26:.1}"/>`;
 if(brute)for(let i=0;i<4;i++)s+=strand(-16+i*1.6,4+i*.5,-15+i*1.6,6+i*.5,-14+i*1.6,8+i*.5,'#5a3436',.45,.65);
 if(elder){for(let i=0;i<2;i++)s+=strand(-8,-19+i*3,1,-20+i*3,10,-19+i*3,'#7a5650',.5,.6);
  s+=P(`M1 11Q-5 10 -10 16Q-12 20 -13 23Q-8 15 1 13.5Q10 15 15 23Q14 20 12 16Q7 10 1 11Z`,hair,'#8a8c96',.7)+P(`M-6 ${chin-3}Q1 ${chin-1} 8 ${chin-3}Q6 ${chin+10} 1 ${chin+18}Q-4 ${chin+10} -6 ${chin-3}Z`,hair,'#8a8c96',.9)}
 s+=faceScars(a,a.facing==='left'?-1:1,D.gap);
 if(a.wounded){s+=P('M-20 -14q6 2 7 9q-2 7 1 14q-7 -4 -8 -12Z','#7d1216','none',0,'opacity=".75"')+P('M9 6q5 2 5 7l-5 -1Z','#8d161a','none',0,'opacity=".8"')+P('M-11 -14q2 10 -1 16q-1 6 1 10','none','#8d161a',1.5);for(let i=0;i<20;i++)s+=`<circle cx="${f(-16+r()*32)}" cy="${f(-6+r()*28)}" r="${f(.3+r()*.9)}" fill="#7d1216" opacity=".8"/>`}
 // front hair: swept spikes over the forehead
 if(styled)return s+styled.front;
 if(elder){s+=P('M-22 12Q-30 -34 0 -37Q30 -34 22 12Q21 -8 15 -19Q7 -27 0 -25Q-7 -27 -15 -19Q-21 -8 -22 12Z',hair,'#6c6e7a',1.1)+P('M-22 -4Q-29 24 -27 46Q-21 34 -17 14L-19 -2ZM22 -4Q29 24 27 46Q21 34 17 14L19 -2Z',hair,'#6c6e7a',1)+P('M-7 -37Q-6 -49 2 -48Q11 -46 7 -36Z',hair,'#6c6e7a',1)+P('M0 -34Q-14 -30 -19 -12M1 -34Q15 -30 19 -12','none','#a9abb6',.8)}
 else if(fem){s+=P('M-22 7C-31 -26 -18 -41 1 -41C22 -41 31 -24 23 7C22 -6 18 -15 12 -21C10 -12 3 -7 -8 -4C-3 -10 0 -17 1 -26C-5 -17 -11 -12 -18 -9C-20 -4 -21 1 -22 7Z',hair,'#05070d',1)+P('M-19 -16C-27 0 -20 20 -25 38Q-27 47 -34 51C-27 51 -21 47 -20 38C-18 24 -24 10 -17 -6ZM20 -16C28 0 21 20 26 38Q28 47 35 51C28 51 22 47 21 38C19 24 25 10 18 -6Z',hair,'#05070d',.9)+shineBand(rim);s+='<g transform="translate(17 -27)">'+[0,72,144,216,288].map(d=>`<ellipse cx="0" cy="-4" rx="2.8" ry="4.2" fill="#f7b8c8" stroke="#7a3048" stroke-width=".5" transform="rotate(${d})"/>`).join('')+'<circle r="2" fill="#ffd56a"/></g>'}
 else if(kid){s+=P('M-22 8C-30 -28 -16 -40 1 -40C22 -40 30 -26 22 8C20 -2 18 -8 15 -12C14 -8 12 -6 8 -5C8 -9 7 -12 5 -15C2 -9 -3 -6 -9 -5C-8 -8 -8 -11 -9 -14C-12 -9 -15 -7 -18 -6C-20 -3 -21 2 -22 8Z',hair,'#05070d',1)+shineBand(rim)}
 else if(brute){s+=P('M-21 -9Q-24 -34 0 -34Q24 -34 22 -9L19 -21L11 -25L0 -23L-11 -25L-19 -20Z',hair,'#05070d',1.2);for(let i=0;i<40;i++){const x=-16+r()*32,y=-29+r()*6;s+=strand(f(x),f(y),f(x+1),f(y-2),f(x+2),f(y-3),'#55505c',.7)}for(let i=0;i<70;i++){const x=-16+r()*34,y=17+r()*10;s+=`<circle cx="${f(x)}" cy="${f(y)}" r=".55" fill="#2a1a1c" opacity=".6"/>`}}
 else if(lord){s+=P('M-21 -6Q-27 -40 1 -40Q28 -40 23 -6L19 -24L8 -28L1 -19L-6 -28L-18 -23Z',hair,'#05070d',1.2);for(let i=0;i<9;i++)s+=strand(-16+i*4,-27,-14+i*3.6,-37,-6+i*2.4,-40,'#7b7890',.7,.8);s+=P('M-8 -40h18l-3 -11 -6 5 -6 -5Z','#d2a64f','#1a1205',1.2)+P('M-9 12Q1 9 11 12L15 24L11 14Q1 13 -7 14L-11 24Z',hair,'none',0)+P(`M-3 ${chin-5}Q1 ${chin-7} 5 ${chin-5}L1 ${chin+9}Z`,hair,'#05070d',.8)}
 else if(sold){const band=['#8f2e2c','#5b6b3a','#3d4f74'][a.face%3],gear=GEAR[D.gear],cap=P('M-22 -6Q-28 -38 1 -38Q29 -38 23 -6L19 -19Q1 -24 -17 -19Z',hair,'#05070d',1.1);
  if(gear==='bald'){s+=P('M-19.4 -10C-22 -38 22 -38 19.4 -10Q16 -25 0 -26Q-16 -25 -19.4 -10Z',mix(skin,hair,.3),'#3a2226',.9)+P('M-9 -29q8 -4 15 0','none','#fff',1.2,'opacity=".35"')}
  else{s+=cap;
   if(gear==='band')s+=P('M-22 -20Q0 -30 23 -20L22 -12Q0 -21 -21 -12Z',band,'#0b0508',1.1)+P('M21 -17l14 6 -4 3 7 9 -13 -8Z',band,'#0b0508',.8);
   else if(gear==='fringe'){for(let i=0;i<7;i++)s+=lock(-15+i*5,-26,-17+i*5.6,-16,-14+i*5+(r()-.5)*4,-7-r()*5,3.4,hair)}
   else if(gear==='helmet')s+=P('M-27 -16Q0 -54 28 -16Q0 -27 -27 -16Z','#4b4f58','#08090d',1.4)+P('M0 -40v-8',band,band,3)+P('M-27 -16q-2 16 3 26l5 -4q-3 -10 -1 -20ZM28 -16q2 16 -3 26l-5 -4q3 -10 1 -20Z','#3a3e46','#08090d',1);
   else if(gear==='straw')s+=P('M-42 -15Q0 -62 43 -15Q0 -30 -42 -15Z','#a88a4e','#241a0c',1.3)+P('M-30 -21L0 -44 30 -21M-14 -25L0 -44 14 -25M0 -44V-29','none','#6a5228',.9);
   else s+=topKnot(hair)+P('M-20 -18Q0 -34 21 -18L19 -14Q0 -28 -18 -14Z',hair,'#05070d',.9)}}
 else{s+=P('M-22 5C-30 -28 -17 -43 2 -43C23 -43 31 -28 23 5C21 -5 19 -11 15 -15C16 -8 15 -3 12 2C11 -7 8 -13 3 -18C3 -9 0 -3 -7 2C-6 -6 -6 -11 -8 -17C-10 -10 -14 -5 -19 -2C-21 0 -22 2 -22 5Z',hair,'#05070d',1)+P('M-18 -18C-25 -4 -21 8 -25 20C-18 16 -17 8 -17 -4ZM19 -18C26 -4 22 8 26 20C19 16 18 8 18 -4Z',hair,'#05070d',.8)+shineBand(rim)}
 return s}

// Head in profile, turned the way the body faces (to the right; the figure mirrors it for left).
export function sideHead(a,r){const D=faceOf(a),skin=skinOf(a),hair=a.shape==='soldier'?D.hairColor:okColor(a.hair,'#161a28'),elder=a.shape==='elder',K=skull(a),fem=a.shape==='female',brute=a.shape==='brute',styled=HAIRS[a.hairStyle]?hairArt(a.hairStyle,'side',hair,elder?'#ffffff':'#6f93c9'):null,long=!styled&&a.hairStyle!=='short'&&!brute;
 const ex=a.eyesShut?'closed':EXPRESSIONS.includes(a.expression)?a.expression:'calm',mad=['angry','grit','shout'].includes(ex),wide=ex==='shocked',shut=ex==='closed',heavy=ex==='tired'||ex==='tears'||ex==='smirk'||elder;
 let s=styled?styled.behind:'';if(long){let m=P('M-4 -30Q-30 -26 -26 12L-8 10Z',hair);for(let i=0;i<7;i++)m+=lock(-16,-16,-34-r()*8,4+i*3,-34-r()*18+i*2,(fem?40:20)+r()*20+i*2,6,hair);s+=merge(m)}
 const jy=brute?30:K.chin-1,nx=(D.nose-1)*7;
 s+=P(`M-14 -25C0 -38 18 -31 18.5 -13C18.6 -8 17.6 -6 18 -4C19.6 0 ${f((fem?21.6:23)+nx)} 5 ${f((fem?21.4:22.6)+nx)} 7C22 8.6 20 8.2 19.4 9.2C19 11 20.4 12.2 20.2 14C20 15.2 18.6 15.6 19 16.6C19.8 18 18.4 19 17.8 20C18 23.4 15 ${jy} 11.6 ${jy-.4}C5 ${jy-1.5} -2 19 -7 14L-12 13Z`,skin,'#3a2226',1);
 s+=P('M-4 -2q-7 -4 -7 4q1 7 7 6',skin,'#5a3436',.9);
 const bi=mad?-9:wide?-14:heavy?-11:-10.5,bo=mad?-6:wide?-14:ex==='tears'?-12:-10;
 s+=P(`M7 ${bi}Q13 ${Math.min(bi,bo)-2} 19 ${bo}`,'none',elder?'#e9e9ee':mix(hair,'#000000',.2),fem?1.3:brute?3.6:2.2);
 if(a.dead)s+=P('M8 -1Q13 2 19 -2M11 1l-1 3M15 1l1 3','none','#17101a',1.6)+P('M18 17q2 7 -2 14','none','#7d0d14',2.6);
 else if(shut)s+=P('M9 -2Q14 1.5 19 -2.5','none','#120c14',1.8);
 else{const h=(fem?8:6)*(wide?1.3:mad?.8:heavy?.7:1)*D.eye;s+=P(`M9 -1.5Q14 ${f(-2-h*.7)} 18.6 -3.6Q18 ${f(h*.3-2)} 14 ${f(h*.4-2)}Q10.5 0 9 -1.5Z`,'#fbf7f2','none',0)+`<ellipse cx="15.4" cy="-2.6" rx="2.1" ry="${f(Math.min(3.3,h*.44))}" fill="${elder?'#c0392f':a.eyes||'#5b3524'}"/><ellipse cx="15.8" cy="-2.9" rx="1.1" ry="${f(Math.min(2,h*.28))}" fill="#0c0708"/><circle cx="14.8" cy="-3.8" r=".8" fill="#fff"/>`+P(`M8 -2.4Q13 ${f(-2-h*.82)} 19.2 -3.8L18 -2.6Q13 ${f(-2-h*.5)} 8 -2.4Z`,'#150d12','#150d12',.8)}
 if(fem)s+='<ellipse cx="12" cy="8" rx="4.5" ry="2.6" fill="#e8717c" opacity=".28"/>';
 if(ex==='tears')s+=P('M15 1q-1 9 -5 14q-1 4 1 8','none','#dff2ff',1.8,'opacity=".9"');
 s+=ex==='shout'?P('M19.5 16.5Q16 17 16.5 19.5L19 19Z','#8c3a40','none',0)
  :ex==='grit'||ex==='tears'?P('M19.8 16.6L16 17.2','none','#6a3436',1.2)
  :wide?P('M20 15q-3 .5 -3 2t3 2Z','#4a1a1e','#2a1015',.8)
  :ex==='smirk'?P('M21 16Q15 18 10 13.5','none','#2a1015',1.4)
  :ex==='angry'?P('M20 16.5L12 17.5','none','#2a1015',1.5)
  :fem?P('M20 14.5Q17 13.5 14 16Q17 20 19.5 17Z','#c25566','none',0)+P('M20 16.3L14 16','none','#7c2c3a',.9):P('M20 16.5L16.5 17','none','#6a3436',1);
 if(elder)s+=P('M2 -20q7 -2 12 0M4 -16q6 -2 11 0M8 7q-2 6 1 10','none','#5a3a38',.8)+P(`M20 13Q14 12 10 19Q15 15 20 15ZM11 ${jy-2}L20 ${jy-5}Q21 ${jy+7} 17 ${jy+15}Q13 ${jy+6} 11 ${jy-2}Z`,'#e4e4ea','#8a8c96',.9);
 if(!fem&&!elder&&a.age!=='child'&&D.beard!=='none'&&D.beard!=='stubble'){s+=P('M20.4 13.4Q14 11.6 10 17Q15 14.6 20 15Z',hair,'#05070d',.6);if(D.beard!=='moustache')s+=P(D.beard==='full'?`M-4 8Q6 22 18 19L19 ${jy+1}Q13 ${jy+9} 5 ${jy}Q-4 ${jy-6} -4 8Z`:`M13 ${jy-3}L19 ${jy-4}L17 ${jy+8}Z`,hair,'#05070d',.8)}
 if(D.mole)s+=`<circle cx="${D.mole%2?9:13}" cy="${D.mole>2?19:8}" r="1.1" fill="#4a241e"/>`;
 if(hasScar(a,'brow')||hasScar(a,'eye'))s+=P(hasScar(a,'eye')?'M11 -17L15 13':'M12 -17L16 -3','none','#b4554c',1.7)+P('M10 -10l6 -1','none','#8c3a36',.8);
 if(hasScar(a,'cheek'))s+=P('M2 7L14 14','none','#b4554c',1.7)+P('M6 7l-1 5M10 9l-1 5','none','#8c3a36',.8);
 if(hasScar(a,'lip'))s+=P('M17 12L20 20','none','#b4554c',1.6);
 if(a.wounded){s+=P('M8 -22q6 4 5 10q-1 6 1 10q-7 -5 -7 -11Z','#7d1216','none',0,'opacity=".75"')+P('M19 17q2 5 -2 10','none','#8d161a',1.6);for(let i=0;i<14;i++)s+=`<circle cx="${f(-2+r()*22)}" cy="${f(-6+r()*26)}" r="${f(.3+r()*.9)}" fill="#7d1216" opacity=".8"/>`}
 if(styled)return s+styled.front;
 if(brute)return s+P('M-16 2Q-26 -32 2 -34Q20 -32 19 -17L10 -22L0 -21L-6 -8Z',hair,'#05070d',1.2);
 let m=P('M-18 10C-33 -14 -24 -40 2 -40C20 -40 26 -26 22 -10C20 -18 15 -23 8 -25C9 -17 6 -10 1 -5C2 -12 1 -18 -2 -22C-4 -10 -8 -2 -8 8C-11 12 -14 12 -18 10Z',hair);
 if(a.hairStyle==='tied')m+=P('M-12 -34C-26 -48 -8 -54 2 -40L-2 -34Z',hair)+P('M-14 -38C-34 -42 -40 -20 -38 -2Q-37 10 -46 18C-32 18 -28 8 -28 -4C-28 -18 -24 -28 -9 -31Z',hair);
 s+=merge(m)+P('M-22 -22C-14 -36 6 -38 16 -27','none','#8fa8d8',2,'opacity=".4"');if(a.hairStyle==='tied')s+=P('M-13 -37l11 -4 3 7 -11 4Z','#8d2f2c','#14070a',1.2);
 if(a.shape==='lord')s+=P('M-10 -36h18l-3 -11 -6 5 -6 -5Z','#d2a64f','#1a1205',1.2);
 if(a.shape==='soldier')s+=P('M-18 -20Q2 -32 22 -18L21 -11Q2 -24 -18 -12Z',['#8f2e2c','#5b6b3a','#3d4f74'][a.face%3],'#0b0508',1.1);
 if(a.shape==='soldier'&&GEAR[D.gear]==='straw')s+=P('M-38 -14Q2 -62 42 -18Q2 -30 -38 -14Z','#a88a4e','#241a0c',1.3);
 if(a.shape==='soldier'&&GEAR[D.gear]==='helmet')s+=P('M-24 -12Q-4 -52 26 -18Q2 -28 -24 -12Z','#4b4f58','#08090d',1.4);
 return s}

function weapon(p,angle,era,drawn,trim){const len=drawn?96:78,blade=!drawn?'#1c212d':era==='future'?'#9ffdf0':era==='modern'?'#69727e':'#dfe8f2';
 let s=`<g transform="translate(${p[0]} ${p[1]}) rotate(${angle})">`+P('M-2.6 -8H2.6V13H-2.6Z','#3a2326','#06080e',1.2)+P('M-8 -11H8L6 -7H-6Z',trim,'#06080e',1.1)+P('M-1 13q-6 9 -2 18M1 13q4 10 1 16','none','#a8363a',1.6);
 if(era==='modern')s+=P(`M-3 -11V${-len*.72}Q0 ${-len*.76} 3 ${-len*.72}V-11Z`,blade,'#06080e',1.2);
 else{s+=P(`M-3.8 -11L-3.2 ${-len}L0 ${-len-13}L3.2 ${-len}L3.8 -11Z`,blade,'#06080e',1.3);if(drawn)s+=P(`M0 -14V${-len-6}`,'none','#7890ad',1)+P(`M-2.4 -16V${-len}`,'none','#ffffff',1,'opacity=".9"');else s+=P(`M-3.6 -22H3.6M-3.4 ${-len+10}H3.4`,'none',trim,2.4)}
 return s+'</g>'}
const BLADE={'Rising slash':32,'Lunge punch':96,Slash:58,'Sword high':-52,Guard:-28,Draw:74,Block:-58,Run:118,Sprint:-104,Stand:148,Walk:150,Punch:130};

const SIDEWAYS=['Walk','Walk step','Run','Sprint','Bow','Look back','Kneel','Crouch','Bend down'];
// Where a character's head ends up in the panel, so speech tails can point at it.
export function headPoint(a){const R=RIG[a.pose]||RIG.Stand,kid=a.age==='child',base=+a.scale||1,k=base*(kid?.64:1),turn=a.facing==='left'?-1:1,y=(+a.y||380)+(kid?base*.36*170:0),x=+a.x||360;
 if(R.down&&a.shot!=='close')return{x:x-106*k*turn,y:y+152*k,r:30*k};
 return{x,y:y+((R.drop||0)-66)*k,r:30*k}}
const dots=(x,y,w,h,n,r)=>{let s='';for(let i=0;i<n;i++)s+=`<circle cx="${f(x+(r()-.5)*w)}" cy="${f(y+(r()-.5)*h)}" r="${f(.8+r()*r()*4.5)}" fill="${r()<.5?'#7a0b12':'#a3121a'}"/>`;return s};
const stump=(x,y,r)=>P(`M${x-12} ${y}q4 -9 12 -7q10 -3 12 7q-2 8 -12 8t-12 -8Z`,'#8e0f16','#2a0306',1.6)+`<ellipse cx="${x}" cy="${y-1}" rx="4" ry="3" fill="#e9d8c8"/>`+P(`M${x-9} ${y+5}q-2 10 1 16q2 -8 3 -12ZM${x+6} ${y+6}q3 12 -1 22q-2 -12 -3 -18Z`,'#8e0f16','none',0)+dots(x,y,50,34,14,r);
function gore(a,up,r){const w=a.dead.wound,at=(x,y)=>up([x,y]).join(' ');let s='';
 if(w==='slash'){s+=P(`M${at(-20,-36)}Q${at(2,-12)} ${at(22,26)}Q${at(-4,-2)} ${at(-20,-36)}Z`,'#8e0f16','#2a0306',1.4)+P(`M${at(-15,-28)}L${at(15,16)}`,'none','#d8414a',1.6)+P(`M${at(12,14)}q4 14 -3 30`,'none','#7a0b12',5)}
 else if(w==='stab'){const p=up([-6,-14]);s+=`<ellipse cx="${p[0]}" cy="${p[1]}" rx="11" ry="9" fill="#5c060c"/>`+P(`M${p[0]-3} ${p[1]+4}q-8 22 2 44q5 -20 9 -40Z`,'#8e0f16','none',0)+`<g transform="translate(${p[0]} ${p[1]}) rotate(34)">`+P('M-3 -74L3 -74 2 0 -2 0Z','#c4ccd6','#14161c',1.2)+P('M-11 -76h22v-6h-22ZM-3 -82h6v-22h-6Z','#3a2326','#0b0508',1.2)+'</g>'}
 else if(w==='arm'){const p=up([a.lostArm==='L'?-23:23,-28]);s+=stump(p[0],p[1],r)+limb([[p[0]+(a.lostArm==='L'?-26:26),p[1]+22],[p[0]+(a.lostArm==='L'?-52:52),p[1]+50]],[19,11],a.cloth,'#0b0e16')+hand([p[0]+(a.lostArm==='L'?-52:52),p[1]+50],[p[0],p[1]],skinOf(a),true)}
 else if(w==='crushed'){const p=up([4,-6]);s+=P(`M${p[0]-20} ${p[1]-8}l12 4 -4 -14 14 10 8 -12 2 16 14 -2 -12 10 8 14 -16 -6 -8 12 -4 -16 -14 2 10 -8Z`,'#7a0b12','#2a0306',1.2)}
 const c=up([0,0]);return s+dots(c[0],c[1],70,120,34,r)}
// Blood spreading on the ground under a body.
function pool(x,y,w,h,r){let d='';for(let i=0;i<16;i++){const t=i/16*Math.PI*2,k=.7+r()*.55;d+=(i?'L':'M')+f(x+Math.cos(t)*w*k)+' '+f(y+Math.sin(t)*h*k)}return P(d+'Z','#5e060c','#2a0306',1.2,'opacity=".92"')+`<ellipse cx="${f(x-w*.2)}" cy="${f(y-h*.2)}" rx="${f(w*.3)}" ry="${f(h*.18)}" fill="#c0303a" opacity=".45"/>`+dots(x,y,w*2.4,h*2,9,r)}
// A head raised on a pike.
function pike(a,r){const s=+a.scale||1.4;return `<g transform="translate(${+a.x||360} ${+a.y||400}) scale(${s})">`+pool(0,150,38,9,r)+P('M-4 20L4 20 5 150 -5 150Z','#4a3524','#120a05',1.6)+P('M-14 152l10 -12 4 10 6 -12 9 14Z','#3a342c','#0b0a08',1.2)+P('M-3 24q-3 30 1 52q3 -24 4 -40ZM3 30q4 20 0 36q-1 -18 -2 -26Z','#8e0f16','none',0)+stump(0,22,r)+`<g transform="rotate(${f(-9+r()*18)}) scale(${a.facing==='left'?-1:1} 1)">`+head({...a,wounded:false},r)+'</g>'+P('M0 -30L0 -52M-4 -44L0 -54 4 -44','none','#2a2016',4)+'</g>'}
// The shadow master: a human outline of purple ki with no features but red eyes, chin lifted, face empty.
function spirit(a,era,r){const body=figure({...a,shape:'hero',hairStyle:'long',weapon:'none',aura:0,wounded:false,scarf:null,art:null},era,r)
  .replace(/<g data-head="1"[\s\S]*?<!--head-->/,'<!--face-->').replace(/<ellipse[^>]*\/>/g,'').replace(/fill="#[0-9a-f]{3,6}"/gi,'fill="#5b2a96"').replace(/stroke="#[0-9a-f]{3,6}"/gi,'stroke="#5b2a96"').replace(/opacity="[.\d]+"/g,'opacity="0"');
 const eye=s=>P(`M${s*3} -1Q${s*8} -6 ${s*15} -4Q${s*10} 2 ${s*3} -1Z`,'#ff1f2d','none',0);
 const head=`<g transform="translate(0 ${(RIG[a.pose]||RIG.Stand).drop-66}) rotate(-9) scale(.95 .9)">`+P('M-19 -12C-19 -38 19 -38 19 -12C19.5 2 12 16 0 24C-12 16 -19.5 2 -19 -12Z','#5b2a96','none',0)+P('M-20 -20C-32 4 -24 30 -34 52C-18 46 -14 30 -12 14L12 14C14 30 18 46 34 52C24 30 32 4 20 -20Z','#5b2a96','none',0)+`<g transform="translate(0 -3)">`+eye(-1)+eye(1)+'</g></g>';
 return body.replace('<!--face-->',head).replace(/^<g /,'<g data-spirit="1" opacity=".9" ')}
export function figure(a,era,r){
 if(a.pike)return pike(a,r);
 if(a.shape==='spirit')return spirit(a,era,r);
 const R=RIG[a.pose]||RIG.Stand,kid=a.age==='child',cloth=okColor(a.cloth,'#27324a'),trim=okColor(a.trim,'#b99a5b'),skin=skinOf(a),D=faceOf(a),back=a.view==='back';
 const scale=(+a.scale||1)*(kid?.64:1),feet=kid?(+a.scale||1)*.36*170:0,turn=a.facing==='left'?-1:1,line=mix(cloth,'#000000',.7),pants=mix(cloth,'#05070d',.35),boots='#15161e';
 const ancient=era==='ancient'||era==='medieval';
 // Each body has its own height and bulk; the feet stay on the ground.
 const tall=a.shot==='close'?1:D.tall,wide=(a.shape==='female'?.88:a.shape==='brute'?1.12:1)*(a.shot==='close'?1:D.bulk);
 // Blood lies flat on the ground, so it is drawn before (and outside) the fallen body's rotation.
 const blood=a.dead&&a.shot!=='close'?`<g transform="translate(${+a.x||360} ${(+a.y||380)}) scale(${scale})">`+pool(R.down?6:24,R.down?168:162,R.down?98:62,R.down?16:12,r)+'</g>':'';
 let out=blood+`<g transform="translate(${+a.x||360} ${f((+a.y||380)+feet-160*scale*(tall-1))}) scale(${f(scale*turn*wide*1000)/1000} ${f(scale*tall*1000)/1000})${R.rot?` rotate(${R.rot} 0 40)`:''}${R.down&&a.shot!=='close'?' translate(0 112) rotate(-90 0 40)':''}">`;
 if(a.art&&/^data:image\/png;base64,[\w+/=]+$/.test(a.art))return out+`<image href="${a.art}" x="-100" y="-110" width="200" height="290"/></g>`;
 const air=a.pose==='Jump'||a.pose==='Flying kick';
 // Ki aura for high ranks: soft flames rising round the body.
 if(a.aura>0&&!R.down){const c=a.auraColor||'#8b3fd0';for(let i=0;i<a.aura*7;i++){const x=f(-54+r()*108),y=f(40+r()*110),h=f(40+r()*46+a.aura*14);out+=P(`M${x} ${y}q-16 ${-h*.35} 0 ${-h*.62}q3 ${h*.2} 11 ${-h*.38}q2 ${h*.4} 6 ${h*.56}q-2 ${h*.34} -17 ${h*.44}Z`,c,'none',0,'opacity=".17"')}}
 if(a.shot!=='close'&&!R.down&&!a.dead)out+=`<ellipse cx="2" cy="165" rx="${air?30:54}" ry="${air?5:8}" fill="#1a1c22" opacity="${air?.1:.16}"/>`+(air?'':`<ellipse cx="2" cy="163" rx="40" ry="5" fill="#101218" opacity=".3"/>`);
 const hipY=48+R.drop,lean=R.lean*Math.PI/180;
 // Profile: the shoulders and hips line up behind each other instead of facing the viewer.
 const side=!back&&(a.view==='side'||(a.view!=='front'&&SIDEWAYS.includes(a.pose)));
 const narrow=side&&['Stand','Bow','Look back','Arms crossed'].includes(a.pose)?.55:1;
 // Upper body rotates about the hips; arm joints are authored relative to an upright torso.
 const up=p=>{const x=p[0],y=p[1]+R.drop-hipY;return[f(x*Math.cos(lean)-y*Math.sin(lean)),f(hipY+x*Math.sin(lean)+y*Math.cos(lean))]};
 const sL=up([side?-5:-23,-34]),sR=up([side?3:23,-34]),hL=[side?-4:-11,hipY],hR=[side?4:12,hipY];
 const shoe=shoeOf(a),leg=(h,[k0,an0],far)=>{const k=[f(k0[0]*narrow),k0[1]],an=[f(an0[0]*narrow),an0[1]];const c=far?mix(pants,'#000000',.25):pants;return limb([h,k,an],[31,22,17],c,line)+P(`M${f(k[0]+(an[0]-k[0])*.48-8)} ${f(k[1]+(an[1]-k[1])*.48)}l16 2M${f(k[0]+(an[0]-k[0])*.62-7)} ${f(k[1]+(an[1]-k[1])*.62)}l14 3`,'none',trim,1.8,'opacity=".75"')+(R.lotus?'':boot(k,an,shoe,far?mix(boots,'#000000',.2):boots,trim,far?mix(skin,'#3a1a26',.25):skin,!side))};
 const arm=(sh,[e,h],far,open)=>{if(a.armless||a.lostArm==='both'||a.lostArm===(far?'L':'R'))return limb([sh,[f(sh[0]*1.12),f(sh[1]+17)]],[24,18],far?mix(cloth,'#000000',.24):cloth,line)+P(`M${f(sh[0]*1.12-8)} ${f(sh[1]+15)}l6 8 4 -5 6 6`,'none','#7d1216',2.4);const dx=side?(far?18:-20):(far?-4:4),E=up([e[0]+dx,e[1]]),H=up([h[0]+dx,h[1]]),c=far?mix(cloth,'#000000',.24):cloth,fore=[f(E[0]+(H[0]-E[0])*.55),f(E[1]+(H[1]-E[1])*.55)];if(a.build==='muscular'){const sk=far?mix(skin,'#3a1a26',.28):skin,bulge=P(`M${f(sh[0]*.55+E[0]*.45-4)} ${f(sh[1]*.55+E[1]*.45-9)}q11 9 1 20M${f(E[0]-3)} ${f(E[1]+6)}q7 8 3 17`,'none',mix(skin,'#3a1a26',.55),1.6);return limb([sh,E,H],[36,25,13],sk,line)+bulge+limb([fore,H],[15,12],'#1b1c27','#05070d')+hand(H,E,sk,open)}return limb([sh,E,H],[25,19,11],c,line)+limb([fore,H],[15,12],'#1b1c27','#05070d')+hand(H,E,skin,open)};
 const palm=a.pose==='Palm strike',armed=a.weapon==='drawn'||a.weapon==='sheathed';
 out+=arm(sL,R.aL,true,false);
 if(!R.lotus)out+=leg(hL,R.lL,true)+leg(hR,R.lR,false);
 // robe skirt panels follow the thighs so the legs stay readable
 const panel=(h,k,dir,fill)=>{const t=ancient?.86:.42,x=h[0]+(k[0]-h[0])*t,y=h[1]+(k[1]-h[1])*t;return P(`M${h[0]-10} ${h[1]-7}L${h[0]+10} ${h[1]-7}Q${f(x+16)} ${f((h[1]+y)/2)} ${f(x+dir*19)} ${f(y+6)}L${f(x+dir*4)} ${f(y-1)} ${f(x-dir*10)} ${f(y+9)}Q${f(x-15)} ${f((h[1]+y)/2)} ${h[0]-10} ${h[1]-7}Z`,fill,'none',0)+P(`M${h[0]+10} ${h[1]}Q${f(x+16)} ${f((h[1]+y)/2)} ${f(x+dir*19)} ${f(y+6)}M${h[0]-10} ${h[1]}Q${f(x-15)} ${f((h[1]+y)/2)} ${f(x-dir*10)} ${f(y+9)}`,'none',line,1.5)+P(`M${h[0]} ${h[1]}Q${f((h[0]+x)/2+3)} ${f((h[1]+y)/2)} ${f(x+dir*5)} ${f(y)}`,'none','#05070d',1.3,'opacity=".7"')+P(`M${f(x+dir*19)} ${f(y+6)}L${f(x+dir*4)} ${f(y-1)} ${f(x-dir*10)} ${f(y+9)}`,'none',trim,1.8)};
 if(!R.lotus)out+=panel(hL,R.lL[0],-1,mix(cloth,'#000000',.2))+panel(hR,R.lR[0],1,cloth);
 else out+=lotusLegs(cloth,trim,line,skin,boots);
 // torso: shoulders, chest and narrow waist
 const T=(x,y)=>up([x*(side?.62:1.18),y]).join(' '),S=(x,y)=>up([x,y]).join(' ');
 const closeUp=a.shot==='close';if(closeUp)out+=arm(sR,RIG.Stand.aR,false,false);
 // Seen from behind, both shoulders tuck under the back so the arms grow out of it.
 if(back&&!closeUp)out+=arm(sR,R.aR,false,palm);
 // Side view has its own chest and back line: deep chest ahead, straight back behind.
 if(side)out+=P(`M${S(-7,-46)}L${S(6,-46)}Q${S(21,-40)} ${S(21,-24)}Q${S(19,-6)} ${S(11,6)}L${S(11,24)} ${S(16,50)}Q${S(0,58)} ${S(-17,50)}L${S(-12,24)} ${S(-13,6)}Q${S(-21,-14)} ${S(-18,-34)}Q${S(-15,-45)} ${S(-7,-46)}Z`,cloth,line,1.8)+P(`M${S(-18,-34)}Q${S(-19,-10)} ${S(-12,6)}L${S(-11,24)} ${S(-17,50)} ${S(-7,52)}Q${S(-3,10)} ${S(-8,-36)}Z`,'#05070d','none',0,'opacity=".24"')+P(`M${S(5,-46)}L${S(14,-22)} ${S(5,2)} ${S(9,22)}`,'none',trim,5)+P(`M${S(-6,-36)}Q${S(3,-24)} ${S(1,-6)}`,'none','#05070d',1.4,'opacity=".6"');
 else{ out+=P(`M${T(-9,-46)}L${T(9,-46)}Q${T(23,-44)} ${T(26,-33)}L${T(19,-6)} ${T(13,22)} ${T(17,50)}Q${T(0,58)} ${T(-17,50)}L${T(-13,22)} ${T(-20,-6)} ${T(-26,-33)}Q${T(-23,-44)} ${T(-9,-46)}Z`,cloth,'none',0)+P(`M${T(-17,50)}L${T(-13,22)} ${T(-20,-6)} ${T(-26,-33)}Q${T(-23,-44)} ${T(-9,-46)}M${T(9,-46)}Q${T(23,-44)} ${T(26,-33)}L${T(19,-6)} ${T(13,22)} ${T(17,50)}`,'none',line,1.8);
 out+=P(`M${T(-26,-33)}L${T(-20,-6)} ${T(-13,22)} ${T(-17,50)} ${T(-9,51)}Q${T(-3,6)} ${T(-18,-32)}Z`,'#05070d','none',0,'opacity=".2"');
 } 
 if(back){out+=P(`M${T(0,-44)}Q${T(3,0)} ${T(0,48)}M${T(-17,-30)}Q${T(-6,-18)} ${T(-4,0)}M${T(17,-30)}Q${T(6,-18)} ${T(4,0)}`,'none','#05070d',1.5,'opacity=".75"')}
 else if(!side){out+=P(`M${T(-9,-46)}L${T(1,-18)} ${T(9,-46)}Z`,skin,line,1)+P(`M${T(-12,-46)}L${T(-5,-47)} ${T(10,-12)} ${T(-8,24)} ${T(-13,20)} ${T(3,-10)}Z`,trim,'#0b0e16',1.2)+P(`M${T(11,-46)}L${T(5,-47)} ${T(-1,-29)} ${T(3,-22)}Z`,trim,'#0b0e16',1.2)}
 if(!back&&hasScar(a,'chest'))out+=P(`M${T(-8,-34)}L${T(12,-6)}`,'none','#b4554c',2.6)+P(`M${T(-6,-26)}L${T(0,-30)}M${T(0,-18)}L${T(6,-22)}M${T(6,-10)}L${T(12,-14)}`,'none','#8c3a36',1.2);
 for(let i=0;i<4;i++){const x=-11+i*7;out+=P(`M${T(x,27)}q${f((r()-.5)*7)} -8 ${f((r()-.5)*9)} -${f(10+r()*12)}`,'none','#05070d',.7,'opacity=".35"')}
 // sash and its trailing ends
 out+=P(`M${T(-15,23)}Q${T(0,29)} ${T(15,23)}L${T(16,37)}Q${T(0,43)} ${T(-16,37)}Z`,ancient?'#7e2a2d':'#232633','#0b0e16',1.4)+P(`M${T(-14,28)}Q${T(0,33)} ${T(14,28)}M${T(-15,33)}Q${T(0,38)} ${T(15,33)}`,'none','#05070d',.8,'opacity=".7"');
 if(ancient)out+=P(`M${T(-13,33)}C${T(-36,38)} ${T(-30,62)} ${T(-56,66)}L${T(-42,70)} ${T(-50,80)}C${T(-24,72)} ${T(-26,50)} ${T(-8,39)}Z`,'#8f3032','#12070a',1.2);
 if(era==='medieval')out+=P(`M${T(-26,-34)}Q${T(0,-24)} ${T(26,-34)}L${T(22,-14)} ${T(0,-6)} ${T(-22,-14)}Z`,'#6f675a',line,1.5);
 if(era==='future')out+=P(`M${T(-27,-38)}L${T(-8,-38)} ${T(-6,-14)} ${T(-22,-18)}ZM${T(27,-38)}L${T(8,-38)} ${T(6,-14)} ${T(22,-18)}Z`,'#6d7f95','#0b0e16',1.4)+P(`M${T(-8,0)}H${T(8,0).split(' ')[0]}`,'none','#8ff0e4',2);
 if(era==='modern'&&!back)out+=P(`M${T(0,-18)}L${T(0,22)}`,'none','#cfd3da',1.6)+P(`M${T(-13,2)}L${T(-4,2)}M${T(5,2)}L${T(13,2)}`,'none','#05070d',1.4);
 // neck and head
 const nk=up([0,-46]),hd=up([back?0:side?4:2,-66]);
 const nl=`M${nk[0]-12} ${nk[1]+4}Q${nk[0]-8} ${nk[1]-2} ${hd[0]-9} ${hd[1]+8}`,nr=`M${nk[0]+12} ${nk[1]+4}Q${nk[0]+8} ${nk[1]-2} ${hd[0]+9} ${hd[1]+8}`;
 out+=P(`${nl}L${hd[0]+9} ${hd[1]+8}Q${nk[0]+8} ${nk[1]-2} ${nk[0]+12} ${nk[1]+4}L${T(1,-30)}Z`,back?mix(skin,'#3a1a26',.2):skin,'none',0)+P(`M${hd[0]-9} ${hd[1]+8}L${hd[0]+9} ${hd[1]+8}L${hd[0]+8} ${hd[1]+23}Q${hd[0]} ${hd[1]+28} ${hd[0]-8} ${hd[1]+20}Z`,mix(skin,'#3a1a26',.35),'none',0,'opacity=".6"')+P(nl+nr,'none','#2a1a1e',1.3);
 const cut=a.dead&&a.dead.wound==='beheaded';
 if(cut)out+=stump(hd[0],hd[1]+16,r);
 else out+=`<g data-head="1" transform="translate(${hd[0]} ${hd[1]}) rotate(${f((a.dead?(R.slump?52:faceOf(a).gap>1?34:-30):0)+R.lean*(side?.6:.35)+(back?0:(a.face%3-1)*3+2)+(a.gaze==='down'?20:0))}) scale(${f((a.pose==='Look back'?-.95:.95)*skull(a).w*(kid?1.36:1)*100)/100} ${kid?1.2:.9})">`+(side?sideHead(a,r):head(a,r,{back}))+'</g><!--head-->';
 // collar scarf wraps over the chin line
 if(a.scarf)out+=P(`M${T(-15,-46)}Q${T(0,-35)} ${T(15,-46)}L${T(20,-36)}Q${T(0,-24)} ${T(-20,-36)}Z`,okColor(a.scarf,'#8f2e2c'),'#12070a',1.4)+P(`M${T(-16,-44)}Q${T(0,-32)} ${T(17,-43)}M${T(-18,-39)}Q${T(0,-28)} ${T(19,-37)}`,'none','#12070a',1)+P(`M${T(-16,-42)}C${T(-42,-46)} ${T(-46,-18)} ${T(-74,-22)}L${T(-58,-14)} ${T(-68,-4)}C${T(-38,-8)} ${T(-34,-30)} ${T(-14,-33)}Z`,okColor(a.scarf,'#8f2e2c'),'#12070a',1.3);
 if(!closeUp&&!back)out+=arm(sR,R.aR,false,palm);
 if(armed&&!R.down&&!a.armless&&a.lostArm!=='R'&&a.lostArm!=='both'){const drawn=a.weapon==='drawn',p=drawn?up([R.aR[1][0]+(side?-20:4),R.aR[1][1]]):up([side?-4:-16,34]);out+=weapon(p,drawn?(BLADE[a.pose]??62):-128,era,drawn,trim)}
 if(a.dead)out+=gore(a,up,r);
 if(cut)out+=`<g transform="translate(${f(hd[0]+46)} ${f(hd[1]-30)}) rotate(${f(40+r()*90)})">`+stump(0,24,r)+head({...a,wounded:false},r)+'</g>';
 if(a.wounded){out+=P(`M${T(-18,-24)}Q${T(-2,-12)} ${T(-8,4)}Q${T(-16,2)} ${T(-18,-24)}ZM${T(8,2)}q6 9 -2 18q-5 -8 2 -18Z`,'#6f0f15','none',0,'opacity=".8"');for(let i=0;i<30;i++){const p=up([-22+r()*44,-38+r()*82]);out+=`<circle cx="${p[0]}" cy="${p[1]}" r="${f(.5+r()*1.8)}" fill="#7a1117" opacity=".85"/>`}}
 return out+'</g>'}

// First-person view: the reader's own arms in the foreground.
export function povHands(kind,h,cloth='#27324a',skin='#d2a88e',era='ancient'){
 const c=okColor(cloth,'#27324a'),k=okColor(skin,'#d2a88e'),line='#04060b';
 const arm=(from,to,open)=>limb([from,to],[190,92],c,line)+limb([[from[0]+(to[0]-from[0])*.6,from[1]+(to[1]-from[1])*.6],to],[112,92],'#1b1c27',line)+`<g transform="translate(${to[0]} ${to[1]}) rotate(${f(Math.atan2(to[1]-from[1],to[0]-from[0])*180/Math.PI)}) scale(6)">`+hand([0,0],[-1,0],k,open)+'</g>';
 if(kind==='fists')return arm([20,h+90],[190,h-170],false)+arm([720,h+60],[545,h-130],false);
 if(kind==='palm')return arm([760,h+90],[470,h-250],true);
 if(kind==='sword')return `<g transform="translate(440 ${h-150}) rotate(-26) scale(4.6)">`+weapon([0,0],0,era,true,'#b99a5b')+'</g>'+arm([720,h+110],[452,h-135],false);
 return ''}
