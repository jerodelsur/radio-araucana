// Entrada de servidor para prerenderizar las páginas en el build: la usa
// scripts/prerender.mjs, que mete este HTML dentro de <div id="root"> de cada
// página en dist/. El navegador lo hidrata (src/main.jsx y
// src/frontera-main.jsx), así que cada árbol tiene que ser el mismo de allá.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { Analytics } from '@vercel/analytics/react'
import App from '../App.jsx'
import FronteraApp from '../FronteraApp.jsx'

const pagina = (Raiz) => () => renderToString(
  <StrictMode>
    <Raiz />
    <Analytics />
  </StrictMode>,
)

// archivo en dist/ → función que devuelve el HTML de #root
export const paginas = {
  'index.html': pagina(App),
  'frontera.html': pagina(FronteraApp),
}
