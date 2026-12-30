import { copyFileSync, mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// A real file for every address. With a 404.html the host says "not found" for a file that is gone; without one it
// answers with the homepage, and phones kept that answer under the name of a script for a year.
const addresses = (): Plugin => ({
  name: 'addresses', apply: 'build',
  closeBundle() {
    mkdirSync('dist/work', { recursive: true })
    for (const f of readdirSync('src/work/pages')) if (readFileSync(`src/work/pages/${f}`, 'utf8').includes('export default')) copyFileSync('dist/index.html', `dist/work/${f.slice(0, -4)}.html`)
    copyFileSync('dist/index.html', 'dist/404.html')
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), addresses()],
})
