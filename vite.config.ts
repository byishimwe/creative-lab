import { existsSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const root = fileURLToPath(new URL('.', import.meta.url))
const experimentsRoot = resolve(root, 'experiments')

function discoverHtmlEntries(): Record<string, string> {
  const input: Record<string, string> = { index: resolve(root, 'index.html') }
  if (!existsSync(experimentsRoot)) return input

  for (const entry of readdirSync(experimentsRoot, { withFileTypes: true })) {
    if (!entry.isDirectory() || !/^\d{3}-[a-z0-9-]+$/.test(entry.name)) continue
    const html = resolve(experimentsRoot, entry.name, 'index.html')
    if (existsSync(html)) input[entry.name] = html
  }

  return input
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: { input: discoverHtmlEntries() },
    sourcemap: false,
  },
  server: { open: false },
})
