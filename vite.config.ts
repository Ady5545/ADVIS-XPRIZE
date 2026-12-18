import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const isVercelBuild = Boolean(
  process.env.VERCEL ||
  process.env.VERCEL_ENV ||
  process.env.VERCEL_URL
)
const base = isVercelBuild ? '/' : '/ADVIS-NCSC/'

function emitPrecacheManifest(): Plugin {
  const junior = new Set<string>()
  return {
    name: 'advis-precache-manifest',
    generateBundle(_, bundle) {
      junior.clear()
      // Follow static imports from the entry. Its dynamic imports include unrelated modes.
      // Only the Junior subtree includes its lazy children (such as EarthGlobe).
      function visit(file: string, includeLazy: boolean) {
        const chunk = bundle[file]
        if (!chunk || chunk.type !== 'chunk' || junior.has(base + file)) return
        junior.add(base + file)
        chunk.viteMetadata?.importedCss.forEach(css => junior.add(base + css))
        for (const dep of chunk.imports) visit(dep, includeLazy)
        if (includeLazy) for (const dep of chunk.dynamicImports) visit(dep, true)
      }
      let found = false
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk') continue
        if (chunk.isEntry) visit(chunk.fileName, false)
        // Lazy boards can share lesson helpers with JuniorApp, leaving its chunk without a facade.
        if (chunk.moduleIds.some(id => id.endsWith('/junior/JuniorApp.tsx'))) {
          visit(chunk.fileName, true)
          found = true
        }
      }
      if (!found) this.error('Missing Junior entry in production bundle')
    },
    closeBundle() {
      const distDir = path.resolve('dist')
      if (!fs.existsSync(distDir)) return
      const urls: string[] = []
      const collect = (subDir: string, exts: RegExp) => {
        const dir = path.join(distDir, subDir)
        if (!fs.existsSync(dir)) return
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          if (entry.isFile() && exts.test(entry.name)) {
            urls.push(`${base}${subDir}/${entry.name}`)
          }
        }
      }
      collect('assets', /\.(?:js|css|wasm)$/i)
      collect('models', /\.(?:glb|gltf|step|stp|brep|brp)$/i)
      collect('models/solar', /^(?:explore|learn|create|technology-orb)\.glb$/i)
      collect('models/solar/moons', /\.glb$/i)
      collect('mediapipe/hands', /\.(?:binarypb|js|data|wasm|tflite)$/i)
      collect('ocr', /\.(?:gz|js|mjs|wasm)$/i)
      const juniorUrls = [...junior].sort()
      const worker = fs.readFileSync('public/advis-learning-sw.js', 'utf8')
      const build = createHash('sha256').update(JSON.stringify(urls.sort())).update(worker).digest('hex').slice(0,16)
      const packs = {build, junior: juniorUrls, workstation: urls.filter(url => !junior.has(url))}
      fs.writeFileSync(path.join(distDir, 'junior-manifest.json'), JSON.stringify(juniorUrls))
      fs.writeFileSync(path.join(distDir, 'advis-learning-sw.js'), worker.replace('/* PACKS */ null', JSON.stringify(packs)))
      fs.writeFileSync(path.join(distDir, 'precache-manifest.json'), JSON.stringify(urls), 'utf-8')
    },
  }
}

export default defineConfig({
  // Vercel serves from the domain root; GitHub Pages uses the repository subpath.
  base,
  plugins: [react(), tailwindcss(), emitPrecacheManifest()],
  optimizeDeps: {
    // OCCT ships WebAssembly; keep it out of Vite's dependency pre-bundling.
    exclude: ['occt-wasm'],
  },
  build: {
    // Required by the current OCCT WASM build (SIMD / tail-call / exception support).
    target: 'esnext',
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Keep Vite's shared dynamic-import helper out of the lazy 3D vendor chunk.
          if (id === '\0vite/preload-helper.js') return 'entry-preload';
          if (!id.includes('node_modules')) return;
          if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('\\react\\') || id.includes('\\react-dom\\')) {
            return 'react-vendor';
          }
          if (id.includes('three') || id.includes('postprocessing') || id.includes('maath')) {
            return 'three-vendor';
          }
          if (id.includes('framer-motion') || id.includes('lucide-react')) {
            return 'ui-vendor';
          }
        },
      },
    },
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    watch: {
      ignored: ['**/.data/**']
    }
  }
})
