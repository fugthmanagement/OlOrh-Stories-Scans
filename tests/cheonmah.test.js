import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createPilot,createChapter,CHAPTER_TITLES} from '../cheonmah-pilot.js';
import {ERAS,POSES,CAST,renderScene,makeActor,makeScene,groupActor,changeEra} from '../cheonmah-art.js';
test('published pilot consists of three long pages composed through reusable scene tools',()=>{
 const p=JSON.parse(fs.readFileSync(new URL('../cheonmah.json',import.meta.url)));
 assert.equal(p.title,'Cheon-Mah');assert.equal(p.pages.length,3);
 for(const pg of p.pages){assert(pg.scenes.length>=4);assert(pg.scenes.reduce((n,s)=>n+s.height,0)>2500);for(const s of pg.scenes){const svg=renderScene(s);assert(svg.includes('<svg'));assert(!/NaN|undefined/.test(svg));assert(svg.includes('feTurbulence'));}}
 assert.equal(createPilot().pages.flatMap(x=>x.scenes).length,p.pages.flatMap(x=>x.scenes).length);
});
test('group uses same outfit but distinct faces and position; each pose is supported',()=>{
 const g=groupActor(makeActor(2),4);assert.equal(new Set(g.map(x=>x.face)).size,4);assert.equal(new Set(g.map(x=>x.cloth)).size,1);assert.equal(new Set(g.map(x=>x.x)).size,4);
 const renders=POSES.map(p=>renderScene(makeScene({seed:1,actors:[makeActor(0,{pose:p})]})).replace(/ink\d+/g,'ink'));assert.equal(new Set(renders).size,POSES.length);
});
test('era transforms all panels and outfits/technology; transport render changes',()=>{
 let p=createPilot();for(const era of Object.keys(ERAS)){changeEra(p,era);assert(p.pages.flatMap(x=>x.scenes).every(s=>s.era===era&&s.technology===ERAS[era].travel&&s.actors.every(a=>a.outfit===ERAS[era].outfit)))}
 assert.notEqual(renderScene(makeScene({seed:4,era:'ancient',prop:'transport'})),renderScene(makeScene({seed:4,era:'modern',prop:'transport'})));
});
test('ten chapters of three long pages render, with first and third person fights',()=>{
 assert.equal(CHAPTER_TITLES.length,10);const views=new Set();
 for(let n=1;n<=10;n++){const p=createChapter(n);assert.equal(p.pages.length,3);for(const pg of p.pages){assert(pg.scenes.length>=4&&pg.scenes.length<=30);assert(pg.scenes.reduce((t,s)=>t+s.height,0)>2500);for(const s of pg.scenes){assert(s.height>=360&&s.height<=1100);assert(s.actors.length<=12);assert(s.actors.every(a=>POSES.includes(a.pose)),s.title);views.add(s.title&&s.pov&&s.pov!=='none'?'pov':'third');assert(!/NaN|undefined/.test(renderScene(s)),`chapter ${n} ${s.title}`)}}}
 assert(views.has('pov')&&views.has('third'));
});
