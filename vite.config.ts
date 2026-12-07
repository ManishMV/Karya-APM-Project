/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Link previews need an absolute image URL. On Vercel, the production domain is known at build time;
 * set SITE_URL to override it (e.g. a custom domain). Locally it falls back to relative paths.
 */
function siteUrl() {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  return (process.env.SITE_URL || (host ? `https://${host}` : '')).replace(/\/$/, '');
}

export default defineConfig({
  plugins: [
    react(),
    { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl()) },
  ],
  // Only VITE_-prefixed vars are ever exposed to client code. The ElevenLabs
  // key is ELEVENLABS_API_KEY (no prefix), so it can never reach the bundle.
  envPrefix: 'VITE_',
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
