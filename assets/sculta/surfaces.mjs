import { createRequire } from 'node:module'
import { Vector3 } from 'three'
const require=createRequire(import.meta.url)
const {createCanvas}=require('@napi-rs/canvas')
const {createNoise3D}=require('simplex-noise')

const palettes={
  explore:['082553','075288','19a8b9','e3f3ef','403368','7961a2','c4bddb','ffffff'],
  learn:['073659','087788','5cc7a9','e9c881','124335','21713d','68a333','f8df9d'],
  create:['451e26','713026','943925','d56832','9e3520','742521','b74a2d','ffa860'],
  'technology-orb':['101a35','20324a','516385','899eb2','303f5d','1a2c41','455975','293a52'],
}
const rock=['19263e','28304b','3d4965','545878','686888','888caa','acaabe','c6d8df']
const clamp=(x,max=1)=>Math.min(max,Math.max(0,x))
const tau=Math.PI*2

// Both the displaced mesh and the albedo sample the same seeded 3D field.
// Longitudes wrap, so the worlds can be inspected from behind as well.
export function surface(g,{id,moon,parent}){
  const tint={
    explore:[1,.83,1.19], learn:[.79,1.15,.79],
    create:[1.4,.86,.6], technology:[.76,.99,1.08],
  }[parent]
  let seed=Array.from(id).reduce((n,c)=>n*31+c.charCodeAt(0)|0,7)
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const noise=createNoise3D(random)
  const colors=(palettes[id]??rock).map(c=>c.match(/../g).map(k=>parseInt(k,16)))
  const craters=Array.from({length:27},()=>{
    const a=random()*tau,b=random()*1.68-1.34,r=.044+random()**2*.195
    return [Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b),r]
  })
  function relief(x,y,z){
    const h=.68*noise(x*1.65,y*1.65,z*1.65)+.26*noise(4*x,4*y,4*z)+.12*noise(x*9,y*9,z*9)
    return h+(id==='learn'?.24:0)
  }
  function impact(x,y,z){
    let k=0
    for(const [a,b,c,r] of craters){
      const d=((x-a)**2+(y-b)**2+(z-c)**2)/(r*r)
      if(d<1.6)k+=d<.85?d-.85:.31*(1-Math.abs(1.13-d)*2.1)
    }
    return k
  }
  const p=g.attributes.position,v=new Vector3(),uv=[]
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).normalize()
    const {x,y,z}=v
    const h=relief(x,y,z)
    const radius=.838+(moon?.029*(h+impact(x,y,z)):.061*Math.max(0,h))
    v.multiplyScalar(radius)
    p.setXYZ(i,v.x,Math.min(.155,v.y-.204),v.z)
    uv.push(.5+Math.atan2(x,z)/tau,.5-Math.asin(y)/Math.PI)
  }
  g.computeVertexNormals()
  // Split longitude seam vertices only after computing shared normals.
  const positions=Array.from(p.array),normals=Array.from(g.attributes.normal.array)
  const indices=Array.from(g.index.array)
  for(let i=0;i<indices.length;i+=3){
    const u=indices.slice(i,i+3).map(j=>uv[2*j])
    if(Math.max(...u)-Math.min(...u)<.5)continue
    for(let j=i;j<i+3;j++){
      const a=indices[j]
      if(uv[a*2]>.5)continue
      indices[j]=positions.length/3
      uv.push(uv[a*2]+1,uv[a*2+1])
      positions.push(...positions.slice(a*3,a*3+3))
      normals.push(...normals.slice(a*3,a*3+3))
    }
  }
  const w=moon?192:512,h=w/2
  const canvas=createCanvas(w,h),ctx=canvas.getContext('2d'),pixels=ctx.createImageData(w,h)
  for(let row=0;row<h;row++)for(let col=0;col<w;col++){
    const a=((col+.5)/w-.5)*tau,b=(.5-(row+.5)/h)*Math.PI
    const x=Math.sin(a)*Math.cos(b),y=Math.sin(b),z=Math.cos(a)*Math.cos(b)
    const n=f=>noise(f*x,f*y,f*z)
    const grain=n(68)*.33+n(29)*.47+n(14)*.6
    const level=relief(x,y,z)+.14*grain
    let t=clamp(.42+level*.7)*7
    if(moon)t=3.6+level*2.7+impact(x,y,z)*4
    if(id==='explore'||id==='learn')t=level<0?clamp(1+level*1.7)*3:4+level*3.9
    t=clamp(t,6.999)
    const band=Math.floor(t)
    const shade=clamp(.98+.21*grain-.52*clamp((y-.255)*6),1.32)
    let rgb=colors[band].map((k,j)=>(k+(colors[band+1][j]-k)*(t-band))*shade)
    if(moon)rgb=rgb.map((k,j)=>k*tint[j])
    if(id==='create'){
      const fissure=Math.abs(level+.12)
      if(fissure<.049)rgb=[255,62+120*(1-fissure/.049),12]
    }
    if(id==='learn' && z>0 && y>-.65 && Math.abs(x-.044*Math.sin(y*8))<.074+.024*grain)
      rgb=[130+grain*65,216+grain*29,246]
    if(id==='technology-orb'){
      const lane=Math.abs(a+.18+clamp(.13-y, .28)-clamp(-.23-y,.21))
      if(lane<.34 && y>-.49){
        rgb=lane%.115<.035?[253,179,52]:[14,60,68]
        if(Math.hypot(lane%.115-.018,y+.49)<.041)rgb=[71,239,255]
      }
    }
    pixels.data.set([...rgb,255],4*(row*w+col))
  }
  ctx.putImageData(pixels,0,0)
  return {positions,normals,indices,uv,image:canvas.toBuffer('image/png')}
}
