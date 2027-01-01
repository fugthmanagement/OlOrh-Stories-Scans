import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createPilot} from '../cheonmah-pilot.js';
import {ERAS,POSES,CAST,renderScene,makeActor,makeScene,groupActor,changeEra} from '../cheonmah-art.js';
test('published pilot consists of three long pages composed through reusable scene tools',()=>{
 const p=JSON.parse(fs.readFileSync(new URL('../cheonmah.json',import.meta.url)));
 assert.equal(p.title,'Cheon-Mah');assert.equal(p.pages.length,3);
 for(const pg of p.pages){assert.equal(pg.scenes.length,4);assert(pg.scenes.reduce((n,s)=>n+s.height,0)>2500);for(const s of pg.scenes){const svg=renderScene(s);assert(svg.includes('<svg'));assert(!/NaN|undefined/.test(svg));assert(svg.includes('feTurbulence'));}}
 assert.equal(createPilot().pages.flatMap(x=>x.scenes).length,12);
});
test('group uses same outfit but distinct faces and position; each pose is supported',()=>{
 const g=groupActor(makeActor(2),4);assert.equal(new Set(g.map(x=>x.face)).size,4);assert.equal(new Set(g.map(x=>x.cloth)).size,1);assert.equal(new Set(g.map(x=>x.x)).size,4);
 const renders=POSES.map(p=>renderScene(makeScene({seed:1,actors:[makeActor(0,{pose:p})]})).replace(/ink\d+/g,'ink'));assert.equal(new Set(renders).size,POSES.length);
});
test('era transforms all panels and outfits/technology; transport render changes',()=>{
 let p=createPilot();for(const era of Object.keys(ERAS)){changeEra(p,era);assert(p.pages.flatMap(x=>x.scenes).every(s=>s.era===era&&s.technology===ERAS[era].travel&&s.actors.every(a=>a.outfit===ERAS[era].outfit)))}
 assert.notEqual(renderScene(makeScene({seed:4,era:'ancient',prop:'transport'})),renderScene(makeScene({seed:4,era:'modern',prop:'transport'})));
});
