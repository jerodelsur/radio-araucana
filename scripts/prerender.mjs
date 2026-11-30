// Prerender de la portada y de /frontera (paso final de `npm run build`).
//
// `vite build` deja cada página en dist/ con un <div id="root"></div> vacío y
// `vite build --ssr` compila src/entry-server.jsx en dist-ssr/. Este script
// renderiza cada App a HTML y lo mete en su #root, así los crawlers que no
// ejecutan JavaScript (GPTBot, ClaudeBot, PerplexityBot) y Google ven en la
// primera respuesta el mismo contenido que ve la gente. En el navegador se
// hidrata con hydrateRoot.
//
// El HTML sale con el contenido del bundle (src/content/site.json); lo que se
// cambia en /admin llega después, cuando la página pide /api/content.
import { readFile, writeFile, rm } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ssrDir = resolve(raiz, 'dist-ssr')
const vacio = '<div id="root"></div>'

const { paginas } = await import(pathToFileURL(resolve(ssrDir, 'entry-server.js')).href)

for (const [archivo, render] of Object.entries(paginas)) {
  const ruta = resolve(raiz, 'dist', archivo)
  const plantilla = await readFile(ruta, 'utf8')
  if (!plantilla.includes(vacio)) throw new Error(`prerender: no encontré ${vacio} en dist/${archivo}`)
  const app = render()
  if (!app.includes('<h1')) throw new Error(`prerender: dist/${archivo} salió sin <h1>`)
  await writeFile(ruta, plantilla.replace(vacio, `<div id="root">${app}</div>`))
  console.log(`prerender: dist/${archivo} con ${(app.length / 1024).toFixed(0)} kB de HTML en #root`)
}

await rm(ssrDir, { recursive: true, force: true })
