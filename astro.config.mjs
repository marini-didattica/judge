// @ts-check
import { fileURLToPath } from 'node:url';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// Static site: every submission is graded in the browser with Pyodide.
// There is no backend and no code ever leaves the student's machine.
export default defineConfig({
  // Matches the Cloudflare Pages project in .github/workflows/deploy.yml.
  site: 'https://judge.didattica.mattia-marini.com',
  // Inline the small stylesheet so the first paint is always styled.
  build: {
    inlineStylesheets: 'always',
  },
  integrations: [svelte()],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    worker: {
      format: 'es',
    },
    build: {
      chunkSizeWarningLimit: 4096,
    },
    optimizeDeps: {
      // Monaco is imported lazily and its ESM build is already optimised.
      exclude: ['monaco-editor'],
    },
  },
});
