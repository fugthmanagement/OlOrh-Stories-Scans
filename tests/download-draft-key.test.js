import test from 'node:test';
import assert from 'node:assert/strict';
import {freshProject,normalize,validDraftKey} from '../model.js';
test('downloaded edition keeps revision-qualified edit keys separate from bundled and old drafts',()=>{
  let pack='adaptation:1:2:pack-0123456789abcdef01234567';
  assert.ok(validDraftKey(pack));
  assert.equal(normalize({...freshProject(),draftKey:pack}).draftKey,pack);
  assert.equal(normalize({...freshProject(),draftKey:'adaptation:1:2:long-v13'}).draftKey,'adaptation:1:2:long-v13');
  assert.equal(normalize({...freshProject(),draftKey:'adaptation:1:2:pack-fake'}).draftKey,'');
});
