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
