import test from 'node:test';
import assert from 'node:assert/strict';
import {novelToScript} from '../cheonmah-novel.js';
import {parseStory,directChapter} from '../cheonmah-director.js';
import {speakerPoint} from '../cheonmah-art.js';
const novel=`Chapter 1
Taro walked into the forest with his little sister Nami. She was hungry and held her bowl.
"I can't walk any more," said Nami.
Taro knelt beside her. "Climb on my back," he said.
"Will there be rice?" she asked.

Chapter 2
At night a bandit named Goro came to the village. Goro drew his sword.
"Give me the bowl!" shouted Goro.`;
test('a plain novel is tagged and every bubble goes to the right person',()=>{
 const {script,report}=novelToScript(novel);
 assert.equal(report.chapters,2);assert.equal(report.characters.find(c=>c.name==='Nami').type,'girl');
 assert.match(script,/Nami \(calm\): I can't walk any more\./);assert.match(script,/Taro \(calm\): Climb on my back\./);
 assert.match(script,/Nami \(calm\): Will there be rice\?/);assert.match(script,/Goro \(shout\): Give me the bowl!/);
 assert.match(script,/Goro draws/);
 const story=parseStory(script,'Test');
 for(let n=1;n<=story.chapters.length;n++)for(const page of directChapter(story,n).pages)for(const s of page.scenes)if(s.lettering==='speech')assert.equal(speakerPoint(s,s.height)&&true,true,s.speaker);
});
test('empty input is explained',()=>{assert.throws(()=>novelToScript('  '),/story/)});
