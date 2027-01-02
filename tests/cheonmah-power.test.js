import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {RANKS,rankOf} from '../cheonmah-power.js';
import {parseStory,directChapter} from '../cheonmah-director.js';
test('power scale JSON matches the engine and ranks follow the character',()=>{
 const json=JSON.parse(fs.readFileSync(new URL('../power-scale.json',import.meta.url)));
 assert.deepEqual(json.ranks.map(r=>r.name),RANKS.map(r=>r.name));assert.equal(rankOf('absolute').name,'Absolute Master');assert.equal(rankOf('demon god').id,'demongod');
 const book=directChapter(parseStory('@rank jin = Transcendent\n## A @ cave\njin stands\njin rank Absolute Master\njin: Now.'),1);
 const scenes=book.pages[0].scenes;assert.equal(scenes[0].actors[0].aura,2);assert.match(scenes[1].text,/Absolute Master/);assert.throws(()=>parseStory('jin rank Wizard'),/rank/);
});
test('the shadow master is a purple silhouette whose only feature is red eyes',async()=>{
 const {figure}=await import('../cheonmah-figure.js');const {makeActor}=await import('../cheonmah-art.js');
 const svg=figure(makeActor(10),'ancient',()=>.5),colors=new Set([...svg.matchAll(/fill="(#[0-9a-f]{6})"/gi)].map(m=>m[1]));
 assert.deepEqual([...colors].sort(),['#5b2a96','#ff1f2d']);
 assert.equal(directChapter(parseStory('## A @ black\nshadow stands\nshadow: Rise.'),1).pages[0].scenes[0].actors[0].shape,'spirit');
});
