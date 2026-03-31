import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { syncPendingQueue } from './lib/sync'
import { useSessionStore } from './store/useSessionStore'

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Non-blocking registration for local dev and unsupported contexts.
    })
  })
}

window.addEventListener('online', () => {
  const token = useSessionStore.getState().token
  if (token) {
    void syncPendingQueue(token)
  }
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
