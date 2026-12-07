#!/usr/bin/env node
/**
 * Checks that each generated audio file says what the screen shows.
 * Transcribes every file with Sarvam speech-to-text and compares word by word.
 *
 *   npm run check-audio                  # English prompts + English clips
 *   npm run check-audio -- --lang=kn     # Kannada instead
 *
 * Needs SARVAM_API_KEY in .env. Prints only mismatches (never the key).
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const lang = args.lang === 'kn' ? 'kn' : 'en';

const env = { ...process.env };
for (const line of readFileSync(join(ROOT, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && env[m[1]] === undefined) env[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, '');
}
if (!env.SARVAM_API_KEY) { console.error('Set SARVAM_API_KEY in .env'); process.exit(1); }

// Spelling differences a transcriber introduces that aren't real differences in what was said.
const SAME = [
  [/\bcan't\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/\b(\w+)n't\b/g, '$1 not'], [/\bcan not\b/g, 'cannot'],
  [/\b(\w+)'ll\b/g, '$1 will'], [/\b(\w+)'ve\b/g, '$1 have'], [/\b(\w+)'re\b/g, '$1 are'], [/\b(that|it|what|there|here)'s\b/g, '$1 is'], [/\bi'm\b/g, 'i am'],
  [/\bpractise\b/g, 'practice'], [/\b2nd\b/g, 'second'], [/\b1st\b/g, 'first'],
  [/\b1\b/g, 'one'], [/\b2\b/g, 'two'], [/\b3\b/g, 'three'], [/\b4\b/g, 'four'], [/\b5\b/g, 'five'], [/\b6\b/g, 'six'], [/\b10\b/g, 'ten'],
  [/\bt m r w\b/g, 'tmrw'], [/\bt-m-r-w\b/g, 'tmrw'],
];
const norm = (s) => {
  let t = s.toLowerCase().normalize('NFC').replace(/[’‘]/g, "'");
  for (const [re, to] of SAME) t = t.replace(re, to);
  return t.replace(/[.,?!।;:"“”()\–—…]/g, ' ').replace(/(^|\s)'|'(\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
};

export async function transcribe(buf, name, language) {
  const fd = new FormData();
  fd.append('file', new Blob([buf]), name);
  fd.append('model', 'saaras:v4');
  fd.append('language_code', language === 'kn' ? 'kn-IN' : 'en-IN');
  const res = await fetch('https://api.sarvam.ai/speech-to-text', { method: 'POST', headers: { 'api-subscription-key': env.SARVAM_API_KEY }, body: fd });
  if (!res.ok) throw new Error(`Sarvam STT ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).transcript ?? '';
}

/** Word-level difference count between what was meant and what was heard. */
export function wordErrors(a, b) {
  const x = norm(a).split(' ');
  const y = norm(b).split(' ');
  const d = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)]);
  for (let j = 1; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
  return d[x.length][y.length];
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('check-audio.mjs')) {
  const items = [];
  const pdir = join(ROOT, 'public/audio/prompts', lang);
  for (const f of readdirSync(pdir).filter((f) => f.endsWith('.json'))) {
    const meta = JSON.parse(readFileSync(join(pdir, f), 'utf8'));
    const audio = ['mp3', 'wav'].map((e) => join(pdir, f.replace(/\.json$/, `.${e}`))).find(existsSync);
    if (audio) items.push({ id: `prompt ${meta.key}`, text: meta.text, audio });
  }
  for (const c of JSON.parse(readFileSync(join(ROOT, 'public/clips/manifest.json'), 'utf8'))) {
    const file = lang === 'kn' ? c.file : c.file_en;
    if (file && existsSync(join(ROOT, 'public', file))) items.push({ id: `clip ${c.id}`, text: lang === 'kn' ? c.text_kn : c.gloss_en, audio: join(ROOT, 'public', file) });
  }
  let bad = 0;
  for (const it of items) {
    const heard = await transcribe(readFileSync(it.audio), it.audio.split(/[\\/]/).pop(), lang);
    const errs = wordErrors(it.text, heard);
    if (errs > 0) {
      bad++;
      console.log(`✗ ${it.id} (${errs} word${errs > 1 ? 's' : ''} off)\n    screen: ${it.text}\n    audio:  ${heard}`);
    }
  }
  console.log(`\n${items.length - bad}/${items.length} match the screen.`);
}
