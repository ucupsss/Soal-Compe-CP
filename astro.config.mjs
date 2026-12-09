import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// Situs statis murni: hasil build (folder dist/) bisa ditaruh di
// Cloudflare Pages, Vercel, Netlify, atau GitHub Pages tanpa biaya.
// Kalau di-deploy di subpath (mis. GitHub Pages: user.github.io/arsip-cp),
// isi `base: '/arsip-cp'`.
export default defineConfig({
  trailingSlash: 'always',
  integrations: [react()],

  vite: {
    plugins: [tailwindcss()],
  },
});