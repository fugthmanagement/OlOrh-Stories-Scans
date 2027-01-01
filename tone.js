// Render modes. "color" keeps authored colours, "mono" is manhwa greyscale, "line" is uncoloured line art for presets.
export const renderModes=["color","mono","line"];
const lum=h=>{const [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return .299*r+.587*g+.114*b};
const grey=v=>"#"+Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0").repeat(3);
export function toneHex(h,mode,role="cloth"){
 if(mode!=="mono"&&mode!=="line")return h;
 if(!/^#[0-9a-f]{6}$/i.test(h))return h;
 const l=lum(h);
 if(mode==="line")return role==="hair"&&l<80?"#33323a":role==="eyes"?"#8b8b93":"#ffffff";
 if(role==="skin")return grey(208+l*.18);
 if(role==="hair")return grey(l<80?38+l*.35:l*.9+25);
 return grey(l*.82+34);
}
export function toneLayer(l){
 const m=l.render;if(m!=="mono"&&m!=="line")return l;
 return {...l,skin:toneHex(l.skin,m,"skin"),hair:toneHex(l.hair,m,"hair"),eyes:toneHex(l.eyes,m,"eyes"),outfit:toneHex(l.outfit,m),accent:toneHex(l.accent,m),shoes:l.shoes&&toneHex(l.shoes,m),pants:l.pants&&toneHex(l.pants,m),sleeve:l.sleeve&&toneHex(l.sleeve,m)};
}

// Tone actual SVG paints too, including costume hardware and effect highlights. No image assets are recolored.
export function toneArtwork(svg,mode){if(mode!=="mono"&&mode!=="line")return svg;return svg.replace(/(fill|stroke|stop-color)="(#[0-9a-f]{6})([0-9a-f]{2})?"/gi,(_,attr,hex,alpha="")=>{let v=lum(hex),g=mode==="line"?(attr==="stroke"?grey(Math.min(85,v*.4+17)):v<70?grey(38):v<130?grey(174):v<200?grey(229):"#ffffff"):grey(v);return attr+'="'+g+alpha+'"'})}
