// Frame-rate-independent movement and animation helpers.
export function damp(value,target,rate,dt){return value+(target-value)*(1-Math.exp(-rate*dt));}
export function turn(value,target,rate,dt){return value+Math.atan2(Math.sin(target-value),Math.cos(target-value))*(1-Math.exp(-rate*dt));}
export function screenVector(x,z,yaw){return [x*Math.cos(yaw)+z*Math.sin(yaw),-x*Math.sin(yaw)+z*Math.cos(yaw)];}
export function animateMotion(m,speed,dt){m.blend=damp(m.blend,Math.min(1,speed/3.5),12,dt);m.run=damp(m.run,Math.max(0,Math.min(1,(speed-3.5)/2.3)),9,dt);m.phase+=dt*(7+speed*1.25)*m.blend;return m;}
export function canToggleDoor(p,door,obstacles,blocked){return door.open?!blocked(p.x,p.z,[door.collider]):true;}
// Visual smoothing follows elapsed wall time. Physics catches up in bounded substeps.
export function frameDeltas(now,last){
 const elapsed=last&&Number.isFinite(now)&&Number.isFinite(last)?Math.max(0,(now-last)/1000):0;
 return {visual:Math.min(.5,elapsed),simulation:Math.min(.2,elapsed)};
}
export function substepCount(dt){return Math.max(1,Math.ceil(dt/.05-1e-10));}
