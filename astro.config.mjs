import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://torobyte.com',
  output: 'static',
  compressHTML: true,
  build: {
    inlineStylesheets: 'auto',
  },
});
