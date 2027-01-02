import {test} from "node:test";import assert from "node:assert/strict";import {compileNovel,invoke} from "../pocket-plugin.js";
test("Pocket plugin uses actual novel director and preserves source",()=>{const manuscript="Chapter 1\nJin walked into the forest.\n\"Hello,\" said Jin.\nThe elder walked towards Jin.";const out=compileNovel({title:"Test Story",manuscript});assert.equal(out.manuscript,manuscript);assert.equal(out.slug,"test-story");assert.ok(out.stats.panels>0);assert.equal(out.chapters[0].format,"olorh-visual-story-v1");assert.ok(out.chapters[0].pages[0].scenes.length);assert.throws(()=>invoke("delete",{}));assert.throws(()=>compileNovel({title:"x",manuscript,slug:"../hack"}));});

test("direct draft storage is revision guarded and reads actual engine output",()=>{
 const data=new Map();
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 try{
  const args={title:"Saved Draft",slug:"saved-draft",manuscript:"Chapter 1\nJin walked into the forest.\n\"Hello,\" said Jin."};
  assert.equal(invoke("listDrafts").length,0);
  const first=invoke("saveDraft",args);assert.equal(first.published,false);assert.equal(first.revision,1);
  assert.throws(()=>invoke("saveDraft",args),/expectedRevision/);
  assert.throws(()=>invoke("saveDraft",{...args,expectedRevision:2}),/expectedRevision/);
  assert.equal(invoke("saveDraft",{...args,expectedRevision:1}).revision,2);
  assert.equal(invoke("readDraft",{slug:args.slug}).bundle.manuscript,args.manuscript);
  assert.equal(invoke("listDrafts")[0].revision,2);
  assert.ok(invoke("renderPanel",{slug:args.slug,chapter:1,page:1,panel:1}).svg.startsWith("<svg"));
  assert.throws(()=>invoke("renderPanel",{slug:args.slug,chapter:1,page:1,panel:99999}),/not found/);
 }finally{delete globalThis.localStorage}
});
