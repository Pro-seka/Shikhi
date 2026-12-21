import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// In dev the same server code answers /api inside Vite (demo sign-in on), so one command runs everything.
const api = () => ({
  name: 'shikhi-api',
  async configureServer(server) {
    const { createApp } = await import('./server/app.mjs')
    const app = createApp({ demo: true })
    setInterval(() => app.sweep().catch(console.error), 3600000).unref()
    server.middlewares.use((req, res, next) => (req.url.startsWith('/api/') ? app.handle(req, res) : next()))
  },
})

// Two pages: the app, and the API docs (Swagger UI).
export default defineConfig({ plugins: [react(), api()], build: { rollupOptions: { input: { main: 'index.html', docs: 'api-docs.html' } } }, server: { watch: { ignored: ['**/server/data/**'] } } })
