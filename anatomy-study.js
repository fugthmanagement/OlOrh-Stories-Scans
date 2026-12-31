// Reusable, tagged beginner anatomy practice plates. All body templates wear neutral training garments.
const part=(id,label,tags,note)=>({id,label,tags:["anatomy","study",...tags],note});
export const anatomyParts=[
part("head-study","Head / cranial study",["head","face","skull","turn","portrait"],"Clean face and cranium proportion; use the head angle and mirror controls."),
part("torso-front","Torso / frontal planes",["torso","chest","shoulders","front"],"Covered ribcage, shoulder and waist planes."),
part("torso-quarter","Torso / three-quarter",["torso","chest","shoulders","quarter","turn"],"Asymmetric ribcage and oblique waist in three-quarter view."),
part("arm-relaxed","Arm / relaxed",["arm","shoulder","elbow","wrist"],"Continuous tapered sleeve silhouette with elbow and wrist landmarks."),
part("arm-bent","Arm / bent elbow",["arm","elbow","gesture","bend"],"Organic bend silhouette and cloth tension."),
part("hand-open","Hand / open palm",["hand","palm","fingers","gesture"],"Separated fingers with thumb and knuckle arcs."),
part("hand-fist","Hand / closed fist",["hand","fist","gesture"],"Closed palm contour and knuckle landmarks."),
part("hand-point","Hand / pointing",["hand","finger","gesture"],"Illustrative pointing hand."),
part("leg-standing","Leg / standing",["leg","hip","knee","ankle","feet"],"Covered thigh–knee–shin proportions."),
part("leg-stride","Leg / stride",["leg","hip","knee","ankle","walking","feet"],"Natural bent knee and foot posture."),
part("foot-side","Foot / profile",["foot","ankle","heel","toe","profile"],"Simple shoe/footwear profile with heel and toe shape."),
part("foot-front","Foot / front",["foot","ankle","toe","front"],"Foreshortened frontal shoe silhouette."),
part("neck-shoulder","Neck and shoulder",["neck","shoulders","torso","clavicle"],"Balanced neck–clavicle–shoulder connection."),
part("joint-guides","Joint placement guide",["rig","joint","pose","skeleton","landmarks"],"Clothed figure construction guide for hips, knees, elbows and wrists."),
part("full-study","Full figure study",["human","body","full","front","proportion"],"Neutral adult figure with approximately seven heads of height.")
];
export const bodyPresets=[
{id:"adult-slim",label:"Adult / slender",tags:["adult","slender","human","full"],patch:{ageGroup:"adult",bodyBuild:"slender"}},
{id:"adult-athletic",label:"Adult / athletic",tags:["adult","athletic","human","full"],patch:{ageGroup:"adult",bodyBuild:"athletic"}},
{id:"adult-broad",label:"Adult / broad",tags:["adult","broad","human","full"],patch:{ageGroup:"adult",bodyBuild:"broad"}},
{id:"adult-soft",label:"Adult / soft build",tags:["adult","soft","human","full"],patch:{ageGroup:"adult",bodyBuild:"soft"}},
{id:"teen-study",label:"Teen / clothed proportion",tags:["teen","young","human","full"],patch:{ageGroup:"teen",bodyBuild:"slender"}},
{id:"child-study",label:"Child / clothed proportion",tags:["child","young","human","full"],patch:{ageGroup:"child",bodyBuild:"soft"}}
];
const P=(d,f="none",s="#2d2b33",w=2,extra="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`,E=(x,y,rx,ry,f,s="none",w=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`,C=(x,y,r,f,s="none",w=0)=>E(x,y,r,r,f,s,w);
const studyBase={skin:"#e8e5e2",hair:"#67656d",eyes:"#4b4b56",outfit:"#dedce1",accent:"#9c9ca5",hairStyle:"short",faceShape:"angular",eyeStyle:"almond",mouthStyle:"neutral",expression:"calm",pose:"standing",shot:"full",bodyBuild:"athletic",ageGroup:"adult",outfitStyle:"study",propStyle:"none",propSide:"back",headYaw:0,headPitch:0,headRoll:0,bodyYaw:0,render:"line"};
export const anatomyIds=anatomyParts.map(x=>x.id);
export function renderStudy(l,id,{figure,hand,portrait}){
 let b={...studyBase,...l},f="#eeedf0",dark="#c3c1c8",s="",guide="#a3a2ac",type=l.partStyle||"head-study";
 if(type==="full-study"||type==="joint-guides"){s+=figure({...b,shot:"full",outfitStyle:"study",propStyle:"none"},id,hand);if(type==="joint-guides")for(let [x,y] of [[0,-67],[-44,-138],[44,-138],[-55,-83],[55,-83],[-57,-32],[57,-32],[-26,-37],[26,-37],[-26,58],[26,58],[-28,159],[28,159]])s+=C(x,y,3.3,"#fff",guide,1.1);return s}
 if(type==="head-study")return `<g transform="translate(0 60) scale(1.5)">${portrait({...b,hairStyle:l.hairStyle||"bald"},id)}</g>`;
 if(type.startsWith("hand-"))return `<g transform="scale(1.8)">${hand({skin:b.skin,sleeve:b.outfit,gesture:type==="hand-fist"?"fist":type==="hand-point"?"point":"open"},id)}</g>`;
 if(type==="torso-front"||type==="torso-quarter"){const q=type==="torso-quarter";s+=P(q?"M-17 -119L-21 -81Q-65 -77 -91 -49Q-104 -28 -92 9L-69 63Q-56 100 -61 126Q-3 151 54 128Q44 102 63 65L84 18Q98 -21 75 -49Q48 -68 14 -80L13 -119Z":"M-20 -119L-20 -82Q-65 -78 -91 -50Q-105 -29 -92 11L-70 65Q-55 100 -62 126Q0 151 62 126Q55 100 70 65L92 11Q105 -29 91 -50Q65 -78 20 -82L20 -119Z",f)+P(q?"M-90 -35Q-64 2 -52 36L-34 123Q-55 130 -61 126Q-56 100 -69 63L-92 9Z":"M-90 -34Q-61 3 -51 41L-34 126L-62 126Q-55 100 -70 65L-92 11Z",dark,"none",0)+P(q?"M-19 -77Q-12 -42 7 -24L21 110M-75 -53Q-37 -64 -7 -43M75 -49Q49 -56 10 -43":"M-20 -78Q0 -39 20 -78M-78 -54Q-38 -64 0 -43Q38 -64 78 -54M0 -39V111M-48 76Q0 89 48 76","none","#8b8992",1.3);return s}
 if(type==="arm-relaxed"||type==="arm-bent"){let bent=type==="arm-bent";s+=P(bent?"M-63 -115Q-30 -124 -15 -92Q-4 -56 -23 -17Q-10 -2 19 -14L91 -65Q110 -69 119 -48L125 -31Q82 3 38 35Q-1 62 -32 38Q-60 17 -54 -22L-49 -65Q-81 -100 -63 -115Z":"M-27 -130Q8 -137 26 -108Q30 -66 20 -24Q13 4 18 42L15 121Q0 139 -15 121L-22 42Q-25 7 -16 -23Q-33 -61 -38 -105Q-37 -124 -27 -130Z",f)+P(bent?"M-57 -102Q-33 -79 -36 -40L-32 3Q-19 25 6 22L52 -3Q7 49 -22 31Q-48 18 -44 -18Z":"M-29 -107Q-12 -68 -11 -26L-4 5L-8 112L-14 122Q-25 38 -21 1L-23 -24Z",dark,"none",0)+P(bent?"M-41 -6Q-23 9 -8 3M-34 6Q-20 21 -10 16M88 -57L98 -35":"M-14 -17Q1 -6 15 -16M-11 -2L8 7M-13 109Q0 112 14 108","none","#8e8c96",1.4);return s}
 if(type==="leg-standing"||type==="leg-stride"){let stride=type==="leg-stride";s+=P(stride?"M-40 -140Q0 -155 24 -128Q30 -81 4 -27Q-6 2 21 32L95 102L85 129L61 128L-27 58Q-65 35 -51 -5Q-33 -63 -52 -115Z":"M-39 -140Q1 -154 29 -133Q39 -87 22 -39Q15 -15 19 15L13 126L-13 126Q-34 21 -24 -11Q-17 -35 -32 -76Q-52 -113 -39 -140Z",f)+P(stride?"M-42 -120L-30 -48Q-40 -8 -30 17Q-8 46 75 119L61 128L-27 58Q-65 35 -51 -5Z":"M-40 -123Q-19 -75 -14 -33L-7 1L-12 121Q-34 21 -24 -11Q-17 -35 -32 -76Z",dark,"none",0)+P(stride?"M-49 -12Q-25 -6 -8 -19M-45 0Q-24 10 -7 0M63 107L86 105":"M-24 -18Q0 -6 18 -19M-20 -5L8 5M-13 116L13 114","none","#8d8993",1.4);return s}
 if(type==="foot-side"||type==="foot-front"){const side=type==="foot-side";s+=P(side?"M-43 -64L-8 -61Q-4 -24 14 -9L72 13Q99 23 86 43L-39 43Q-54 39 -53 25L-45 -3Z":"M-26 -70H26L30 -20Q51 7 50 28Q46 43 0 46Q-46 43 -50 28Q-51 7 -30 -20Z",f)+P(side?"M-47 24Q0 29 86 24L86 41H-39Q-54 38 -47 24Z":"M-50 29Q0 39 50 29Q45 44 0 46Q-45 44 -50 29Z",dark,"none",0)+P(side?"M-35 -14Q-14 -5 8 -7M-23 0L5 11M-12 9L25 21":"M-23 -12Q0 -5 23 -12M-25 1Q0 8 25 1M-29 15Q0 21 29 15","none","#8a8892",1.5);return s}
 if(type==="neck-shoulder")return P("M-24 -93H24L25 -46Q51 -39 86 -20Q123 -2 135 28L102 50Q61 31 32 39L0 61L-32 39Q-61 31 -102 50L-135 28Q-123 -2 -86 -20Q-51 -39 -25 -46Z",f)+P("M-25 -45Q-2 -20 25 -45M-86 -19Q-47 -9 -15 10M86 -19Q47 -9 15 10M-26 -86L-14 -48M26 -86L14 -48","none","#8b8994",1.6);
 return s
}
