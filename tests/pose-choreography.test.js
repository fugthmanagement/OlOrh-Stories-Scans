import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {contactPoses,poseBlueprints,pairedActors,contactHands,carriedPropAnchor,figureFit,figureOrigin,matchedContactPair,poseGroundOffset} from "../pose-choreography.js";
import {formationActors, formations} from "../stage.js";
import {planGoal,byId} from "../blueprints.js";
import {panel,layer,normalize} from "../model.js";
import {renderPage} from "../art.js";
import {compileManuscript,verifyCompilation} from "../compiler.js";
const pageWith=(layers,height=650)=>({id:"pose-study",gap:0,panels:[panel({height,background:"paper",layers:layers.map(a=>layer("character",a))})]});
function world(l,point){const k=figureFit(l)*l.scale;return[l.x+(l.bodyYaw<0?-1:1)*point.x*k,l.y+(figureOrigin(l)+point.y*figureFit(l))*l.scale]}
function findSource(ch,anchor){
 const m=JSON.parse(fs.readFileSync(new URL("../adaptation-long/manifest.json",import.meta.url),"utf8"));
 for(const pt of m.chapters.find(q=>q.chapter===ch).parts){
  const r=JSON.parse(fs.readFileSync(new URL("../adaptation-long/"+pt.file,import.meta.url),"utf8"));
  const raw=r.pages.find(p=>p.panels.some(z=>z.sourceAnchor===anchor));
  if(raw){const p=normalize({...r,pages:[raw]}).pages[0];return p.panels.find(q=>q.sourceAnchor===anchor)}
 }throw Error("source anchor not found");
}
test("contact library exposes 22 new tagged editable poses and corresponding formation cameras",()=>{
 assert.equal(poseBlueprints.length,22);assert.equal(Object.keys(contactPoses).length,22);
 for(const [id] of poseBlueprints){const bp=byId("pose",id);assert.equal(bp.patch.pose,id);assert.ok(bp.tags.includes("choreography"))}
 for(const id of ["infant-handover","infant-handover-detail","key-handover","parcel-handover","parcel-handover-wide","over-shoulder","assisted-walk","seated-duo"])assert.ok(formations.find(x=>x.id===id));
});
test("paired cameras preserve one shared prop location and body/palm foreground order",()=>{
 for(const id of ["infant-handover","key-handover","parcel-handover"])for(const frame of ["medium","wide","detail"]){
  const [aa,bb]=pairedActors(id,{frame,height:680}),a=layer("character",aa),b=layer("character",bb);
  assert.ok(matchedContactPair(a,b));assert.ok(a.headYaw>70&&b.headYaw<-70);const [pa,pb]=[a,b].map(l=>world(l,carriedPropAnchor(l)));
  assert.ok(Math.abs(pa[0]-pb[0])<.01&&Math.abs(pa[1]-pb[1])<.01);
  assert.ok(pa[0]>80&&pa[0]<640&&pa[1]>100&&pa[1]<650);
  for(const l of [a,b])assert.equal(contactHands(l).length,2);
  const svg=renderPage(pageWith([a,b],680));
  assert.equal((svg.match(/data-contact-object=/g)||[]).length,1);
  assert.equal((svg.match(/data-contact-pass="prop"/g)||[]).length,1);
  assert.equal((svg.match(/data-contact-pass="hands"/g)||[]).length,2);
  assert.ok(svg.indexOf('data-contact-pass="prop"')>svg.indexOf('data-layer="'+b.id+'"'));
  assert.ok(svg.indexOf('data-contact-pass="hands"')>svg.indexOf('data-contact-object'));
  assert.doesNotMatch(svg,/NaN|undefined/);
 }
});
test("GOAP understands infant, key, parcel, and camera formations",()=>{
 const reqs=[["two people hand a baby over close-up","infant-handover-detail","swaddled-infant"],["hand a key to a friend","key-handover","key"],["pass a large parcel wide shot","parcel-handover-wide","parcel"]];
 for(const [t,id,prop] of reqs){const g=planGoal(t);assert.equal(g.staging.formation,id);assert.ok(g.steps.some(a=>a.fact==="stage-group"));const pair=formationActors(id,g.character);assert.equal(pair[0].propStyle,prop);assert.equal(pair[1].propStyle,"none")}
});
test("actual Ch2 anchor 176 carry, 183 handoff, 184 departure and sword sequence retain editable cast",()=>{
 const baby=findSource(2,176).layers.filter(x=>x.type==="character");assert.equal(baby[0].pose,"carry-infant-one-arm");assert.equal(baby[0].propStyle,"swaddled-infant");
 const p=findSource(2,183),pair=p.layers.filter(x=>x.type==="character");assert.deepEqual(pair.map(x=>x.pose),["pass-infant","receive-infant"]);assert.equal(pair[1].outfitStyle,"medic");assert.ok(matchedContactPair(...pair));const s=renderPage({id:"handoff",gap:0,panels:[p]});assert.equal((s.match(/data-contact-object="infant"/g)||[]).length,1);assert.equal((s.match(/data-contact-pass="hands"/g)||[]).length,2);assert.match(s,/Cheon handed the baby to a medic/);
 const next=findSource(2,184).layers.find(x=>x.type==="character");assert.equal(next.pose,"walking-away");assert.ok(Math.abs(next.headYaw)>115);
 const poses=new Set();for(const anchor of [160,161,162,163,164,165,166,167]){const q=findSource(2,anchor),l=q.layers.find(x=>x.type==="character");assert.equal(l.propStyle,"drawn-sword");assert.ok(l.pose.startsWith("sword-"));assert.ok(Number.isFinite(poseGroundOffset(l)));poses.add(l.pose);assert.match(renderPage({id:"blade",gap:0,panels:[q]}),/data-prop-anchor=/)}
 assert.equal(poses.size,5);
 const round=normalize({version:1,story:"maelstory",pages:[{id:"edited",title:"Edited",panels:[p]}]}).pages[0].panels[0];assert.equal(round.layers[0].pose,"pass-infant");assert.equal(round.layers[1].pose,"receive-infant");
});
test("future manuscript compiler stages explicit transfers and never fabricates a recipient",()=>{
 const source="Mira stood next to Jon.\n\nMira handed a key to Jon.\n\nMira passed a large parcel to Jon.\n\nMira handed the baby to a medic.\n\nMira received the baby from Jon.\n\nMira carried an infant in one arm.\n\nMira held a parcel.\n\nMira offered a key.";
 const r=compileManuscript(source,{metadata:{story:"test-pair",chapter:1,era:"modern"}});assert.deepEqual(verifyCompilation(r.project).errors,[]);assert.equal(r.project.novel,source);
 const get=t=>r.project.pages.flatMap(p=>p.panels).find(p=>p.sourceText===t).layers.filter(l=>l.type==="character");
 assert.deepEqual(get("Mira handed a key to Jon.").map(l=>[l.name,l.pose]),[["Mira","offer-small"],["Jon","receive-small"]]);
 assert.deepEqual(get("Mira passed a large parcel to Jon.").map(l=>l.pose),["pass-parcel","receive-parcel"]);
 assert.deepEqual(get("Mira handed the baby to a medic.").map(l=>l.name),["Mira","Medic"]);
 assert.deepEqual(get("Mira received the baby from Jon.").map(l=>l.name),["Jon","Mira"]);
 assert.equal(get("Mira carried an infant in one arm.")[0].pose,"carry-infant-one-arm");assert.equal(get("Mira held a parcel.")[0].pose,"hold-parcel");
 assert.equal(get("Mira offered a key.").length,1);
});

test("source broadcast and departure include actual camera context",()=>{let p=findSource(2,182);assert.ok(p.layers.some(x=>x.type==="character"&&x.pose==="carry-infant-one-arm"));assert.match(renderPage({id:"watched",gap:0,panels:[p]}),/data-camera-shot="broadcast-viewfinder"/);p=findSource(2,184);let art=renderPage({id:"walk",gap:0,panels:[p]});assert.equal((art.match(/data-set-piece="press-camera"/g)||[]).length,2);assert.match(art,/Then he walked past the cameras/)});
