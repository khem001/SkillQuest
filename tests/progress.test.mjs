import test from 'node:test';import assert from 'node:assert/strict';import {loadProgress,saveProgress,validateProgress,SAVE_KEY} from '../src/progress.mjs';import {stations} from '../src/world.mjs';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};};
test('empty progress',()=>assert.deepEqual(loadProgress(storage(),stations),{visited:[],xp:0}));
test('validated duplicate and foreign station',()=>assert.deepEqual(validateProgress({visited:['ai','ai','nope','reception'],xp:9999},stations),{visited:['ai','reception'],xp:30}));
test('round trip',()=>{const s=storage();assert.ok(saveProgress(s,{visited:['ai'],xp:10},stations));assert.deepEqual(loadProgress(s,stations),{visited:['ai'],xp:10});});
test('corrupt save',()=>{const s=storage();s.setItem(SAVE_KEY,'bad');assert.equal(loadProgress(s,stations).xp,0);});
test('blocked storage',()=>assert.equal(saveProgress({setItem(){throw Error('blocked');}},{visited:[]},stations),false));
