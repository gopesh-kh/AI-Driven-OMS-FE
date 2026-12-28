import tailwindcss from '@tailwindcss/vite'
import { apiProxy } from './apiProxy.js'
import { defineConfig } from 'vitest/config'
import { loadEnv, type Plugin } from 'vite'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
} as const

// React handles component edits. Bootstrap changes require a fresh module graph.
function restartOnBootstrapChange(): Plugin {
  return {
    name: 'inventory-restart-bootstrap',
    apply: 'serve',
    handleHotUpdate({ file, server }) {
      if (file !== resolve(server.config.root, 'src/main.tsx').replaceAll('\\', '/')) return
      void server.restart()
      return []
    },
  }
}

export default defineConfig(({ mode }) => {
  const { API_TARGET } = loadEnv(mode, process.cwd(), 'API_')
  const { proxy, customLogger } = API_TARGET
    ? apiProxy(API_TARGET)
    : { proxy: undefined, customLogger: undefined }
  return {
    customLogger,
    plugins: [tailwindcss(), react(), restartOnBootstrapChange()],
    server: { port: 5173, strictPort: true, proxy, headers: SECURITY_HEADERS },
    preview: { proxy, headers: SECURITY_HEADERS },
    test: { environment: 'jsdom', maxWorkers: 4, testTimeout: 15000 },
  }
})
