#!/usr/bin/env node
// Fails if anything in dist/ contains the ElevenLabs/Sarvam key from .env, or an API host/header.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(ROOT, 'dist');
if (!existsSync(dist)) {
  console.error('No dist/. Run npm run build first.');
  process.exit(1);
}
const secrets = [];
const envPath = join(ROOT, '.env');
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*(\w*(KEY|TOKEN|SECRET)\w*)\s*=\s*(.+)$/);
    if (m && m[3].trim().length > 8) secrets.push(m[3].trim().replace(/^['"]|['"]$/g, ''));
  }
}
const needles = [...secrets, 'xi-api-key', 'api.elevenlabs.io', 'api.sarvam.ai', 'ELEVENLABS_API_KEY'];
let bad = 0;
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(js|html|css|json|map|txt)$/.test(f)) {
      const s = readFileSync(p, 'utf8');
      for (const n of needles)
        if (s.includes(n)) {
          console.error(`✖ ${p.replace(ROOT, '.')} contains ${secrets.includes(n) ? 'an API key from .env' : `"${n}"`}`);
          bad++;
        }
    }
  }
})(dist);
if (bad) process.exit(1);
console.log(`✓ dist/ is clean (${secrets.length} secret value(s) from .env checked)`);
