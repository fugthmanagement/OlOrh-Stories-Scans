import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeMotionDirection,inferMotionDirection,renderPanelMotion,orientMotionActor} from '../motion-directions.js';
import {panel,layer,normalize} from '../model.js';
import {renderPage} from '../art.js';
const actor=layer('character',{name:'Cheon Ito',x:350,y:310,shot:'full',pose:'jump',scale:1});
test('motion directions are bounded, editable and survive importing',()=>{
 const p=panel({layers:[actor],motionDirection:{effect:'takeoff',surface:'snow',actor:0,strength:99,side:'left',evil:'<script/>'}});
 const project=normalize({version:1,pages:[{panels:[p]}]});
 assert.deepEqual(project.pages[0].panels[0].motionDirection,{effect:'takeoff',surface:'snow',actor:0,strength:3,side:'left'});
 assert.equal(normalizeMotionDirection(undefined),null);
 assert.deepEqual(normalizeMotionDirection({effect:'<svg>',actor:-2,surface:'<svg>',side:'<svg>'}),{effect:'none',surface:'auto',actor:0,side:'auto',strength:1});
});
test('source inference is actor and action specific',()=>{
 const p=panel({layers:[actor]});
 for(const text of ['The aircraft landed.','The gate turned white.','Cheon turned one page.','He turned red.','It felt like the moment before snow.','Cheon handed the baby to a medic.'])assert.equal(inferMotionDirection(p,text).effect,'none',text);
 assert.equal(inferMotionDirection(p,'Cheon jumped to intercept it.').effect,'takeoff');
 assert.equal(inferMotionDirection(p,'Cheon landed.').effect,'landing');
 assert.equal(inferMotionDirection(p,'Cheon glanced at her.').effect,'head-turn');
 assert.equal(inferMotionDirection({...p,motionDirection:{effect:'none'}},'Cheon jumped.').effect,'none');
 assert.equal(orientMotionActor({...actor,headYaw:0},{effect:'head-turn',side:'left'}).headYaw,-36);
 assert.equal(orientMotionActor({...actor,headYaw:78},{effect:'head-turn',side:'left'}).headYaw,78);
});
test('snow, water and dust cues remain different, finite and anchored; static scenes stay clean',()=>{
 const p=panel({height:560,layers:[actor]});
 const motion=surface=>renderPanelMotion({...p,motionDirection:{effect:'takeoff',surface}},{phase:'behind',actors:[actor]});
 assert.match(motion('snow'),/data-motion-effect="takeoff"/);assert.match(motion('water'),/<ellipse/);
 assert.notEqual(motion('dust'),motion('snow'));assert.equal(motion('none'),'');
 assert.doesNotMatch(motion('snow'),/NaN|Infinity/);
 const staticSVG=renderPage({id:'a',gap:12,panels:[{...p,sourceText:'Cheon held the baby.'}]});
 assert.doesNotMatch(staticSVG,/data-motion-effect/);
 const turn=renderPage({id:'b',gap:12,panels:[{...p,sourceText:'Cheon turned his head.'}]});
 assert.match(turn,/data-motion-effect="head-turn"/);assert.match(turn,/data-head-yaw="36"/);
 assert.doesNotMatch(turn,/NaN|Infinity/);
});
