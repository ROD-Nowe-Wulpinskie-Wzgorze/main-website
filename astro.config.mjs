import { defineConfig } from 'astro/config';

// While DNS is not yet pointed at GitHub Pages, deploy to the project-page
// path and let `<base href>` rewrite relative URLs. Once the custom domain
// is live, set PREVIEW_BASE=0 (or drop this branch) so the site serves at
// the apex.
const preview = process.env.PREVIEW_BASE !== '0';

export default defineConfig({
  site: preview
    ? 'https://rod-nowe-wulpinskie-wzgorze.github.io'
    : 'https://nowewulpinskiewzgorze.org',
  base: preview ? '/main-website/' : '/',
  trailingSlash: 'always',
  build: { format: 'directory' },
  compressHTML: true,
  prefetch: false,
});
