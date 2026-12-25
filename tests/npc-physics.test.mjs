import test from 'node:test';import assert from 'node:assert/strict';import {createPhysics,createLegacyPhysics} from '../src/physics.mjs';
const door={collider:{x:10,z:10,w:1,d:.2}};
for(const [name,create] of [['Rapier',createPhysics],['legacy',createLegacyPhysics]]){
test(name+' player collision follows mobile NPC and removes stale collider',async()=>{const p={x:0,z:0},physics=await create([],door,p);try{physics.syncActors([{id:'a',x:0,z:1}]);physics.move(p,0,2,true);assert.ok(p.z<.7,p.z);physics.syncActors([{id:'a',x:4,z:1}]);physics.move(p,0,2,true);assert.ok(p.z>2,p.z);physics.syncActors([{id:'a',x:0,z:p.z+1}]);const before=p.z;physics.move(p,0,2,true);assert.ok(p.z<before+.7,p.z);physics.syncActors([]);physics.move(p,0,2,true);assert.ok(p.z>before+2,p.z);}finally{physics.dispose();}});
}
