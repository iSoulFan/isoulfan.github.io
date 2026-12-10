import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import editorial from './src/data/editorial.json'

const metadata = {
  ...editorial.metadata,
  domain: editorial.identity.domain,
  imageUrl: new URL('assets/og-cover.jpg', editorial.metadata.siteUrl).href,
}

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
