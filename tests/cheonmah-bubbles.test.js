import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {directChapter} from '../cheonmah-director.js';
import {speakerPoint} from '../cheonmah-art.js';
const story=JSON.parse(fs.readFileSync(new URL('../cheonmah-story.json',import.meta.url)));
test('every speech bubble has its speaker in the panel',()=>{
 for(let n=1;n<=story.chapters.length;n++)for(const page of directChapter(story,n).pages)for(const s of page.scenes){
  if(s.lettering!=='speech')continue;const at=speakerPoint(s,s.height);
  assert.ok(at,`chapter ${n}, ${s.title}: ${s.speaker} is missing`);
  assert.ok(at.x>0&&at.x<720,`chapter ${n}, ${s.title}: ${s.speaker} is out of frame at ${Math.round(at.x)}`)}});
