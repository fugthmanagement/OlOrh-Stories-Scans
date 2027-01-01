import test from 'node:test';
import assert from 'node:assert/strict';
import {buildDrawingNotes,validateDrawingNotes,applyDrawingDirection} from '../drawing-notes.js';
import {compileManuscript,inspectManuscript} from '../compiler.js';
import {normalize} from '../model.js';
const text='Snow covered the village road.\n\nAster jumped to block the falling branch.\n\nAster landed in the snow.\n\nAster turned her head toward Jon.\n\nJon said, “Are you alright?”';
test('separate drawing notes derive camera, surface, motion and speech with exact source alignment',()=>{
 const spans=inspectManuscript(text).paragraphs;const notes=buildDrawingNotes(spans);
 assert.equal(notes.notes[1].motion,'takeoff');assert.equal(notes.notes[1].surface,'snow');
 assert.equal(notes.notes[2].motion,'landing');assert.equal(notes.notes[3].motion,'head-turn');
 assert.equal(notes.notes[4].lettering,'speech');
 assert.throws(()=>validateDrawingNotes(notes,inspectManuscript(text+'\n\nNew scene.').paragraphs),/do not match/);
 const compiled=compileManuscript(text,{drawingNotes:notes});
 assert.equal(compiled.diagnostics.sourceTextCoverage,1);
 const cleaned=normalize(compiled.project);assert(cleaned.pages.flatMap(p=>p.panels).some(p=>p.drawingDirection?.motion==='takeoff'));
});
test('generic takeoff/landing frames change body pose and show contact surface',()=>{
 const example={height:600,sourceAnchor:1,sourceText:'Aster jumped.',layers:[{type:'character',shot:'waist',pose:'standing',x:360,y:300,scale:1}]};
 const frame=applyDrawingDirection(example,{motion:'takeoff',camera:'wide',surface:'snow'});
 assert.equal(frame.layers[0].pose,'jump');assert.equal(frame.layers[0].shot,'full');assert.equal(frame.motionDirection.surface,'snow');
 const landed=applyDrawingDirection(example,{motion:'landing',camera:'wide',surface:'snow'});
 assert.equal(landed.layers[0].pose,'crouched');
});
