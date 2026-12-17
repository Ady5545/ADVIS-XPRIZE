import * as THREE from 'three'
import { SimplifyModifier } from 'three/examples/jsm/modifiers/SimplifyModifier.js'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const TERRAIN_SEGS = 14
const TERRAIN_RINGS = 8
const SAMPLE_W = 64
const SAMPLE_H = 32
const TAU = Math.PI * 2

const modifier = new SimplifyModifier()
const _tmpColor = new THREE.Color()
const _tmpVec = new THREE.Vector3()

function setSurfaceAttribute(geometry, surfaceValue) {
  const count = geometry.getAttribute('position').count
  const array = new Float32Array(count)
  array.fill(surfaceValue)
  geometry.setAttribute('aSurface', new THREE.BufferAttribute(array, 1))
}

function buildLowPolyTerrain(srcGeo, pixels) {
  const srcPos = srcGeo.getAttribute('position')
  const srcUv = srcGeo.getAttribute('uv')
  const srcCount = srcPos.count

  // Recover unit sphere directions from glTF terrain UVs so we can snap our
  // coarse sphere directly to the displaced/flattened GLB terrain vertices.
  const srcDirX = new Float32Array(srcCount)
  const srcDirY = new Float32Array(srcCount)
  const srcDirZ = new Float32Array(srcCount)
  for (let i = 0; i < srcCount; i++) {
    const a = (srcUv.getX(i) - 0.5) * TAU
    const b = (0.5 - srcUv.getY(i)) * Math.PI
    const cosB = Math.cos(b)
    srcDirX[i] = Math.sin(a) * cosB
    srcDirY[i] = Math.sin(b)
    srcDirZ[i] = Math.cos(a) * cosB
  }

  // Welded UV-sphere grid: north pole (0), interior rings (1..TERRAIN_RINGS-1), south pole.
  const vertCount = TERRAIN_SEGS * (TERRAIN_RINGS - 1) + 2
  const positions = new Float32Array(vertCount * 3)
  const colors = new Float32Array(vertCount * 3)

  function writeVertex(vi, a, b) {
    const cosB = Math.cos(b)
    const nx = Math.sin(a) * cosB
    const ny = Math.sin(b)
    const nz = Math.cos(a) * cosB

    let bestIdx = 0
    let bestDot = -Infinity
    for (let j = 0; j < srcCount; j++) {
      const d = nx * srcDirX[j] + ny * srcDirY[j] + nz * srcDirZ[j]
      if (d > bestDot) {
        bestDot = d
        bestIdx = j
      }
    }

    positions[vi * 3] = srcPos.getX(bestIdx)
    positions[vi * 3 + 1] = srcPos.getY(bestIdx)
    positions[vi * 3 + 2] = srcPos.getZ(bestIdx)

    {
      const u = ((0.5 + a / TAU) % 1 + 1) % 1
      const v = Math.max(0, Math.min(0.999, 0.5 - b / Math.PI))
      const px = Math.floor(u * (SAMPLE_W - 0.001))
      const py = Math.floor(v * (SAMPLE_H - 0.001))
      const off = (py * SAMPLE_W + px) * 4
      _tmpColor.setRGB(pixels[off] / 255, pixels[off + 1] / 255, pixels[off + 2] / 255, THREE.SRGBColorSpace)
      colors[vi * 3] = _tmpColor.r
      colors[vi * 3 + 1] = _tmpColor.g
      colors[vi * 3 + 2] = _tmpColor.b
    }
  }

  writeVertex(0, 0, Math.PI * 0.5)
  let ptr = 1
  for (let r = 1; r < TERRAIN_RINGS; r++) {
    const b = (0.5 - r / TERRAIN_RINGS) * Math.PI
    for (let s = 0; s < TERRAIN_SEGS; s++) {
      writeVertex(ptr++, (s / TERRAIN_SEGS) * TAU, b)
    }
  }
  const southPole = ptr
  writeVertex(southPole, 0, -Math.PI * 0.5)

  const indices = []
  for (let s = 0; s < TERRAIN_SEGS; s++) {
    const next = (s + 1) % TERRAIN_SEGS
    indices.push(0, 1 + s, 1 + next)
  }
  for (let r = 0; r < TERRAIN_RINGS - 2; r++) {
    const rowA = 1 + r * TERRAIN_SEGS
    const rowB = rowA + TERRAIN_SEGS
    for (let s = 0; s < TERRAIN_SEGS; s++) {
      const next = (s + 1) % TERRAIN_SEGS
      const a = rowA + s
      const b = rowB + s
      const c = rowB + next
      const d = rowA + next
      indices.push(a, b, c, a, c, d)
    }
  }
  const lastRow = 1 + (TERRAIN_RINGS - 2) * TERRAIN_SEGS
  for (let s = 0; s < TERRAIN_SEGS; s++) {
    const next = (s + 1) % TERRAIN_SEGS
    indices.push(lastRow + s, southPole, lastRow + next)
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  setSurfaceAttribute(geo, 0)
  return geo
}

function extractComponents(pos, index) {
  const vCount = pos.count
  const parent = new Int32Array(vCount).fill(-1)
  const find = (x) => {
    let r = x
    while (parent[r] >= 0) r = parent[r]
    while (parent[x] >= 0) {
      const next = parent[x]
      parent[x] = r
      x = next
    }
    return r
  }
  const unite = (a, b) => {
    let ra = find(a)
    let rb = find(b)
    if (ra === rb) return
    if (parent[ra] > parent[rb]) {
      const tmp = ra
      ra = rb
      rb = tmp
    }
    parent[ra] += parent[rb]
    parent[rb] = ra
  }

  // Weld split-normal faces by quantized position so boxes/cylinders stay one component.
  const posMap = new Map()
  for (let i = 0; i < vCount; i++) {
    const key = `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`
    const prev = posMap.get(key)
    if (prev !== undefined) unite(i, prev)
    else posMap.set(key, i)
  }
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i)
    const b = index.getX(i + 1)
    const c = index.getX(i + 2)
    unite(a, b)
    unite(b, c)
  }

  const comps = new Map()
  for (let i = 0; i < index.count; i += 3) {
    const i0 = index.getX(i)
    const i1 = index.getX(i + 1)
    const i2 = index.getX(i + 2)
    const root = find(i0)
    let comp = comps.get(root)
    if (!comp) {
      comp = {
        tris: [],
        minX: Infinity, minY: Infinity, minZ: Infinity,
        maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity,
      }
      comps.set(root, comp)
    }
    comp.tris.push(i0, i1, i2)
    for (const vi of [i0, i1, i2]) {
      const x = pos.getX(vi)
      const y = pos.getY(vi)
      const z = pos.getZ(vi)
      if (x < comp.minX) comp.minX = x
      if (y < comp.minY) comp.minY = y
      if (z < comp.minZ) comp.minZ = z
      if (x > comp.maxX) comp.maxX = x
      if (y > comp.maxY) comp.maxY = y
      if (z > comp.maxZ) comp.maxZ = z
    }
  }
  return Array.from(comps.values())
}

function weldByPosition(pos, col, tris) {
  const remap = new Map()
  const wPos = []
  const wCol = []
  const counts = []
  const wIdx = []

  for (const vi of tris) {
    _tmpVec.set(pos.getX(vi), pos.getY(vi), pos.getZ(vi))
    const key = `${Math.round(_tmpVec.x * 1e4)},${Math.round(_tmpVec.y * 1e4)},${Math.round(_tmpVec.z * 1e4)}`
    const r = col.getX(vi), g = col.getY(vi), b = col.getZ(vi)
    let idx = remap.get(key)
    if (idx === undefined) {
      idx = wPos.length / 3
      remap.set(key, idx)
      wPos.push(_tmpVec.x, _tmpVec.y, _tmpVec.z)
      wCol.push(r, g, b)
      counts.push(1)
    } else {
      wCol[idx * 3] += r
      wCol[idx * 3 + 1] += g
      wCol[idx * 3 + 2] += b
      counts[idx]++
    }
    wIdx.push(idx)
  }

  for (let i = 0; i < counts.length; i++) {
    const c = counts[i]
    if (c > 1) {
      wCol[i * 3] /= c
      wCol[i * 3 + 1] /= c
      wCol[i * 3 + 2] /= c
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(wCol, 3))
  geo.setIndex(wIdx)
  return geo
}

function buildLandmarkGeometries(srcGeo, surfaceValue) {
  const pos = srcGeo.getAttribute('position')
  const nor = srcGeo.getAttribute('normal')
  const col = srcGeo.getAttribute('color')
  const index = srcGeo.getIndex()
  if (!pos || !nor || !index) return []

  const out = []
  const comps = extractComponents(pos, index)
  for (const comp of comps) {
    // Drop perimeter terrace rail/stanchion/lamp clutter below the deck while keeping upper landmarks and ramps.
    if (comp.maxY < 0.085) continue

    const dx = comp.maxX - comp.minX
    const dy = comp.maxY - comp.minY
    const dz = comp.maxZ - comp.minZ
    // Sort 3 axis extents to separate flat/slender landmark silhouettes from tiny sub-pixel hardware.
    let minD = dx, midD = dy, maxD = dz
    if (minD > midD) { const t = minD; minD = midD; midD = t }
    if (midD > maxD) { const t = midD; midD = maxD; maxD = t }
    if (minD > midD) { const t = minD; minD = midD; midD = t }
    if (midD < 0.08 && maxD < 0.21) continue

    const triCount = comp.tris.length / 3
    let finalGeo

    if (triCount > 36) {
      // Weld by position so spheres/cylinders/gears simplify as watertight manifolds instead of shredding.
      const welded = weldByPosition(pos, col, comp.tris)
      const vCount = welded.getAttribute('position').count
      const minKeep = Math.min(vCount, triCount >= 120 ? 22 : 16)
      const remove = Math.max(0, Math.min(vCount - minKeep, Math.floor(vCount * 0.56)))
      if (remove > 4) {
        const simplified = modifier.modify(welded, remove)
        if (simplified.index && simplified.index.count >= 18) {
          welded.dispose()
          finalGeo = simplified
        } else {
          simplified.dispose()
          finalGeo = welded
        }
      } else {
        finalGeo = welded
      }
      finalGeo.computeVertexNormals()
    } else {
      const remap = new Map()
      const cPos = []
      const cNor = []
      const cCol = []
      const cIdx = []

      for (const vi of comp.tris) {
        let nvi = remap.get(vi)
        if (nvi === undefined) {
          nvi = cPos.length / 3
          remap.set(vi, nvi)
          _tmpVec.set(pos.getX(vi), pos.getY(vi), pos.getZ(vi))
          cPos.push(_tmpVec.x, _tmpVec.y, _tmpVec.z)

          _tmpVec.set(nor.getX(vi), nor.getY(vi), nor.getZ(vi))
          cNor.push(_tmpVec.x, _tmpVec.y, _tmpVec.z)

          cCol.push(col.getX(vi), col.getY(vi), col.getZ(vi))
        }
        cIdx.push(nvi)
      }

      finalGeo = new THREE.BufferGeometry()
      finalGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3))
      finalGeo.setAttribute('normal', new THREE.Float32BufferAttribute(cNor, 3))
      finalGeo.setAttribute('color', new THREE.Float32BufferAttribute(cCol, 3))
      finalGeo.setIndex(cIdx)
    }

    if (!finalGeo.index) {
      const indexed = mergeVertices(finalGeo, 1e-5)
      finalGeo.dispose()
      finalGeo = indexed
    }
    setSurfaceAttribute(finalGeo, surfaceValue)
    out.push(finalGeo)
  }
  return out
}



export function overviewGeometry(batches, pixels) {
  const parts = []
  for (const [name, batch] of batches) {
    const geometry = new THREE.BufferGeometry()
    geometry.setIndex(batch.indices)
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(batch.positions, 3))
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(batch.normals, 3))
    if (name === 'terrain') {
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(batch.uv, 2))
      parts.push(buildLowPolyTerrain(geometry, pixels))
    } else {
      geometry.setAttribute('color', new THREE.Uint8BufferAttribute(batch.colors, 3, true))
      parts.push(...buildLandmarkGeometries(geometry, name === 'alloy' ? 1 : .5))
    }
    geometry.dispose()
  }
  const merged = mergeGeometries(parts, false)
  for (const part of parts) part.dispose()
  return merged
}
