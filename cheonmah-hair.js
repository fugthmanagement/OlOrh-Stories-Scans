// Twenty hairstyles, each drawn for the front, side and back of the head (head centred on 0,0).
// Every piece shares one outline, so lines where locks meet are erased.
// [back length 0-3, tie, fringe]
export const HAIRS={
 'Warrior ponytail':[2,'high','spiky'],'High ponytail':[1,'high','part'],'Low ponytail':[1,'low','side'],'Topknot':[1,'knot','none'],'Topknot loose':[3,'knot','curtain'],
 'Elder bun':[2,'bun','none'],'Long straight':[3,'','part'],'Long swept back':[3,'','none'],'Long wild':[3,'','spiky'],'Long curtain':[3,'','curtain'],
 'Shoulder length':[2,'','side'],'Bob':[2,'','blunt'],'Short spiky':[1,'','spiky'],'Short side part':[1,'','side'],'Crew cut':[1,'','none'],
 'Undercut long':[3,'shave','none'],'Twin tails':[1,'twin','blunt'],'Braid':[1,'braid','part'],'Half up':[3,'knot','side'],'Bald':[0,'','none']
};
const poly=pts=>'M'+pts.map(p=>p.join(' ')).join('L')+'Z';
const lk=(x,y,cx,cy,tx,ty,w)=>`M${x-w} ${y}Q${cx-w*.8} ${cy} ${tx} ${ty}Q${cx+w*.8} ${cy} ${x+w} ${y}Z`;
const draw=(ds,fill,line='#05070d')=>ds.map(d=>`<path d="${d}" fill="${line}" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>`).join('')+ds.map(d=>`<path d="${d}" fill="${fill}"/>`).join('');
const flow=(list,color)=>list.map(d=>`<path d="${d}" fill="none" stroke="${color}" stroke-width=".7" stroke-linecap="round" opacity=".7"/>`).join('');
const END=[0,6,26,56];
// Tie pieces; (x,y) is where the tie sits and dir is the side the hair falls to.
function tied(tie,x,y,dir){if(tie==='high')return[lk(x,y,x+dir*30,y-18,x+dir*34,y+44,8),lk(x,y,x+dir*24,y-8,x+dir*18,y+34,6)];
 if(tie==='low')return[lk(x,18,x+dir*22,30,x+dir*14,66,8)];
 if(tie==='knot')return[`M${x-9} ${y}Q${x-12} ${y-17} ${x} ${y-18}Q${x+12} ${y-17} ${x+9} ${y}Z`];
 if(tie==='bun')return[`M${x-12} ${y+2}Q${x-16} ${y-20} ${x} ${y-20}Q${x+16} ${y-20} ${x+12} ${y+2}Z`];
 return[]}
export function hairArt(style,view,color,shine='#6f93c9'){const [len,tie,fringe]=HAIRS[style],end=END[len];
 if(!len)return{behind:'',front:''};
 const shaved=tie==='shave',ds=[],behind=[],lines=[];
 if(view==='front'){
  if(len>1&&!shaved){behind.push(`M-22 -18Q-33 4 -28 ${end}L-18 ${end-8}L-16 0ZM22 -18Q33 4 28 ${end}L18 ${end-8}L16 0Z`,lk(-19,-6,-28,end*.5,-22,end+12,7),lk(19,-6,28,end*.5,22,end+12,7))}
  if(tie==='twin')behind.push(lk(-20,-16,-46,2,-34,52,8),lk(20,-16,46,2,34,52,8));
  if(tie==='braid')for(let i=0;i<5;i++)behind.push(`M${18+i} ${4+i*11}q14 3 2 14q-14 -3 -2 -14Z`);
  behind.push(...tied(tie==='low'?'low':tie==='high'?'high':'',tie==='high'?4:18,-34,1));
  ds.push(shaved?'M-14 -26Q-12 -42 4 -41Q24 -40 24 -16L22 2L16 -22Q2 -30 -14 -26Z':'M-22 -6Q-27 -40 1 -40Q29 -40 23 -6L18 -22Q2 -31 -16 -22Z');
  if(fringe==='spiky')for(const [x,cx,tx,ty] of [[-15,-24,-24,6],[-8,-15,-10,-4],[0,-6,0,-2],[8,11,13,-8],[15,26,24,8]])ds.push(lk(x,-29,cx,-16,tx,ty,6));
  if(fringe==='part')ds.push(lk(-3,-34,-24,-24,-22,6,7),lk(3,-34,24,-24,22,6,7));
  if(fringe==='side')ds.push('M-14 -34Q10 -40 22 -16L23 4Q14 -12 4 -14Q-8 -14 -21 -6Q-24 -26 -14 -34Z');
  if(fringe==='curtain')ds.push(`M-2 -36Q-26 -30 -23 ${Math.min(end,22)}Q-18 -8 -2 -36ZM2 -36Q26 -30 23 ${Math.min(end,22)}Q18 -8 2 -36Z`);
  if(fringe==='blunt')ds.push('M-21 -20Q0 -42 21 -20L21 -11L13 -13L7 -10L0 -13L-8 -10L-14 -13L-21 -11Z');
  ds.push(...tied(tie==='knot'||tie==='bun'?tie:'',0,-37,1));
  lines.push('M-14 -31Q-4 -37 8 -35','M-18 -24Q-16 -30 -9 -33')}
 else if(view==='side'){
  if(len>1&&!shaved)behind.push(`M-6 -30Q-34 -24 -28 ${end}L-14 ${end-6}L-6 6Z`,lk(-18,-8,-30,end*.5,-26,end+12,8));
  if(tie==='twin'||tie==='braid')behind.push(tie==='twin'?lk(-16,-14,-42,8,-30,54,8):lk(-16,8,-30,36,-22,72,7));
  behind.push(...tied(tie==='high'||tie==='low'?tie:'',-14,-32,-1));
  ds.push(shaved?'M-8 -34Q16 -40 22 -16L12 -24Q0 -22 -8 -34Z':'M-18 8Q-31 -36 2 -37Q24 -35 22 -14Q10 -25 0 -23Q-3 -12 -9 -8Q-11 2 -18 8Z');
  if(shaved)behind.push(lk(-6,-32,-34,-20,-28,end,9));
  if(fringe==='spiky')ds.push(lk(10,-30,26,-24,27,-6,5),lk(2,-32,16,-22,15,-9,5));
  if(fringe==='part'||fringe==='curtain')ds.push(lk(6,-32,22,-22,16,8,5));
  if(fringe==='side')ds.push('M-6 -36Q20 -38 24 -10Q12 -24 -2 -22Z');
  if(fringe==='blunt')ds.push('M0 -34Q22 -32 23 -11L14 -13L8 -10L2 -24Z');
  ds.push(...tied(tie==='knot'||tie==='bun'?tie:'',-6,-34,-1));
  lines.push('M12 -31Q-6 -34 -18 -18','M8 -27Q-8 -24 -20 -4')}
 else{
  ds.push(shaved?'M-14 -32Q6 -42 20 -26Q30 0 20 30L-2 38Q-18 6 -14 -32Z':`M-23 -6Q-27 -38 0 -39Q27 -38 23 -6Q26 ${Math.max(16,end*.6)} 20 ${Math.max(18,end)}L7 ${Math.max(14,end-7)}L0 ${Math.max(20,end+6)}L-8 ${Math.max(14,end-7)}L-20 ${Math.max(18,end)}Q-26 ${Math.max(16,end*.6)} -23 -6Z`);
  if(fringe==='spiky')ds.push(lk(-16,-24,-32,-14,-31,10,6),lk(16,-24,32,-14,31,10,6));
  if(tie==='twin')ds.push(lk(-20,-12,-44,8,-30,58,8),lk(20,-12,44,8,30,58,8));
  if(tie==='braid')for(let i=0;i<6;i++)ds.push(`M0 ${12+i*11}q12 5 0 16q-12 -8 0 -16Z`);
  ds.push(...tied(tie==='shave'?'':tie,0,tie==='knot'||tie==='bun'?-36:-26,1));
  lines.push('M-6 -34Q-18 -16 -16 8','M8 -34Q18 -16 16 10',`M0 -30Q3 0 0 ${Math.max(12,end)}`)}
 const band=tie==='high'||tie==='knot'||tie==='low'?`<path d="${view==='back'?'M-7 -30h14v7h-14Z':view==='side'?tie==='knot'?'M-13 -38h14v6h-14Z':'M-19 -35l10 -4 3 7 -10 4Z':tie==='knot'?'M-7 -41h14v6h-14Z':'M-2 -40h12v7h-12Z'}" fill="#8d2f2c" stroke="#14070a" stroke-width=".8"/>`:'';
 return{behind:draw(behind,color),front:draw(ds,color)+flow(lines,shine)+band}}
