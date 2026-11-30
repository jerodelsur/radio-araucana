import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import FronteraApp from '../FronteraApp.jsx'

const tree = (
  <StrictMode>
    <FronteraApp />
    <Analytics />
  </StrictMode>
)

// En producción #root ya trae la página prerenderizada (scripts/prerender.mjs).
const root = document.getElementById('root')
if (root.hasChildNodes()) hydrateRoot(root, tree)
else createRoot(root).render(tree)
