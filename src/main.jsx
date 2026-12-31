import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './Styles/index.css'
import './Styles/Controls.css'
import './Styles/DetailPage.css'
import App from './App.jsx'

/**
 * Migración de URLs antiguas con hash.
 *
 * El proyecto usaba HashRouter, así que los enlaces guardados/bookmarks tienen
 * la forma `/#/monsters`. Al pasar a BrowserRouter eso ya no es una ruta, así
 * que lo convertimos en `/monsters` antes de montar el router. `replaceState`
 * evita añadir una entrada al historial.
 */
if (window.location.hash.startsWith('#/')) {
  const path = window.location.hash.slice(1) // "#/monsters" -> "/monsters"
  window.history.replaceState(null, '', path + window.location.search)
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Sin service worker la app sigue funcionando online.
    })
  })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)