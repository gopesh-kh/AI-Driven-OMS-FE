import tailwindcss from '@tailwindcss/vite'
import { apiProxy } from './apiProxy.js'
import { defineConfig } from 'vitest/config'
import { loadEnv, type Plugin } from 'vite'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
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
    server: { port: 5173, strictPort: true, proxy },
    preview: { proxy },
    test: { environment: 'jsdom' },
  }
})
