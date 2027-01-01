import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseStory,directChapter} from '../cheonmah-director.js';
import {ERAS,POSES,CAST,renderScene,makeActor,makeScene,groupActor,changeEra} from '../cheonmah-art.js';
const story=JSON.parse(fs.readFileSync(new URL('../cheonmah-story.json',import.meta.url)));
const createPilot=()=>directChapter(story,1);
test('published chapter 1 is exactly what the director makes from the story file',()=>{
 assert.deepEqual(parseStory(fs.readFileSync(new URL('../story/cheonmah.txt',import.meta.url),'utf8'),'Cheon-Mah').chapters.map(c=>c.pages.map(p=>p.beats)),story.chapters.map(c=>c.pages.map(p=>p.beats)));
 assert.deepEqual(JSON.parse(fs.readFileSync(new URL('../cheonmah.json',import.meta.url))),createPilot());
});
test('group uses same outfit but distinct faces and position; each pose is supported',()=>{
 const g=groupActor(makeActor(2),4);assert.equal(new Set(g.map(x=>x.face)).size,4);assert.equal(new Set(g.map(x=>x.cloth)).size,1);assert.equal(new Set(g.map(x=>x.x)).size,4);
 const renders=POSES.map(p=>renderScene(makeScene({seed:1,actors:[makeActor(0,{pose:p})]})).replace(/ink\d+/g,'ink'));assert.equal(new Set(renders).size,POSES.length);
});
test('era transforms all panels and outfits/technology; transport render changes',()=>{
 let p=createPilot();for(const era of Object.keys(ERAS)){changeEra(p,era);assert(p.pages.flatMap(x=>x.scenes).every(s=>s.era===era&&s.technology===ERAS[era].travel&&s.actors.every(a=>a.outfit===ERAS[era].outfit)))}
 assert.notEqual(renderScene(makeScene({seed:4,era:'ancient',prop:'transport'})),renderScene(makeScene({seed:4,era:'modern',prop:'transport'})));
});
test('four chapters of five or more long pages; every spoken line shows its speaker',()=>{
 assert.equal(story.chapters.length,4);const views=new Set();
 for(let n=1;n<=4;n++){const p=directChapter(story,n);assert(p.pages.length>=5&&p.pages.length<=60);for(const [i,pg] of p.pages.entries()){assert(pg.scenes.length>=5&&pg.scenes.length<=30,pg.title);assert(pg.scenes.reduce((t,s)=>t+s.height,0)>2500,pg.title);pg.scenes.forEach((s,j)=>{const b=story.chapters[n-1].pages[i].beats[j];assert(s.height<=1100&&s.actors.length<=12);assert(s.actors.every(a=>POSES.includes(a.pose)),s.title);if(b.say){assert.equal(s.text,b.say);assert(s.speaker&&s.actors.some(a=>a.name.startsWith(s.speaker)),s.title)}if(s.pov)views.add('pov');assert(!/NaN|undefined/.test(renderScene(s)),s.title)})}}
 assert(views.has('pov'));
});
test('a child-sized story becomes pictures, and mistakes are explained',()=>{
 const s=parseStory('## Home @ village\njin walks\nJin: Hello!\nold man kicks jin\nsoldiers x4 charges');const p=directChapter(s,1);assert.equal(p.pages[0].scenes.length,4);
 assert.throws(()=>parseStory('jin dances sideways'),/Line 1/);assert.throws(()=>parseStory('bob: hi'),/character/);
});
