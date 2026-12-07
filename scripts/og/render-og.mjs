#!/usr/bin/env node
/**
 * Renders scripts/og/og-card.html to public/og.png (1200×630) with headless Chrome or Edge.
 *   npm run og
 * Needs internet for the Google fonts. Set CHROME_PATH if Chrome/Edge is somewhere unusual.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const browser = candidates.find((p) => existsSync(p));
if (!browser) {
  console.error('No Chrome/Edge found. Set CHROME_PATH.');
  process.exit(1);
}

const out = join(ROOT, 'public/og.png');
execFileSync(browser, [
  '--headless=new',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  '--window-size=1200,630',
  '--virtual-time-budget=8000', // let the web fonts load
  `--screenshot=${out}`,
  pathToFileURL(join(ROOT, 'scripts/og/og-card.html')).href,
], { stdio: 'ignore' });
console.log(`✓ public/og.png (${Math.round(statSync(out).size / 1024)} KB)`);
