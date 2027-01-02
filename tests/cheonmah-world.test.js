import test from 'node:test';
import assert from 'node:assert/strict';
import {parseStory,directChapter} from '../cheonmah-director.js';
import {objectsBetween} from '../cheonmah-world.js';

test('the same land stays the same across pages and remembers its dead',()=>{
 const story=parseStory('# One\n## A @ forest\n> Road.\ncorpses x5\n## B @ village\n> Home.\n## C @ forest\n> Back again.\n## D @ night\n> Dark.');
 const pages=directChapter(story,1).pages.map(p=>p.scenes),a=pages[0][0].world,c=pages[2][0].world,d=pages[3][0].world;
 assert.equal(a.seed,c.seed);assert.deepEqual(objectsBetween(a,0,900),objectsBetween(c,0,900));
 assert.notEqual(pages[1][0].world.seed,a.seed);assert.ok(c.stains.length>0);assert.ok(c.remains.length===5);
 assert.equal(d.biome,'forest');assert.equal(d.time,'night');
 assert.ok(pages[2][0].tags.includes('ground:blood')&&pages[0][0].tags.includes('biome:forest'));});
