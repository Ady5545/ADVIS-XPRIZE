import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const isVercelBuild = Boolean(
  process.env.VERCEL ||
  process.env.VERCEL_ENV ||
  process.env.VERCEL_URL
)
const base = isVercelBuild ? '/' : '/ADVIS-NCSC/'

function emitPrecacheManifest() {
  return {
    name: 'advis-precache-manifest',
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
