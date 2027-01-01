// Story scene: a giant screen mounted on a tower, with people on the pavement below watching it from behind.
// What the screen shows comes from the page's own manuscript passage.
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const r=(x,y,w,h,f,s="none",sw=0,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const p=(d,f,s="#15111b",w=2.5)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export function wantsBillboard(panel,text){if(!["city","street","void"].includes(panel.background))return false;
 if(panel.background==="void")return /\b(screen|advertisement|broadcast)\b/i.test(text)||["crown","timeline"].includes(panel.motif);
 return ["news","timeline","phone","status"].includes(panel.motif)||/\b(screens?|advertisement|billboard|broadcast|textbook)\b/i.test(text)}
// The action is happening on the screen itself, so nobody from it stands in the street.
export const onScreenOnly=text=>/\bon (one|the|another) screen\b/i.test(text);
export function screenContent(text){const t=String(text||""),lines=t.split(/\n/).map(x=>x.trim()).filter(Boolean);
 const caps=lines.filter(x=>x.length>6&&x.length<60&&/[A-Z]/.test(x)&&x===x.toUpperCase()&&!/^#/.test(x));
 if(caps.length)return{art:"text",lines:caps.slice(0,3)};
 const year=t.match(/\b(20\d\d): ([^.\n]{3,40})/);if(year)return{art:year[2].includes("Gate")?"gate":"text",lines:[year[1],year[2].toUpperCase()]};
 if(/\b(troll|monster)\b/i.test(t))return{art:"fight",lines:["A-RANK RAID · LIVE"]};
 const names=[...t.matchAll(/^([A-Z][\p{L}-]+(?: [A-Z][\p{L}-]+){1,3}),/gmu)].map(m=>m[1].toUpperCase());if(names.length)return{art:"text",lines:["THE TEN STARS",...names.slice(0,3)]};
 if(/SSS Gate|\bgates?\b/i.test(t))return{art:"gate",lines:[/Haiti/.test(t)?"2014 · HAITI · SSS GATE":"GATE REPORT"]};
 if(/Ten Stars/.test(t))return{art:"text",lines:["THE TEN STARS","OF HUMANITY"]};
 if(/textbook|timeline/i.test(t))return{art:"text",lines:["OFFICIAL TIMELINE","THE HUNTER ERA"]};
 return{art:"gate",lines:["HUNTER NEWS"]}}
function screen(x,y,w,h,c){const cx=x+w/2;let s=r(x-14,y-14,w+28,h+28,"#14171f","#07080c",4,6)+r(x,y,w,h,"#173a58");
 if(c.art==="gate")s+=`<ellipse cx="${cx}" cy="${y+h*.43}" rx="${w*.15}" ry="${h*.36}" fill="#0b0820" stroke="#7ff0ff" stroke-width="9"/><ellipse cx="${cx}" cy="${y+h*.43}" rx="${w*.08}" ry="${h*.25}" fill="#5b3fa0"/>`;
 if(c.art==="fight")s+=p(`M${cx+20} ${y+h*.8}L${cx+40} ${y+h*.34}Q${cx+60} ${y+h*.1} ${cx+110} ${y+h*.2}L${cx+150} ${y+h*.5}L${cx+128} ${y+h*.8}Z`,"#5f8a55")+p(`M${cx+70} ${y+h*.3}h12m18 2h12`,"none","#ffe36e",4)+p(`M${cx-120} ${y+h*.8}L${cx-90} ${y+h*.46}L${cx-70} ${y+h*.3}L${cx-48} ${y+h*.46}L${cx-40} ${y+h*.8}L${cx-66} ${y+h*.62}Z`,"#20242f")+p(`M${cx-66} ${y+h*.4}Q${cx+30} ${y+h*.02} ${cx+130} ${y+h*.72}`,"none","#f4fbff",8);
 const band=c.art!=="text",gap=band?26:Math.min(52,h/(c.lines.length+1));if(band)s+=r(x,y+h*.82,w,h*.18,"#0c1522");
 c.lines.forEach((t,i)=>{const size=Math.min(band?24:i?30:36,(w-30)/(t.length*.64)),ty=band?y+h*.91:y+h/2+(i-(c.lines.length-1)/2)*gap;s+=`<text x="${cx}" y="${ty.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="Arial,sans-serif" font-weight="800" font-size="${size.toFixed(1)}" fill="#f2fbff">${esc(t)}</text>`});
 return s+p(`M${x+12} ${y+10}L${x+w*.34} ${y+10}L${x+12} ${y+h*.5}Z`,"#ffffff18","none",0)}
const coats=["#5a6d8c","#8a5560","#5d7a68","#9a8060","#6f6a92","#3f4658"],hairs=["#1e1a22","#4a352b","#7a5a35","#6a6d78"],skins=["#caa087","#a97a5f","#8a5e48","#dcb59b"],legs=["#262733","#3b4562","#4d4238"];
// Back view, head tipped up toward the screen. Local units: feet at y=0.
function watcher(x,y,k,n){const coat=coats[(n*5)%6],hair=hairs[(n*3)%4],skin=skins[(n*7)%4],leg=legs[n%3],long=n%3===1,bag=n%4===0;
 return `<g data-watcher="1" transform="translate(${x} ${y}) scale(${k})"><ellipse rx="40" ry="8" fill="#000" opacity=".4"/>`+p("M-22 -92L-25 -8H-7L0 -74L7 -8H25L22 -92Z",leg)+p("M-27 -9h22v9h-26ZM5 -9h22l4 9H5Z","#17151b")+p("M-30 -168Q0 -184 30 -168L27 -86Q0 -79 -27 -86Z",coat)+p("M-30 -164Q-46 -130 -40 -88L-30 -90L-27 -136ZM30 -164Q46 -130 40 -88L30 -90L27 -136Z",coat)+`<circle cx="-35" cy="-82" r="6" fill="${skin}"/><circle cx="35" cy="-82" r="6" fill="${skin}"/>`+p("M0 -166V-90M-20 -108Q0 -101 20 -108","none","#00000055",2)+p("M-8 -186h16v14h-16Z",skin)+p(long?"M-22 -200Q-20 -232 0 -230Q20 -232 22 -200L26 -148Q0 -158 -26 -148Z":"M-20 -196Q-22 -228 0 -228Q22 -228 20 -196Q14 -178 0 -180Q-14 -178 -20 -196Z",hair)+p("M-12 -218Q0 -224 12 -216","none","#ffffff55",2)+(bag?p("M-18 -156Q0 -164 18 -156L20 -108Q0 -100 -20 -108Z","#2e3442"):"")+"</g>"}
export function renderBillboard(panel,text){const h=panel.height,W=720,ground=h*.66,c=screenContent(text),seed=(Number(panel.sourceAnchor)||0)+(Number(panel.sourceStart)||0);
 let s=r(0,0,W,h,"#8fb2cc");
 [[-20,.16,150],[120,.08,120],[580,.12,170],[470,.22,120]].forEach(([x,top,w])=>{s+=r(x,h*top,w,ground-h*top,"#6d86a0","#33455c",3);for(let yy=h*top+18;yy<ground-30;yy+=34)for(let xx=x+14;xx<x+w-20;xx+=30)s+=r(xx,yy,16,20,"#b9d6e6")});
 s+=r(80,h*.13,560,ground-h*.13,"#465a73","#222f42",4)+screen(120,h*.2,480,h*.3,c);
 for(let x=110;x<600;x+=82)s+=r(x,h*.56,58,h*.1,"#8fb8cc","#222f42",3);
 s+=r(0,ground,W,h-ground,"#8b8c93")+r(0,h*.86,W,h*.14,"#474b57")+p(`M0 ${h*.86}H${W}`,"none","#d8d8d0",5);
 for(let i=0;i<6;i++)s+=r(i*130+20,h*.93,70,14,"#e8e4d8");
 const u=Math.min(1,h/700);
 for(let i=0;i<7;i++)s+=watcher(60+i*100+((seed+i*37)%34)-17,h*(.74+((i+seed)%3)*.015),.68*u,i+seed+3);
 for(let i=0;i<4;i++)s+=watcher(90+i*180+((seed+i*53)%60)-30,h*(.93+(i%2)*.03),1.05*u,i*2+seed);
 return `<g data-billboard="${c.art}">${s}</g>`}
// A closed guild meeting room: wall screen and one long table. No passers-by and no classroom desks.
export const wantsMeeting=(panel,text)=>panel.background==="office"&&(["conference","status","phone"].includes(panel.motif)||/\b(conference room|report|summit|second screen|ABSENT)\b/i.test(text));
export function renderMeeting(panel,text){const h=panel.height,W=720,floor=h*.6,absent=String(text).match(/[A-Z][A-Z' -]{4,} — ABSENT/),lines=absent?absent[0].split(" — "):["KOREAN FIRST GUILD",/summit/i.test(text)?"SUMMIT BRIEFING":"SECURE MEETING"];
 let s=r(0,0,W,h,"#4b5a6b")+r(0,floor,W,h-floor,"#3a3f4b");for(let x=0;x<=W;x+=120)s+=r(x,0,3,floor,"#3f4d5d");
 s+=screen(150,h*.17,420,h*.26,{art:"text",lines});
 for(const x of [90,200,520,630])s+=r(x-30,h*.5,60,h*.14,"#232833","#10131a",3,14);
 s+=p(`M110 ${h*.6}H610L760 ${h*.86}H-40Z`,"#6b5444")+p(`M-40 ${h*.86}H760v${h*.035}H-40Z`,"#4a3a30");
 for(const x of [170,330,490])s+=p(`M${x} ${h*.68}h70l10 ${h*.035}h-86Z`,"#1c2430","#0c0f15",2);
 return `<g data-meeting="${absent?"absent":"briefing"}">${s}</g>`}
