import * as THREE from 'three'

// Carry the selected landmark across the dashboard unmount without keeping
// eighteen models alive in the module or creating another WebGL context.
export function moonPortrait(gl: THREE.WebGLRenderer, model?: THREE.Group) {
  if (!model?.visible || gl.getContext().isContextLost()) return
  const size = 192
  const target = new THREE.WebGLRenderTarget(size, size, { colorSpace: THREE.SRGBColorSpace })
  const previous = gl.getRenderTarget()
  const clear = gl.getClearColor(new THREE.Color())
  const alpha = gl.getClearAlpha()
  try {
    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1.35, 1.35, 1.35, -1.35, .1, 10)
    camera.position.z = 4
    const landmark = model.children[0].clone()
    const globe = new THREE.Group()
    globe.rotation.copy(model.rotation)
    landmark.visible = true
    globe.add(landmark)
    const key = new THREE.DirectionalLight(0xfff0d9, 3.15)
    key.position.set(-4,7,5)
    const rim = new THREE.DirectionalLight(0x88dfff, 2.2)
    rim.position.set(3,2,-4)
    scene.add(globe, new THREE.HemisphereLight(0xeaf5ff, 0x7894c2, 1.3), key, rim)
    gl.setRenderTarget(target)
    gl.setClearColor(0, 0)
    gl.clear()
    gl.render(scene, camera)
    const pixels = new Uint8Array(size * size * 4)
    gl.readRenderTargetPixels(target, 0, 0, size, size, pixels)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    canvas.getContext('2d')?.putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer), size, size), 0, 0)
    return canvas
  } catch (error) {
    console.warn('Skipping moon portrait', error)
  } finally {
    gl.setRenderTarget(previous)
    gl.setClearColor(clear, alpha)
    target.dispose()
  }
}
