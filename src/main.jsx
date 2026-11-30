import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import App from '../App.jsx'

const tree = (
  <StrictMode>
    <App />
    <Analytics />
  </StrictMode>
)

// En producción #root ya trae la portada prerenderizada (scripts/prerender.mjs)
// y se hidrata; en `vite dev` llega vacío y se monta desde cero.
const root = document.getElementById('root')
if (root.hasChildNodes()) hydrateRoot(root, tree)
else createRoot(root).render(tree)
