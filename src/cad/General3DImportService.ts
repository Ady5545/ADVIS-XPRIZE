import * as THREE from 'three';
import type { CadImportProgress, CadModelData, CadSourceFormat } from './CadTypes';

type ParsedObject = THREE.Object3D | THREE.BufferGeometry;

const FORMAT_BY_EXTENSION: Record<string, CadSourceFormat> = {
  glb: 'GLB', gltf: 'GLTF', obj: 'OBJ', stl: 'STL', fbx: 'FBX',
  ply: 'PLY', '3mf': '3MF', dae: 'DAE', amf: 'AMF', '3ds': '3DS',
  usdz: 'USDZ', vtk: 'VTK',
};

export function isGeneral3DFormat(fileName: string): boolean {
  const extension = fileName.toLowerCase().split('.').pop() || '';
  return extension in FORMAT_BY_EXTENSION;
}

function formatFor(fileName: string): CadSourceFormat {
  const extension = fileName.toLowerCase().split('.').pop() || '';
  const format = FORMAT_BY_EXTENSION[extension];
  if (!format) throw new Error(`Unsupported 3D model format: .${extension || 'unknown'}`);
  return format;
}

function report(onProgress: ((progress: CadImportProgress) => void) | undefined, detail: string) {
  onProgress?.({ phase: 'PARSING_MODEL', progress: 0.55, detail });
}

async function parseModel(file: File): Promise<ParsedObject> {
  const extension = file.name.toLowerCase().split('.').pop() || '';
  const buffer = await file.arrayBuffer();
  const text = () => new TextDecoder().decode(buffer);

  switch (extension) {
    case 'glb':
    case 'gltf': {
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
      const loader = new GLTFLoader();
      const gltf = await loader.parseAsync(buffer, '');
      return gltf.scene;
    }
    case 'obj': {
      const { OBJLoader } = await import('three/addons/loaders/OBJLoader.js');
      return new OBJLoader().parse(text());
    }
    case 'stl': {
      const { STLLoader } = await import('three/addons/loaders/STLLoader.js');
      return new STLLoader().parse(buffer);
    }
    case 'fbx': {
      const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
      return new FBXLoader().parse(buffer, '');
    }
    case 'ply': {
      const { PLYLoader } = await import('three/addons/loaders/PLYLoader.js');
      return new PLYLoader().parse(buffer);
    }
    case '3mf': {
      const { ThreeMFLoader } = await import('three/addons/loaders/3MFLoader.js');
      return new ThreeMFLoader().parse(buffer);
    }
    case 'dae': {
      const { ColladaLoader } = await import('three/addons/loaders/ColladaLoader.js');
      const collada = new ColladaLoader().parse(text(), '');
      if (!collada.scene) throw new Error('The DAE file did not contain a usable scene.');
      return collada.scene;
    }
    case 'amf': {
      const { AMFLoader } = await import('three/addons/loaders/AMFLoader.js');
      return new AMFLoader().parse(buffer);
    }
    case '3ds': {
      const { TDSLoader } = await import('three/addons/loaders/TDSLoader.js');
      return new TDSLoader().parse(buffer, '');
    }
    case 'usdz': {
      const { USDZLoader } = await import('three/addons/loaders/USDZLoader.js');
      return new USDZLoader().parse(buffer);
    }
    case 'vtk': {
      const { VTKLoader } = await import('three/addons/loaders/VTKLoader.js');
      return VTKLoaderGeometry(new VTKLoader().parse(buffer, ''));
    }
    default:
      throw new Error(`The .${extension} format is not supported by the browser importer.`);
  }
}

function VTKLoaderGeometry(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  return geometry;
}

function collectGeometry(parsed: ParsedObject, format: CadSourceFormat): {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
  primitive: 'triangles' | 'points';
} {
  const meshes: THREE.BufferGeometry[] = [];
  if (parsed instanceof THREE.BufferGeometry) {
    meshes.push(parsed);
  } else {
    parsed.updateMatrixWorld(true);
    parsed.traverse((child) => {
      if (child instanceof THREE.Mesh && child.geometry instanceof THREE.BufferGeometry) {
        const geometry = child.geometry.clone();
        geometry.applyMatrix4(child.matrixWorld);
        meshes.push(geometry);
      }
    });
  }

  if (!meshes.length) throw new Error('The file opened, but it contains no renderable mesh geometry.');

  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  let hasFaces = false;

  for (const source of meshes) {
    const geometry = source.clone();
    const position = geometry.getAttribute('position');
    if (!position || position.count === 0) continue;
    if (!geometry.getAttribute('normal')) geometry.computeVertexNormals();

    const normal = geometry.getAttribute('normal');
    const offset = positions.length / 3;
    for (let i = 0; i < position.count; i++) {
      positions.push(position.getX(i), position.getY(i), position.getZ(i));
      normals.push(normal ? normal.getX(i) : 0, normal ? normal.getY(i) : 1, normal ? normal.getZ(i) : 0);
    }

    const index = geometry.getIndex();
    if (index && index.count >= 3) {
      hasFaces = true;
      for (let i = 0; i < index.count; i++) indices.push(index.getX(i) + offset);
    } else if (position.count >= 3 && position.count % 3 === 0) {
      // OBJ and several other loaders return triangle-soup geometry without an index.
      // Each consecutive group of three vertices is one face; synthesize the index.
      hasFaces = true;
      for (let i = 0; i < position.count; i++) indices.push(i + offset);
    }
    geometry.dispose();
  }

  if (!positions.length) throw new Error('No vertex positions were found in this model.');
  if (!hasFaces && format !== 'PLY' && format !== 'VTK') {
    throw new Error('This file contains vertices but no triangle faces to display.');
  }

  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    indices: new Uint32Array(indices),
    primitive: hasFaces ? 'triangles' : 'points',
  };
}

export async function importGeneral3DFile(
  file: File,
  onProgress?: (progress: CadImportProgress) => void,
): Promise<CadModelData> {
  const format = formatFor(file.name);
  onProgress?.({ phase: 'READING_FILE', progress: 0.25, detail: `Reading ${format} model locally…` });
  const parsed = await parseModel(file);
  report(onProgress, `Building display geometry from ${format} data…`);
  const mesh = collectGeometry(parsed, format);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(mesh.positions, 3));
  if (mesh.normals.length) geometry.setAttribute('normal', new THREE.BufferAttribute(mesh.normals, 3));
  if (mesh.primitive === 'triangles') geometry.setIndex(new THREE.BufferAttribute(mesh.indices, 1));
  geometry.computeBoundingBox();
  const bounds = geometry.boundingBox;
  const size = bounds?.getSize(new THREE.Vector3());
  const model: CadModelData = {
    name: file.name,
    format,
    mesh: {
      positions: mesh.positions,
      normals: mesh.normals,
      indices: mesh.indices,
      primitive: mesh.primitive,
      vertexCount: mesh.positions.length / 3,
      triangleCount: mesh.indices.length / 3,
    },
    volume: null,
    surfaceArea: null,
    bounds: bounds && size ? {
      min: [bounds.min.x, bounds.min.y, bounds.min.z],
      max: [bounds.max.x, bounds.max.y, bounds.max.z],
      size: [size.x, size.y, size.z],
    } : null,
  };
  geometry.dispose();
  if (parsed instanceof THREE.BufferGeometry) parsed.dispose();
  else parsed.traverse((child) => {
    if (child instanceof THREE.Mesh) child.geometry.dispose();
  });
  onProgress?.({ phase: 'COMPLETE', progress: 1, detail: `${format} model imported and ready to inspect.` });
  return model;
}
