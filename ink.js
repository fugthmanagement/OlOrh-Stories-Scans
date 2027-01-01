// Three restrained colour bands; a single silhouette stroke, not a heavy outline around every joint.
export function celShade(svg){return svg.replace(/(<linearGradient[^>]*>)((?:<stop[^>]*\/>){3,4})(<\/linearGradient>)/g,(all,open,stops,close)=>{
 const colors=[...stops.matchAll(/stop-color="([^"]+)"/g)].map(m=>m[1]),light=colors[0],base=colors[1],dark=colors[colors.length-1];
 // Use a modest highlight and shadow band, with an unbroken middle tone.
 return open+`<stop offset="0" stop-color="${light}"/><stop offset=".13" stop-color="${light}"/><stop offset=".135" stop-color="${base}"/><stop offset=".72" stop-color="${base}"/><stop offset=".725" stop-color="${dark}"/><stop offset="1" stop-color="${dark}"/>`+close})}
export function inkOutline(svg,id){return `<filter id="${id}ink" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.05" result="d"/><feFlood flood-color="#17131d"/><feComposite in2="d" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter><g filter="url(#${id}ink)">${celShade(svg)}</g>`}
