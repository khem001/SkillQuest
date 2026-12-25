import test from 'node:test';import assert from 'node:assert/strict';import {frameDeltas,substepCount,damp} from '../src/animation.mjs';
test('first or invalid frame has zero delta',()=>{assert.deepEqual(frameDeltas(200,0),{visual:0,simulation:0});assert.deepEqual(frameDeltas(NaN,100),{visual:0,simulation:0});});
test('slow frame preserves visual time',()=>{assert.deepEqual(frameDeltas(1200,1000),{visual:.2,simulation:.2});assert.equal(substepCount(.2),4);});
test('long stall caps simulation and visual catchup',()=>{assert.deepEqual(frameDeltas(5000,1000),{visual:.5,simulation:.2});});
test('rotation converges even at 5 fps',()=>{let yaw=0;for(let i=1;i<=6;i++)yaw=damp(yaw,Math.PI/2,9,frameDeltas(1000+i*200,1000+(i-1)*200).visual);assert.ok(Math.abs(yaw-Math.PI/2)<.03);});
test('physics substeps never exceed 50 ms',()=>{for(const dt of [0,.016,.05,.051,.1,.15,.2])assert.ok(dt/substepCount(dt)<=.0500000001);});
