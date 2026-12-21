import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { translatePage } from './utils/lang.js'
import './styles/global.css'
import './styles/app.css'

ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>)
translatePage()

// Offline mode (public/sw.js). Production only: in development it would serve stale files over hot reload.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {})
  // Files loaded before the worker took over aren't in its cache yet: add them, or a first visit won't work offline.
  navigator.serviceWorker.ready.then(() => caches.open('shikhi-shell-v1')).then((c) => c.addAll(['/', ...performance.getEntriesByType('resource').map((e) => e.name).filter((u) => u.startsWith(`${location.origin}/assets/`))])).catch(() => {})
}
