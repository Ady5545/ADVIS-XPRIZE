import React, { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { Layout } from './layout'

export function useMoonPreview(focused: string | null, menu: boolean) {
  const [preview, setPreview] = useState('')
  const pending = useRef<number | undefined>(undefined)
  const dismiss = useCallback(() => {
    window.clearTimeout(pending.current)
    pending.current = undefined
    setPreview('')
  }, [])
  function show(id: string, immediate = false) {
    dismiss()
    if (immediate) setPreview(id)
    else pending.current = window.setTimeout(() => setPreview(id), 260)
  }
  useLayoutEffect(() => {
    dismiss()
    return () => window.clearTimeout(pending.current)
  }, [focused, menu, dismiss])
  return { preview, show, dismiss }
}

// Refit on size changes. The button carries its caption between measurements.
export function MoonPreview({ name, description, layout }: {
  name: string; description: string; layout: Layout
}) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const caption = ref.current!
    const button = caption.closest('button')!
    // ResizeObserver runs after the parent has applied its new pose, including
    // keyboard magnification, orientation changes and text reflow at zoom.
    const observer = new ResizeObserver(() => {
      const anchor = button.getBoundingClientRect()
      const x = anchor.left + anchor.width / 2
      const y = anchor.top + anchor.height / 2
      const { width, height } = caption.getBoundingClientRect()
      const gap = Math.max(anchor.width / 2, 32) + 12
      const barriers = Array.from(document.querySelectorAll(
        '.orb-target:enabled, .orb-target:enabled:not(.orb-moon) .orb-caption, .orb-workspace[data-focused] .orb-moon:enabled .orb-caption, .advis-command-shell, .advis-dock-chip, .advis-dock-settings, .advis-wh-bar, .quark-launcher, .orb-pause'
      )).filter(el => !button.contains(el)).map(el => el.getBoundingClientRect())
      const { coreRadius: r, centerY } = layout
      if (!button.closest('[data-focused]')) {
        barriers.push(new DOMRect(layout.width/2 - r, centerY - r, 2*r, 2*r))
      }
      // Start beside the inspected moon. For crowded layouts, also try
      // sliding along obstacle edges into the nearest available space.
      const margin = layout.landscape ? 3 : 6
      const xs = [x-width/2, x+gap, x-gap-width]
      const ys = [y-height/2, y+gap, y-gap-height]
      for (const rect of barriers) {
        xs.push(rect.right + margin, rect.left - width - margin)
        ys.push(rect.bottom + margin, rect.top - height - margin)
      }
      let best = Infinity, left = 0, top = 0
      for (const candidateX of xs) {
        const a = Math.max(margin, Math.min(layout.width - width - margin, candidateX))
        for (const candidateY of ys) {
          const b = Math.max(margin, Math.min(layout.height - height - margin, candidateY))
          const distance = (a + width/2 - x)**2 + (b + height/2 - y)**2
          if (distance >= best) continue
          const overlap = (rect: DOMRect) =>
            Math.max(0, Math.min(a + width, rect.right+margin) - Math.max(a, rect.left-margin)) *
            Math.max(0, Math.min(b + height, rect.bottom+margin) - Math.max(b, rect.top-margin))
          let cost = distance + overlap(anchor)*1e7
          for (const rect of barriers) {
            if (cost >= best) break
            cost += overlap(rect)*1e5
          }
          if (cost < best) {
            best = cost
            left = a
            top = b
          }
        }
      }
      caption.style.transform = `translate(${left-x}px, ${top-y}px)`
    })
    observer.observe(button)
    observer.observe(caption)
    observer.observe(button.closest('.orb-workspace')!)
    return () => observer.disconnect()
  }, [layout, description])
  return <span ref={ref} className="orb-caption moon-preview" aria-hidden="true">
    <strong>{name}</strong>
    <span>{description}</span>
  </span>
}
