import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const siteUrl = (process.env.VITE_SITE_URL || 'https://samonide.github.io/GLIM').replace(/\/+$/, '');

function injectSiteUrl(): Plugin {
  return {
    name: 'inject-site-url',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replaceAll('%VITE_SITE_URL%', siteUrl);
      },
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? './',
  plugins: [react(), injectSiteUrl()],
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
