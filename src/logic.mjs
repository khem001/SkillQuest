// SkillQuest Build 001 — deterministic planar player simulation.
export const RADIUS = .32;
export const WALK = 3.5;
export const RUN = 5.8;
export const PRECISE_WALK = .875;
export function movement(x,z,run=false,precise=false) {
  const n=Math.hypot(x,z); if (!n) return [0,0];
  const f=(precise?PRECISE_WALK:run?RUN:WALK)/Math.max(1,n); return [x*f,z*f];
}
export function blocked(x,z,boxes,r=RADIUS) {
  return boxes.some(b=>{
    const dx=Math.max(Math.abs(x-b.x)-b.w/2,0), dz=Math.max(Math.abs(z-b.z)-b.d/2,0);
    return dx*dx+dz*dz<r*r;
  });
}
export function advance(p,dx,dz,boxes) {
  // Substeps keep thin obstacles solid even for abnormally long moves.
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));
  for(let i=0;i<n;i++) {
    const x=p.x+dx/n,z=p.z+dz/n;
    if(!blocked(x,p.z,boxes))p.x=x;
    if(!blocked(p.x,z,boxes))p.z=z;
  }
  return p;
}
export function nearest(p,items,range=1.95) {
  let best=null,d=range;
  for(const item of items){const q=Math.hypot(item.x-p.x,item.z-p.z);if(q<=d){d=q;best=item;}}
  return best;
}
export function interact(state,item){
  if(!item)return false;
  if(!state.visited.includes(item.id)){state.visited.push(item.id);state.xp+=item.id==='reception'?20:10;return true;}
  return false;
}
