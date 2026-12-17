import { memo, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import type { Dashboard } from './OrbitDashboard'
import { WorkspaceMotif } from './WorkspaceMotif'
import './workspaceTransition.css'

type Flight = { id: string; family: string; box: DOMRect; portrait?: HTMLCanvasElement }
type Passage = Flight & { returning: boolean; duration: number; elapsed: number }

export function useWorkspaceTransition(dashboard: Dashboard, view: string, home: boolean) {
  const origin = useRef<Flight | null>(null)
  const [passage, setPassage] = useState<Passage | null>(null)
  const started = useRef(0)
  const { motion, reduced } = dashboard

  function depart(id: string) {
    const button = motion.buttons.get(id)
    if (!button || reduced || document.hidden) return
    origin.current = {
      id, family: button.dataset.orb!, box: button.getBoundingClientRect(),
      portrait: motion.portrait?.(id),
    }
  }

  useLayoutEffect(() => {
    const source = origin.current
    if (!source || reduced || document.hidden || (!home && source.id !== view)) {
      origin.current = null
      setPassage(null)
      return
    }
    const duration = home ? 380 : 620
    const elapsed = home ? Math.max(0, 1 - (performance.now() - started.current) / 620) * duration : 0
    const box = home ? motion.buttons.get(source.id)?.getBoundingClientRect() : source.box
    if (home) origin.current = null
    else started.current = performance.now()
    if (!box?.width) return
    setPassage({ ...source, box, returning: home, duration, elapsed })
    motion.landing = home
    const finish = () => {
      motion.landing = false
      setPassage(null)
    }
    const timeout = window.setTimeout(finish, duration - elapsed + 80)
    window.addEventListener('resize', finish)
    document.addEventListener('visibilitychange', finish)
    return () => {
      motion.landing = false
      clearTimeout(timeout)
      window.removeEventListener('resize', finish)
      document.removeEventListener('visibilitychange', finish)
    }
  }, [home, view, motion, reduced])

  return { depart, passage }
}

export const WorkspaceTransition = memo(function WorkspaceTransition({ passage }: { passage: Passage }) {
  const { box, family, id, portrait, returning, duration, elapsed } = passage
  const host = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (portrait) host.current?.replaceChildren(portrait)
  }, [portrait])
  const diameter = Math.min(innerWidth * .24, innerHeight * .26, 134)
  const style = {
    '--travel-x': (box.left + box.width/2 - innerWidth/2) + 'px',
    '--travel-y': (box.top + box.height/2 - innerHeight*.42) + 'px',
    '--diameter': diameter + 'px', '--origin-scale': box.width / diameter,
    '--duration': duration + 'ms', '--delay': -elapsed + 'ms',
    '--direction': returning ? 'reverse' : 'normal',
  } as CSSProperties
  return createPortal(
    <div className="workspace-flight" aria-hidden="true" data-moon={id} data-family={family}
      data-direction={returning ? 'return' : 'open'} style={style}>
      <div className="flight-path">
        <svg viewBox="-180 -120 360 240" fill="none" stroke="currentColor" strokeWidth="1.4">
          <WorkspaceMotif id={id}/>
        </svg>
        <div className="flight-landmark" ref={host}/>
      </div>
    </div>, document.body)
})
