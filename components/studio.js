import * as THREE from 'three';
// Dark studio: a warm softbox, a long top strip and blue edge lights, so the metal has something to reflect
export function studio(renderer){
  const s=new THREE.Scene(); s.background=new THREE.Color(0x0b0c10);
  const box=(c,p,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(p),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  box(0xffe9cf,8,5,6,-6,4,5); box(0xffffff,5,9,1.6,0,8,1); box(0x4d7cff,10,2.2,9,8,1.5,-3); box(0x4d7cff,5,2,8,-8,0,-5); box(0xcfd8ff,1.6,5,5,6,1,7); box(0x39424e,2.4,20,20,0,-6,0);
  const g=new THREE.PMREMGenerator(renderer),t=g.fromScene(s,.03).texture; g.dispose(); return t;
}
