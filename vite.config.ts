import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'

let sha = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? ''
if (!sha) { try { sha = execSync('git rev-parse --short HEAD').toString().trim() } catch { sha = 'dev' } }

export default defineConfig({
  base: process.env.VERCEL ? '/' : './',
  plugins: [react()],
  define: { __SHA__: JSON.stringify(sha) },
})
