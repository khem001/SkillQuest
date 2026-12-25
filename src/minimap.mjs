export function createMinimap(canvas,stations,boxes){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,s=Math.min(w/17,h/15),x=n=>w/2+n*s,z=n=>h/2+n*s;
 const base=document.createElement('canvas');base.width=w;base.height=h;const b=base.getContext('2d');
 b.fillStyle='#17243b';b.fillRect(0,0,w,h);b.fillStyle='#52607b';b.fillRect(x(-8),z(-7),16*s,14*s);
 for(const [xx,zz,c] of [[-5.3,-4.4,'#537f9d'],[0,-5.2,'#7773aa'],[5.3,-4.4,'#6b9e93'],[-5.3,4.4,'#bd8f83'],[5.3,4.4,'#bfa064']]){b.fillStyle=c;b.fillRect(x(xx-2.3),z(zz-1.7),4.6*s,3.4*s);}
 b.fillStyle='#25324b';for(const q of boxes)b.fillRect(x(q.x-q.w/2),z(q.z-q.d/2),q.w*s,q.d*s);
 return (p,angle,state,door)=>{ctx.drawImage(base,0,0);for(const q of stations){ctx.fillStyle=state.visited.includes(q.id)?'#78edb0':q.color;ctx.beginPath();ctx.arc(x(q.x),z(q.z),3,0,Math.PI*2);ctx.fill();}
 if(!door.open){ctx.fillStyle='#c5e8fa';ctx.fillRect(x(door.x-door.collider.w/2),z(door.z)-1,door.collider.w*s,2);}
 ctx.save();ctx.translate(x(p.x),z(p.z));ctx.rotate(-angle+Math.PI);ctx.fillStyle='#fff';ctx.strokeStyle='#152039';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(4,5);ctx.lineTo(0,3);ctx.lineTo(-4,5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();};
}
