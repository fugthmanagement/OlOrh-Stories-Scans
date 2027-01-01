import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {letterPage,letterPanel,spoken} from '../lettering.js';
import {freshProject,normalize,pageHeight} from '../model.js';
import {renderPage} from '../art.js';
const actor=(name,x,expression='calm')=>({type:'character',name,x,y:450,expression});
const speech=(text,kind='speech')=>({type:'bubble',id:'b',text,kind});
const panel=(title,text,bubbles,actors)=>({id:'p',title,sourceText:text,height:680,layers:[...actors,...bubbles]});
test('Quote parsing preserves internal curly apostrophes and does not make quoted terms into speech',()=>{
 assert.deepEqual(spoken('‘I’m here,’ she said. “It’s done.”'),['I’m here,','It’s done.']);
 const p=letterPanel(panel('Narrative beat','Some called it “uncontainable.”',[speech('Some called it “uncontainable.”','caption')],[actor('Reader',195)]));
 assert.equal(p.layers.at(-1).kind,'caption');assert.match(p.layers.at(-1).text,/Some called it/);assert.equal(p.layers.at(-1).tail,'none');
});
test('Speaker tails use explicit names or staged dialogue rather than alternating sides',()=>{
 const t='“I am here,” Alice said. “Wait.”',p=letterPanel(panel('Dialogue / Alice',t,[speech(t)],[actor('Alice',525,'talking'),actor('Bob',195)]));
 let voices=p.layers.filter(x=>x.kind==='speech');assert.equal(voices.length,2);assert.ok(voices.every(x=>x.speaker==='Alice'&&x.tailTargetX===525));assert.ok(voices.every(x=>x.x>=360));
 const mixed='Alice said, “I agree.” Bob replied, “I don’t.”';
 const q=letterPanel(panel('Dialogue / Alice',mixed,[speech(mixed)],[actor('Alice',195,'talking'),actor('Bob',525)]));
 // Adjacent contradictory tags are deliberately left unpointed rather than guessed.
 assert.equal(q.layers.find(x=>x.text==='I agree.').tail,'none');
 assert.equal(q.layers.find(x=>x.text==='I don’t.').speaker,'Bob');
});
test('Long narration retains an excerpt, original source and editable lettering',()=>{
 const text='New Seoul looked peaceful because peace had become expensive. '+ 'A long statement about the city and its people. '.repeat(10);
 const p=letterPanel(panel('Narrative beat',text,[speech(text,'caption')],[]));
 assert.equal(p.sourceText,text);assert.ok(p.layers[0].text.includes('New Seoul looked peaceful'));assert.match(p.layers[0].text,/…$/u);
 assert.equal(letterPanel(p),p);
 const project=freshProject();project.pages=[{id:'1',title:'One',gap:10,panels:[p]}];
 const n=normalize(project);assert.equal(n.pages[0].panels[0].letteringVersion,2);assert.equal(n.pages[0].panels[0].crowd,true);assert.equal(n.pages[0].panels[0].sourceText,text);
});
test('All 366 published pages preserve exact source and dimensions while rendering lettered art',()=>{
 const m=JSON.parse(fs.readFileSync(new URL('../adaptation-long/manifest.json',import.meta.url)));
 let pages=0,bubbles=0,unresolved=0,crowds=0,directed=0;
 for(const c of m.chapters){for(const info of c.parts||[]){const raw=JSON.parse(fs.readFileSync(new URL('../adaptation-long/'+info.file,import.meta.url)));for(const original of raw.pages){const p=letterPage(original);assert.deepEqual(p.sourceSpans,original.sourceSpans);assert.equal(pageHeight(p),pageHeight(original));assert.ok(p.panels.every((x,i)=>x.sourceText===original.panels[i].sourceText));for(const panel of p.panels){const ls=panel.layers.filter(x=>x.type==='bubble');for(const l of ls){assert.ok(l.text.length);assert.ok(l.x-l.width/2>=0&&l.x+l.width/2<=720);assert.ok(l.y<panel.height);if(l.kind!=='caption'&&!l.speaker)unresolved++;bubbles++}}const svg=renderPage(normalize({...raw,pages:[p]}).pages[0]);assert.match(svg,/^<svg/);assert.ok(svg.endsWith('</svg>'));assert.ok(!/NaN|Infinity/.test(svg));if(svg.includes('data-crowd='))crowds++;if(svg.includes('data-story-scene='))directed++;pages++}}}
 assert.equal(pages,366);assert.ok(bubbles>700);// Directed private rooms and disaster scenes must not receive incidental generic crowds.
 assert.ok(crowds>0);assert.ok(directed>100);console.log({pages,bubbles,unresolved,crowds,directed});
});
