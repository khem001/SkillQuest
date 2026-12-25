import * as THREE from 'three';
import {createRenderer as legacyRenderer} from './renderer.mjs';
export function createGameRenderer(canvas,legacy=false){
 if(legacy)return legacyRenderer(canvas);
 const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
 if(!context)return legacyRenderer(canvas);
 const renderer=new THREE.WebGLRenderer({canvas,context,antialias:true});
 renderer.setClearColor(0x151c31);renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-10,10,10,-10,.1,100);
 scene.add(new THREE.HemisphereLight(0xd7e9ff,0x9c8174,2.2));
 const sun=new THREE.DirectionalLight(0xffe6cf,2.5);sun.position.set(-12,22,9);sun.castShadow=true;
 sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.1,far:60});
 sun.shadow.bias=-.0005;sun.shadow.normalBias=.025;sun.shadow.camera.updateProjectionMatrix();scene.add(sun,sun.target);
 const capacity=2048,mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({roughness:.82}),capacity);
 mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;scene.add(mesh);
 const dummy=new THREE.Object3D(),color=new THREE.Color(),point=new THREE.Vector3();let count=0,width=0,height=0,ratio=0;
 return {backend:'three',begin(target,zoom,yaw){
 count=0;const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),dpr=Math.min(devicePixelRatio||1,1.5);
 if(w!==width||h!==height||dpr!==ratio){width=w;height=h;ratio=dpr;renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);}
 const aspect=w/h,hh=zoom*Math.max(1,1/aspect);camera.left=-hh*aspect;camera.right=hh*aspect;camera.top=hh;camera.bottom=-hh;
 camera.position.set(target.x+Math.sin(yaw)*21.213,19,target.z+Math.cos(yaw)*21.213);camera.lookAt(target.x,0,target.z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 },box(x,y,z,w,h,d,c,a=0){if(count>=capacity)throw Error('Instance budget exceeded');dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,a,0);dummy.updateMatrix();mesh.setMatrixAt(count,dummy.matrix);mesh.setColorAt(count,color.setHex(c));count++;},
 end(){mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;renderer.render(scene,camera);},project(x,y,z){point.set(x,y,z).project(camera);return {x:(point.x+1)*width/2,y:(1-point.y)*height/2,visible:Math.abs(point.x)<1.08&&Math.abs(point.y)<1.08};}};
}
