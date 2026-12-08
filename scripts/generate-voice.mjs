#!/usr/bin/env node
/**
 * Build-time voice generation. The live app never calls an API and never sees a key.
 *
 *   npm run voice                                 # everything missing or changed
 *   npm run voice -- --only=prompts --lang=kn     # just Kannada prompts
 *   npm run voice -- --only=clips                 # just placeholder clips
 *   npm run voice -- --only=clips --ids=c08,c12   # regenerate just these clips
 *   npm run voice -- --force                      # regenerate even if up to date
 *   npm run voice -- --list-voices                # list voices on your ElevenLabs account
 *   npm run voice -- --audition=ID1,ID2,ID3       # same 2 lines in each voice → scripts/auditions/
 *
 * Reads .env: VOICE_PROVIDER (elevenlabs|sarvam), ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID,
 * ELEVENLABS_MODEL (default eleven_v3), SARVAM_API_KEY, SARVAM_SPEAKER.
 *
 * Writes:
 *   public/audio/prompts/{lang}/{key}.mp3 + .json  (word timings)
 *   public/clips/{id}.mp3, {id}.en.mp3             (only for manifest entries with placeholder: true)
 *   and fills `words` / `words_en` in public/clips/manifest.json
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, unlinkSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writeAudioVersions } from './audio-versions.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? true];
  }),
);

// ---------- env (tiny .env parser, no dependency) ----------
function loadEnv() {
  const p = join(ROOT, '.env');
  if (!existsSync(p)) return;
  for (const line of readFileSync(p, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !line.trim().startsWith('#') && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
}
loadEnv();
const env = process.env;
const PROVIDER = (env.VOICE_PROVIDER || 'elevenlabs').toLowerCase();
/** Kannada stays on ElevenLabs; English uses Sarvam (Indian English) when a Sarvam key is set. */
const PROVIDER_BY_LANG = {
  kn: (env.KN_VOICE_PROVIDER || PROVIDER).toLowerCase(),
  en: (env.EN_VOICE_PROVIDER || (env.SARVAM_API_KEY ? 'sarvam' : PROVIDER)).toLowerCase(),
};
const providerFor = (lang) => PROVIDER_BY_LANG[lang] || PROVIDER;

// ---------- providers (swappable) ----------
/** @typedef {{ audio: Buffer, chars: string[]|null, starts: number[]|null, ends: number[]|null, duration: number|null }} TTSResult */

const providers = {
  /** @returns {Promise<TTSResult>} */
  async elevenlabs(text, lang, { voiceId, speed = 0.92, format = 'mp3_44100_64' } = {}) {
    const key = env.ELEVENLABS_API_KEY;
    const voice = voiceId || env.ELEVENLABS_VOICE_ID;
    if (!key || !voice) die('Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in .env');
    const model = env.ELEVENLABS_MODEL || 'eleven_v3';
    const url = `https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps?output_format=${format}`;
    const body = {
      text,
      model_id: model,
      language_code: lang,
      voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.2, speed },
    };
    let res = await fetch(url, { method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (res.status === 400 || res.status === 422) {
      // Some models reject language_code or speed; retry with the minimal body.
      const detail = await res.text();
      console.warn(`  ↻ retrying without language_code/speed (${detail.slice(0, 120)})`);
      delete body.language_code;
      delete body.voice_settings.speed;
      res = await fetch(url, { method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    }
    if (!res.ok) die(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 400)}`);
    const json = await res.json();
    const al = json.alignment || json.normalized_alignment;
    return {
      audio: Buffer.from(json.audio_base64, 'base64'),
      chars: al?.characters ?? null,
      starts: al?.character_start_times_seconds ?? null,
      ends: al?.character_end_times_seconds ?? null,
      duration: al?.character_end_times_seconds?.at(-1) ?? null,
    };
  },

  /**
   * Sarvam Bulbul: natural Indian voices. Used for English.
   * Sarvam gives no word timings, so we transcribe the result with Sarvam speech-to-text
   * (word timestamps) for the karaoke highlight.
   */
  async sarvam(text, lang, { voiceId, speed = 0.95 } = {}) {
    const key = env.SARVAM_API_KEY;
    if (!key) die('Set SARVAM_API_KEY in .env');
    const speaker = voiceId || env.SARVAM_SPEAKER || 'kavya';
    // Persona voices (name_lang_style) only exist on bulbul:v4-flash.
    const model = speaker.includes('_') ? 'bulbul:v4-flash' : env.SARVAM_MODEL || 'bulbul:v3';
    const res = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: { 'api-subscription-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        language_code: lang === 'kn' ? 'kn-IN' : 'en-IN',
        model,
        speaker,
        pace: speed,
        temperature: 0.4,
        speech_sample_rate: 24000,
        output_audio_codec: 'mp3',
      }),
    });
    if (!res.ok) die(`Sarvam ${res.status}: ${(await res.text()).slice(0, 400)}`);
    const json = await res.json();
    const audio = Buffer.from(json.audios.join(''), 'base64');
    const words = await sarvamWordTimes(audio, lang);
    return { audio, chars: null, starts: null, ends: null, words, duration: words?.length ? words.at(-1).end + 0.25 : null };
  },
};

/** Word start/end times for generated audio, via Sarvam speech-to-text. Null if unavailable. */
async function sarvamWordTimes(audio, lang) {
  try {
    const fd = new FormData();
    fd.append('file', new Blob([audio], { type: 'audio/mpeg' }), 'line.mp3');
    fd.append('model', 'saaras:v4');
    fd.append('language_code', lang === 'kn' ? 'kn-IN' : 'en-IN');
    fd.append('timestamp_granularity', 'word');
    const res = await fetch('https://api.sarvam.ai/speech-to-text', { method: 'POST', headers: { 'api-subscription-key': env.SARVAM_API_KEY }, body: fd });
    if (!res.ok) return null;
    const json = await res.json();
    const list = json.words ?? [];
    return list.map((w) => ({ w: w.text ?? w.word, start: w.start ?? w.start_time, end: w.end ?? w.end_time })).filter((w) => typeof w.start === 'number');
  } catch {
    return null;
  }
}

// ---------- word timings ----------
const PUNCT = /[.,?!।॥;:"'“”‘’()\-–—]/g;

/** Group character alignment into words split on whitespace. */
function wordsFromAlignment(text, r) {
  const display = text.split(/\s+/).filter(Boolean);
  if (r.words?.length) {
    if (r.words.length === display.length) return display.map((w, i) => ({ w, start: round(r.words[i].start), end: round(r.words[i].end) }));
    console.warn(`  ⚠ speech-to-text heard ${r.words.length} words, text has ${display.length}; spreading evenly`);
  }
  if (r.chars && r.starts && r.ends) {
    const groups = [];
    let cur = null;
    r.chars.forEach((ch, i) => {
      if (/\s/.test(ch)) {
        if (cur) groups.push(cur);
        cur = null;
        return;
      }
      if (!cur) cur = { w: '', start: r.starts[i], end: r.ends[i] };
      cur.w += ch;
      cur.end = r.ends[i];
    });
    if (cur) groups.push(cur);
    if (groups.length === display.length) {
      return display.map((w, i) => ({ w, start: round(groups[i].start), end: round(groups[i].end) }));
    }
    console.warn(`  ⚠ alignment gave ${groups.length} words, text has ${display.length}; spreading evenly`);
  }
  return spreadEvenly(display, r.duration ?? estimateDuration(r.audio));
}

/** Same rule the app uses for real recordings without timings: split duration by word length. */
function spreadEvenly(words, duration) {
  const lens = words.map((w) => Math.max(1, w.replace(PUNCT, '').length));
  const total = lens.reduce((a, b) => a + b, 0);
  let t = 0;
  return words.map((w, i) => {
    const d = (lens[i] / total) * duration;
    const out = { w, start: round(t), end: round(t + d) };
    t += d;
    return out;
  });
}

// 64 kbps CBR → bytes / 8000 seconds
const estimateDuration = (buf) => buf.length / 8000;
const round = (n) => Math.round(n * 1000) / 1000;

// ---------- helpers ----------
function die(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}
function ensureDir(p) {
  mkdirSync(dirname(p), { recursive: true });
}
async function tts(text, lang, opts) {
  const name = providerFor(lang);
  const fn = providers[name];
  if (!fn) die(`Unknown voice provider "${name}". Use one of: ${Object.keys(providers).join(', ')}`);
  return fn(text, lang, opts);
}

// ---------- clip audio: WAV with a clean ending ----------
const PCM_RATE = 22050;

/**
 * ElevenLabs sometimes stops a clip while the last syllable is still sounding.
 * For practice clips we take raw PCM, fade the last 40 ms and add 350 ms of silence,
 * so the final word is heard in full. Saved as a 16-bit mono WAV (every browser plays it).
 */
function pcmToPaddedWav(pcm, rate = PCM_RATE, fadeMs = 40, padMs = 350) {
  const samples = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.byteLength / 2)).slice();
  const fade = Math.min(samples.length, Math.round((rate * fadeMs) / 1000));
  for (let i = 0; i < fade; i++) {
    const k = samples.length - fade + i;
    samples[k] = Math.round(samples[k] * (1 - (i + 1) / fade));
  }
  const pad = Math.round((rate * padMs) / 1000);
  const data = Buffer.alloc((samples.length + pad) * 2);
  Buffer.from(samples.buffer).copy(data);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); // PCM
  h.writeUInt16LE(1, 22); // mono
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

/** How loud the last 50 ms are, relative to the whole clip (0 = silent ending, 1 = cut mid-sound). */
function tailLoudness(pcm) {
  const x = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.byteLength / 2));
  const rms = (a, b) => {
    let s = 0;
    for (let i = a; i < b; i++) s += x[i] * x[i];
    return Math.sqrt(s / Math.max(1, b - a));
  };
  const n = Math.round(PCM_RATE * 0.05);
  return rms(Math.max(0, x.length - n), x.length) / (rms(0, x.length) || 1);
}

// ---------- tasks ----------
async function loadPrompts() {
  // Node ≥22.18 strips TypeScript types natively; prompts.ts is kept import-free for this.
  const mod = await import(pathToFileURL(join(ROOT, 'src/content/prompts.ts')).href);
  return mod.PROMPTS;
}

async function generatePrompts(langs) {
  const PROMPTS = await loadPrompts();
  for (const lang of langs) {
    for (const [key, t] of Object.entries(PROMPTS)) {
      const text = t[lang];
      const mp3 = join(ROOT, `public/audio/prompts/${lang}/${key}.mp3`);
      const meta = mp3.replace(/\.mp3$/, '.json');
      if (!args.force && existsSync(mp3) && existsSync(meta)) {
        const old = JSON.parse(readFileSync(meta, 'utf8'));
        if (old.text === text && (old.provider ?? PROVIDER) === providerFor(lang)) {
          console.log(`  · ${lang}/${key} up to date`);
          continue;
        }
      }
      console.log(`  ▶ ${lang}/${key}`);
      const r = await tts(text, lang);
      ensureDir(mp3);
      writeFileSync(mp3, r.audio);
      const words = wordsFromAlignment(text, r);
      writeFileSync(
        meta,
        JSON.stringify({ key, lang, text, duration: round(r.duration ?? estimateDuration(r.audio)), words, provider: providerFor(lang), placeholder: true }, null, 1),
      );
    }
  }
}

async function generateClips(langs) {
  const manifestPath = join(ROOT, 'public/clips/manifest.json');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const ids = args.ids ? String(args.ids).split(',') : null;
  for (const clip of manifest) {
    if (ids && !ids.includes(clip.id)) continue;
    if (!clip.placeholder) {
      console.log(`  · ${clip.id} is a real recording, skipped`);
      continue;
    }
    for (const lang of langs) {
      const text = lang === 'kn' ? clip.text_kn : clip.gloss_en;
      const fileKey = lang === 'kn' ? 'file' : 'file_en';
      const file = clip[fileKey];
      const wordsKey = lang === 'kn' ? 'words' : 'words_en';
      const textKey = lang === 'kn' ? '_generated_text_kn' : '_generated_text_en';
      const mp3 = join(ROOT, 'public', file);
      const providerKey = lang === 'kn' ? '_provider_kn' : '_provider_en';
      if (!args.force && !ids && existsSync(mp3) && clip[wordsKey]?.length && clip[textKey] === text && (clip[providerKey] ?? PROVIDER) === providerFor(lang)) {
        console.log(`  · ${clip.id} (${lang}) up to date`);
        continue;
      }
      console.log(`  ▶ ${clip.id} (${lang})`);
      // A full stop gives the sentence a proper ending; without it the voice can stop before the last syllable finishes.
      const spoken = /[.?!।]$/.test(text) ? text : `${text}.`;
      // ElevenLabs can clip the ending, so its clips get padded WAV; Sarvam MP3s end cleanly.
      const wav = providerFor(lang) === 'elevenlabs';
      let r = await tts(spoken, lang, wav ? { speed: 0.95, format: `pcm_${PCM_RATE}` } : { speed: 0.95 });
      // If the voice was cut mid-sound, ask again (up to 3 more times) and keep the cleanest ending.
      if (wav) {
        let best = { r, tail: tailLoudness(r.audio) };
        for (let i = 0; i < 3 && best.tail > 0.12; i++) {
          console.log(`    ↻ ending cut off (${best.tail.toFixed(2)}), trying again`);
          const again = await tts(spoken, lang, { speed: 0.95, format: `pcm_${PCM_RATE}` });
          const tail = tailLoudness(again.audio);
          if (tail < best.tail) best = { r: again, tail };
        }
        r = best.r;
        console.log(`    ending loudness ${best.tail.toFixed(2)}`);
      }
      if (wav) {
        const out = file.replace(/\.(mp3|wav)$/, '.wav');
        const outPath = join(ROOT, 'public', out);
        ensureDir(outPath);
        writeFileSync(outPath, pcmToPaddedWav(r.audio));
        if (out !== file && existsSync(mp3)) unlinkSync(mp3);
        clip[fileKey] = out;
      } else {
        ensureDir(mp3);
        writeFileSync(mp3, r.audio);
      }
      clip[wordsKey] = wordsFromAlignment(text, r);
      clip[textKey] = text;
      clip[providerKey] = providerFor(lang);
      writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n'); // save as we go
    }
  }
}

async function listVoices() {
  const res = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': env.ELEVENLABS_API_KEY || '' } });
  if (!res.ok) die(`ElevenLabs ${res.status}: ${await res.text()}`);
  const { voices } = await res.json();
  for (const v of voices) {
    const l = v.labels || {};
    console.log(`${v.voice_id}  ${v.name.padEnd(24)} ${[l.gender, l.age, l.accent, l.description].filter(Boolean).join(', ')}`);
  }
}

async function audition(ids) {
  const PROMPTS = await loadPrompts();
  if (args.lang === 'en' && providerFor('en') === 'sarvam') {
    const sample = `${PROMPTS.intro_1.en} ${PROMPTS.intro_2.en} ${PROMPTS.cant_hear_1.en}`;
    for (const id of ids) {
      const out = join(ROOT, `scripts/auditions/sarvam_${id}_en.mp3`);
      ensureDir(out);
      console.log(`  ▶ ${id}`);
      const r = await tts(sample, 'en', { voiceId: id });
      writeFileSync(out, r.audio);
    }
    console.log('\nListen in scripts/auditions/, then set SARVAM_SPEAKER in .env.');
    return;
  }
  const lines = [
    ['intro_2', 'kn', PROMPTS.intro_2.kn],
    ['clip', 'kn', 'ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಮಳೆ ಬರಬಹುದು'],
    ['intro_2', 'en', PROMPTS.intro_2.en],
  ];
  for (const id of ids) {
    for (const [name, lang, text] of lines) {
      const out = join(ROOT, `scripts/auditions/${id}_${name}_${lang}.mp3`);
      ensureDir(out);
      console.log(`  ▶ ${id} ${name} ${lang}`);
      const r = await tts(text, lang, { voiceId: id });
      writeFileSync(out, r.audio);
    }
  }
  console.log(`\nListen in scripts/auditions/, then put the one you like in .env as ELEVENLABS_VOICE_ID.`);
}

// ---------- main ----------
const langs = args.lang ? [args.lang] : ['kn', 'en'];
console.log(`Voice: Kannada → ${providerFor('kn')}, English → ${providerFor('en')}${providerFor('en') === 'sarvam' ? ` (${env.SARVAM_SPEAKER || 'kavya'})` : ''}`);

if (args['list-voices']) await listVoices();
else if (args.audition) await audition(String(args.audition).split(','));
else {
  if (!args.only || args.only === 'prompts') {
    console.log('\nPrompts');
    await generatePrompts(langs);
    writeAudioVersions();
  }
  if (!args.only || args.only === 'clips') {
    console.log('\nClips');
    await generateClips(langs);
    writeAudioVersions();
  }
  console.log('\nDone. Check Kannada lines by ear before shipping.');
}
