import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
export default defineConfig({
  vite: { build: { assetsInlineLimit: 0 } },
  site: 'https://ivanshevchuk.dev',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
  integrations: [sitemap({customPages: ['https://ivanshevchuk.dev/work/']})],
})
