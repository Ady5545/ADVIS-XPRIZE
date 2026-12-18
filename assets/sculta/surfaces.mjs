import { createRequire } from 'node:module'
import { Vector3 } from 'three'
const require=createRequire(import.meta.url)
const {createCanvas}=require('@napi-rs/canvas')
const {createNoise3D}=require('simplex-noise')

const palettes={
  explore:['041b47','044983','10a7c1','c3faff','222446','574771','9d95be','ffffff'],
  learn:['073659','087788','5cc7a9','e9c881','124335','21713d','68a333','f8df9d'],
  create:['1e1926','45232a','71352c','b4522f','6e3022','48212a','803a2a','d47447'],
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
    return h+(id==='learn'?.18:id==='explore'?-.136:0)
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
  const w=moon?512:768,h=w/2
  const altitude=new Float32Array(w*h)
  const wet=id==='learn'||id==='explore'
  const canvas=createCanvas(w,h),ctx=canvas.getContext('2d'),pixels=ctx.createImageData(w,h)
  for(let row=0;row<h;row++)for(let col=0;col<w;col++){
    const a=((col+.5)/w-.5)*tau,b=(.5-(row+.5)/h)*Math.PI
    const x=Math.sin(a)*Math.cos(b),y=Math.sin(b),z=Math.cos(a)*Math.cos(b)
    const n=f=>noise(f*x,f*y,f*z)
    const grain=n(68)*.33+n(29)*.47+n(14)*.6
    const level=relief(x,y,z)+.107*grain+.024*n(115)
    const crater=moon?impact(x,y,z):0
    const ridge=1-Math.abs(n(6)+.29*n(16)+.095*n(43))
    let height=level+.23*ridge+.048*grain
    if(wet)height=level<0?.004*grain:level*(.5+ridge)+.062*grain
    if(moon)height=height*.41+crater*.58
    let t=clamp(.42+level*.7)*7
    if(moon)t=3.6+level*2.7+crater*4
    if(wet)t=level<0?clamp(1+level*1.94)*2.72:4+height*3.25
    t=clamp(t,6.999)
    const band=Math.floor(t)
    const shade=clamp(.98+.21*grain-.52*clamp((y-.255)*6),1.32)
    let rgb=colors[band].map((k,j)=>(k+(colors[band+1][j]-k)*(t-band))*shade)
    if(moon){
      rgb=rgb.map((k,j)=>k*tint[j])
      // Wrap each site's infrastructure down the near hemisphere. Use
      // longitude so paths do not stretch into straight screen-space stripes.
      const d=Math.abs(a), lat=-b, line=t=>Math.abs(t-Math.round(t))
      const stripe=(center,width)=>Math.abs(lat-center)<width
      const track=Math.abs(a-.41*Math.sin(7*lat-.28))
      if(lat>-.18 && lat<1.16 && d<1.45){
        switch(id){
          case 'molecules': {
            const u=a*3.9, v=lat*4.3
            const r=Math.hypot(line(u+Math.floor(v+.5)*.5),line(v))
            if(r<.16)rgb=r<.084?[227,246,255]:[93,175,234]
            else if(line(v)<.029)rgb=[114,143,212]
            break
          }
          case 'engineering':
            if(stripe(.43,.124)){
              height=.04
              rgb=stripe(.43,.087)?[40,47,71]:[194,136,64]
              if(line(a*6)<.12)rgb=[161,183,195]
            }
            break
          case 'compare':
            rgb=a<0?[rgb[0]*.6,rgb[1]*1.6,rgb[2]*1.3]:[rgb[0]*1.58,rgb[1]*1.2,rgb[2]*.45]
            if(d<.026)rgb=[231,243,243]
            break
          case 'demonstration':
            if(lat<.69 && line(lat*5)<.14 && line(a*8)<.17)rgb=[255,173,72]
            break
          case 'lessons':
            if(lat<.59 && d<1.2){
              const shelf=line(lat*5)
              rgb=shelf<.085?[233,178,88]:line(a*8)<.1?[85,48,33]:[150+60*n(9),89,47]
              height=shelf<.085?.14:.03
            }
            break
          case 'physics-explainers':
            if(Math.abs(lat-.38-.24*Math.cos(3*a))<.024)rgb=[241,189,95]
            if(Math.abs(lat-.38+.24*Math.cos(3*a))<.024)rgb=[133,221,255]
            break
          case 'flow-explainer':
            if(Math.abs(d-.14-.37*clamp(lat*2))<.057)rgb=[46,225,249]
            break
          case 'practice':
            if(track<.064)rgb=line(lat*9)<.12?[80,66,34]:[231,188,106]
            break
          case 'study':
            if(lat<.8 && d<.9 && (line(lat*6)<.055 || line(a*6)<.055))rgb=[107,206,181]
            break
          case 'cad-lab':
            if(lat<.7 && d<1.1){
              rgb=line(lat*5)<.057 || line(a*5)<.057?[105,223,255]:[21,66,106]
              if(Math.abs(Math.hypot(a,lat-.32)-.286)<.024)rgb=[251,243,184]
            }
            break
          case 'innovation-lab':
            if(lat<.78 && Math.abs(d-.58)<.22 && line(lat*10)<.19)rgb=[255,149,56]
            break
          case 'pattern-studio': {
            const hem=lat-.11*Math.sin(a*4)
            if(hem<.62){
              rgb=hem<.32?[152,41,59]:[68,81,143]
              if(line(hem*3.2)<.064 && line(a*7)<.34)rgb=[255,227,167]
              height=.12*Math.sin(11*a)+.024*grain
            }
            break
          }
          case 'electronics-bench': {
            const trace=d-clamp(lat-.13,.29)
            if(trace<.63 && trace>0 && line(trace*6)<.112)rgb=[252,185,54]
            break
          }
          case 'robot-templates': {
            const road=Math.abs(a-.47*Math.sin(6*lat)*clamp(lat*3))
            if(road<.213){
              rgb=road>.18?[212,157,60]:road<.022 && line(lat*7)<.24?[242,240,213]:[42,53,71]
              height=.04
            }
            break
          }
        }
      }
    }
    // Light follows the banks, avoiding speckle over open water.
    if(wet && level>0 && level<.132 && n(12)>.15 && n(91)>.32 && y<.38)
      rgb=[255,204,111]
    if(id==='explore' && level<0){
      const foam=clamp(1+level*17)*(.68+.32*n(88))
      rgb=rgb.map(c=>c+(248-c)*foam)
    }
    if(id==='create'){
      const fissure=Math.abs(level+.12)
      const melt=clamp(1-fissure*9)
      height-=.24*melt
      rgb[0]+=150*melt
      if(fissure<.042)rgb=[255,61+172*(1-fissure/.042),22]
    }
    if(id==='learn' && z>0 && y>-.65 && Math.abs(x-.044*Math.sin(y*8))<.074+.024*grain)
      rgb=[130+grain*65,216+grain*29,246]
    if(id==='technology-orb'){
      // Staggered titanium plates, routed seams and recessed service lights.
      const course=Math.floor(b*8)
      const u=(a/tau*28+29+course*.5)%1, v=(b*8+16)%1
      const edge=Math.min(u,1-u,v,1-v)
      height=.042*grain+Math.min(edge,.12)*1.5
      const k=clamp(edge*19)*.72+.23
      rgb=rgb.map(c=>c*k)
      if(v<.18 && v>.11 && u>.2 && u<.64 && n(5)>.1)rgb=[83,232,255]
      const lane=Math.abs(a+.18+clamp(.13-y, .28)-clamp(-.23-y,.21))
      if(lane<.34 && y>-.49){
        height=lane%.115<.035?.12:0
        rgb=lane%.115<.035?[253,179,52]:[14,60,68]
        if(Math.hypot(lane%.115-.018,y+.49)<.041)rgb=[71,239,255]
      }
    }
    altitude[row*w+col]=height
    pixels.data.set([...rgb,255],4*(row*w+col))
  }
  ctx.putImageData(pixels,0,0)
  const sample=moon && createCanvas(64,32).getContext('2d')
  if(sample)sample.drawImage(canvas,0,0,64,32)
  const terrainPixels=sample && sample.getImageData(0,0,64,32).data
  const image=canvas.toBuffer('image/jpeg',94)
  // Texture V runs downward. Fold the slope into tangent space, with U wrapping.
  const slope=new Vector3()
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const p=j*w+i
    const du=altitude[j*w+(i+w-1)%w]-altitude[j*w+(i+1)%w]
    const dv=altitude[Math.max(j-1,0)*w+i]-altitude[Math.min(j+1,h-1)*w+i]
    slope.set(du,dv,moon?.35:.235).normalize()
    pixels.data.set([128+127*slope.x,128+127*slope.y,128+127*slope.z,255],4*p)
  }
  ctx.putImageData(pixels,0,0)
  const normalMap=canvas.toBuffer('image/jpeg',92)
  return {positions,normals,indices,uv,image,normalMap,terrainPixels}
}
