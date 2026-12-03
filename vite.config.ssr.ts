import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * The prerender build: `src/entry-server.tsx` compiled for Node, so that
 * `scripts/prerender.mjs` can ask it for the homepage markup.
 *
 * Kept apart from `vite.config.ts` on purpose. That config emits the two
 * documents the site ships and nothing else; this one emits a single module in
 * `.ssr/`, never touches `dist/`, and is not part of what a browser downloads.
 * The Tailwind plugin is deliberately absent — the app's stylesheet is imported
 * by `src/main.tsx`, which the server entry never reaches.
 */
export default defineConfig({
  plugins: [react()],
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: '.ssr',
    emptyOutDir: true,
    copyPublicDir: false,
  },
})
