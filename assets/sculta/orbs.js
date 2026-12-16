import * as T from 'three'
import { loadOrb, disposeOrb } from '../../src/orbit/orbModel.ts'
import { orbs, menuItems } from '../../src/navigation.ts'

// One renderer for the entire local model inspection sheet.
const canvas = document.querySelector('canvas')
const pause = document.querySelector('#pause')
const labels = document.querySelector('#labels')
const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
renderer.autoClear = false
const camera = new T.PerspectiveCamera(35, 1, .1, 20)
camera.position.z = 3.93
camera.position.y = -.08
const scene = new T.Scene()
const key = new T.DirectionalLight('#fff0d9', 3.15)
key.position.set(-4,7,5)
const rim = new T.DirectionalLight('#88dfff',2.2)
rim.position.set(3,2,-4)
scene.add(key,rim,new T.HemisphereLight('#eaf5ff','#7894c2',1.3))
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches
let models = [], generation = 0, frame = 0, last = 0

function render(now) {
  cancelAnimationFrame(frame)
  const delta = paused || !last ? 0 : (now-last)/1000
  last = now
  renderer.clear()
  const cols = models.length > 4 ? 3 : 2
  const size = canvas.width / cols
  for (const [i, model] of models.entries()) {
    model.userData.pose(delta, true, false, !paused, false)
    renderer.setViewport(i%cols*size, canvas.height-(1+Math.floor(i/cols))*size, size, size)
    scene.add(model)
    renderer.render(scene,camera)
    scene.remove(model)
  }
  if (!paused && !document.hidden) frame = requestAnimationFrame(render)
}
function refresh() {
  last = 0
  pause.textContent = paused ? 'Play' : 'Pause'
  render(performance.now())
}
async function select(family,button) {
  const version = ++generation
  const items = family ? menuItems.filter(item => item.orb === family) : orbs
  const loaded = await Promise.all(items.map(item => loadOrb(family || item.id, family ? item.id : undefined)))
  if (version !== generation) return loaded.forEach(disposeOrb)
  models.forEach(disposeOrb)
  models = loaded
  const cols = items.length > 4 ? 3 : 2
  renderer.setSize(cols*420, Math.ceil(items.length/cols)*420, false)
  labels.style.gridTemplateColumns = '1fr '.repeat(cols)
  labels.style.gridAutoRows = '1fr'
  labels.replaceChildren(...items.map(item => {
    const label = document.createElement('span')
    label.textContent = item.label
    return label
  }))
  for (const tab of document.querySelectorAll('nav button:not(#pause)'))
    tab.setAttribute('aria-pressed', String(tab === button))
  refresh()
}
for (const item of [{ id:'', label:'Planets' }, ...orbs]) {
  const button = document.createElement('button')
  button.textContent = item.label
  button.onclick = () => select(item.id,button)
  pause.before(button)
  if (!item.id) button.click()
}
pause.onclick = () => { paused = !paused; refresh() }
document.addEventListener('visibilitychange',refresh)
window.addEventListener('pagehide', event => {
  if (event.persisted) return
  generation++
  cancelAnimationFrame(frame)
  models.forEach(disposeOrb)
  renderer.dispose()
})
