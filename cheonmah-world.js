// World builder: every place is a procedurally built strip of land with fixed objects.
// A panel is a camera looking at that strip, so trees, rocks and remains stay where they are
// from panel to panel and page to page. scene.world = {biome,time,seed,x,stains,remains}
const hash=(...v)=>{let h=2166136261;for(const c of v.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const rand=seed=>{let x=seed||9;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}};
const f=n=>Math.round(n*10)/10;
const P=(d,fill,stroke='none',w=1,o=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${o<1?` opacity="${o}"`:''}/>`;
const E=(x,y,rx,ry,fill,o=1)=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${o<1?` opacity="${o}"`:''}/>`;
const mix=(c,to,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-t)+parseInt(to.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
export const TIMES={
 day:{sky:['#6f93ad','#d9e0d6'],haze:'#c4d2cb',tint:'#000000',amount:0,orb:'#f7f1dc'},
 dusk:{sky:['#3c3558','#e79a63'],haze:'#b98a78',tint:'#3a1830',amount:.22,orb:'#ffd39a'},
 night:{sky:['#070b1c','#26395c'],haze:'#2d3f60',tint:'#050a24',amount:.55,orb:'#dfe8ff'},
 blood:{sky:['#17030a','#7c1418'],haze:'#5c161c',tint:'#2a0008',amount:.5,orb:'#d3201c'},
 fire:{sky:['#210a0c','#c4521f'],haze:'#8a3a24',tint:'#2c0800',amount:.35,orb:'#ffb347'}
};
export const BIOMES={
 forest:{ground:['#6d5a3f','#3f3122'],path:'#8c7450',far:'#5d7a6c',mid:'#2f4f42',tufts:['#55703a','#3d5a32','#7a7b3c'],objects:{tree:5,pine:4,bush:3,rock:2,log:1,stump:1,fern:3},cover:'tree'},
 mountain:{ground:['#85807a','#48423f'],path:'#a39a8a',far:'#6d7f95',mid:'#4a566a',tufts:['#777a52','#5e6446'],objects:{rock:5,boulder:3,pine:2,bush:1,deadtree:2},cover:'rock'},
 village:{ground:['#86704e','#4c3a27'],path:'#a98e62',far:'#6c7a72',mid:'#3f5142',tufts:['#6f7a3c','#8a7a42'],objects:{house:4,fence:3,tree:2,barrel:2,cart:1,rock:1},cover:'house'},
 courtyard:{ground:['#8d877c','#55504a'],path:'#a9a294',far:'#5c6874',mid:'#3c3a42',tufts:['#6c7054'],objects:{pillar:4,lantern:3,wall:5,rock:1},cover:'pillar',stone:true},
 cave:{ground:['#3c3a40','#17161c'],path:'#4a4750',far:'#25242e',mid:'#191821',tufts:['#3d4a44'],objects:{stalag:5,boulder:3,rock:3,crystal:1},cover:'rock',indoor:true},
 bridge:{ground:['#807a72','#4a453f'],path:'#96907f',far:'#647a8c',mid:'#3d5060',tufts:['#5e6a4a'],objects:{post:6,lantern:1},cover:'none',stone:true}
};
// Story place name -> land and time. Places that only name a mood (night, blood, black) keep the previous land.
export const PLACE_WORLD={mountain:['mountain','day'],forest:['forest','day'],gate:['courtyard','dusk'],bridge:['bridge','day'],courtyard:['courtyard','day'],village:['village','day'],hall:['courtyard','dusk'],cave:['cave','night'],night:[null,'night'],blood:[null,'blood'],fire:['village','fire'],black:[null,'night']};
export function visit(memory,place,story=''){const [biome,time]=PLACE_WORLD[place]||[null,'day'];const land=biome||memory.biome||'forest';memory.biome=land;
 const at=(memory.locations??={})[land]??={biome:land,seed:hash(story,land),stains:[],remains:[],actors:{}};at.time=time;return at}

const DRAW={
 tree:(r,s,c)=>{const t=mix('#4b3526',c.tint,c.amount),leaf=mix(['#2f5a36','#3c6a3a','#27503f'][r()*3|0],c.tint,c.amount),hi=mix(leaf,'#b8d070',.28);let g=P(`M${-14*s} 0Q${-8*s} ${-8*s} ${-9*s} ${-90*s}L${-5*s} ${-190*s}L${6*s} ${-190*s}L${10*s} ${-90*s}Q${9*s} ${-8*s} ${17*s} 0L${5*s} ${-4*s}L0 ${4*s}L${-6*s} ${-3*s}Z`,t,'#150c08',1.6)+P(`M${-2*s} ${-20*s}q${-4*s} ${-40*s} ${s} ${-90*s}M${4*s} ${-40*s}q${3*s} ${-30*s} 0 ${-70*s}M${-5*s} ${-130*s}L${-34*s} ${-178*s}M${6*s} ${-140*s}L${38*s} ${-186*s}`,'none','#150c08',1.4*s,.7);
  for(let i=0;i<11;i++){const x=(r()-.5)*140*s,y=-135*s-r()*150*s,w=(30+r()*32)*s;g+=P(`M${f(x-w)} ${f(y)}q${f(w*.2)} ${f(-w*.8)} ${f(w)} ${f(-w*.7)}q${f(w*.9)} ${f(-w*.1)} ${f(w)} ${f(w*.7)}q${f(-w*.4)} ${f(w*.6)} ${f(-w)} ${f(w*.4)}q${f(-w*.7)} ${f(w*.3)} ${f(-w)} ${f(-w*.4)}Z`,i%3?leaf:mix(leaf,'#000000',.25),'#0c1a10',1)+P(`M${f(x-w*.6)} ${f(y-w*.3)}q${f(w*.4)} ${f(-w*.4)} ${f(w*.9)} ${f(-w*.2)}`,'none',hi,2.2*s,.6)}return g},
 pine:(r,s,c)=>{const leaf=mix('#24483a',c.tint,c.amount);let g=P(`M${-6*s} 0L${-3*s} ${-60*s}H${3*s}L${6*s} 0Z`,mix('#43301f',c.tint,c.amount),'#150c08',1.2);for(let i=0;i<6;i++){const y=(-40-i*36)*s,w=(62-i*8)*s;g+=P(`M0 ${f(y-56*s)}L${f(w)} ${f(y)}Q${f(w*.4)} ${f(y-6*s)} ${f(w*.2)} ${f(y+6*s)}Q0 ${f(y-8*s)} ${f(-w*.3)} ${f(y+5*s)}Q${f(-w*.5)} ${f(y-6*s)} ${f(-w)} ${f(y)}Z`,i%2?leaf:mix(leaf,'#000000',.2),'#0a1712',1)}return g},
 deadtree:(r,s,c)=>P(`M${-8*s} 0L${-4*s} ${-110*s}L${-34*s} ${-150*s}L${-2*s} ${-128*s}L${2*s} ${-185*s}L${7*s} ${-116*s}L${36*s} ${-142*s}L${8*s} ${-96*s}L${10*s} 0Z`,mix('#4a3d33',c.tint,c.amount),'#120c09',1.6),
 bush:(r,s,c)=>{const leaf=mix('#3b5e34',c.tint,c.amount);let g='';for(let i=0;i<7;i++){const x=(r()-.5)*70*s,y=-r()*26*s;g+=E(x,y-8*s,(14+r()*13)*s,(11+r()*8)*s,i%2?leaf:mix(leaf,'#000000',.25))}for(let i=0;i<14;i++)g+=P(`M${f((r()-.5)*80*s)} ${f(-r()*36*s)}l${f(5*s)} ${f(-6*s)}`,'none',mix(leaf,'#d0e080',.35),1.6*s,.8);return g},
 fern:(r,s,c)=>{let g='';for(let i=-3;i<=3;i++)g+=P(`M0 0Q${i*9*s} ${-34*s} ${i*18*s} ${(-14-r()*14)*s}`,'none',mix('#55813a',c.tint,c.amount),3*s);return g},
 rock:(r,s,c)=>{const q=mix('#77736e',c.tint,c.amount),w=(20+r()*22)*s;return P(`M${-w} 0L${-w*.75} ${-w*.55}L${-w*.15} ${-w*.8}L${w*.6} ${-w*.62}L${w} 0Z`,q,'#17151a',1.4)+P(`M${-w*.15} ${-w*.8}L${w*.1} ${-w*.25}L${w} 0L${w*.6} ${-w*.62}Z`,mix(q,'#000000',.3))},
 boulder:(r,s,c)=>DRAW.rock(r,s*2.4,c),
 log:(r,s,c)=>P(`M${-70*s} ${-26*s}H${62*s}Q${76*s} ${-13*s} ${62*s} 0H${-70*s}Z`,mix('#5a3f2a',c.tint,c.amount),'#170d07',1.6)+E(-70*s,-13*s,8*s,13*s,mix('#b08d62',c.tint,c.amount))+P(`M${-50*s} ${-18*s}h${40*s}M${-10*s} ${-8*s}h${56*s}`,'none','#170d07',1.2,.7),
 stump:(r,s,c)=>P(`M${-26*s} 0L${-17*s} ${-10*s}V${-34*s}H${17*s}V${-10*s}L${28*s} 0Z`,mix('#55402d',c.tint,c.amount),'#170d07',1.6)+E(0,-34*s,17*s,6*s,mix('#b39268',c.tint,c.amount)),
 house:(r,s,c)=>{const wall=mix(['#b49a74','#a38a6c','#8f7a62'][r()*3|0],c.tint,c.amount),roof=mix('#4a3438',c.tint,c.amount),w=80*s;let g=P(`M${-w} 0V${-95*s}H${w}V0Z`,wall,'#1c100c',2)+P(`M${-w*1.28} ${-90*s}Q${-w*.9} ${-100*s} ${-w*.55} ${-150*s}H${w*.55}Q${w*.9} ${-100*s} ${w*1.28} ${-90*s}Z`,roof,'#140a0c',2);
  for(let i=-5;i<=5;i++)g+=P(`M${i*w*.1} ${-148*s}L${i*w*.21} ${-92*s}`,'none','#140a0c',1,.6);g+=P(`M${-18*s} 0V${-62*s}H${18*s}V0`,mix('#33221a',c.tint,c.amount),'#140a0c',1.6)+P(`M${-62*s} ${-66*s}h${28*s}v${26*s}h${-28*s}ZM${34*s} ${-66*s}h${28*s}v${26*s}h${-28*s}Z`,c.amount>.3?'#ffc56a':'#5a4636','#1c100c',2)+P(`M${-w} ${-95*s}V0M${w} ${-95*s}V0`,'none','#3a2418',6*s);return g},
 fence:(r,s,c)=>{let g='';for(let i=0;i<6;i++)g+=P(`M${(-60+i*24)*s} 0V${(-42-r()*8)*s}`,'none',mix('#6a4a30',c.tint,c.amount),6*s);return g+P(`M${-66*s} ${-30*s}L${66*s} ${-27*s}M${-66*s} ${-14*s}L${66*s} ${-12*s}`,'none',mix('#5a3e28',c.tint,c.amount),4*s)},
 barrel:(r,s,c)=>P(`M${-17*s} 0Q${-24*s} ${-22*s} ${-17*s} ${-44*s}H${17*s}Q${24*s} ${-22*s} ${17*s} 0Z`,mix('#6e4a2c',c.tint,c.amount),'#180c06',1.6)+P(`M${-20*s} ${-12*s}H${20*s}M${-20*s} ${-32*s}H${20*s}`,'none','#2a2a30',3*s),
 cart:(r,s,c)=>P(`M${-55*s} ${-52*s}H${45*s}L${38*s} ${-22*s}H${-48*s}ZM${45*s} ${-30*s}L${92*s} ${-8*s}`,mix('#6a482e',c.tint,c.amount),'#180c06',3)+`<circle cx="${-25*s}" cy="${-18*s}" r="${18*s}" fill="none" stroke="#24150c" stroke-width="${5*s}"/>`,
 pillar:(r,s,c)=>P(`M${-14*s} 0V${-210*s}H${14*s}V0Z`,mix('#7c2a32',c.tint,c.amount),'#1c0a0e',2)+P(`M${-24*s} ${-210*s}h${48*s}v${-16*s}h${-48*s}ZM${-20*s} 0h${40*s}v${-14*s}h${-40*s}Z`,mix('#3a2a2c',c.tint,c.amount),'#1c0a0e',2),
 wall:(r,s,c)=>P(`M${-90*s} 0V${-105*s}H${90*s}V0Z`,mix('#b9ad98',c.tint,c.amount),'#2a2228',1.6)+P(`M${-100*s} ${-105*s}Q0 ${-132*s} ${100*s} ${-105*s}L${90*s} ${-96*s}H${-90*s}Z`,mix('#3c3a46',c.tint,c.amount),'#17151e',2)+P(`M${-90*s} ${-26*s}H${90*s}`,'none','#6a6054',4*s),
 lantern:(r,s,c)=>P(`M0 0V${-92*s}`,'none','#2a1a14',6*s)+E(0,-108*s,30*s,34*s,'#ffb347',.16)+P(`M${-12*s} ${-122*s}H${12*s}L${15*s} ${-106*s}L${10*s} ${-92*s}H${-10*s}L${-15*s} ${-106*s}Z`,'#ffb347','#3a1408',2),
 post:(r,s,c)=>P(`M${-8*s} 0V${-66*s}H${8*s}V0Z`,mix('#6c6258',c.tint,c.amount),'#1a1614',1.6)+E(0,-68*s,11*s,7*s,mix('#8a8074',c.tint,c.amount))+P(`M0 ${-52*s}H${120*s}`,'none',mix('#5a4a38',c.tint,c.amount),8*s),
 stalag:(r,s,c)=>P(`M${-26*s} 0L${-6*s} ${-(70+r()*90)*s}L${6*s} ${-40*s}L${28*s} 0Z`,mix('#3a3844',c.tint,c.amount*.5),'#0e0d13',1.4),
 crystal:(r,s,c)=>E(0,-20*s,40*s,34*s,'#6fd8ff',.14)+P(`M0 0L${-14*s} ${-34*s}L${-4*s} ${-50*s}L${6*s} ${-30*s}L${14*s} ${-40*s}L${12*s} 0Z`,'#8fe4ff','#1b4a66',1.4)
};
const pick=(r,table)=>{let n=r()*Object.values(table).reduce((a,b)=>a+b,0);for(const[k,w]of Object.entries(table))if((n-=w)<0)return k;return Object.keys(table)[0]};
// Objects standing on the back edge of the ground between two world x positions.
export function objectsBetween(w,from,to){const B=BIOMES[w.biome]||BIOMES.forest,out=[];for(let i=Math.floor(from/92);i<=Math.ceil(to/92);i++){const r=rand(hash(w.seed,'obj',i));out.push({kind:pick(r,B.objects),x:Math.round(i*92+r()*64),depth:Math.round(r()*100)/100,seed:hash(w.seed,'shape',i)})}return out}
export function worldTags(w){const B=BIOMES[w.biome]||BIOMES.forest,near=objectsBetween(w,w.x-360,w.x+360);
 return['biome:'+w.biome,'time:'+w.time,B.indoor?'indoor':'outdoor',B.stone?'ground:stone':'ground:dirt','cover:'+(near.some(o=>o.kind===B.cover||B.cover==='rock'&&o.kind==='boulder')?B.cover:'none'),...new Set(near.map(o=>'object:'+o.kind)),...(w.remains?.length?['hazard:corpses']:[]),...(w.stains?.length?['ground:blood']:[])]}

export function drawWorld(w,h){const B=BIOMES[w.biome]||BIOMES.forest,c=TIMES[w.time]||TIMES.day,hz=Math.round(h*.57),cam=+w.x||0,tone=(col,k=1)=>mix(col,c.tint,c.amount*k);
 let s=P(`M0 0H720V${h}H0Z`,c.sky[0]);for(let i=1;i<9;i++)s+=P(`M0 ${hz*i/10}H720V${hz+4}H0Z`,mix(c.sky[0],c.sky[1],i/8));
 const sr=rand(hash(w.seed,'sky',w.time));
 if(!B.indoor){const ox=((sr()*600+80-cam*.02)%900+900)%900-90,oy=hz*(.12+sr()*.25);s+=E(ox,oy,62,62,c.orb,.16)+E(ox,oy,38,38,c.orb,.95);
  if(w.time==='night'||w.time==='blood')for(let i=0;i<60;i++)s+=E(sr()*720,sr()*hz*.6,.6+sr()*1.2,.6+sr()*1.2,'#ffffff',.5);
  else for(let i=0;i<5;i++){const x=((sr()*900-cam*.05)%900+900)%900-90,y=hz*(.08+sr()*.3);s+=E(x,y,70+sr()*80,9+sr()*10,'#ffffff',.22)+E(x+30,y-8,45,12,'#ffffff',.2)}}
 // two far ridges with their own parallax
 for(const[layer,par,base,amp,col]of[['far',.12,hz-46,190,B.far],['mid',.3,hz-8,96,B.mid]]){let d=`M-40 ${hz+10}`;const step=layer==='far'?150:70,off=cam*par;
  for(let i=Math.floor((off-60)/step)-1;i<=Math.ceil((off+780)/step)+1;i++){const r=rand(hash(w.seed,layer,i)),x=i*step-off,y=base-r()*amp;d+=layer==='mid'&&w.biome==='forest'?`L${f(x)} ${f(base-14)}L${f(x+step*.3)} ${f(y-34)}L${f(x+step*.55)} ${f(base-20)}L${f(x+step*.75)} ${f(y-6)}`:`L${f(x)} ${f(y+amp*.4)}L${f(x+step*.45)} ${f(y-(layer==='far'?60:0))}`}
  s+=P(d+`L780 ${hz+10}Z`,mix(tone(col,.7),c.haze,layer==='far'?.5:.22));
  if(layer==='far')s+=P(`M0 ${hz-70}H720V${hz}H0Z`,c.haze,'none',0,.35)}
 // ground: soil, worn path, pebbles and plants
 s+=P(`M0 ${hz}H720V${h}H0Z`,tone(B.ground[0]));for(let i=1;i<7;i++)s+=P(`M0 ${hz+(h-hz)*i/7}H720V${h}H0Z`,tone(mix(B.ground[0],B.ground[1],i/6)));
 const wave=x=>Math.sin((x+cam)/190)*18;let top='',bot='';for(let x=-20;x<=740;x+=76){top+=(x<0?'M':'L')+x+' '+f(hz+(h-hz)*.3+wave(x));bot='L'+x+' '+f(hz+(h-hz)*.62+wave(x)*1.6)+bot}
 s+=P(top+bot+'Z',tone(B.path),'none',0,.75);
 const cell=90;for(let i=Math.floor((cam-520)/cell);i<=Math.ceil((cam+520)/cell);i++){const r=rand(hash(w.seed,'soil',i));
  for(let k=0;k<9;k++){const d=r(),y=hz+6+d*d*(h-hz),sc=.5+d*1.3,x=(i*cell+r()*cell-cam)*(.75+d*.35)+360;
   if(B.stone){s+=P(`M${f(x-34*sc)} ${f(y)}h${f(68*sc)}l${f(8*sc)} ${f(16*sc)}`,'none','#2c2830',1,.35);continue}
   if(k<3)s+=E(x,y,(3+r()*5)*sc,(2+r()*2)*sc,tone(mix(B.ground[0],'#ffffff',.18)))+E(x,y+2*sc,(3+r()*4)*sc,1.6*sc,'#000000',.25);
   else if(k<7){let g='';for(let j=-2;j<=2;j++)g+=`M${f(x+j*3*sc)} ${f(y)}q${f(j*2*sc)} ${f(-6*sc)} ${f(j*5*sc+(r()-.5)*5)} ${f(-(8+r()*10)*sc)}`;s+=P(g,'none',tone(B.tufts[r()*B.tufts.length|0]),1.8*sc)}
   else s+=E(x,y,(16+r()*30)*sc,(3+r()*6)*sc,k===7?'#000000':tone(mix(B.ground[0],'#d8b880',.3)),.2)}}
 // what happened here stays here
 for(const st of w.stains||[]){const x=st.x-cam+360;if(x<-160||x>880)continue;const r=rand(hash(w.seed,'stain',st.x)),y=hz+(h-hz)*(.25+r()*.5);s+=E(x,y,40+r()*55,8+r()*9,'#4e060a',.85);for(let k=0;k<12;k++)s+=E(x+(r()-.5)*200,y+(r()-.5)*44,2+r()*7,1.5+r()*3,'#6a0a10',.85)}
 // standing objects: far ones smaller; the middle of the panel stays open for the actors
 for(const o of objectsBetween(w,cam-620,cam+620).sort((a,b)=>a.depth-b.depth)){const x=(o.x-cam)*(.8+o.depth*.25)+360,middle=Math.abs(x-360)<170,d=middle?o.depth*.25:o.depth,y=hz+4+d*(h-hz)*.22,sc=(.62+d*.7)*(middle?.8:1);
  s+=`<g transform="translate(${f(x)} ${f(y)})">`+E(0,2,46*sc,7*sc,'#000000',.28)+DRAW[o.kind](rand(o.seed),sc,c)+'</g>'}
 // big trunks or rocks framing the edges
 for(let i=Math.floor((cam*1.35-500)/520);i<=Math.ceil((cam*1.35+500)/520);i++){const r=rand(hash(w.seed,'near',i)),x=i*520+r()*160-cam*1.35+360;if(x>70&&x<650)continue;
  s+=`<g transform="translate(${f(x)} ${h+20})">`+(w.biome==='forest'?P(`M-44 0Q-26 -40 -28 ${-h}H26Q24 -40 50 0Z`,tone('#33241a'),'#0c0705',2.5)+P(`M-12 -60q-8 ${-h*.4} 2 ${-h*.7}M10 -100q6 ${-h*.3} -2 ${-h*.6}`,'none','#0c0705',3,.7):DRAW[w.biome==='courtyard'?'pillar':'boulder'](r,w.biome==='courtyard'?2.2:1.6,c))+'</g>'}
 if(w.time==='day'&&!B.indoor)for(let i=0;i<3;i++){const x=120+i*230-(cam*.1)%230;s+=P(`M${f(x)} 0h60L${f(x-130)} ${h}h-90Z`,'#fff6d0','none',0,.07)}
 return s}
