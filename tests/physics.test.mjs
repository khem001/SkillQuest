import test from 'node:test';import assert from 'node:assert/strict';import {createPhysics} from '../src/physics.mjs';
const gate={collider:{x:0,z:1,w:4,d:.2}};
test('Rapier moves, blocks closed gate, crosses open gate and resets',async()=>{const p={x:0,z:0},physics=await createPhysics([],gate,p);try{physics.move(p,.2,0,true);assert.ok(p.x>.15);physics.move(p,0,3,true);assert.ok(p.z<.62);physics.move(p,0,3,false);assert.ok(p.z>2);p.x=0;p.z=0;physics.move(p,0,0,true);physics.move(p,0,3,true);assert.ok(p.z<.62);}finally{physics.dispose();}});
