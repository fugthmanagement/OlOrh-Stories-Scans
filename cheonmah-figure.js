import{HAIRS,hairArt}from'./cheonmah-hair.js';
// Character tool: anatomy, poses, faces and first-person hands. Used by reader, editor and exports.
const P=(d,fill='none',stroke='#0b0e16',w=1.4,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${Math.round(w*62)/100}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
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
 Kneel:pose([[-26,28],[-10,58]],[[32,22],[30,56]],[[-26,152],[-68,158]],[[40,106],[38,160]],{drop:52,lean:8}),
 Bow:pose([[-8,2],[22,2]],[[32,-2],[26,-2]],[[-14,106],[-19,160]],[[14,106],[19,160]],{lean:32}),
 'Lunge punch':pose([[-44,-4],[-30,-22]],[[54,-34],[96,-38]],[[-46,96],[-88,150]],[[54,92],[52,160]],{lean:30,drop:16}),
 'Rising kick':pose([[-44,-18],[-70,-4]],[[-4,8],[-34,24]],[[-2,108],[-16,160]],[[54,18],[92,-36]],{lean:-34}),
 'Rising slash':pose([[-40,8],[-62,30]],[[46,-52],[62,-94]],[[-46,100],[-72,158]],[[42,90],[48,160]],{lean:8,drop:14}),
 'Dive strike':pose([[-48,-52],[-72,-70]],[[48,-6],[78,14]],[[-48,62],[-88,60]],[[46,84],[34,128]],{lean:38,drop:-16}),
 Launched:pose([[-44,-44],[-66,-22]],[[30,-58],[58,-72]],[[-6,92],[30,120]],[[46,60],[86,80]],{lean:-52,drop:-8,rot:-24}),
 Lying:pose([[-30,4],[-30,34]],[[30,0],[8,24]],[[-12,104],[-16,160]],[[16,104],[12,160]],{down:true}),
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
 const [a,b]=points.slice(-2);out+=P(shape(a,b,widths.at(-2)*.35,widths.at(-1)*.35),'#05070d','none',0,'opacity=".22"');
 return out}
function hand(p,prev,skin,open){const hang=!open&&Math.abs(Math.atan2(p[1]-prev[1],p[0]-prev[0])-Math.PI/2)<1;const ang=Math.atan2(p[1]-prev[1],p[0]-prev[0])*180/Math.PI;
 let s=`<g transform="translate(${p[0]} ${p[1]}) rotate(${f(ang)})${hang?' scale(1 -1)':''}">`;
 if(open){s+=P('M-3 -7L6 -9 12 -10 19 -9 13 -6 22 -5 22 -2 14 -2 23 0 22 3 13 2 20 5 18 7 8 7 -3 6Z',skin,'#241a1c',1.1)+P('M1 -6q3 -8 9 -9q1 3 -3 5l-1 4',skin,'#241a1c',1)}
 else{s+=P('M-3 -7L6 -8 12 -6 13 5 8 8 -3 6Z',skin,'#241a1c',1.2)+P('M7 -7l1 13M10 -6l1 10M-1 -3q6 1 5 7','none','#5a3a36',.8)}
 return s+'</g>'}
// The foot turns with the shin: flat when planted, pointed in the air, folded back when kneeling.
export function footAngle(k,a){const shin=Math.atan2(a[1]-k[1],a[0]-k[0])*180/Math.PI;
 if(a[1]>=148)return{angle:k[1]>=140&&a[0]<k[0]?70:0,flip:false};
 const raw=shin-90+40;return{angle:((raw+540)%360)-180,flip:false}}
function boot(k,a,color,trim,outward=false){const {angle,flip}=footAngle(k,a),mirror=flip||(outward&&a[1]>=148&&a[0]<-8);
 return `<g transform="translate(${a[0]} ${a[1]}) rotate(${f(angle)})${mirror?' scale(-1 1)':''}">`+P('M-7 -15Q0 -18 7 -15L9 -4Q14 -1 19 1Q23 4 21 6L-6 7Q-10 3 -8 -5Z',color,'#06080e',1.5)+P('M-7 -10Q0 -8 8 -11','none',trim,1.6)+'</g>'}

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
 child:{w:1.06,jaw:15,jy:10,chin:19,cw:5,eye:1.35,tilt:0,brow:.5},
 hero:{w:1,jaw:16.5,jy:13,chin:23.5,cw:4,eye:1.08,tilt:0,brow:.8},
 elder:{w:1,jaw:18,jy:13,chin:24,cw:5,eye:.75,tilt:1,brow:1},
 female:{w:.96,jaw:15.5,jy:13,chin:23,cw:4,eye:1.22,tilt:-1,brow:.45},
 brute:{w:1.16,jaw:22,jy:15,chin:25,cw:10,eye:.72,tilt:-2,brow:1.7},
 lord:{w:.9,jaw:13,jy:10,chin:27,cw:2,eye:.6,tilt:-3.5,brow:.7},
 soldierA:{w:1.08,jaw:20,jy:12,chin:22,cw:7,eye:1.1,tilt:1,brow:1.3},
 soldierB:{w:.92,jaw:15,jy:9,chin:25,cw:3,eye:.9,tilt:2,brow:.8},
 soldierC:{w:1.14,jaw:21,jy:15,chin:24,cw:9,eye:.8,tilt:-1,brow:1.5}
};
const shapeOf=a=>SHAPES[a.shape]||(a.shape==='soldier'?SHAPES[['soldierA','soldierB','soldierC'][a.face%3]]:a.face%4===1&&a.shape!=='hero'?SHAPES.elder:SHAPES.hero);
// Head is drawn around (0,0): crown at -30, chin at 28.
export function head(a,r,{back=false}={}){
 const skin=okColor(a.skin,'#d2a88e'),hair=okColor(a.hair,'#161a28'),elder=a.shape==='elder'||(a.face%4===1&&a.shape!=='female'&&a.shape!=='hero'),scar=a.face%4===3&&a.shape!=='female';
 const ex=EXPRESSIONS.includes(a.expression)?a.expression:elder?'calm':'calm';
 const K=shapeOf(a),fem=a.shape==='female',sold=a.shape==='soldier',brute=a.shape==='brute',lord=a.shape==='lord';
 const rim=elder?'#ffffff':'#6f93c9',shade=mix(skin,'#4a2430',.45),styled=HAIRS[a.hairStyle]?hairArt(a.hairStyle,back?'back':'front',hair,rim):null,long=!styled&&a.hairStyle!=='short';
 let s=styled?styled.behind:'';
 // hair mass behind the head
 if(fem)s+=P('M-22 -20Q-34 10 -30 58Q-22 66 -17 52L-16 -6ZM23 -20Q36 10 32 58Q24 66 19 52L17 -6Z',hair,'#05070d',1.2);
 else if(long&&!sold&&!brute){let m=P('M-22 -20Q-31 4 -23 22Q-18 16 -12 12L12 12Q18 16 23 22Q31 4 22 -20Z',hair);for(let i=0;i<12;i++){const side=i%2?1:-1,x=side*(9+r()*12),len=(elder?44:22)+r()*(elder?20:14),out=side*(23+r()*10);m+=lock(x,-14,out,len*.25,out*(.7+r()*.8)-8,len,4+r()*3,hair);}s+=merge(m)}
 if(!back&&!styled&&a.hairStyle==='tied'&&!sold&&!brute){let t=P('M-8 -38Q-14 -50 0 -52Q14 -50 8 -38Z',hair);for(let i=0;i<9;i++)t+=lock(0,-42,-14+i*3.5+(r()-.5)*4,-62-r()*6,-28+i*7+(r()-.5)*6,-44+Math.abs(i-4)*3+r()*8,4.5+r()*1.5,hair);s+=merge(t);s+=P('M-7 -42q7 -5 14 0l-1 7q-6 -4 -12 0Z','#8d2f2c','#14070a',1.2)}
 if(back&&styled){return s+P('M-19 -8Q-20 -28 0 -28Q20 -28 19 -8Q19 14 10 20L-10 20Q-19 14 -19 -8ZM-19 -4q-8 -4 -6 6q2 7 7 5M19 -4q8 -4 6 6q-2 7 -7 5',skin,'#241a1c',1.2)+styled.front}
 if(back){const low=fem?46:long?34:14;s+=P(`M-23 -8Q-27 -38 0 -38Q27 -38 23 -8Q24 12 ${long?25:18} ${low}Q14 ${low-6} 9 ${low+3}Q4 ${low-6} 0 ${low+6}Q-5 ${low-6} -10 ${low+2}Q-15 ${low-6} ${long?-25:-18} ${low}Q-24 12 -23 -8Z`,hair,'#05070d',1.3)+P(`M-6 -34Q-19 -14 -14 ${low-8}M6 -34Q19 -14 14 ${low-8}M0 -28Q3 -4 0 ${low-6}`,'none',rim,.9,'opacity=".55"');if(a.hairStyle==='tied')s+=P('M-7 -36Q-6 -52 6 -50Q17 -44 11 -20Q9 -34 3 -34Q-2 -30 -7 -36Z',hair,'#05070d',1.2)+P('M-8 -39h15v6h-15Z','#8d2f2c','#14070a',1);return s}
 s+=P('M-19 -3q-9 -6 -7 6q2 8 8 7M20 -3q8 -6 6 6q-2 8 -8 7',skin,'#241a1c',1.1);
 const chin=K.chin,jaw=K.jaw,cw=K.cw;
 const skull=fem?`M-20 -17Q-23 -31 1 -31Q25 -31 21 -15Q23 -4 ${jaw} ${K.jy}Q${cw+5} ${chin} 0 ${chin}Q${-cw-5} ${chin} ${-jaw} ${K.jy-1}Q-23 -4 -20 -17Z`:`M-20 -17Q-21 -31 1 -31Q23 -31 21 -15L20 3L${jaw} ${K.jy}L${cw+1} ${chin}L${-cw+1} ${chin}L${-jaw} ${K.jy-1}L-20 2Z`;
 s+=P(skull,skin,'#1c1216',1.35);
 // cel shadows: fringe, cheek, jaw
 s+=P(`M-20 -17Q-14 -8 -8 -11L-4 -5 2 -12 7 -6 12 -12 17 -7 21 -12L21 -24 -20 -24Z`,shade,'none',0,'opacity=".34"');
 s+=P(`M21 -10L20 3 ${jaw} ${K.jy} ${cw+1} ${chin} 2 ${chin} 12 12 15 1Z`,shade,'none',0,'opacity=".28"')+P(`M-20 1L${-jaw} ${K.jy-1} -10 19 -15 6Z`,shade,'none',0,'opacity=".3"');
 const angry=ex==='angry'||ex==='grit'||ex==='shout',wide=ex==='shocked',shut=ex==='closed',heavy=ex==='tired'||ex==='tears'||ex==='smirk'||elder;
 for(const i of [-1,1]){const X=v=>f(i*v+.8),bi=angry?-4:wide?-13:ex==='tears'||ex==='tired'?-12:-9.5,bo=angry?-12:wide?-13.5:ex==='tears'?-8:-11;
  if(fem)s+=P(`M${X(3)} ${bi-1}Q${X(10)} ${bo-4} ${X(18)} ${bo}`,'none','#1a1016',1.1);else s+=`<g transform="translate(0 ${bo}) scale(1 1) rotate(${f(i*K.tilt*1.6)} ${X(9)} 0) translate(0 ${-bo})">`+P(`M${X(2.6)} ${bi}L${X(10)} ${f((bi+bo)/2-1.8)}L${X(17.5)} ${bo}L${X(16.5)} ${bo+1.6}L${X(9.5)} ${f((bi+bo)/2+1.2)}L${X(3.2)} ${bi+2.4}Z`,elder?'#e9e9ee':'#0b0d15',elder?'#6d6a70':'#05070d',.6)+'</g>';
  if(K.brow>1.2)s+=P(`M${X(3)} ${bi+1}L${X(17)} ${bo+1}`,'none','#0b0d15',K.brow*1.6);
  if(angry&&!fem)s+=strand(X(1.2),-9,X(2),-5,X(2.8),-2,'#5a3436',.75);
  s+=`<g transform="rotate(${f(i*K.tilt*2)} ${X(9.5)} -1) translate(0 -1) scale(1 ${K.eye}) translate(0 1)">`;
  if(shut){s+=P(`M${X(4)} -2Q${X(9)} 1 ${X(16)} -3`,'none','#0b0d15',1.6)+'</g>';continue}
  const top=wide?-7.5:angry?-4.6:heavy?-3.4:-5.4,low=wide?2.6:1.2;
  s+=P(`M${X(3.8)} -1Q${X(8)} ${top} ${X(16.6)} ${f(top+1.4)}Q${X(13.5)} ${low+.8} ${X(8)} ${low}Q${X(5)} .6 ${X(3.8)} -1Z`,elder?'#8d858b':'#f4efe9','none',0);
  const iy=f((top+low)/2+.1),iris=wide?1.5:2.25;
  s+=`<circle cx="${X(9.4)}" cy="${iy}" r="${iris}" fill="${elder?'#e4483c':'#4a2a22'}"/><circle cx="${X(9.4)}" cy="${iy}" r="${f(iris*.5)}" fill="${elder?'#ffd8c8':'#07070b'}"/><circle cx="${f(+X(9.4)-.8)}" cy="${f(+iy-.9)}" r=".65" fill="#fff"/>`;
  s+=P(`M${X(3.4)} -.6Q${X(7.5)} ${top-.6} ${X(16.8)} ${top+1}L${X(19)} ${top-.4}L${X(16.6)} ${top+2.6}Q${X(9)} ${top+1.1} ${X(3.4)} -.6Z`,'#090a11','#090a11',.9);
  s+=strand(X(6),low+.7,X(10),low+1.6,X(14.5),low,'#3a2226',.7)+(elder||ex==='tired'?strand(X(5),low+3.4,X(9),low+5.4,X(15),low+2.4,'#6a4240',.55,.9):'');
  if(fem)s+=P(`M${X(14.5)} ${top-.2}q${i*2} -1 ${i*3.4} -2.6`,'none','#0b0810',1.4);
  s+='</g>';
  if(ex==='tears')s+=P(`M${X(12)} 2q${i*1.6} 7 0 13q${-i*.4} 4 ${i*1.2} 6`,'none','#dff2ff',1.7,'opacity=".9"')+`<circle cx="${X(13)}" cy="22" r="1.7" fill="#e8f6ff"/>`;
 }
 s+=P(fem?'M2.5 5Q3 8.5 .5 9':'M3 -3L3.5 6 0 9 4 9.5','none','#6a3a3c',fem?.9:1);
 const m=ex==='tears'?'grit':ex;
 if(m==='shout')s+=P('M-4.5 14.5Q1 13 7 14.5Q5 20 1 20Q-3 20 -4.5 14.5Z','#4a1a1e','#2a1015',.9)+P('M-3.5 14.8Q1 13.8 6 14.8L5 16H-2.5Z','#f6f1e8','none',0);
 else if(m==='grit')s+=P('M-5 15Q1 14 7 15L5.5 17.5Q1 18.5 -3.5 17.5Z','#f3eee3','#2a1015',.9);
 else if(m==='shocked')s+=P('M-1.5 16q2.5 -2 5 0q0 3.5 -2.5 3.5t-2.5 -3.5Z','#4a1a1e','#2a1015',.9);
 else if(m==='smirk')s+=P('M-6 17.5Q2 18.5 10 13.5','none','#2a1015',1.4)+strand(10,13.5,11.5,12.5,12,14.5,'#2a1015',.8);
 else if(m==='angry')s+=P('M-6 18Q1 14.5 9 17.5','none','#2a1015',1.5)+strand(-2,21,1,20,5,21,'#6a4240',.8);
 else s+=P('M-5.5 16.8Q1 17.6 8 16.4','none','#2a1015',1.3)+strand(-2,20,1,21,5,20,'#6a4240',.8);
 if(fem)s+=P('M-5 16.5Q-1.5 13.5 1 15.5Q3.5 13.5 7.5 16.5Q1 22 -5 16.5Z','#b8485a','none',0,`opacity="${m==='calm'||m==='smirk'||m==='angry'?.85:0}"`)+'<ellipse cx="-12" cy="8" rx="5" ry="2.6" fill="#d9606a" opacity=".3"/><ellipse cx="14" cy="8" rx="4" ry="2.6" fill="#d9606a" opacity=".3"/>';
 else if(brute)for(let i=0;i<4;i++)s+=strand(-16+i*1.6,4+i*.5,-15+i*1.6,6+i*.5,-14+i*1.6,8+i*.5,'#5a3436',.45,.65);
 if(elder){for(let i=0;i<2;i++)s+=strand(-8,-19+i*3,1,-20+i*3,10,-19+i*3,'#7a5650',.5,.6);
  s+=P(`M1 11Q-5 10 -10 16Q-12 20 -13 23Q-8 15 1 13.5Q10 15 15 23Q14 20 12 16Q7 10 1 11Z`,hair,'#8a8c96',.7)+P(`M-6 ${chin-3}Q1 ${chin-1} 8 ${chin-3}Q6 ${chin+10} 1 ${chin+18}Q-4 ${chin+10} -6 ${chin-3}Z`,hair,'#8a8c96',.9)}
 if(scar)s+=P('M8 -17L15 15','none','#a8453f',1.5)+P('M8.5 -8l5 -2M10 1l5 -2M12 9l4 -1','none','#a8453f',.7);
 if(a.wounded){s+=P('M-20 -14q6 2 7 9q-2 7 1 14q-7 -4 -8 -12Z','#7d1216','none',0,'opacity=".75"')+P('M9 6q5 2 5 7l-5 -1Z','#8d161a','none',0,'opacity=".8"')+P('M-11 -14q2 10 -1 16q-1 6 1 10','none','#8d161a',1.5);for(let i=0;i<20;i++)s+=`<circle cx="${f(-16+r()*32)}" cy="${f(-6+r()*28)}" r="${f(.3+r()*.9)}" fill="#7d1216" opacity=".8"/>`}
 // front hair: swept spikes over the forehead
 if(styled)return s+styled.front;
 if(elder){s+=P('M-22 12Q-30 -34 0 -37Q30 -34 22 12Q21 -8 15 -19Q7 -27 0 -25Q-7 -27 -15 -19Q-21 -8 -22 12Z',hair,'#6c6e7a',1.1)+P('M-22 -4Q-29 24 -27 46Q-21 34 -17 14L-19 -2ZM22 -4Q29 24 27 46Q21 34 17 14L19 -2Z',hair,'#6c6e7a',1)+P('M-7 -37Q-6 -49 2 -48Q11 -46 7 -36Z',hair,'#6c6e7a',1)+P('M0 -34Q-14 -30 -19 -12M1 -34Q15 -30 19 -12','none','#a9abb6',.8)}
 else if(fem){s+=P('M-23 6Q-29 -39 1 -39Q30 -39 24 6Q21 -12 14 -20Q7 -25 2 -30Q-4 -22 -12 -19Q-21 -13 -23 6Z',hair,'#05070d',1.1)+P('M-21 -14Q-27 12 -22 44Q-31 20 -27 -8ZM22 -14Q28 12 23 44Q32 20 28 -8Z',hair,'#05070d',1)+strand(2,-31,-12,-30,-21,-12,rim,1,.8)+strand(3,-31,16,-30,22,-10,rim,1,.8);s+='<g transform="translate(17 -27)">'+[0,72,144,216,288].map(d=>`<ellipse cx="0" cy="-4" rx="2.6" ry="4" fill="#f2a7b8" stroke="#5a2030" stroke-width=".7" transform="rotate(${d})"/>`).join('')+'<circle r="2" fill="#ffd56a"/></g>'}
 else if(brute){s+=P('M-21 -9Q-24 -34 0 -34Q24 -34 22 -9L19 -21L11 -25L0 -23L-11 -25L-19 -20Z',hair,'#05070d',1.2);for(let i=0;i<40;i++){const x=-16+r()*32,y=-29+r()*6;s+=strand(f(x),f(y),f(x+1),f(y-2),f(x+2),f(y-3),'#55505c',.7)}for(let i=0;i<70;i++){const x=-16+r()*34,y=17+r()*10;s+=`<circle cx="${f(x)}" cy="${f(y)}" r=".55" fill="#2a1a1c" opacity=".6"/>`}}
 else if(lord){s+=P('M-21 -6Q-27 -40 1 -40Q28 -40 23 -6L19 -24L8 -28L1 -19L-6 -28L-18 -23Z',hair,'#05070d',1.2);for(let i=0;i<9;i++)s+=strand(-16+i*4,-27,-14+i*3.6,-37,-6+i*2.4,-40,'#7b7890',.7,.8);s+=P('M-8 -40h18l-3 -11 -6 5 -6 -5Z','#d2a64f','#1a1205',1.2)+P('M-9 12Q1 9 11 12L15 24L11 14Q1 13 -7 14L-11 24Z',hair,'none',0)+P(`M-3 ${chin-5}Q1 ${chin-7} 5 ${chin-5}L1 ${chin+9}Z`,hair,'#05070d',.8)}
 else if(sold){const band=['#8f2e2c','#5b6b3a','#3d4f74'][a.face%3];s+=P('M-22 -6Q-28 -38 1 -38Q29 -38 23 -6L19 -19Q1 -24 -17 -19Z',hair,'#05070d',1.1);if(a.face%3===0){s+=P('M-22 -20Q0 -30 23 -20L22 -12Q0 -21 -21 -12Z',band,'#0b0508',1.1)}else if(a.face%3===1){for(let i=0;i<7;i++)s+=lock(-15+i*5,-26,-17+i*5.6,-16,-14+i*5+(r()-.5)*4,-9,3.4,hair)}else{s+=P('M-27 -18Q0 -52 28 -18Q0 -28 -27 -18Z','#4b4f58','#08090d',1.4)+P('M0 -38v-7',band,band,3)}}
 else{let m=P('M-22 -8Q-27 -38 2 -39Q28 -37 23 -8L18 -22Q4 -30 -14 -21Z',hair),hi='';
  const bangs=[[-17,-27,-27,-12,-27,9],[-11,-31,-19,-18,-13,-2],[-3,-33,-8,-19,-3,-5],[6,-33,8,-21,12,-9],[12,-30,19,-22,19,-6],[17,-26,27,-16,25,12],[-19,-22,-29,-6,-23,17],[19,-22,27,-6,30,6]];
  for(const [x,y,cx,cy,tx,ty] of bangs){const j=(r()-.5)*3;m+=lock(x,y,cx,cy,tx+j,ty+j,6,hair);hi+=strand(x,y+3,cx,cy,f(tx*.9),ty-6,rim,.5,.55)}
  for(let i=0;i<6;i++){const x=-15+i*6;m+=lock(x*.6,-33,x*1.2,-43-r()*3,x*1.7+(r()-.5)*5,-33+r()*10,4.5,hair)}
  s+=merge(m)+hi}
 return s}

// Head in profile, turned the way the body faces (to the right; the figure mirrors it for left).
export function sideHead(a,r){const skin=okColor(a.skin,'#d2a88e'),hair=okColor(a.hair,'#161a28'),elder=a.shape==='elder'||(a.face%4===1&&a.shape!=='female'&&a.shape!=='hero'),scar=a.face%4===3&&a.shape!=='female',K=shapeOf(a),fem=a.shape==='female',brute=a.shape==='brute',styled=HAIRS[a.hairStyle]?hairArt(a.hairStyle,'side',hair,elder?'#ffffff':'#6f93c9'):null,long=!styled&&a.hairStyle!=='short'&&!brute;
 const ex=EXPRESSIONS.includes(a.expression)?a.expression:'calm',mad=['angry','grit','shout'].includes(ex),wide=ex==='shocked',shut=ex==='closed',heavy=ex==='tired'||ex==='tears'||ex==='smirk'||elder;
 let s=styled?styled.behind:'';if(long){let m=P('M-4 -30Q-30 -26 -26 12L-8 10Z',hair);for(let i=0;i<7;i++)m+=lock(-16,-16,-34-r()*8,4+i*3,-34-r()*18+i*2,(fem?40:20)+r()*20+i*2,6,hair);s+=merge(m)}
 const jy=brute?30:K.chin-1;
 s+=P(fem?'M-14 -24Q3 -34 16 -21Q20 -14 18.5 -6Q19 -1 23 5Q23.5 7.5 19.5 8Q19 10 20 13Q22 15 19 16.5Q21 19 18 20Q17 25 11 24Q1 22 -6 15L-12 12Z':`M-14 -24Q4 -34 17 -21Q21 -13 19.5 -6Q21 0 24 6Q24 8.5 20.5 9L20 14L20.5 16.5L19 18.5Q20 ${jy} 12 ${jy}Q2 ${jy-1} -6 18L-12 14Z`,skin,'#3a2226',1.1);
 s+=P(`M-6 18Q2 ${jy} 13 ${jy}L18 ${jy-4}Q8 ${jy-6} -2 12Z`,mix(skin,'#4a2430',.45),'none',0,`opacity="0"`);
 s+=P('M-4 -2q-8 -5 -8 5q1 8 8 6',skin,'#241a1c',1.1);
 const bi=mad?-9:wide?-13:heavy?-10:-8.5,bo=mad?-4.5:wide?-13.5:ex==='tears'?-12:-9.5;
 s+=P(`M8 ${bi}L19.5 ${bo}`,'none',elder?'#e9e9ee':'#0b0d15',fem?1.2:brute?3.6:2.4);
 if(shut)s+=P('M10 -3Q15 0 19.5 -3','none','#0b0d15',1.6);
 else{const top=wide?-9:mad?-4.5:heavy?-4:fem?-8:-6.5,low=wide?2.5:fem?2:1.2;s+=P(`M10 -3Q15 ${top} 19.5 -3Q15 ${low} 10 -3Z`,'#f4efe9','#090a11',.9)+`<circle cx="16" cy="-3" r="${wide?1.3:1.9}" fill="${elder?'#e4483c':'#3a221c'}"/><circle cx="15.4" cy="-3.7" r=".6" fill="#fff"/>`+P(`M9 -3Q14 ${top-.5} 20 -3.5`,'none','#090a11',1.5)}
 if(fem)s+=P('M11 -6q-2 -2 -4 -2M13 -7q-1 -3 -3 -4','none','#0b0810',1.1)+'<ellipse cx="12" cy="8" rx="4.5" ry="2.6" fill="#d9606a" opacity=".3"/>';
 if(ex==='tears')s+=P('M15 1q-1 9 -5 14q-1 4 1 8','none','#dff2ff',1.8,'opacity=".9"');
 s+=ex==='shout'?P('M19.5 16.5Q16 17 16.5 19.5L19 19Z','#8c3a40','none',0)
  :ex==='grit'||ex==='tears'?P('M19.8 16.6L16 17.2','none','#6a3436',1.2)
  :wide?P('M20 15q-3 .5 -3 2t3 2Z','#4a1a1e','#2a1015',.8)
  :ex==='smirk'?P('M21 16Q15 18 10 13.5','none','#2a1015',1.4)
  :ex==='angry'?P('M20 16.5L12 17.5','none','#2a1015',1.5)
  :fem?P('M20 14.5Q17 13.5 14 16Q17 20 19.5 17Z','#c25566','none',0)+P('M20 16.3L14 16','none','#7c2c3a',.9):P('M20 16.5L16.5 17','none','#6a3436',1);
 if(elder)s+=P('M2 -20q7 -2 12 0M4 -16q6 -2 11 0M8 7q-2 6 1 10','none','#5a3a38',.8)+P(`M20 13Q14 12 10 19Q15 15 20 15ZM11 ${jy-2}L20 ${jy-5}Q21 ${jy+7} 17 ${jy+15}Q13 ${jy+6} 11 ${jy-2}Z`,'#e4e4ea','#8a8c96',.9);
 if(scar)s+=P('M12 -17L16 14','none','#a8453f',1.5)+P('M10 -10l6 -1M12 8l6 -1','none','#a8453f',.7);
 if(a.wounded){s+=P('M8 -22q6 4 5 10q-1 6 1 10q-7 -5 -7 -11Z','#7d1216','none',0,'opacity=".75"')+P('M19 17q2 5 -2 10','none','#8d161a',1.6);for(let i=0;i<14;i++)s+=`<circle cx="${f(-2+r()*22)}" cy="${f(-6+r()*26)}" r="${f(.3+r()*.9)}" fill="#7d1216" opacity=".8"/>`}
 if(styled)return s+styled.front;
 if(brute)return s+P('M-16 2Q-26 -32 2 -34Q20 -32 19 -17L10 -22L0 -21L-6 -8Z',hair,'#05070d',1.2);
 let m=P('M-18 6Q-30 -34 2 -36Q22 -35 22 -14Q12 -24 2 -24Q-2 -14 -8 -10Q-12 0 -18 6Z',hair);
 for(const [x,y,cx,cy,tx,ty] of [[10,-30,24,-26,24,-6],[4,-32,16,-24,13,-10],[-8,-26,-6,-8,-12,6],[-12,-22,-28,-10,-30,6]])m+=lock(x,y,cx,cy,tx,ty,6,hair);
 if(a.hairStyle==='tied'){m+=P('M-10 -32Q-18 -46 -6 -48Q4 -44 0 -34Z',hair);for(let i=0;i<5;i++)m+=lock(-8,-42,-26,-52+i*3,-36-r()*8,-34+i*9,5,hair)}
 s+=merge(m);if(a.hairStyle==='tied')s+=P('M-13 -37l11 -4 3 7 -11 4Z','#8d2f2c','#14070a',1.2);
 if(a.shape==='lord')s+=P('M-10 -36h18l-3 -11 -6 5 -6 -5Z','#d2a64f','#1a1205',1.2);
 if(a.shape==='soldier')s+=P('M-18 -20Q2 -32 22 -18L21 -11Q2 -24 -18 -12Z',['#8f2e2c','#5b6b3a','#3d4f74'][a.face%3],'#0b0508',1.1);
 return s}

function weapon(p,angle,era,drawn,trim){const len=drawn?96:78,blade=!drawn?'#1c212d':era==='future'?'#9ffdf0':era==='modern'?'#69727e':'#dfe8f2';
 let s=`<g transform="translate(${p[0]} ${p[1]}) rotate(${angle})">`+P('M-2.6 -8H2.6V13H-2.6Z','#3a2326','#06080e',1.2)+P('M-8 -11H8L6 -7H-6Z',trim,'#06080e',1.1)+P('M-1 13q-6 9 -2 18M1 13q4 10 1 16','none','#a8363a',1.6);
 if(era==='modern')s+=P(`M-3 -11V${-len*.72}Q0 ${-len*.76} 3 ${-len*.72}V-11Z`,blade,'#06080e',1.2);
 else{s+=P(`M-3.8 -11L-3.2 ${-len}L0 ${-len-13}L3.2 ${-len}L3.8 -11Z`,blade,'#06080e',1.3);if(drawn)s+=P(`M0 -14V${-len-6}`,'none','#7890ad',1)+P(`M-2.4 -16V${-len}`,'none','#ffffff',1,'opacity=".9"');else s+=P(`M-3.6 -22H3.6M-3.4 ${-len+10}H3.4`,'none',trim,2.4)}
 return s+'</g>'}
const BLADE={'Rising slash':32,'Lunge punch':96,Slash:58,'Sword high':-52,Guard:-28,Draw:74,Block:-58,Run:118,Sprint:-104,Stand:148,Walk:150,Punch:130};

const SIDEWAYS=['Walk','Walk step','Run','Sprint','Bow','Look back'];
// Where a character's head ends up in the panel, so speech tails can point at it.
export function headPoint(a){const R=RIG[a.pose]||RIG.Stand,kid=a.age==='child',base=+a.scale||1,k=base*(kid?.64:1),turn=a.facing==='left'?-1:1,y=(+a.y||380)+(kid?base*.36*170:0),x=+a.x||360;
 if(R.down&&a.shot!=='close')return{x:x-106*k*turn,y:y+152*k,r:30*k};
 return{x,y:y+((R.drop||0)-66)*k,r:30*k}}
export function figure(a,era,r){
 const R=RIG[a.pose]||RIG.Stand,kid=a.age==='child',cloth=okColor(a.cloth,'#27324a'),trim=okColor(a.trim,'#b99a5b'),skin=okColor(a.skin,'#d2a88e'),back=a.view==='back';
 const scale=(+a.scale||1)*(kid?.64:1),feet=kid?(+a.scale||1)*.36*170:0,turn=a.facing==='left'?-1:1,line=mix(cloth,'#000000',.7),pants=mix(cloth,'#05070d',.35),boots='#15161e';
 const ancient=era==='ancient'||era==='medieval';
 let out=`<g transform="translate(${+a.x||360} ${(+a.y||380)+feet}) scale(${f(scale*turn*(a.shape==='female'?88:a.shape==='brute'?112:100))/100} ${scale})${R.rot?` rotate(${R.rot} 0 40)`:''}${R.down&&a.shot!=='close'?' translate(0 112) rotate(-90 0 40)':''}">`;
 if(a.art&&/^data:image\/png;base64,[\w+/=]+$/.test(a.art))return out+`<image href="${a.art}" x="-100" y="-110" width="200" height="290"/></g>`;
 const air=a.pose==='Jump'||a.pose==='Flying kick';
 if(a.shot!=='close'&&!R.down)out+=`<ellipse cx="2" cy="165" rx="${air?30:54}" ry="${air?5:8}" fill="#1a1c22" opacity="${air?.1:.16}"/>`+(air?'':`<ellipse cx="2" cy="163" rx="40" ry="5" fill="#101218" opacity=".3"/>`);
 const hipY=48+R.drop,lean=R.lean*Math.PI/180;
 // Upper body rotates about the hips; arm joints are authored relative to an upright torso.
 const up=p=>{const x=p[0],y=p[1]+R.drop-hipY;return[f(x*Math.cos(lean)-y*Math.sin(lean)),f(hipY+x*Math.sin(lean)+y*Math.cos(lean))]};
 const sL=up([-19,-34]),sR=up([19,-34]),hL=[-9,hipY],hR=[10,hipY];
 const leg=(h,[k,an],far)=>{const c=far?mix(pants,'#000000',.25):pants;return limb([h,k,an],[24,17,15],c,line)+P(`M${f(k[0]+(an[0]-k[0])*.48-8)} ${f(k[1]+(an[1]-k[1])*.48)}l16 2M${f(k[0]+(an[0]-k[0])*.62-7)} ${f(k[1]+(an[1]-k[1])*.62)}l14 3`,'none',trim,1.8,'opacity=".75"')+(R.lotus?'':boot(k,an,boots,trim,!SIDEWAYS.includes(a.pose)))};
 const arm=(sh,[e,h],far,open)=>{const E=up(e),H=up(h),c=far?mix(cloth,'#000000',.24):cloth,fore=[f(E[0]+(H[0]-E[0])*.55),f(E[1]+(H[1]-E[1])*.55)];if(a.build==='muscular'){const sk=far?mix(skin,'#3a1a26',.28):skin,bulge=P(`M${f(sh[0]*.55+E[0]*.45-4)} ${f(sh[1]*.55+E[1]*.45-9)}q11 9 1 20M${f(E[0]-3)} ${f(E[1]+6)}q7 8 3 17`,'none',mix(skin,'#3a1a26',.55),1.6);return limb([sh,E,H],[31,21,11],sk,line)+bulge+limb([fore,H],[15,12],'#1b1c27','#05070d')+hand(H,E,sk,open)}return limb([sh,E,H],[19,15,9],c,line)+limb([fore,H],[12,10],'#1b1c27','#05070d')+hand(H,E,skin,open)};
 const palm=a.pose==='Palm strike',armed=a.weapon==='drawn'||a.weapon==='sheathed';
 out+=arm(sL,R.aL,true,false);
 if(!R.lotus)out+=leg(hL,R.lL,true)+leg(hR,R.lR,false);
 // robe skirt panels follow the thighs so the legs stay readable
 const panel=(h,k,dir,fill)=>{const t=ancient?.86:.42,x=h[0]+(k[0]-h[0])*t,y=h[1]+(k[1]-h[1])*t;return P(`M${h[0]-10} ${h[1]-7}L${h[0]+10} ${h[1]-7}Q${f(x+16)} ${f((h[1]+y)/2)} ${f(x+dir*19)} ${f(y+6)}L${f(x+dir*4)} ${f(y-1)} ${f(x-dir*10)} ${f(y+9)}Q${f(x-15)} ${f((h[1]+y)/2)} ${h[0]-10} ${h[1]-7}Z`,fill,'none',0)+P(`M${h[0]+10} ${h[1]}Q${f(x+16)} ${f((h[1]+y)/2)} ${f(x+dir*19)} ${f(y+6)}M${h[0]-10} ${h[1]}Q${f(x-15)} ${f((h[1]+y)/2)} ${f(x-dir*10)} ${f(y+9)}`,'none',line,1.5)+P(`M${h[0]} ${h[1]}Q${f((h[0]+x)/2+3)} ${f((h[1]+y)/2)} ${f(x+dir*5)} ${f(y)}`,'none','#05070d',1.3,'opacity=".7"')+P(`M${f(x+dir*19)} ${f(y+6)}L${f(x+dir*4)} ${f(y-1)} ${f(x-dir*10)} ${f(y+9)}`,'none',trim,1.8)};
 if(!R.lotus)out+=panel(hL,R.lL[0],-1,mix(cloth,'#000000',.2))+panel(hR,R.lR[0],1,cloth);
 else out+=lotusLegs(cloth,trim,line,skin,boots);
 // torso: shoulders, chest and narrow waist
 const T=(x,y)=>up([x,y]).join(' ');
 const closeUp=a.shot==='close';if(closeUp)out+=arm(sR,RIG.Stand.aR,false,false);
 // Seen from behind, both shoulders tuck under the back so the arms grow out of it.
 if(back&&!closeUp)out+=arm(sR,R.aR,false,palm);
 out+=P(`M${T(-9,-46)}L${T(9,-46)}Q${T(23,-44)} ${T(26,-33)}L${T(19,-6)} ${T(13,22)} ${T(17,50)}Q${T(0,58)} ${T(-17,50)}L${T(-13,22)} ${T(-20,-6)} ${T(-26,-33)}Q${T(-23,-44)} ${T(-9,-46)}Z`,cloth,'none',0)+P(`M${T(-17,50)}L${T(-13,22)} ${T(-20,-6)} ${T(-26,-33)}Q${T(-23,-44)} ${T(-9,-46)}M${T(9,-46)}Q${T(23,-44)} ${T(26,-33)}L${T(19,-6)} ${T(13,22)} ${T(17,50)}`,'none',line,1.8);
 out+=P(`M${T(-26,-33)}L${T(-20,-6)} ${T(-13,22)} ${T(-17,50)} ${T(-6,52)} ${T(-6,10)} ${T(-14,-26)}Z`,'#05070d','none',0,'opacity=".45"');
 
 if(back){out+=P(`M${T(0,-44)}Q${T(3,0)} ${T(0,48)}M${T(-17,-30)}Q${T(-6,-18)} ${T(-4,0)}M${T(17,-30)}Q${T(6,-18)} ${T(4,0)}`,'none','#05070d',1.5,'opacity=".75"')}
 else{out+=P(`M${T(-9,-46)}L${T(1,-18)} ${T(9,-46)}Z`,skin,line,1)+P(`M${T(-12,-46)}L${T(-5,-47)} ${T(10,-12)} ${T(-8,24)} ${T(-13,20)} ${T(3,-10)}Z`,trim,'#0b0e16',1.2)+P(`M${T(11,-46)}L${T(5,-47)} ${T(-1,-29)} ${T(3,-22)}Z`,trim,'#0b0e16',1.2)}
 for(let i=0;i<9;i++){const x=-15+i*3.7;out+=P(`M${T(x,27)}q${f((r()-.5)*7)} -8 ${f((r()-.5)*9)} -${f(10+r()*12)}`,'none','#05070d',.8,'opacity=".6"')}
 // sash and its trailing ends
 out+=P(`M${T(-15,23)}Q${T(0,29)} ${T(15,23)}L${T(16,37)}Q${T(0,43)} ${T(-16,37)}Z`,ancient?'#7e2a2d':'#232633','#0b0e16',1.4)+P(`M${T(-14,28)}Q${T(0,33)} ${T(14,28)}M${T(-15,33)}Q${T(0,38)} ${T(15,33)}`,'none','#05070d',.8,'opacity=".7"');
 if(ancient)out+=P(`M${T(-13,33)}C${T(-36,38)} ${T(-30,62)} ${T(-56,66)}L${T(-42,70)} ${T(-50,80)}C${T(-24,72)} ${T(-26,50)} ${T(-8,39)}Z`,'#8f3032','#12070a',1.2);
 if(era==='medieval')out+=P(`M${T(-26,-34)}Q${T(0,-24)} ${T(26,-34)}L${T(22,-14)} ${T(0,-6)} ${T(-22,-14)}Z`,'#6f675a',line,1.5);
 if(era==='future')out+=P(`M${T(-27,-38)}L${T(-8,-38)} ${T(-6,-14)} ${T(-22,-18)}ZM${T(27,-38)}L${T(8,-38)} ${T(6,-14)} ${T(22,-18)}Z`,'#6d7f95','#0b0e16',1.4)+P(`M${T(-8,0)}H${T(8,0).split(' ')[0]}`,'none','#8ff0e4',2);
 if(era==='modern'&&!back)out+=P(`M${T(0,-18)}L${T(0,22)}`,'none','#cfd3da',1.6)+P(`M${T(-13,2)}L${T(-4,2)}M${T(5,2)}L${T(13,2)}`,'none','#05070d',1.4);
 // neck and head
 const side=!back&&(a.view==='side'||(a.view!=='front'&&SIDEWAYS.includes(a.pose)));
 const nk=up([0,-46]),hd=up([back?0:side?4:2,-66]);
 const nl=`M${nk[0]-12} ${nk[1]+4}Q${nk[0]-8} ${nk[1]-2} ${hd[0]-9} ${hd[1]+8}`,nr=`M${nk[0]+12} ${nk[1]+4}Q${nk[0]+8} ${nk[1]-2} ${hd[0]+9} ${hd[1]+8}`;
 out+=P(`${nl}L${hd[0]+9} ${hd[1]+8}Q${nk[0]+8} ${nk[1]-2} ${nk[0]+12} ${nk[1]+4}L${T(1,-30)}Z`,back?mix(skin,'#3a1a26',.2):skin,'none',0)+P(`M${hd[0]-9} ${hd[1]+8}L${hd[0]+9} ${hd[1]+8}L${hd[0]+8} ${hd[1]+23}Q${hd[0]} ${hd[1]+28} ${hd[0]-8} ${hd[1]+20}Z`,mix(skin,'#3a1a26',.35),'none',0,'opacity=".6"')+P(nl+nr,'none','#2a1a1e',1.3);
 out+=`<g transform="translate(${hd[0]} ${hd[1]}) rotate(${f(R.lean*(side?.6:.35)+(back?0:(a.face%3-1)*3+2)+(a.gaze==='down'?20:0))}) scale(${f((a.pose==='Look back'?-.88:.88)*shapeOf(a).w*(kid?1.4:1)*100)/100} ${kid?1.18:.84})">`+(side?sideHead(a,r):head(a,r,{back}))+'</g>';
 // collar scarf wraps over the chin line
 if(a.scarf)out+=P(`M${T(-15,-46)}Q${T(0,-35)} ${T(15,-46)}L${T(20,-36)}Q${T(0,-24)} ${T(-20,-36)}Z`,okColor(a.scarf,'#8f2e2c'),'#12070a',1.4)+P(`M${T(-16,-44)}Q${T(0,-32)} ${T(17,-43)}M${T(-18,-39)}Q${T(0,-28)} ${T(19,-37)}`,'none','#12070a',1)+P(`M${T(-16,-42)}C${T(-42,-46)} ${T(-46,-18)} ${T(-74,-22)}L${T(-58,-14)} ${T(-68,-4)}C${T(-38,-8)} ${T(-34,-30)} ${T(-14,-33)}Z`,okColor(a.scarf,'#8f2e2c'),'#12070a',1.3);
 if(!closeUp&&!back)out+=arm(sR,R.aR,false,palm);
 if(armed&&!R.down){const drawn=a.weapon==='drawn',p=drawn?up(R.aR[1]):up([-14,34]);out+=weapon(p,drawn?(BLADE[a.pose]??62):-128,era,drawn,trim)}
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
