import test from 'node:test';
import assert from 'node:assert/strict';
import {distinctFaces,faceDistance,faceOf} from '../cheonmah-identity.js';
import {parseStory,directChapter} from '../cheonmah-director.js';

test('crowd members never share a face',()=>{for(const name of ['Cult hunter','Soldier','Black Pine guard']){const faces=distinctFaces(name,8);
 for(let i=0;i<8;i++)for(let j=0;j<i;j++)assert.ok(faceDistance(faces[i],faces[j])>2,name+' '+i+'/'+j)}});
test('a character keeps the same face everywhere',()=>{assert.deepEqual(faceOf({name:'Bo',face:6}),faceOf({name:'Bo',face:6,pose:'Run'}))});
test('scars, lost arms and clothes are remembered in later chapters',()=>{
 const story=parseStory('# One\n## A\nMok gains scar cheek\nMok loses arm left\nMok wears demon\n> done\n# Two\n## B\nMok: Still here.');
 const mok=directChapter(story,2).pages[0].scenes.flatMap(s=>s.actors).find(a=>a.name==='Captain Mok');
 assert.deepEqual(mok.scars,['cheek']);assert.equal(mok.lostArm,'L');assert.equal(mok.cloth,'#17101c')});
