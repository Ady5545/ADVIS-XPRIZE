import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'

const loader = new GLTFLoader()
const camera = new T.PerspectiveCamera(35,840/720,.1,20)
camera.position.z = 3.99
const renderer = new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(840,720)
const symbols = ['Explore','Learn','Create','Technology']
const files = ['explore','learn','create','technology-orb']

async function render(index) {
  const file=files[index]
  const encoded=document.getElementById(file)?.textContent
  const {scene}=encoded
    ? await loader.parseAsync(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer,'')
    : await loader.loadAsync('../../models/solar/'+file+'.glb')
  scene.rotation.set(.245,-.085,0)
  const studio=new T.Scene()
  const key=new T.DirectionalLight('#fff0d9',2.45)
  key.position.set(-4,7,5)
  const rim=new T.DirectionalLight('#88dfff',2.2)
  rim.position.set(3,2,-4)
  studio.add(scene,key,rim,new T.HemisphereLight('#eaf5ff','#aec5ee',1.86))
  renderer.render(studio,camera)
  const card=document.createElement('figure')
  const image=new Image()
  image.src=renderer.domElement.toDataURL()
  image.alt=symbols[index]+' orb'
  const label=document.createElement('figcaption')
  label.textContent=symbols[index]
  card.append(image,label)
  document.querySelector('main').append(card)
  scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
}
async function draw(){
  for(let i=0;i<files.length;i++)await render(i)
  renderer.dispose()
}
draw()
