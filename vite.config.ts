/// <reference types="vitest/config" />
import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** GitHub Pages serves the site from a subpath named after the repository. */
const PAGES_BASE = '/fatherfog-companion-app/'

/**
 * GitHub Pages serves `404.html` for paths it has no file for. Making it a copy
 * of `index.html` lets client-side routes load on refresh or from a direct link.
 */
function spaFallback(): Plugin {
  let outDir = ''
  return {
    name: 'spa-fallback',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    writeBundle() {
      copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, '404.html'))
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  // The dev server stays at `/`; only the build and its preview use the subpath.
  base: command === 'build' || isPreview ? PAGES_BASE : '/',
  plugins: [react(), spaFallback()],
  test: {
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    environment: 'node',
    passWithNoTests: true,
  },
}))
