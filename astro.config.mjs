import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
export default defineConfig({
  site: 'https://ivanshevchuk0.github.io',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
  integrations: [sitemap({customPages: ['https://ivanshevchuk0.github.io/work/']})],
})
