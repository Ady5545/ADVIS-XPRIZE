// Run in a build directory with sculta-3d 0.4.7, @gltf-transform/{core,functions} 4
// and @napi-rs/canvas installed. Input is a Sculta --scene --smooth 32 GLB.
import {NodeIO} from '@gltf-transform/core'
import {unweld, weld, dedup, quantize} from '@gltf-transform/functions'
import {createCanvas} from '@napi-rs/canvas'

import {KHRMeshQuantization} from '@gltf-transform/extensions'
const io = new NodeIO().registerExtensions([KHRMeshQuantization])
const doc = await io.read(process.argv[2])
await doc.transform(unweld())
const root = doc.getRoot()
const panel = createCanvas(1024,512)
const c = panel.getContext('2d')
function rect(x,y,w,h,color) {
  c.fillStyle = color
  c.fillRect(x,y,w,h)
}
function line(points,width,color) {
  c.strokeStyle=color
  c.lineWidth=width
  c.beginPath()
  points.forEach(([x,y])=>c.lineTo(x,y))
  c.stroke()
}
const ink='#16182b'
rect(0,0,1024,512,'#f1f4ff')
for (let x of [0,512]) {
  c.save()
  c.translate(x,0)
  rect(0,0,7,512,ink)
  rect(7,0,3,512,'white')
  const path=[[42,0],[42,97],[20,120],[20,420],[50,450],[50,512]]
  line(path,4,'#687185')
  line([[455,0],[455,240],[482,270],[482,512]],5,'#52586a')
  rect(25,153,12,175,ink)
  rect(28,162,6,103,'#709eff')
  rect(102,60,275,3,'#959dac')
  rect(140,400,232,6,'#797989')
  for(let k=0;k<7;k++) rect(165+k*26,414,16,38,ink)
  for(let y of [92,385]) for(let u of [66,422]) {
    c.fillStyle=ink
    c.beginPath()
    c.arc(u,y,7,0,Math.PI*2)
    c.fill()
    rect(u-3,y-3,6,6,'#aaaabb')
  }
  if(x) {
    rect(318,108,106,33,ink)
    for(let k=0;k<4;k++) rect(326+24*k,114,16,21,'#acdaff')
    line([[512,318],[390,318],[352,280],[240,280]],4,'#83899c')
  } else {
    rect(96,97,26,98,'#f19b35')
    rect(130,97,8,98,'#bd7226')
    line([[134,512],[134,354],[166,322],[261,322]],3,'#747a8b')
  }
  c.restore()
}
const map=doc.createTexture('Ceramic inlay').setImage(panel.toBuffer('image/png')).setMimeType('image/png')
for (const mat of root.listMaterials()) {
  if(mat.getName()==='plasma')mat.setEmissiveFactor([.38,.025,1])
  if(mat.getName()==='ice')mat.setEmissiveFactor([.16,.85,1])
}
for (const node of root.listNodes()) {
  const name=node.getName()
  if (/^(orbit|outerOrbit)/.test(name))node.setRotation([Math.sin(.09),0,0,Math.cos(.09)])
  if(!name.includes('Shell'))continue
  const band=Number(name.slice(-1))
  for(const prim of node.getMesh().listPrimitives()){
    const pos=prim.getAttribute('POSITION')
    const uv=new Float32Array(pos.getCount()*2)
    const [low,high]=[[6,22],[25,42],[44,65],[68,81]][band]
    for(let i=0;i<pos.getCount();i++){
      const [x,y,z]=pos.getElement(i,[])
      uv[2*i]=Math.atan2(z,x)/(Math.PI*2)+.5
      uv[2*i+1]=(Math.atan2(Math.abs(y),Math.hypot(x,z))*180/Math.PI-low)/(high-low)
    }
    for(let j=0;j<uv.length;j+=6){
      const us=[uv[j],uv[j+2],uv[j+4]]
      for(let k=j;k<j+6;k+=2){
        if(Math.max(...us)-Math.min(...us)>.5 && uv[k]<.5)uv[k]++
        uv[k]=uv[k]*[8,8,6,4][band]+band*.17
      }
    }
    prim.setAttribute('TEXCOORD_0',doc.createAccessor().setType('VEC2').setArray(uv).setBuffer(pos.getBuffer()))
    prim.setMaterial(prim.getMaterial().clone().setBaseColorTexture(map).setRoughnessFactor(.37))
  }
}
await doc.transform(weld(),quantize({quantizePosition:14,quantizeNormal:10,pattern:/^(POSITION|NORMAL)$/}),dedup())
await io.write(process.argv[3],doc)
