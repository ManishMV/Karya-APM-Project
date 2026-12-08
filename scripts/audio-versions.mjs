#!/usr/bin/env node
/**
 * Writes src/content/promptVersions.json: a short hash of every voice-line mp3 and every clip.
 * The app puts it in each file's URL, so voice lines can be cached forever (no delay)
 * and any changed or re-recorded file still reaches people on their next refresh.
 * Runs before every build and after `npm run voice`.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function writeAudioVersions() {
  const base = join(ROOT, 'public/audio/prompts');
  const versions = {};
  for (const lang of existsSync(base) ? readdirSync(base).sort() : []) {
    for (const f of readdirSync(join(base, lang)).sort()) {
      if (!f.endsWith('.mp3')) continue;
      const hash = createHash('md5').update(readFileSync(join(base, lang, f))).digest('hex').slice(0, 8);
      versions[`${lang}/${f.slice(0, -4)}`] = hash;
    }
  }
  // Clips, keyed by their public path (as written in the manifest).
  const clips = join(ROOT, 'public/clips');
  for (const f of existsSync(clips) ? readdirSync(clips).sort() : []) {
    if (!/\.(mp3|wav)$/.test(f)) continue;
    versions[`/clips/${f}`] = createHash('md5').update(readFileSync(join(clips, f))).digest('hex').slice(0, 8);
  }
  const out = join(ROOT, 'src/content/promptVersions.json');
  const json = JSON.stringify(versions, null, 1) + '\n';
  if (!existsSync(out) || readFileSync(out, 'utf8') !== json) writeFileSync(out, json);
  return Object.keys(versions).length;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(`Audio versions: ${writeAudioVersions()} files`);
}
