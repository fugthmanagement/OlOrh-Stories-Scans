import test from'node:test';import assert from'node:assert/strict';import{HAIRS,hairArt}from'../cheonmah-hair.js';
test('twenty hairstyles draw in all three views',()=>{assert.equal(Object.keys(HAIRS).length,20);for(const k of Object.keys(HAIRS))for(const v of['front','side','back']){const a=hairArt(k,v,'#222222');assert.ok(!(a.behind+a.front).match(/NaN|undefined/),k+v)}});
