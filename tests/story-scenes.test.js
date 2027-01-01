import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalize} from '../model.js';
import {renderPage} from '../art.js';
import {letterPage} from '../lettering.js';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
function find(ch,anchor){for(const part of read('adaptation-long/manifest.json').chapters.find(x=>x.chapter===ch).parts){const r=read('adaptation-long/'+part.file);const raw=r.pages.find(p=>p.panels.some(x=>x.sourceAnchor===anchor));if(raw){const p=normalize({...r,pages:[letterPage(raw)]}).pages[0];return {panel:p.panels.find(x=>x.sourceAnchor===anchor),page:p,raw}}}throw Error('missing anchor')}
const actors=p=>p.layers.filter(l=>l.type==='character').map(l=>l.name);
test('clinic source continuity keeps the patient seated and doctor beside her, not a school crowd',()=>{
 const {panel,page}=find(1,277);assert.equal(panel.storyScene,'clinic');assert.deepEqual(actors(panel),['Volunteer','Mael Pierre','Clinic doctor']);assert.equal(panel.layers[0].pose,'seated');assert.match(renderPage(page),/data-story-scene="clinic"/);assert.equal(find(1,290).panel.layers[0].name,'Volunteer');assert.equal(find(1,302).panel.layers[0].pose,'seated');assert.equal(find(1,315).panel.layers[0].name,'Volunteer');assert.equal(find(1,316).panel.storyScene,'clinic-window');
});
test('private black-red interface renders the exact manuscript status and no unrelated actor',()=>{
 for(const a of [281,282,283,284,285,286,308,309,310]){const {panel,page}=find(1,a);assert.equal(panel.storyScene,'clinic-status');assert.deepEqual(actors(panel),[]);assert.match(renderPage(page),/data-story-scene="clinic-status"/);assert.ok(renderPage(page).includes(panel.sourceText.trim().replaceAll('&','&amp;')))}
 assert.equal(find(1,325).panel.storyScene,'clinic-hand');assert.equal(find(1,319).panel.storyScene,'clinic-phone');
});
test('guild continuity: Cheon at head, remote speakers separate, report and white table preserved',()=>{
 assert.deepEqual(actors(find(1,59).panel),['Cheon Ito Kabouke']);assert.deepEqual(actors(find(1,67).panel),['Victor Hale']);assert.equal(find(1,69).panel.storyScene,'guild-remote');assert.equal(find(1,73).panel.storyScene,'guild-remote');assert.match(renderPage(find(1,66).page),/MAEL PIERRE — ABSENT/);assert.equal(find(1,215).panel.storyScene,'guild-drowned');
});
test('directed layer changes preserve editable round trip and do not reinterpret local draft',()=>{
 const {page}=find(1,277),p=page.panels.find(p=>p.sourceAnchor===277);p.layers[0].name='My edited figure';p.layers[0].x=275;
 const n=normalize({version:1,story:'maelstory',pages:[page]}).pages[0].panels.find(p=>p.sourceAnchor===277);assert.equal(n.layers[0].name,'My edited figure');assert.equal(n.layers[0].x,275);
});
test('travel is presented as a report or montage, not an encounter with an unrelated reporter',()=>{
 assert.equal(find(1,123).panel.storyScene,'travel-report');assert.deepEqual(actors(find(1,123).panel),['Victor Hale']);
 const {panel}=find(1,97);assert.equal(panel.storyScene,'clinic-porter');
 assert.equal(find(1,99).panel.storyScene,'clinic-status');
});
test('2014 Haiti distinct source scenes and cast: aircraft, historical child, camp, monitoring room and rift',()=>{
 assert.equal(find(3,58).panel.storyScene,'haiti-airstrip');assert.equal(actors(find(3,58).panel).length,0);
 assert.equal(find(3,45).panel.storyScene,'haiti-shelter');assert.equal(find(3,32).panel.storyScene,'haiti-rooftop');
 assert.deepEqual(actors(find(3,83).panel),['Cheon Ito Kabouke · 2014']);
 for(const a of [110,111,112,113,114,115]){const {panel}=find(3,a);assert.deepEqual(actors(panel),['Mael Pierre · 2014']);assert.equal(panel.layers[0].ageGroup,'child');assert.equal(panel.layers[0].propStyle,'book')}
 assert.equal(find(3,126).panel.storyScene,'haiti-camp');assert.equal(find(3,148).panel.storyScene,'haiti-coast');assert.equal(find(3,178).panel.storyScene,'haiti-alarm');assert.match(renderPage(find(3,178).page),/GATE SIGNAL DETECTED/);assert.equal(find(3,193).panel.storyScene,'haiti-sky');
});
test('Busan sequence preserves location, solitary entrant, faceless puppet and the cut thread',()=>{
 assert.equal(find(2,30).panel.storyScene,'busan-harbor');assert.equal(find(2,35).panel.storyScene,'busan-barrier');assert.deepEqual(actors(find(2,60).panel),['Cheon Ito Kabouke']);
 assert.equal(find(2,63).panel.storyScene,'nest-drowned');assert.equal(find(2,68).panel.storyScene,'nest-puppet');assert.deepEqual(actors(find(2,68).panel),[]);assert.match(renderPage(find(2,68).page),/faceless-puppet/);
 assert.equal(find(2,79).panel.storyScene,'nest-thread');assert.match(renderPage(find(2,79).page),/white-blue-slash/);assert.equal(find(2,104).panel.storyScene,'busan-ops');
});
test('queen and rescue source order shows captive civilians before release and combat',()=>{
 assert.equal(find(2,114).panel.storyScene,'nest-queen');assert.match(renderPage(find(2,114).page),/four-arm-queen/);assert.deepEqual(actors(find(2,114).panel),[]);
 assert.equal(find(2,123).panel.storyScene,'nest-bubbles');const p=find(2,123).panel;const svg=renderPage({id:'test-civilians',gap:0,panels:[p]});assert.match(svg,/data-civilians="held"/);assert.equal((svg.match(/<g transform="translate\(/g)||[]).length>=26,true);
 assert.equal(find(2,142).panel.storyScene,'nest-release');assert.match(renderPage(find(2,143).page),/data-civilians="severed"/);assert.equal(find(2,148).panel.storyScene,'nest-fall');assert.match(renderPage(find(2,148).page),/data-civilians="landed"/);
 assert.equal(find(2,166).panel.storyScene,'nest-battle');assert.equal(find(2,167).panel.storyScene,'nest-core');assert.equal(find(2,176).panel.layers[0].propStyle,'swaddled-infant');
});
test('underground council is circular, correct cast and empty seats',()=>{
 assert.equal(find(2,195).panel.storyScene,'council-black');assert.match(renderPage(find(2,205).page),/circular-black-table/);assert.equal(find(2,205).panel.layers[0].pose,'seated');
 assert.deepEqual(actors(find(2,209).panel),[]);assert.deepEqual(actors(find(2,213).panel),[]);assert.match(renderPage(find(2,213).page),/MAEL PIERRE — EMPTY SEAT/);assert.equal(find(2,212).panel.layers[0].pose,'standing');assert.equal(find(2,352).panel.storyScene,'council-report');
});
