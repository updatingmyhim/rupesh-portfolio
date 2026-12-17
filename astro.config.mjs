import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://updatingmyhim.github.io',
  base: '/rupesh-portfolio',
  trailingSlash: 'always',
  output: 'static',
  build: { assets: 'assets' },
});
