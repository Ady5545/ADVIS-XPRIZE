import { useLayoutEffect, useRef } from 'react'
import type { Dashboard } from './OrbitDashboard'

// Use First Light's actual release, including when boot takes longer than the
// brand animation. A skip hides the overlay directly, without data-exit.
export function useDashboardEntrance(dashboard: Dashboard, visible: boolean) {
  const { motion, layout, focused, paused, menu, reduced, tracking } = dashboard
  const eligible = visible && !focused && !paused && !menu && !reduced && !tracking
  const current = useRef({ eligible, layout })
  useLayoutEffect(() => {
    current.current = { eligible, layout }
    if (!eligible) motion.entrance?.finish()
  }, [eligible, layout, motion])
  useLayoutEffect(() => {
    const html = document.documentElement
    const intro = document.getElementById('advis-intro')
    const route = html.dataset.advisIntroVariant === 'transition'
    if (!current.current.eligible || !intro || (!route && intro.hidden)) return
    const controller = new AbortController()
    const { signal } = controller
    let timer: number | undefined
    const observer = new MutationObserver(release)
    function finish() {
      observer.disconnect()
      controller.abort()
      window.clearTimeout(timer)
      motion.entrance = null
      delete html.dataset.dashboardEntrance
      html.style.removeProperty('--dashboard-duration')
      motion.wake?.()
    }
    function release() {
      if (!route && !intro?.hasAttribute('data-exit')) {
        if (intro?.hidden) finish()
        return
      }
      observer.disconnect()
      if (!current.current.eligible || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return finish()
      const { compact, centerY, coreRadius } = current.current.layout
      const duration = compact ? 700 : route ? 800 : 1500
      // First Light's SVG has a 48-unit nucleus in a 360-unit viewBox.
      const glyph = !route && intro?.querySelector('.ai-core')?.getBoundingClientRect()
      motion.entrance = {
        start: performance.now(), duration, finish,
        offset: glyph ? glyph.top + glyph.height/2 - centerY : 0,
        scale: glyph ? Math.min(1, glyph.width * 48/360 / coreRadius) : .88,
      }
      html.style.setProperty('--dashboard-duration', duration + 'ms')
      html.dataset.dashboardEntrance = compact ? 'compact' : route ? 'route' : 'full'
      // Keep the target under a pressed pointer until click dispatch. No event
      // is consumed, so the first action still reaches its intended control.
      for (const event of ['click', 'keydown', 'wheel', 'visibilitychange']) {
        document.addEventListener(event, finish, { capture: true, signal })
      }
      window.addEventListener('resize', finish, { signal })
      timer = window.setTimeout(finish, duration)
      motion.wake?.()
    }
    if (route) document.addEventListener('advis:ready', release, { once: true, signal })
    else observer.observe(intro, { attributes: true, attributeFilter: ['data-exit', 'hidden'] })
    return finish
  }, [motion])
}

export interface Entrance {
  start: number
  duration: number
  offset: number
  scale: number
  finish: () => void
}

export function entranceProgress(entrance: Entrance | null) {
  return entrance ? Math.min(1, (performance.now() - entrance.start) / entrance.duration) : 1
}
