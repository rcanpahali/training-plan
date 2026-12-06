import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { exerciseStorage } from './server/exerciseStorage.ts'

// https://vite.dev/config/
export default defineConfig({
  base: '/training-plan/',
  plugins: [react(), tailwindcss(), exerciseStorage()],
})
