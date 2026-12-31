// Flat cel shading and a heavy silhouette outline, applied to finished layer SVG.
export function celShade(svg){return svg.replace(/(<linearGradient[^>]*>)((?:<stop[^>]*\/>){3,4})(<\/linearGradient>)/g,(all,open,stops,close)=>{
 const colors=[...stops.matchAll(/stop-color="([^"]+)"/g)].map(m=>m[1]),base=colors[1],dark=colors[colors.length-1];
 return open+`<stop offset="0" stop-color="${base}"/><stop offset=".56" stop-color="${base}"/><stop offset=".56" stop-color="${dark}"/><stop offset="1" stop-color="${dark}"/>`+close})}
export function inkOutline(svg,id){return `<filter id="${id}ink" x="-30%" y="-30%" width="160%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="3.5" result="d"/><feFlood flood-color="#120d16"/><feComposite in2="d" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter><g filter="url(#${id}ink)">${celShade(svg)}</g>`}
export function actionLines(h,w){let s='';const cx=w/2,cy=h*.55,R=Math.hypot(w,h);for(let i=0;i<70;i++){const a=i*Math.PI*2/70+(i%3)*.02,r=230+(i*47)%130,d=.006+(i%4)*.003;
 const pt=(rr,aa)=>`${(cx+Math.cos(aa)*rr).toFixed(1)},${(cy+Math.sin(aa)*rr).toFixed(1)}`;s+=`<polygon points="${pt(r,a)} ${pt(R,a-d)} ${pt(R,a+d)}" fill="#120d16" opacity=".75"/>`}return s}
