import RAPIER from '@dimforge/rapier3d-compat';
import {advance,RADIUS} from './logic.mjs';
let initialization;
export async function createPhysics(boxes,door,start){
 await (initialization??=RAPIER.init());const world=new RAPIER.World({x:0,y:0,z:0});
 const add=b=>world.createCollider(RAPIER.ColliderDesc.cuboid(b.w/2,1,b.d/2).setTranslation(b.x,1,b.z));
 for(const b of boxes)add(b);const gate=add(door.collider);
 const body=world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(start.x,.7,start.z));
 const collider=world.createCollider(RAPIER.ColliderDesc.cylinder(.45,RADIUS),body);
 const controller=world.createCharacterController(.012);world.step();let gateClosed=true;
 return {backend:'rapier',move(p,dx,dz,closed){
 let dirty=false;const old=body.translation();if(Math.hypot(old.x-p.x,old.z-p.z)>1e-4){body.setTranslation({x:p.x,y:.7,z:p.z},true);dirty=true;}
 if(closed!==gateClosed){gateClosed=closed;gate.setEnabled(closed);dirty=true;}if(dirty)world.step();if(!dx&&!dz)return p;
 controller.computeColliderMovement(collider,{x:dx,y:0,z:dz});const m=controller.computedMovement();body.setNextKinematicTranslation({x:p.x+m.x,y:.7,z:p.z+m.z});world.step();
 const v=body.translation();p.x=v.x;p.z=v.z;return p;
 },dispose(){world.free();}};
}
export function createLegacyPhysics(boxes,door){return {backend:'legacy',move:(p,dx,dz,closed)=>advance(p,dx,dz,closed?[...boxes,door.collider]:boxes),dispose(){}};}
