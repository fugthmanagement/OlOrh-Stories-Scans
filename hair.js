// Manhwa hair system. Head space: origin at neck base, crown y=-112, eyes y=-56, chin y=-10.
// Each style is data: fringe shape, side length, back length and extras, so new styles need no new drawing code.
const INK="#1d1c24";
const p=(d,f="none",s=INK,w=2,extra="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
// Fringe strands run right to left: [rootX,rootY,tipX,tipY]
const fringes={
 spiky:[[38,-70,35,-48],[27,-84,17,-55],[11,-90,0,-50],[-5,-91,-15,-58],[-20,-85,-30,-50],[-34,-76,-41,-55]],
 comma:[[38,-72,40,-46],[30,-90,20,-66],[14,-98,26,-54],[-2,-96,-26,-62],[-22,-88,-37,-56],[-35,-76,-41,-52]],
 curtain:[[39,-64,42,-38],[30,-80,31,-55],[12,-96,27,-64],[2,-102,0,-96],[-10,-96,-27,-64],[-30,-80,-31,-55],[-39,-64,-42,-38]],
 blunt:[[38,-70,35,-60],[24,-74,20,-60],[8,-76,4,-61],[-8,-76,-12,-60],[-24,-74,-29,-60],[-37,-70,-39,-56]],
 messy:[[38,-68,44,-44],[29,-86,13,-48],[15,-92,20,-60],[1,-92,-10,-46],[-14,-90,-9,-62],[-23,-84,-37,-48],[-35,-76,-36,-60]],
 swept:[[39,-70,40,-58],[30,-92,10,-82],[12,-102,-20,-84],[-10,-102,-36,-74],[-30,-90,-42,-58]],
 parted:[[39,-66,41,-44],[30,-84,28,-58],[20,-94,6,-66],[18,-98,-22,-70],[-12,-92,-38,-54]],
 bare:[[38,-72,37,-66],[22,-90,18,-88],[0,-95,-4,-93],[-22,-90,-25,-87],[-37,-72,-39,-64]],
 curls:[[38,-68,32,-52],[25,-82,16,-64],[9,-86,1,-66],[-8,-86,-17,-64],[-25,-82,-33,-58],[-37,-70,-41,-52]]
};
export const hairCatalog={
 "two-block":{label:"Korean two-block",fringe:"parted",side:-60,top:-128,shaved:true,tags:["korean","modern","short"]},
 "comma":{label:"Comma hair",fringe:"comma",side:-44,top:-128,tags:["korean","modern","short"]},
 "curtain":{label:"Curtain bangs",fringe:"curtain",side:-34,top:-124,tags:["korean","modern","medium"]},
 "wolf-cut":{label:"Wolf cut",fringe:"messy",side:-26,top:-128,back:22,tags:["korean","modern","medium"]},
 "murim-half":{label:"Murim half-up knot",fringe:"parted",side:-6,top:-122,back:92,knot:1,tags:["murim","ancient","long"]},
 "murim-long":{label:"Flowing long hair",fringe:"curtain",side:4,top:-124,back:112,tags:["murim","ancient","long"]},
 "warrior-tail":{label:"High warrior tail",fringe:"spiky",side:-30,top:-124,tail:1,knot:.7,tags:["murim","combat","long"]},
 "short":{fringe:"spiky",side:-44,top:-126},"swept":{fringe:"swept",side:-46,top:-130},"long":{fringe:"parted",side:4,top:-122,back:100},
 "bob":{fringe:"blunt",side:-6,top:-122,back:2},"egyptian-bob":{fringe:"blunt",side:-4,top:-120,back:6,beads:1},
 "ponytail":{fringe:"messy",side:-36,top:-122,tail:1},"topknot":{fringe:"bare",side:-42,top:-116,knot:1},
 "victorian-bun":{fringe:"curtain",side:-38,top:-120,knot:1.3},"renaissance-updo":{fringe:"curls",side:-32,top:-122,knot:1.2,beads:1},
 "space-buns":{fringe:"blunt",side:-36,top:-118,buns:1},"braids":{fringe:"parted",side:-40,top:-120,braid:2},
 "medieval-braid":{fringe:"curtain",side:-38,top:-120,braid:1,beads:1},"viking-braid":{fringe:"swept",side:-30,top:-126,braid:2,back:40},
 "locs":{fringe:"messy",side:-30,top:-126,braid:5},"medieval-page":{fringe:"blunt",side:-22,top:-122,back:-12},
 "roman-crop":{fringe:"blunt",side:-54,top:-118},"renaissance-curls":{fringe:"curls",side:-10,top:-126,back:46},
 "victorian-waves":{fringe:"curls",side:-20,top:-124,back:30},"pompadour":{fringe:"swept",side:-50,top:-138},
 "undercut":{fringe:"swept",side:-64,top:-130,shaved:true},"spikes":{fringe:"spiky",side:-42,top:-132,spike:1},
 "afro":{fringe:"curls",side:-30,top:-140,afro:1},"bald":{none:true}
};
const jag=(x1,x2,y,n)=>{let s="";for(let i=1;i<=n;i++){const x=x1+(x2-x1)*i/n;s+=`Q${x-(x2-x1)/n*.7} ${y-6} ${x-(x2-x1)/n*.45} ${y+(i%2?16:8)}L${x} ${y-10}`}return s};
const braid=(x,y,n,fill)=>{let s="";for(let i=0;i<n;i++)s+=p(`M${x} ${y+i*13}q11 4 0 17q-11 -13 0 -17Z`,fill,INK,1.6);return s};
export function hairBack(style,fill,s=0){
 const h=hairCatalog[style]||hairCatalog.short;if(h.none)return"";let out="";const x=-s*14;
 if(h.afro)for(let i=0;i<14;i++){const a=Math.PI*2*i/14;out+=`<circle cx="${x+Math.cos(a)*44}" cy="${-76+Math.sin(a)*42}" r="17" fill="${fill}" stroke="${INK}" stroke-width="2"/>`}
 if(h.back!==undefined)out+=p(`M${x-42} -80Q${x-56} -30 ${x-48} ${h.back*.5}Q${x-52} ${h.back*.8} ${x-58} ${h.back}${jag(x-58,x+58,h.back,6)}Q${x+52} ${h.back*.8} ${x+48} ${h.back*.5}Q${x+56} -30 ${x+42} -80Z`,fill,INK,2.2)+p(`M${x-42} -30Q${x-46} ${h.back*.4} ${x-40} ${h.back-14}M${x+40} -34Q${x+46} ${h.back*.4} ${x+36} ${h.back-16}`,"none","#8d8c99",1.2);
 if(h.tail)out+=p(`M${x-8} -114Q${x-74} -124 ${x-70} -46Q${x-66} 6 ${x-96} 44Q${x-48} 34 ${x-40} -10Q${x-30} -36 ${x-40} -66Q${x-36} -92 ${x+6} -100Z`,fill,INK,2.2)+p(`M${x-30} -108Q${x-60} -96 ${x-54} -46Q${x-52} -6 ${x-74} 30`,"none","#8d8c99",1.2);
 return out;
}
export function hairFront(style,fill,s=0){
 const h=hairCatalog[style]||hairCatalog.short;if(h.none)return"";const f=fringes[h.fringe],dx=s*11,top=h.top,side=h.side;let out="";
 if(h.knot){const k=h.knot;out+=p(`M${-s*16-13*k} ${top+8}q${-5*k} ${-25*k} ${13*k} ${-27*k}q${18*k} ${2*k} ${13*k} ${27*k}Z`,fill)+p(`M${-s*16-13} ${top+5}h26`,"none","#b9a57a",3.5)}
 if(h.buns)for(const b of[-30,30])out+=`<circle cx="${b-s*10}" cy="${top+4}" r="18" fill="${fill}" stroke="${INK}" stroke-width="2"/>`;
 let d=`M-42 ${side}`;
 if(h.spike)d+=`L-56 -74L-42 -82L-48 -112L-27 -108L-20 ${top-6}L-4 ${top+4}L12 ${top-10}L24 ${top+10}L48 ${top+6}L42 -88L57 -74L42 ${side}`;
 else d+=`C-55 -72 -48 ${top-2} -4 ${top}C36 ${top-4} 56 -90 42 ${side}`;
 d+=`L${38+dx*.3} ${Math.max(side-6,-70)}`;
 for(let i=0;i<f.length;i++){const[rx,ry,tx,ty]=f[i],next=f[i+1];d+=`Q${(rx+tx)/2+dx+4} ${(ry+ty)/2-3} ${tx+dx} ${ty}`;d+=next?`Q${(tx+next[0])/2+dx+2} ${(ty+next[1])/2+4} ${next[0]+dx} ${next[1]}`:""}
 d+=`L-38 ${Math.max(side-10,-74)}Z`;
 out+=p(d,fill,INK,2.2);
 for(let i=1;i<f.length-1;i++){const[rx,ry,tx,ty]=f[i];out+=p(`M${rx+dx+3} ${ry-14}Q${(rx+tx)/2+dx+7} ${ry-4} ${tx+dx+2} ${ty-7}`,"none",INK,.9)}
 // Manhwa crown shine.
 out+=p(`M-32 ${top+23}Q-17 ${top+10} -4 ${top+18}M4 ${top+17}Q21 ${top+7} 32 ${top+22}`,"none","#ffffff",1.45,' opacity=".36"');
 if(h.shaved)out+=p(`M-40 -70l2 16M-37 -72l2 14M40 -70l-2 16M37 -72l-2 14`,"none",INK,1.1);
 if(h.braid){const n=h.braid;for(let i=0;i<n;i++){const sd=i%2?1:-1,x=sd*(40+Math.floor(i/2)*9);out+=braid(x,-62+i*3,n>2?6:5,fill)}}
 if(h.beads)for(let i=0;i<5;i++)out+=`<circle cx="${-24+i*12+dx}" cy="${top+17+Math.abs(2-i)*3}" r="2.6" fill="#d9c48c" stroke="${INK}" stroke-width=".8"/>`;
 return out;
}
export function hairFromBehind(style,fill){
 const h=hairCatalog[style]||hairCatalog.short;if(h.none)return"";const low=h.back!==undefined?h.back:h.shaved?-52:-22;
 return p(`M-42 -52C-58 -80 -46 ${h.top} 0 ${h.top}C46 ${h.top} 58 -80 42 -52L${h.back!==undefined?52:38} ${low}${jag(h.back!==undefined?52:38,h.back!==undefined?-52:-38,low,6)}Z`,fill)+p(`M-4 ${h.top+4}Q-24 -70 -18 ${low-8}M6 ${h.top+4}Q26 -74 20 ${low-10}`,"none","#8d8c99",1.3)+(h.knot?`<circle cx="0" cy="${h.top}" r="${14*h.knot}" fill="${fill}" stroke="${INK}" stroke-width="2"/>`:"")+(h.tail?p(`M-12 -92Q-30 -20 -6 60Q6 20 18 44Q30 -30 12 -92Z`,fill):"");
}
