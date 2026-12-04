import React from 'react'
import ReactDOM from 'react-dom/client'

const isJunior = new URLSearchParams(window.location.search).get('junior') === '1';
if (isJunior) {
  // Do not automatically re-enable adult wake-word recognition after a Junior session.
  try { window.localStorage.setItem('advis_wake_word_enabled','false'); } catch {}
}
const { default: Workspace } = isJunior
  ? await import('./junior/JuniorApp')
  : await import('./AdultAppEntry');

// Keep the existing HTML startup diagnostic active until the chosen workspace has loaded.
(window as Window & { __ADVIS_BOOT_RENDER_STARTED__?: boolean }).__ADVIS_BOOT_RENDER_STARTED__ = true;
const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('A.D.V.I.S. could not find its root mounting element.');
ReactDOM.createRoot(rootElement).render(<Workspace />);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const register = () => {
    const swUrl = `${import.meta.env.BASE_URL}advis-learning-sw.js`;
    navigator.serviceWorker.register(swUrl, { scope: import.meta.env.BASE_URL }).catch(() => {});
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}
