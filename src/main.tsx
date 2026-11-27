import React from 'react'
import ReactDOM from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import App from './App.tsx'
import { TrackingProvider } from './TrackingProvider';
import './index.css'
import './advis-theme.css'
import './AutonomousModelEngine/precision/bootstrap'

// The HTML shell uses this flag to distinguish a slow/missing JS bundle from a mounted app.
// Keeping it here means import failures happen before the flag is set and remain diagnosable.
(window as Window & { __ADVIS_BOOT_RENDER_STARTED__?: boolean }).__ADVIS_BOOT_RENDER_STARTED__ = true;

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('A.D.V.I.S. could not find its root mounting element.');
}

ReactDOM.createRoot(rootElement).render(
  <MotionConfig reducedMotion="user">
    <TrackingProvider>
      <App />
    </TrackingProvider>
  </MotionConfig>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const swUrl = `${import.meta.env.BASE_URL}advis-learning-sw.js`;
    navigator.serviceWorker.register(swUrl, { scope: import.meta.env.BASE_URL }).catch(() => {});
  }, { once: true });
}
