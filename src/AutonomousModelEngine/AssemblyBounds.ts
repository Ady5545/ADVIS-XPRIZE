import * as THREE from 'three';

type Vec3 = [number,number,number];
export type BoundsPart = {
  geometry: THREE.BufferGeometry;
  position: Vec3;
  rotation?: Vec3;
  scale?: Vec3;
};

/** Exact assembled vertex bounds, in model coordinates, not camera coordinates. */
export function measureAssemblyBounds(parts: readonly BoundsPart[], assemblyScale: Vec3 = [1,1,1]): THREE.Box3 {
  const bounds=new THREE.Box3(), matrix=new THREE.Matrix4();
  const q=new THREE.Quaternion(), euler=new THREE.Euler();
  const point=new THREE.Vector3(), translation=new THREE.Vector3(), scale=new THREE.Vector3();
  const globalScale=new THREE.Vector3(...assemblyScale);
  for(const part of parts) {
    q.setFromEuler(euler.set(...(part.rotation??[0,0,0])));
    matrix.compose(translation.set(...part.position),q,scale.set(...(part.scale??[1,1,1])));
    const vertices=part.geometry.getAttribute('position');
    for(let i=0;i<vertices.count;i++) {
      point.fromBufferAttribute(vertices,i).applyMatrix4(matrix).multiply(globalScale);
      bounds.expandByPoint(point);
    }
  }
  return bounds;
}
