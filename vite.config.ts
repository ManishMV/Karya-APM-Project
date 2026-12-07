/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Only VITE_-prefixed vars are ever exposed to client code. The ElevenLabs
  // key is ELEVENLABS_API_KEY (no prefix), so it can never reach the bundle.
  envPrefix: 'VITE_',
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
