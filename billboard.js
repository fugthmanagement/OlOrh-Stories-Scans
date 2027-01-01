import {plazaArchitecture,seeded} from "./cinematic-art.js?v=1.15";
// Story scene: a giant screen mounted on a tower, with people on the pavement below watching it from behind.
// What the screen shows comes from the page's own manuscript passage.
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const r=(x,y,w,h,f,s="none",sw=0,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const p=(d,f,s="#15111b",w=2.5)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export function wantsBillboard(panel,text){if(!["city","street","void"].includes(panel.background))return false;
 if(panel.background==="void")return /\b(screen|advertisement|broadcast|billboard)\b/i.test(text)||panel.motif==="timeline";
 return ["news","timeline"].includes(panel.motif)||/\b(screens?|advertisement|billboard|broadcast|textbook)\b/i.test(text)}
// The action is happening on the screen itself, so nobody from it stands in the street.
export const onScreenOnly=text=>/\bon (one|the|another) screen\b/i.test(text);
// Establishing shots of a public screen do not use the generic portrait layer as a foreground prop.
// A genuinely named person is preserved only when the passage depicts that person in the street.
export function shouldHideBillboardActor(layer,panel,text){if(!["character","hand"].includes(layer.type))return false;if(onScreenOnly(text)||layer.type==="hand")return true;const name=String(layer.name||"").trim();if(!name||/^(?:civilian|person|hunter|character|watcher|extra|figure|observer)\b/i.test(name))return true;return !String(text||"").toLocaleLowerCase().includes(name.toLocaleLowerCase());}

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
const coats=["#4a647d","#95676c","#56766d","#928464","#6b7598","#545b69","#d0b2a1"],hairs=["#28262c","#493a35","#806441","#697681"],skins=["#caa087","#a97a5f","#8a5e48","#dcb59b"],legs=["#2f3543","#49576a","#574f49"];
// Back views differ by gesture, silhouette, hair, clothes and shoulder tilt, with grounded shadows.
function watcher(x,y,k,n,turn=0,gesture="watch"){
 const rnd=seeded(n),coat=coats[Math.floor(rnd()*coats.length)],hair=hairs[Math.floor(rnd()*hairs.length)],skin=skins[Math.floor(rnd()*skins.length)],leg=legs[Math.floor(rnd()*legs.length)],long=rnd()<.32,bag=rnd()<.33,wide=.83+rnd()*.27,lean=(rnd()-.5)*12,step=(rnd()-.5)*11;
 const arms=gesture==="point"?p("M22 -162Q38 -159 45 -170L67 -201 59 -207 32 -185 24 -188Z",coat)+p("M58 -208q-3 -7 5 -10l11 -14 3 4 -7 18 -1 6Z",skin):gesture==="phone"?p("M22 -158Q42 -159 47 -135L64 -152 73 -145Q58 -116 40 -113L24 -139Z",coat)+p("M65 -154l14 -7 7 8 -10 12 -8 -4Z",skin)+r(75,-168,12,18,"#263d4e","#89a0b1",1,2):p("M24 -160Q43 -130 41 -91L30 -89 23 -132Z",coat)+`<ellipse cx="35" cy="-81" rx="5" ry="8" fill="${skin}"/>`;
 let s=`<g data-watcher="1" data-watcher-gesture="${gesture}" transform="translate(${x} ${y}) rotate(${turn}) scale(${k*wide} ${k})"><ellipse rx="38" ry="7" fill="#213847" opacity=".36"/>`;
 s+=p(`M-23 -91L${-27+step} -10L-9 -7L-2 -71L8 -8L${26-step} -10L24 -91Z`,leg,"#283a48",2)+p(`M${-29+step} -10h21l4 9h-26ZM6 -10h${21-step}l3 9H6Z`,"#263644","#293845",1.5)+p(`M-28 -166Q${lean} -181 28 -167L27 -85Q3 -79 -27 -86Z`,coat,"#314756",2.5)+p("M0 -164L-3 -89 23 -88 27 -155Z","#1e304333","none",0)+p("M-28 -163Q-44 -136 -39 -91L-29 -90L-22 -140Z",coat,"#324757",2)+`<ellipse cx="-35" cy="-82" rx="5" ry="7" fill="${skin}"/>`+arms;
 s+=p("M-8 -185h16v14h-16Z",skin,"#574b43",1.3)+p(long?"M-22 -199Q-25 -235 1 -233Q28 -236 25 -199L30 -154 5 -163 -22 -150Z":"M-20 -194Q-24 -225 -3 -230Q18 -236 24 -205L20 -187Q11 -177 1 -178Q-16 -177 -20 -194Z",hair,"#283a48",2.1)+p("M-14 -218Q-2 -225 9 -217L16 -210","none","#b2b6b740",1.8)+p("M-23 -116Q0 -106 20 -115M-8 -168V-149","none","#27394577",1.5);
 if(bag)s+=p("M-14 -159Q4 -169 18 -155L22 -110Q10 -105 -19 -111Z","#374958","#223846",2)+p("M-9 -157L-12 -113M12 -155L14 -111","none","#80949b",1.6);
 return s+"</g>";
}
export function renderBillboard(panel,text){const h=panel.height,c=screenContent(text),seed=(Number(panel.sourceAnchor)||0)+(Number(panel.sourceStart)||0),rand=seeded(seed+"plaza");let s=plazaArchitecture(panel)+screen(123,h*.18,474,h*.32,c);
 // Uneven groups, gaps, near/far variation. The watcher nearest camera is deliberately cropped only at bottom frame.
 const u=Math.min(1.04,h/700),placements=[[-16,.825,.60,"watch"],[75,.78,.52,"point"],[128,.795,.55,"watch"],[202,.82,.58,"phone"],[310,.75,.43,"watch"],[358,.77,.46,"watch"],[523,.79,.51,"watch"],[563,.80,.50,"phone"],[638,.825,.60,"watch"],[116,.975,1.01,"watch"],[280,.915,.78,"point"],[450,.94,.88,"watch"],[680,1.02,1.12,"phone"]];
 placements.sort((a,b)=>a[1]-b[1]).forEach(([x,d,k,gesture],i)=>{s+=watcher(x+(rand()-.5)*24,h*d,k*u*(.94+rand()*.12),seed+97*i,(rand()-.5)*5,gesture)});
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
