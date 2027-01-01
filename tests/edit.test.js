import test from'node:test';import assert from'node:assert/strict';import{editPatch}from'../edit.js?v=1.12';
test('colour words bind to the right part',()=>{const p=editPatch("silver hair red jacket white shoes black pants");assert.deepEqual(p,{hair:'#d9dbe5',outfit:'#b23b3b',shoes:'#f1eee8',pants:'#211f27'});assert.equal(editPatch("change shoes to blue").shoes,'#3f63a8')});
