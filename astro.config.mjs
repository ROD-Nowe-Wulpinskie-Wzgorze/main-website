import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://nowewulpinskiewzgorze.org',
  trailingSlash: 'always',
  build: { format: 'directory' },
  compressHTML: true,
  prefetch: false,
});
