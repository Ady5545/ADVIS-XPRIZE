import React from 'react'
import ReactDOM from 'react-dom/client'
import { entryHref, resolveEntryMode } from './entry/modes'
import './entry/public-entry.css'
import { QuarkCompanion } from './companion/QuarkCompanion'

const currentUrl = new URL(window.location.href)
const mode = resolveEntryMode(currentUrl.search)

if (mode === 'junior') {
  // Do not automatically re-enable adult wake-word recognition after a Junior session.
  try { window.localStorage.setItem('advis_wake_word_enabled', 'false') } catch {}
}

// Each page intentionally mounts one mode for this document. Plain links isolate styles,
// media, portals, and volatile state when moving between legacy and new surfaces.
const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('A.D.V.I.S. could not find its root mounting element.')

function Ready({ children }: { children: React.ReactNode }) {
  React.useLayoutEffect(() => {
    document.documentElement.dataset.advisEntry = mode
    ;(window as Window & { __ADVIS_BOOT_RENDER_STARTED__?: boolean }).__ADVIS_BOOT_RENDER_STARTED__ = true
    document.dispatchEvent(new Event('advis:ready'))
  }, [])
  return <>{children}</>
}

const entry = async () => {
  if (mode === 'welcome') {
    const { default: Welcome } = await import('./entry/Welcome')
    return <Welcome homeHref={entryHref(currentUrl, 'home')} workstationHref={entryHref(currentUrl, 'workstation')} juniorHref={entryHref(currentUrl, 'junior')} />
  }
  if (mode === 'home') {
    const { default: Home } = await import('./learning-first/home/Home')
    return <Home
      learnHref={entryHref(currentUrl, 'learn')}
      workstationHref={entryHref(currentUrl, 'workstation')}
      juniorHref={entryHref(currentUrl, 'junior')}
    />
  }
  if (mode === 'learn') {
    const { default: Learn } = await import('./learning-first/learn/Learn')
    return <Learn
      homeHref={entryHref(currentUrl, 'home')}
      workstationHref={entryHref(currentUrl, 'workstation')}
      juniorHref={entryHref(currentUrl, 'junior')}
    />
  }
  if (mode === 'junior') {
    const { default: Junior } = await import('./junior/JuniorApp')
    return <Junior />
  }
  const { default: Workstation } = await import('./AdultAppEntry')
  return <Workstation />
}

const mount = await entry()
ReactDOM.createRoot(rootElement).render(<Ready>{mount}{mode !== 'junior' && mode !== 'workstation' && <QuarkCompanion mode={mode} />}</Ready>)

// Keep the old warm-offline contract for the pre-existing modes. Do not install its
// heavyweight worker from Home/Learn. Already-controlled clients can share its scope.
if ((mode === 'workstation' || mode === 'junior') && import.meta.env.PROD && 'serviceWorker' in navigator) {
  const register = () => {
    const swUrl = `${import.meta.env.BASE_URL}advis-learning-sw.js`
    const warm = () => navigator.serviceWorker.ready.then(registration => {
      registration.active?.postMessage({ type: 'advis:warm', mode })
    })
    navigator.serviceWorker.addEventListener('controllerchange', () => { void warm() })
    navigator.serviceWorker.register(swUrl, { scope: import.meta.env.BASE_URL }).then(warm).catch(() => {})
  }
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
}
