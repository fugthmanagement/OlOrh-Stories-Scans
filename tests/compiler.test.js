import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {compileManuscript,parseManuscript,inspectManuscript,verifyCompilation,compilerTaxonomy} from "../compiler.js";
const text=`# The Storm Archive

The moon rose over the old castle. Mira stood at the entrance and listened.

Mira: We must return before dawn.

Jon said, “I can carry the book.”

The door opened. Mira stepped into the corridor while Jon looked toward the stairs.

A woman in the tower held a lantern. She watched the two figures cross the courtyard.

A distant gate shimmered above the ruined stones.

Jon asked, “Do you hear that?”

Mira frowned and pointed to the window.

They walked along the road until the moon vanished behind the ridge.

The child sat near the memorial with a book.

A red warning flashed across the screen.

The moon disappeared. Nobody spoke.`;
const result=compileManuscript(text,{metadata:{story:"storm-archive",storyTitle:"The Storm Archive",chapter:7,era:"medieval",genre:["Mystery","Fantasy"]},targetPages:200});
assert.equal(result.project.novel,text,"verbatim text");
assert.equal(result.project.chapter,7);
assert.equal(result.project.era,"medieval");
assert.equal(result.project.category,"Mystery & suspense");
assert.equal(result.outline.story.title,"The Storm Archive");
assert.ok(result.outline.chapter.scenes.length>3);
assert.equal(result.diagnostics.sourceTextCoverage,1);
assert.deepEqual(result.diagnostics.errors,[]);
assert.equal(result.diagnostics.targetMinimumMet,false,"must not pad 200 pages from this short input");
assert.ok(result.project.pages.every(p=>p.panels.length>=3&&p.panels.length<=6&&p.pixelHeight>=3*540));
assert.ok(result.project.pages.flatMap(p=>p.panels).some(p=>p.layers.some(l=>l.type==="character"&&l.name==="Mira")));
assert.ok(result.project.pages.flatMap(p=>p.panels).some(p=>p.layers.some(l=>l.type==="bubble"&&l.kind==="speech"&&l.text==="We must return before dawn.")));
assert.ok(result.project.pages.flatMap(p=>p.panels).some(p=>p.motif==="gate"));
assert.ok(result.project.pages.flatMap(p=>p.panels).some(p=>p.layers.some(l=>l.type==="character"&&l.pose==="walking")));
assert.deepEqual(verifyCompilation(result.project).errors,[]);
assert.deepEqual(compileManuscript(text,{metadata:{story:"storm-archive",storyTitle:"The Storm Archive",chapter:7,era:"medieval",genre:["Mystery","Fantasy"]},targetPages:200}),result,"deterministic compiler");
const long="The cast entered the room. "+("Mira walked along the corridor and looked at the window. Jon opened the wooden door while the moon rose. ").repeat(9);
const arr=["Heading",long,"Then they waited."],a=compileManuscript({story:"split",content:arr,title:"Test",chapter:1,era:"modern"});
assert.equal(a.project.novel,arr.join("\n\n"));
assert.ok(a.diagnostics.primaryPanelCount>3);
assert.equal(a.diagnostics.sourceTextCoverage,1);
assert.deepEqual(a.diagnostics.errors,[]);
assert.deepEqual(verifyCompilation(a.project).errors,[]);
const plain=compileManuscript("A book.",{targetPages:200});
assert.equal(plain.diagnostics.pageCount,1);
assert.equal(plain.diagnostics.shortChapter,true);
assert.equal(plain.diagnostics.targetMinimumMet,false);
assert.throws(()=>parseManuscript(" "),/empty/);
assert.equal(parseManuscript(JSON.stringify({title:"JSON story",content:["one","two"]})).novel,"one\n\ntwo");
assert.equal(inspectManuscript({title:"N",novel:"A line.\n\nAnother."}).paragraphs.length,2);
assert.ok(compilerTaxonomy.eras.includes("ancient")&&compilerTaxonomy.genres.includes("romance"));

console.log("PASS reusable source-faithful compiler, no filler, exact source and arbitrary chapters");
