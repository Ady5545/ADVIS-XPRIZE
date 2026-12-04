import * as THREE from 'three';
import type { CadImportProgress, CadModelComponent, CadModelData, CadSourceFormat } from './CadTypes';

type ParsedObject = THREE.Object3D | THREE.BufferGeometry;

const FORMAT_BY_EXTENSION: Record<string, CadSourceFormat> = {
  glb: 'GLB', gltf: 'GLTF', obj: 'OBJ', stl: 'STL', fbx: 'FBX',
  ply: 'PLY', '3mf': '3MF', dae: 'DAE', amf: 'AMF', '3ds': '3DS',
  usdz: 'USDZ', vtk: 'VTK',
};

export function isGeneral3DFormat(fileName: string): boolean {
  const extension = fileName.toLowerCase().split('.').pop() || '';
  return Object.prototype.hasOwnProperty.call(FORMAT_BY_EXTENSION, extension);
}

function formatFor(fileName: string): CadSourceFormat {
  const extension = fileName.toLowerCase().split('.').pop() || '';
  const format = isGeneral3DFormat(fileName) ? FORMAT_BY_EXTENSION[extension] : undefined;
  if (!format) throw new Error(`Unsupported 3D model format: .${extension || 'unknown'}`);
  return format;
}

function report(onProgress: ((progress: CadImportProgress) => void) | undefined, detail: string) {
  onProgress?.({ phase: 'PARSING_MODEL', progress: 0.55, detail });
}

async function parseModel(file: File, assets?: Map<string, string>): Promise<ParsedObject> {
  const extension = file.name.toLowerCase().split('.').pop() || '';
  const buffer = await file.arrayBuffer();
  const text = () => new TextDecoder().decode(buffer);

  switch (extension) {
    case 'glb':
    case 'gltf': {
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
      const manager = new THREE.LoadingManager();
      if (assets?.size) manager.setURLModifier((url) => {
        const clean = decodeURIComponent(url.split(/[?#]/)[0]).replace(/\\\\/g, '/');
        const resolved = assets.get(clean) || assets.get(clean.replace(/^\.\//, '')) || assets.get(clean.split('/').pop() || '');
        return resolved || url;
      });
      const loader = new GLTFLoader(manager);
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
      const scene = collada?.scene;
      if (!scene) throw new Error('The DAE file did not contain a usable scene.');
      return scene;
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

type CollectedComponent = {
  id: string;
  name: string;
  sourceHierarchy?: string[];
  mesh: {
    positions: Float32Array;
    normals: Float32Array;
    indices: Uint32Array;
    uvs?: Float32Array;
    primitive: 'triangles' | 'points';
    vertexCount: number;
    triangleCount: number;
  };
  color?: string;
  material?: THREE.Material | THREE.Material[];
  segmentation: CadModelComponent['segmentation'];
  confidence: CadModelComponent['confidence'];
};

function materialColor(material: THREE.Material | THREE.Material[] | undefined): string | undefined {
  const candidate = Array.isArray(material) ? material.find((item) => 'color' in item) : material;
  if (!candidate || !('color' in candidate)) return undefined;
  const color = (candidate as THREE.MeshStandardMaterial).color;
  return color instanceof THREE.Color ? `#${color.getHexString()}` : undefined;
}

export function getCadSourceHierarchy(object: THREE.Object3D, sceneRoot: THREE.Object3D): string[] {
  const path: string[] = [];
  for (let parent = object.parent; parent && parent !== sceneRoot; parent = parent.parent) {
    const name = parent.name.trim();
    if (name) path.unshift(name);
  }
  return path;
}

function splitConnectedIslands(
  geometry: THREE.BufferGeometry,
  baseName: string,
): Array<{ geometry: THREE.BufferGeometry; name: string; segmentation: CadModelComponent['segmentation']; confidence: CadModelComponent['confidence'] }> {
  const position = geometry.getAttribute('position');
  if (!position || position.count < 3) return [{ geometry, name: baseName, segmentation: 'whole-mesh', confidence: 'unsplit' }];
  const sourceIndex = geometry.getIndex();
  const elementCount = sourceIndex?.count ?? position.count;
  const triangleCount = Math.floor(elementCount / 3);
  // Avoid monopolising the main thread on exceptionally dense scans; keep those intact.
  if (triangleCount < 2 || triangleCount > 400_000 || geometry.groups.length > 1) {
    return [{ geometry, name: baseName, segmentation: 'whole-mesh', confidence: 'unsplit' }];
  }

  const bounds = new THREE.Box3().setFromBufferAttribute(position as THREE.BufferAttribute);
  const epsilon = Math.max(bounds.getSize(new THREE.Vector3()).length() * 1e-7, 1e-9);
  const vertexKeys = new Array<string>(position.count);
  for (let i = 0; i < position.count; i++) {
    vertexKeys[i] = [
      Math.round(position.getX(i) / epsilon),
      Math.round(position.getY(i) / epsilon),
      Math.round(position.getZ(i) / epsilon),
    ].join(',');
  }

  const parent = new Int32Array(triangleCount);
  for (let i = 0; i < triangleCount; i++) parent[i] = i;
  const find = (value: number): number => {
    let root = value;
    while (parent[root] !== root) root = parent[root];
    while (parent[value] !== value) {
      const next = parent[value];
      parent[value] = root;
      value = next;
    }
    return root;
  };
  const union = (a: number, b: number) => {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA !== rootB) parent[rootB] = rootA;
  };
  const edgeOwners = new Map<string, number>();
  const triangleVertices = (triangle: number) => {
    const offset = triangle * 3;
    return [0, 1, 2].map((corner) => {
      const element = offset + corner;
      return sourceIndex ? sourceIndex.getX(element) : element;
    });
  };
  for (let triangle = 0; triangle < triangleCount; triangle++) {
    const vertices = triangleVertices(triangle);
    for (const [a, b] of [[vertices[0], vertices[1]], [vertices[1], vertices[2]], [vertices[2], vertices[0]]]) {
      const ka = vertexKeys[a];
      const kb = vertexKeys[b];
      const edge = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
      const owner = edgeOwners.get(edge);
      if (owner === undefined) edgeOwners.set(edge, triangle);
      else union(triangle, owner);
    }
  }

  const islands = new Map<number, number[]>();
  for (let triangle = 0; triangle < triangleCount; triangle++) {
    const root = find(triangle);
    const list = islands.get(root) || [];
    list.push(triangle);
    islands.set(root, list);
  }
  if (islands.size <= 1) return [{ geometry, name: baseName, segmentation: 'whole-mesh', confidence: 'unsplit' }];

  const normal = geometry.getAttribute('normal');
  const uv = geometry.getAttribute('uv');
  const parts: Array<{ geometry: THREE.BufferGeometry; name: string; segmentation: CadModelComponent['segmentation']; confidence: CadModelComponent['confidence'] }> = [];
  let islandNumber = 0;
  for (const triangles of islands.values()) {
    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (const triangle of triangles) {
      for (const vertex of triangleVertices(triangle)) {
        indices.push(indices.length);
        positions.push(position.getX(vertex), position.getY(vertex), position.getZ(vertex));
        if (normal) normals.push(normal.getX(vertex), normal.getY(vertex), normal.getZ(vertex));
        if (uv) uvs.push(uv.getX(vertex), uv.getY(vertex));
      }
    }
    const partGeometry = new THREE.BufferGeometry();
    partGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    if (normals.length) partGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    else partGeometry.computeVertexNormals();
    if (uvs.length) partGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    partGeometry.setIndex(indices);
    islandNumber++;
    parts.push({
      geometry: partGeometry,
      name: `${baseName} · Island ${islandNumber}`,
      segmentation: 'connected-island',
      confidence: 'geometry-derived',
    });
  }
  geometry.dispose();
  return parts;
}

function collectGeometry(parsed: ParsedObject, format: CadSourceFormat, fileName: string): {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
  primitive: 'triangles' | 'points';
  components: CollectedComponent[];
} {
  const sources: Array<{ geometry: THREE.BufferGeometry; name: string; sourceHierarchy?: string[]; color?: string; material?: THREE.Material | THREE.Material[]; segmentation: CadModelComponent['segmentation']; confidence: CadModelComponent['confidence'] }> = [];
  const appendParts = (parts: ReturnType<typeof splitConnectedIslands>, material?: THREE.Material | THREE.Material[], sourceHierarchy?: string[]) => {
    for (const part of parts) {
      sources.push({ ...part, sourceHierarchy, color: materialColor(material), material });
    }
  };
  const addSource = (geometry: THREE.BufferGeometry, name: string, material?: THREE.Material | THREE.Material[], sourceDefined = false, sourceHierarchy?: string[]) => {
    if (geometry.groups.length > 1) {
      const sourceIndex = geometry.getIndex();
      geometry.groups.forEach((group, groupIndex) => {
        const groupedGeometry = geometry.clone();
        const groupIndices: number[] = [];
        for (let i = 0; i < group.count; i++) {
          const element = group.start + i;
          groupIndices.push(sourceIndex ? sourceIndex.getX(element) : element);
        }
        groupedGeometry.setIndex(groupIndices);
        groupedGeometry.clearGroups();
        const groupMaterial = Array.isArray(material)
          ? material[group.materialIndex ?? 0] || material[0]
          : material;
        const parts = splitConnectedIslands(groupedGeometry, `${name} · Material ${groupIndex + 1}`);
        if (parts.length === 1 && parts[0].confidence === 'unsplit') {
          parts[0].segmentation = 'material-group';
          parts[0].confidence = 'source-defined';
        }
        appendParts(parts, groupMaterial, sourceHierarchy);
      });
      geometry.dispose();
      return;
    }

    const parts = splitConnectedIslands(geometry, name);
    if (sourceDefined && parts.length === 1 && parts[0].confidence === 'unsplit') {
      parts[0].segmentation = 'scene-object';
      parts[0].confidence = 'source-defined';
    }
    appendParts(parts, material, sourceHierarchy);
  };
  if (parsed instanceof THREE.BufferGeometry) {
    addSource(parsed, fileName);
  } else {
    parsed.updateMatrixWorld(true);
    parsed.traverse((child) => {
      if ((child instanceof THREE.Mesh || child instanceof THREE.Points) && child.geometry instanceof THREE.BufferGeometry) {
        const geometry = child.geometry.clone();
        geometry.applyMatrix4(child.matrixWorld);
        addSource(geometry, child.name?.trim() || `Component ${sources.length + 1}`, child.material, true, getCadSourceHierarchy(child, parsed));
      }
    });
  }

  if (!sources.length) throw new Error('The file opened, but it contains no renderable mesh geometry.');

  const components: CollectedComponent[] = [];
  const allPositions: number[] = [];
  const allNormals: number[] = [];
  const allIndices: number[] = [];
  let hasTriangles = false;

  for (const source of sources) {
    const geometry = source.geometry;
    const position = geometry.getAttribute('position');
    if (!position || position.count === 0) {
      geometry.dispose();
      continue;
    }
    const index = geometry.getIndex();
    if (!geometry.getAttribute('normal') && (index || position.count >= 3 && position.count % 3 === 0)) geometry.computeVertexNormals();
    const normal = geometry.getAttribute('normal');
    const positions: number[] = [];
    const normals: number[] = [];
    const indices: number[] = [];
    const uv = geometry.getAttribute('uv');
    const uvs: number[] = [];
    for (let i = 0; i < position.count; i++) {
      positions.push(position.getX(i), position.getY(i), position.getZ(i));
      normals.push(normal ? normal.getX(i) : 0, normal ? normal.getY(i) : 1, normal ? normal.getZ(i) : 0);
      if (uv) uvs.push(uv.getX(i), uv.getY(i));
    }

    let primitive: 'triangles' | 'points' = 'points';
    if (index && index.count >= 3) {
      primitive = 'triangles';
      for (let i = 0; i < index.count; i++) indices.push(index.getX(i));
    } else if (position.count >= 3 && position.count % 3 === 0) {
      // Several loaders emit triangle soup without an explicit index buffer.
      primitive = 'triangles';
      for (let i = 0; i < position.count; i++) indices.push(i);
    }

    if (primitive === 'points' && format !== 'PLY' && format !== 'VTK') {
      geometry.dispose();
      continue;
    }
    hasTriangles ||= primitive === 'triangles';
    for (const value of positions) allPositions.push(value);
    for (const value of normals) allNormals.push(value);
    const offset = allPositions.length / 3 - position.count;
    for (const value of indices) allIndices.push(value + offset);

    components.push({
      id: `part-${components.length + 1}`,
      name: source.name || `Component ${components.length + 1}`,
      sourceHierarchy: source.sourceHierarchy,
      color: source.color,
      material: source.material,
      segmentation: source.segmentation,
      confidence: source.confidence,
      mesh: {
        positions: new Float32Array(positions),
        normals: new Float32Array(normals),
        indices: new Uint32Array(indices),
        uvs: new Float32Array(uvs),
        primitive,
        vertexCount: position.count,
        triangleCount: Math.floor(indices.length / 3),
      },
    });
    geometry.dispose();
  }

  if (!allPositions.length) throw new Error('No vertex positions were found in this model.');
  if (!hasTriangles && format !== 'PLY' && format !== 'VTK') {
    throw new Error('This model contains vertex data but no triangle faces. Export the model with faces or use a point-cloud format such as PLY or VTK.');
  }

  return {
    positions: new Float32Array(allPositions),
    normals: new Float32Array(allNormals),
    indices: new Uint32Array(allIndices),
    primitive: hasTriangles ? 'triangles' : 'points',
    components,
  };
}

export async function importGeneral3DFile(
  file: File,
  onProgress?: (progress: CadImportProgress) => void,
  assets?: Map<string, string>,
): Promise<CadModelData> {
  const format = formatFor(file.name);
  onProgress?.({ phase: 'READING_FILE', progress: 0.25, detail: `Reading ${format} model locally…` });
  const parsed = await parseModel(file, assets);
  report(onProgress, `Building display geometry from ${format} data…`);
  const mesh = collectGeometry(parsed, format, file.name);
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
    components: mesh.components,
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


/** Opens a model package ZIP, resolving GLTF sidecar textures and buffers locally. */
export async function importGeneral3DArchive(
  archive: File,
  onProgress?: (progress: CadImportProgress) => void,
): Promise<CadModelData> {
  onProgress?.({ phase: 'READING_FILE', progress: 0.12, detail: 'Unpacking model archive locally…' });
  const { unzipSync } = await import('three/addons/libs/fflate.module.js');
  const entries = unzipSync(new Uint8Array(await archive.arrayBuffer()));
  const files = Object.entries(entries)
    .filter(([name, bytes]) => !name.endsWith('/') && bytes.length > 0 && !name.startsWith('__MACOSX/'))
    .map(([name, bytes]) => ({ name: name.replace(/\\\\/g, '/'), bytes }));
  const modelExtensions = ['glb', 'gltf', 'fbx', 'obj', '3mf', 'dae', 'stl', 'ply', 'amf', '3ds', 'usdz', 'vtk'];
  const candidates = files.filter(({ name }) => modelExtensions.includes(name.split('.').pop()?.toLowerCase() || ''));
  candidates.sort((a, b) => {
    const priority = (name: string) => {
      const ext = name.split('.').pop()?.toLowerCase();
      return ext === 'glb' ? 0 : ext === 'gltf' ? 1 : ext === 'fbx' ? 2 : ext === 'obj' ? 3 : 4;
    };
    return priority(a.name) - priority(b.name) || a.name.split('/').length - b.name.split('/').length;
  });
  if (!candidates.length) throw new Error('This ZIP does not contain a supported 3D model. Include a GLB, GLTF, FBX, OBJ or another supported model file.');

  const selected = candidates[0];
  const urls = new Map<string, string>();
  const objectUrls: string[] = [];
  for (const entry of files) {
    if (entry.name === selected.name) continue;
    const blob = new Blob([entry.bytes]);
    const url = URL.createObjectURL(blob);
    objectUrls.push(url);
    urls.set(entry.name, url);
    urls.set(entry.name.split('/').pop() || entry.name, url);
  }
  const modelFile = new File([selected.bytes], selected.name, { type: 'application/octet-stream' });
  try {
    onProgress?.({ phase: 'PARSING_MODEL', progress: 0.32, detail: `Opening ${selected.name} and resolving package assets…` });
    const model = await importGeneral3DFile(modelFile, onProgress, urls);
    return { ...model, name: archive.name.slice(0, -4) || model.name };
  } finally {
    objectUrls.forEach((url) => URL.revokeObjectURL(url));
  }
}
