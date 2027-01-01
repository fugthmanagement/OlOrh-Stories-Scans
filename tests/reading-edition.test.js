import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readingPassage,presentPanel,presentPage} from '../reading-edition.js';
import {normalize} from '../model.js';
const raw=JSON.parse(fs.readFileSync(new URL('../adaptation-long/chapter2-part02.json',import.meta.url)));
const panels=raw.pages.flatMap(p=>p.panels);
test('revised edition leaves original manuscript and stable scene anchors intact',()=>{
 const p=panels.find(p=>p.sourceAnchor===142);
 assert.equal(p.sourceText,'He cut the ownership.');
 assert.match(readingPassage(2,142,p.sourceText),/black threads/);
 const presented=presentPanel(p,2);
 assert.equal(presented.sourceText,p.sourceText);
 assert.equal(presented.sourceAnchor,142);
 assert.equal(presented.layers.filter(l=>l.type==='bubble'&&l.kind==='caption').length,0);
 assert.equal(readingPassage(4,142,'Earlier draft'),'Earlier draft');
});
test('revised speech really appears in source-linked comic, without prior wording',()=>{
 const p=panels.find(p=>p.sourceAnchor===110);const edited=presentPanel(p,2);
 assert(edited.layers.some(l=>l.type==='bubble'&&l.text.includes('Check the readings again')));
 assert(!edited.layers.some(l=>l.type==='bubble'&&l.text.includes('usually temporary')));
 assert.equal(edited.sourceText,p.sourceText);
});
test('published scene choreography survives presentation and drawing note serialization',()=>{
 const page=raw.pages.find(p=>p.panels.some(p=>p.sourceAnchor===142));
 const project=normalize({...raw,pages:[presentPage(page,2)]});
 const p=project.pages[0].panels.find(p=>p.sourceAnchor===142);
 assert.equal(p.storyScene,'nest-release');assert(p.drawingDirection);assert.equal(p.drawingDirection.paragraph,142);
});

test('handoff reads as carry, shared contact and medic in control without narration',()=>{
 const batch=JSON.parse(fs.readFileSync(new URL('../adaptation-long/chapter2-part03.json',import.meta.url)));
 const page=batch.pages[1];
 const panels=normalize({...batch,pages:[presentPage(page,2)]}).pages[0].panels;
 assert.deepEqual(panels.map(p=>p.sourceAnchor),[182,183,184]);
 const figures=p=>p.layers.filter(l=>l.type==='character');
 assert.equal(figures(panels[0])[0].propStyle,'swaddled-infant');
 assert.equal(figures(panels[1])[0].pose,'pass-infant');
 assert.equal(figures(panels[1])[1].pose,'receive-infant');
 assert.equal(figures(panels[2])[0].pose,'walking-away');
 assert.equal(figures(panels[2])[1].pose,'cradle-infant');
 assert.equal(figures(panels[2])[1].propStyle,'swaddled-infant');
 assert(panels.every(p=>!p.layers.some(l=>l.type==='bubble'&&l.kind==='caption')));
});
