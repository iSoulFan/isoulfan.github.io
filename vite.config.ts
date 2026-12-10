import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { metadata } from './src/data/site'

const escapeHtml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;')

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'editorial-metadata',
      transformIndexHtml(html) {
        return Object.entries(metadata).reduce(
          (result, [key, value]) => result.replaceAll(`%editorial.${key}%`, () => escapeHtml(value)),
          html,
        )
      },
    },
  ],
})
