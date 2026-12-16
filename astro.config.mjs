import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
export default defineConfig({
  site: 'https://ivanshevchuk.dev',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
  integrations: [sitemap({customPages: ['https://ivanshevchuk.dev/work/']})],
})
