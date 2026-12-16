import { Group, MathUtils, Mesh, MeshStandardMaterial } from 'three'

const tau = 2 * Math.PI
type Pose = (phase: number, lift: number) => void

// GLB vertices are in world-local coordinates. Mount once, then update only
// transforms and LED intensity. No geometry updates or independent RAF loops.
function mechanism(scene: Group, id: string): Pose {
  function mount(name: string, x = 0, y = 0, z = 0, parent = scene) {
    const mesh = scene.getObjectByName(name)
    if (!mesh) throw new Error(`Missing ${id} mechanism: ${name}`)
    const pivot = new Group()
    pivot.position.set(x,y,z)
    scene.add(pivot)
    pivot.attach(mesh)
    if (parent !== scene) parent.attach(pivot)
    return pivot
  }

  switch (id) {
    case 'explore': {
      const scope = mount('scope')
      return p => { scope.rotation.y = .56 * Math.sin(p) }
    }
    case 'learn': {
      const door = mount('door',-.102,.412,.235)
      const clock = mount('hands',0,.838,.46)
      return (p,lift) => {
        door.rotation.y = -1.38 * MathUtils.smootherstep(lift,.14,.84)
        clock.rotation.z = -p
      }
    }
    case 'create': {
      const trolley = mount('hoist')
      return (_,lift) => { trolley.position.x = -.41 * lift }
    }
    case 'technology': {
      const arm = mount('arm',.38,.47,-.06)
      const grip = mount('grip',-.25,.565,.028,arm)
      return (_,lift) => {
        arm.rotation.z = -lift * .36
        grip.rotation.z = -arm.rotation.z
        grip.position.y = .095 - .028 * (1-lift)
      }
    }
    case 'molecules': {
      const molecule = mount('molecule')
      return p => { molecule.rotation.y = p }
    }
    case 'engineering': {
      const drive = mount('drive',-.205,.592)
      const idler = mount('idler',.323,.452)
      return p => {
        drive.rotation.z = -p
        idler.rotation.z = p
      }
    }
    case 'compare': {
      const specimen = mount('specimen',.331,.648,.214)
      return p => { specimen.rotation.y = p }
    }
    case 'demonstration': {
      const cursor = mount('playhead')
      return (_,lift) => { cursor.position.x = .892 * lift }
    }
    case 'lessons': {
      const page = mount('page',0,.665,0)
      return (_,lift) => { page.rotation.z = 2.58 * lift }
    }
    case 'physics-explainers': {
      const left = mount('left',-.314,.966,0)
      const right = mount('right',.314,.966,0)
      return p => {
        // Only the outgoing ball leaves the row after each contact.
        const swing = .78 * Math.sin(2*p)
        left.rotation.z = Math.min(0,swing)
        right.rotation.z = Math.max(0,swing)
      }
    }
    case 'flow-explainer': {
      const inlet = mount('inlet')
      const outlet = mount('outlet')
      return (_,lift) => {
        inlet.position.y = .2 * Math.min(1,2*lift)
        outlet.position.y = .2 * Math.min(1,2*(1-lift))
        inlet.position.x = .3 * Math.max(0,2*lift-1)
        outlet.position.x = -.3 * Math.max(0,1-2*lift)
      }
    }
    case 'practice': {
      const flag = mount('flag',.405,1.032)
      return (p,lift) => {
        flag.rotation.y = Math.sin(3*p) * .95
        flag.position.y = 1.032 - .092 * lift
      }
    }
    case 'study': {
      const bars = ['first','second','third','fourth'].map(name => mount(name,0,.465))
      return p => {
        bars.forEach((bar,i) => {
          bar.scale.y = 1 - .82 * Math.max(0,Math.sin(p-i*.51)) ** 2
        })
      }
    }
    case 'cad-lab': {
      const jaw = mount('caliper')
      return (_,lift) => { jaw.position.x = .205 * lift }
    }
    case 'innovation-lab': {
      const head = mount('printhead')
      return p => { head.position.x = .217 * Math.sin(2*p) }
    }
    case 'pattern-studio': {
      const wheel = mount('flywheel',.365,.712)
      const needle = mount('needle')
      return p => {
        wheel.rotation.z = 4 * p
        needle.position.y = .065 * (1 - Math.cos(wheel.rotation.z))
      }
    }
    case 'electronics-bench': {
      const lamps = ['red','amber','green'].map((name,i) => {
        const lamp = scene.getObjectByName(name) as Mesh
        const material = lamp.material as MeshStandardMaterial
        material.emissive.setHex([0xff2514,0xffa915,0x00ffbe][i])
        return material
      })
      return p => lamps.forEach((lamp,i) => {
        lamp.emissiveIntensity = 2.5 * Math.max(0,Math.sin(p-i*1.44)) ** 4
      })
    }
    case 'robot-templates': {
      const head = mount('camera',.025,.84)
      const wheels = [mount('rear',-.283,.388),mount('front',.283,.388)]
      return p => {
        head.rotation.y = Math.sin(p) * .86
        for (const wheel of wheels) wheel.rotation.z = -2*p
      }
    }
    default: throw new Error(`Unknown orbital world: ${id}`)
  }
}

// Planets operate while their orbit runs. Moons demonstrate once on arrival,
// then replay on pointer entry or keyboard focus so a settled menu can sleep.
export function worldMotion(scene: Group, id: string, moon: boolean) {
  const pose = mechanism(scene,id)
  const period = moon ? 2.4 : id === 'learn' ? 8 : id === 'create' ? 5 : id === 'explore' ? 9 : 6
  pose(0,0)
  let phase = 0, playing = false, pointed = false, present = false
  return (dt: number, visible: boolean, active: boolean, orbiting: boolean, reduced: boolean) => {
    if (!visible || reduced) {
      if (present) pose(0,0)
      phase = 0
      present = playing = pointed = false
      return false
    }
    if ((moon && !present) || (active && !pointed)) playing = true
    pointed = active
    present = true
    if (!orbiting && !playing) return false
    phase += Math.min(dt,.06) * tau / period * (active && !moon ? 1.65 : 1)
    if (phase >= tau) {
      phase = orbiting ? phase % tau : 0
      playing = false
    }
    pose(phase,.5-.5*Math.cos(phase))
    return playing && !orbiting
  }
}
