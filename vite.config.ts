import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Phones need HTTPS for the mic; a localtunnel URL provides it.
  server: { allowedHosts: ['.loca.lt'] },
})
