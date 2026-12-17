import { overviewGeometry } from './overview.mjs'
// Build-only dependencies and reproducible command in docs/agents/spatial.md.
import { createRequire } from 'node:module'
import { writeFile } from 'node:fs/promises'
import { BufferGeometry, Float32BufferAttribute, Matrix4, Ray, Vector3, DoubleSide } from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { surface } from './surfaces.mjs'
import { worlds } from './worlds.mjs'
const require = createRequire(import.meta.url)
const {exportMesh}=require('sculta-3d')
const {NodeIO,Document}=require('@gltf-transform/core')
const {MeshBVH}=require('three-mesh-bvh')
const {validateBytes}=require('gltf-validator')
const io = new NodeIO()
// Bake contact shading into the fixed buildings. Moving parts do not cast
// frozen shadows and the HUD needs no shadow maps or postprocessing pass.
function shadeBuildings(batches){
  const positions=[],indices=[]
  for(const key of ['terrain','body','alloy']){
    const b=batches.get(key)
    if(!b)continue
    const offset=positions.length/3
    for(const index of b.indices)indices.push(index+offset)
    positions.push(...b.positions)
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setIndex(indices)
  const tree=new MeshBVH(geometry)
  const ray=new Ray(),normal=new Vector3()
  const directions=Array.from({length:32},(_,i)=>{
    const y=(i+.5)/16-1,r=Math.sqrt(1-y*y)
    return new Vector3(r*Math.cos(i*2.4),y,r*Math.sin(i*2.4))
  })
  for(const [key,b] of batches){
    if(key!=='alloy' && key!=='body')continue
    for(let i=0;i<b.positions.length;i+=3){
      normal.fromArray(b.normals,i)
      ray.origin.fromArray(b.positions,i).addScaledVector(normal,.004)
      let obscured=0
      for(const d of directions){
        const weight=normal.dot(d)
        if(weight<=0)continue
        ray.direction.copy(d)
        const hit=tree.raycastFirst(ray,DoubleSide,0,.23)
        if(hit)obscured+=weight*(1-hit.distance/.23)
      }
      for(let k=i;k<i+3;k++)b.colors[k]=Math.round(b.colors[k]*Math.max(.35,1-obscured*.09))
    }
  }
}
async function build(world){
  const {file,source}=world
  const raw=await io.readBinary(await exportMesh(source,'glb',{scene:true}))
  const doc=new Document(), buffer=doc.createBuffer(), scene=doc.createScene()
  doc.getRoot().setDefaultScene(scene)
  const batches=new Map()
  for(const node of raw.getRoot().listNodes()){
    const name=node.getName().replace(/\d+$/,'')
    const terrain=name==='terrain'
    const prim=node.getMesh().listPrimitives()[0]
    const mat=prim.getMaterial()
    const metal=!terrain && mat.getMetallicFactor()>.1
    const key=name==='body' && metal?'alloy':name
    if(!batches.has(key))batches.set(key,{positions:[],normals:[],colors:[],indices:[]})
    const batch=batches.get(key)
    const geometry=new BufferGeometry()
    for(const attr of terrain?['POSITION']:['POSITION','NORMAL']){
      geometry.setAttribute(attr.toLowerCase(),new Float32BufferAttribute(prim.getAttribute(attr).getArray(),3))
    }
    if(prim.getIndices())geometry.setIndex(Array.from(prim.getIndices().getArray()))
    // Sculta instances repeated parts by reference, including their local transforms.
    const g=mergeVertices(geometry,.00001).applyMatrix4(new Matrix4().fromArray(node.getWorldMatrix()))
    if(terrain){
      batches.set(name,surface(g,world))
      continue
    }
    const offset=batch.positions.length/3
    const base=mat?.getBaseColorFactor()??[1,1,1]
    for(let i=0;i<g.attributes.position.count;i++){
      for(let j=0;j<3;j++){
        const k=i*3+j
        batch.positions.push(g.attributes.position.array[k])
        batch.normals.push(g.attributes.normal.array[k])
        batch.colors.push(Math.round(255*Math.min(1,base[j])))
      }
    }
    for(const i of g.index.array)batch.indices.push(i+offset)
  }
  shadeBuildings(batches)
  let triangles=0
  for(const [name,b] of batches){
    const attr=(array,type='VEC3')=>doc.createAccessor().setType(type).setBuffer(buffer).setArray(array)
    const metal=name==='alloy'
    const material=doc.createMaterial(name).setMetallicFactor(metal?.38:.045).setRoughnessFactor(metal?.34:.71)
    const prim=doc.createPrimitive().setMaterial(material)
      .setAttribute('POSITION',attr(new Float32Array(b.positions)))
      .setAttribute('NORMAL',attr(new Float32Array(b.normals)))

      .setIndices(attr(new Uint16Array(b.indices),'SCALAR'))
    if(b.image){
      material.setBaseColorTexture(doc.createTexture().setImage(b.image).setMimeType('image/jpeg'))
      material.setNormalTexture(doc.createTexture().setImage(b.normalMap).setMimeType('image/jpeg'))
      prim.setAttribute('TEXCOORD_0',attr(new Float32Array(b.uv),'VEC2'))
    }else prim.setAttribute('COLOR_0',attr(new Uint8Array(b.colors)).setNormalized(true))
    triangles+=b.indices.length/3
    scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)))
  }
  if(world.moon){
    // Keep the detailed scene as the default for the gallery and focused navigation.
    const g=overviewGeometry(batches,batches.get('terrain').terrainPixels)
    const attr=(array,type='VEC3')=>doc.createAccessor().setType(type).setBuffer(buffer).setArray(array)
    const prim=doc.createPrimitive()
      .setAttribute('POSITION',attr(g.attributes.position.array))
      .setAttribute('NORMAL',attr(g.attributes.normal.array))
      .setAttribute('COLOR_0',attr(Uint8Array.from(g.attributes.color.array,v=>Math.round(255*v))).setNormalized(true))
      .setAttribute('_SURFACE',attr(g.attributes.aSurface.array,'SCALAR'))
      .setIndices(attr(new Uint16Array(g.index.array),'SCALAR'))
    doc.createScene('overview').addChild(doc.createNode('moon-overview').setMesh(doc.createMesh('overview').addPrimitive(prim)))
    g.dispose()
  }
  const bytes=await io.writeBinary(doc)
  const report=await validateBytes(bytes)
  if(report.issues.numErrors)throw Error(JSON.stringify(report.issues.messages.slice(0,3)))
  await writeFile(new URL(file+'.sculta',import.meta.url),source)
  await writeFile(new URL('../../public/models/solar/'+file+'.glb',import.meta.url),bytes)
  console.log(file,triangles,bytes.length,[...batches.keys()].join(' '))
}
for(const world of worlds())if(world.moon || !process.argv.includes("--moons"))await build(world)
