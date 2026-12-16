import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'

const shades = [
 ['#071947','#1477ff','#56faff'],
 ['#012e31','#00ad83','#73ffe2'],
 ['#562009','#f88914','#fff185'],
 ['#210a51','#893dff','#f2a0ff']
]
const loader = new GLTFLoader()
const camera = new T.PerspectiveCamera(35,1,.1,20)
camera.position.z = 4.95
const renderer = new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(840,720)
const symbols = ['Explore','Learn','Create','Technology']
const files = ['explore','learn','create','technology-orb']

async function render(index) {
  const file=files[index]
  const encoded=document.getElementById(file)?.textContent
  const {scene}=encoded
    ? await loader.parseAsync(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer,'')
    : await loader.loadAsync('../../public/models/solar/'+file+'.glb')
  const shell=scene.getObjectByName('glass')
  const [deep,body,rim]=shades[index].map(hex=>new T.Color(hex).convertLinearToSRGB())
  const makeGlass=front=>new T.ShaderMaterial({
    uniforms:{deep:{value:deep},body:{value:body},rim:{value:rim}},
    transparent:front,depthWrite:!front,side:front?T.FrontSide:T.BackSide,
    vertexShader:`varying vec3 n;
      void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 deep,body,rim;varying vec3 n;
      void main(){
        vec3 a=normalize(n);
        float r=length(a.xy);
        float edge=pow(1.-abs(a.z),2.);
        float arc=exp(-abs(length(a.xy-vec2(.12,-.23))-1.04)*52.)*smoothstep(.2,.82,a.y);
        float highlight=exp(-length((a.xy-vec2(-.33,.69))*vec2(5.,12.)));
        vec3 color=mix(deep,body,smoothstep(.28,1.,r));
        color=mix(color,rim,.60*smoothstep(.35,.96,-a.y)+.52*smoothstep(.65,.98,a.y));
        color+=rim*edge*.6;
        gl_FragColor=${front?'vec4(.86,.99,1.,min(1.,.02+.65*edge+highlight+.54*arc))':'vec4(color,1.)'};
      }`
  })
  shell.material.dispose()
  shell.material=makeGlass(true)
  scene.add(new T.Mesh(shell.geometry,makeGlass(false)))
  scene.add(new T.AmbientLight(0xffffff,.48))
  const sun=new T.DirectionalLight(0xffffff,1.7)
  sun.position.set(-3,4,4)
  scene.add(sun)
  renderer.render(scene,camera)
  const card=document.createElement('figure')
  const image=new Image()
  image.src=renderer.domElement.toDataURL()
  image.alt=symbols[index]+' orb'
  const label=document.createElement('figcaption')
  label.textContent=symbols[index]
  card.append(image,label)
  document.querySelector('main').append(card)
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
}
async function draw(){
  for(let i=0;i<files.length;i++)await render(i)
  renderer.dispose()
}
draw()
