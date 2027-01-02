import test from 'node:test';
import assert from 'node:assert/strict';
import {parseStory,directChapter} from '../cheonmah-director.js';
import {renderScene} from '../cheonmah-art.js';

test('the dead stay dead, vary their poses and children are never corpses',()=>{
 const story=parseStory('# One\n## A @ forest\ncorpses x7\nheads x3\nMok dies beheaded\nJin: It is over.\n> Silence.');
 const scenes=directChapter(story,1).pages[0].scenes,fallen=scenes[0].actors;
 assert.equal(fallen.length,7);assert.ok(fallen.every(a=>a.dead));assert.ok(new Set(fallen.map(a=>a.pose)).size>=5);
 assert.ok(scenes[1].actors.filter(a=>a.pike).length===3);
 for(const s of scenes){assert.ok(s.actors.length<=12);assert.ok(!renderScene(s).includes('NaN'));for(const a of s.actors)if(a.name==='Captain Mok')assert.ok(a.dead)}
 assert.throws(()=>parseStory('Bo dies'),/children/)});
