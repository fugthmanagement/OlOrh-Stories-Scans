// Combat impact: the moment of contact. scene.hit = {x,y,kind:'blade'|'blow',dir:1|-1}
const f=n=>Math.round(n*10)/10;
const P=(d,fill,stroke='none',w=1,o=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o<1?` opacity="${o}"`:''}/>`;
const dot=(x,y,r,c,o=1)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}"${o<1?` opacity="${o}"`:''}/>`;
export function impact(hit,h,r){const{x,y,kind,dir=1}=hit,blade=kind==='blade';let s='';
 // ground bursts: dust clouds and flying stones
 const floor=h*.86;
 for(let i=0;i<14;i++){const dx=(r()-.5)*520,w=24+r()*46;s+=`<ellipse cx="${f(x+dx)}" cy="${f(floor+r()*50)}" rx="${f(w)}" ry="${f(w*.38)}" fill="#d9cbb0" opacity="${f(.16+r()*.22)}"/>`}
 for(let i=0;i<20;i++){const a=-Math.PI*r(),d=90+r()*300,px=x+Math.cos(a)*d,py=floor+Math.sin(a)*d*.55,z=3+r()*11;s+=P(`M${f(px)} ${f(py-z)}L${f(px+z)} ${f(py)}L${f(px+z*.2)} ${f(py+z*.8)}L${f(px-z*.8)} ${f(py+z*.2)}Z`,'#4d4038','#171010',1.4)}
 // star burst at the point of contact
 let d='';for(let i=0;i<22;i++){const a=i/22*Math.PI*2,R=i%2?22+r()*14:70+r()*62;d+=(i?'L':'M')+f(x+Math.cos(a)*R)+' '+f(y+Math.sin(a)*R)}
 s+=P(d+'Z',blade?'#fff2f2':'#fff6d6',blade?'#c01822':'#e08a2a',4,.93)+dot(x,y,20,'#ffffff');
 for(let i=0;i<28;i++){const a=r()*Math.PI*2,n=96+r()*90,m=n+60+r()*170;s+=P(`M${f(x+Math.cos(a)*n)} ${f(y+Math.sin(a)*n)}L${f(x+Math.cos(a)*m)} ${f(y+Math.sin(a)*m)}`,'none','#ffffff',1+r()*3,.75)}
 if(blade){s+=P(`M${f(x-dir*230)} ${f(y-170)}Q${f(x+dir*90)} ${f(y-60)} ${f(x+dir*170)} ${f(y+180)}Q${f(x+dir*20)} ${f(y-10)} ${f(x-dir*230)} ${f(y-170)}Z`,'#ffffff','#b31420',3,.9)}
 // blood thrown in the direction of the blow
 const n=blade?46:18;
 for(let i=0;i<n;i++){const a=-.85+r()*1.3,d=20+r()*r()*(blade?330:190),px=x+dir*Math.cos(a)*d,py=y+Math.sin(a)*d+d*d/900,z=1.5+r()*(blade?8:5)*(1-d/420);
  s+=dot(px,py,Math.max(1,z),r()<.5?'#86080f':'#b0121c')+(i%4?'':P(`M${f(px)} ${f(py)}l${f(-dir*Math.cos(a)*z*5)} ${f(-Math.sin(a)*z*5)}`,'none','#86080f',Math.max(1,z*.9)))}
 if(blade)s+=P(`M${f(x)} ${f(y)}Q${f(x+dir*110)} ${f(y-96)} ${f(x+dir*230)} ${f(y+20)}Q${f(x+dir*112)} ${f(y-52)} ${f(x+dir*10)} ${f(y+14)}Z`,'#9a0a13','#3c0205',1.4,.95);
 return s}
