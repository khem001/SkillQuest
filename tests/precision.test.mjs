import test from 'node:test';import assert from 'node:assert/strict';
import {movement,PRECISE_WALK,WALK,RUN,advance,nearest} from '../src/logic.mjs';
import {substepCount} from '../src/animation.mjs';
import {boxes,door,stations} from '../src/world.mjs';
test('precision walk has bounded normalized speed',()=>{assert.ok(Math.abs(Math.hypot(...movement(1,1,false,true))-PRECISE_WALK)<1e-9);assert.ok(PRECISE_WALK<WALK);});
test('precision overrides sprint without changing default speed',()=>{assert.equal(movement(1,0,true,true)[0],PRECISE_WALK);assert.equal(movement(1,0,true)[0],RUN);assert.equal(movement(1,0)[0],WALK);});
test('precision works with analog and zero input',()=>{assert.equal(movement(.5,0,false,true)[0],PRECISE_WALK*.5);assert.deepEqual(movement(0,0,false,true),[0,0]);});
function leg(p,axis,target,dir,obstacles,dt){const n=substepCount(dt);for(let i=0;i<500;i++){const distance=dir*(target-p[axis]);if(distance<=0){assert.ok(-distance<.25);return;}const [vx,vz]=movement(axis==='x'?dir:0,axis==='z'?dir:0,false,distance<=1.1);for(let k=0;k<n;k++)advance(p,vx*dt/n,vz*dt/n,obstacles);}assert.fail('route blocked '+JSON.stringify({p,axis,target}));}
for(const dt of [.05,.2]){
test('Data Room route with simulation delta '+dt,()=>{const p={x:0,z:3.1},o=[...boxes,door.collider];leg(p,'x',-2.1,-1,o,dt);leg(p,'z',-4.6,-1,o,dt);leg(p,'x',-.9,1,o,dt);assert.equal(nearest(p,stations)?.id,'data');});
test('Meeting Room route with simulation delta '+dt,()=>{const p={x:0,z:3.1},o=[...boxes,door.collider];leg(p,'x',-2.1,-1,o,dt);leg(p,'z',-2,-1,o,dt);leg(p,'x',4.1,1,o,dt);leg(p,'z',-3.3,-1,o,dt);assert.equal(nearest(p,stations)?.id,'meeting');});}
