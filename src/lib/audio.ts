/**
 * One shared <audio> element for every prompt and clip, so nothing overlaps and
 * iOS/Android only need a single gesture to unlock it.
 *
 * If a file is missing (voice not generated yet) playback is simulated on a timer
 * so the flow, and word highlighting, still work.
 */
import type { Lang, PromptKey } from '../content/prompts';
import VERSIONS from '../content/promptVersions.json';

export interface WordTiming {
  w: string;
  start: number;
  end: number;
}

export type PlayResult = 'ended' | 'stopped' | 'simulated';

export interface PlayOptions {
  rate?: number;
  start?: number;
  end?: number;
  onTime?: (t: number) => void;
  /** Seconds to simulate if the file can't load. */
  fallbackDuration?: number;
  /** Mix soft background noise (only for placeholder "unclear" clips). */
  noise?: boolean;
}

const SILENT =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

class AudioEngine {
  private el: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private noiseNode: AudioBufferSourceNode | null = null;
  private finish: ((r: PlayResult) => void) | null = null;
  private raf = 0;
  private timer = 0;
  private token = 0;
  unlocked = false;
  readonly missing = new Set<string>();
  private missingListeners = new Set<() => void>();
  private speakingListeners = new Set<(on: boolean) => void>();

  private element(): HTMLAudioElement {
    if (!this.el) {
      this.el = new Audio();
      this.el.preload = 'auto';
      if (devMuted()) this.el.muted = true;
      (this.el as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
    }
    return this.el;
  }

  /** Duration of the loaded file in seconds (NaN until metadata loads). */
  duration(): number {
    return this.el?.duration ?? NaN;
  }

  /** Call from inside a tap handler. */
  unlock() {
    if (this.unlocked) return;
    const el = this.element();
    el.src = SILENT;
    el.play().then(() => (this.unlocked = true)).catch(() => {});
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = this.ctx ?? new AC();
      void this.ctx.resume();
    } catch {
      /* noise is optional */
    }
    this.unlocked = true;
  }

  onMissing(fn: () => void) {
    this.missingListeners.add(fn);
    return () => this.missingListeners.delete(fn);
  }
  onSpeaking(fn: (on: boolean) => void) {
    this.speakingListeners.add(fn);
    return () => this.speakingListeners.delete(fn);
  }
  private setSpeaking(on: boolean) {
    this.speakingListeners.forEach((f) => f(on));
  }

  stop() {
    this.token++;
    cancelAnimationFrame(this.raf);
    clearTimeout(this.timer);
    this.stopNoise();
    if (this.el) {
      this.el.pause();
      this.el.onended = this.el.onerror = null;
    }
    const f = this.finish;
    this.finish = null;
    this.setSpeaking(false);
    f?.('stopped');
  }

  play(src: string, opts: PlayOptions = {}): Promise<PlayResult> {
    this.stop();
    const my = this.token;
    const rate = opts.rate ?? 1;
    const start = opts.start ?? 0;

    return new Promise<PlayResult>((resolve) => {
      this.finish = resolve;
      const done = (r: PlayResult) => {
        if (my !== this.token) return;
        cancelAnimationFrame(this.raf);
        clearTimeout(this.timer);
        this.stopNoise();
        this.finish = null;
        this.setSpeaking(false);
        resolve(r);
      };

      const simulate = () => {
        if (my !== this.token) return;
        if (!this.missing.has(src)) {
          this.missing.add(src);
          this.missingListeners.forEach((f) => f());
        }
        const total = ((opts.end ?? opts.fallbackDuration ?? 2) - start) / rate;
        const t0 = performance.now();
        this.setSpeaking(true);
        const tick = () => {
          if (my !== this.token) return;
          const t = start + ((performance.now() - t0) / 1000) * rate;
          opts.onTime?.(t);
          if ((performance.now() - t0) / 1000 >= total) done('simulated');
          else this.raf = requestAnimationFrame(tick);
        };
        this.raf = requestAnimationFrame(tick);
      };

      if (this.missing.has(src)) return simulate();

      const el = this.element();
      el.onerror = () => simulate();
      el.onended = () => done('ended');
      if (!el.src.endsWith(src)) el.src = src;
      el.defaultPlaybackRate = rate;
      el.playbackRate = rate;
      try {
        el.currentTime = start;
      } catch {
        /* not seekable yet; starts at 0 */
      }

      el.play()
        .then(() => {
          if (my !== this.token) return;
          el.playbackRate = rate; // some browsers reset it on src change
          this.setSpeaking(true);
          if (opts.noise) this.startNoise();
          const tick = () => {
            if (my !== this.token) return;
            opts.onTime?.(el.currentTime);
            if (opts.end !== undefined && el.currentTime >= opts.end) {
              el.pause();
              done('ended');
              return;
            }
            this.raf = requestAnimationFrame(tick);
          };
          this.raf = requestAnimationFrame(tick);
        })
        .catch((err: DOMException) => {
          if (my !== this.token) return;
          if (err?.name === 'NotAllowedError') {
            // Autoplay blocked. Simulate so the flow still moves; the next tap will unlock.
            simulate();
          } else if (err?.name !== 'AbortError') simulate();
        });
    });
  }

  private startNoise() {
    const ctx = this.ctx;
    if (!ctx) return;
    try {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        // brown-ish noise: sounds like room / street hum rather than hiss
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        d[i] = last * 3.5;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const gain = ctx.createGain();
      gain.gain.value = devMuted() ? 0 : 0.35;
      src.connect(gain).connect(ctx.destination);
      src.start();
      this.noiseNode = src;
    } catch {
      /* optional */
    }
  }

  private stopNoise() {
    try {
      this.noiseNode?.stop();
    } catch {
      /* already stopped */
    }
    this.noiseNode = null;
  }
}

/**
 * Dev only: silence everything while testing in a browser that has `learnhub.devMute` = "1" in localStorage.
 * Survives page reloads, unlike patching play() from outside. Never active in the built site.
 */
export function devMuted(): boolean {
  if (!import.meta.env.DEV) return false;
  try {
    return localStorage.getItem('learnhub.devMute') === '1';
  } catch {
    return false;
  }
}

export const audio = new AudioEngine();

// ---------- prompts ----------

/**
 * URL of a voice line's audio (mp3) or word timings (json). Voice lines are cached forever, so the URL carries
 * a hash of the mp3 (scripts/audio-versions.mjs, run on every build): any new or re-recorded file gets a new URL.
 */
export const promptUrl = (lang: Lang, key: PromptKey, ext: 'mp3' | 'json' = 'mp3') => {
  const v = (VERSIONS as Record<string, string>)[`${lang}/${key}`];
  return `/audio/prompts/${lang}/${key}.${ext}${v ? `?v=${v}` : ''}`;
};

/** A clip's URL with its file hash, for the same reason (clips are cached forever too). */
export const clipUrl = (path: string) => {
  const v = (VERSIONS as Record<string, string>)[path];
  return v ? `${path}?v=${v}` : path;
};

export const promptSrc = (lang: Lang, key: PromptKey) => promptUrl(lang, key, 'mp3');

interface PromptMeta {
  text: string;
  duration: number;
  words: WordTiming[];
}
const metaCache = new Map<string, Promise<PromptMeta | null>>();

export function loadPromptMeta(lang: Lang, key: PromptKey): Promise<PromptMeta | null> {
  const url = promptUrl(lang, key, 'json');
  if (!metaCache.has(url)) {
    metaCache.set(
      url,
      fetch(url)
        .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? (r.json() as Promise<PromptMeta>) : null))
        .catch(() => null),
    );
  }
  return metaCache.get(url)!;
}

/** Rough speaking time for text when no audio exists yet. */
export function estimateSeconds(text: string) {
  return Math.max(1.6, text.length * 0.075);
}

/** Split a duration across words by length (rule for real recordings without timings). */
export function spreadEvenly(text: string, duration: number): WordTiming[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lens = words.map((w) => Math.max(1, w.replace(/[.,?!।"“”]/g, '').length));
  const total = lens.reduce((a, b) => a + b, 0) || 1;
  let t = 0;
  return words.map((w, i) => {
    const d = (lens[i] / total) * duration;
    const out = { w, start: t, end: t + d };
    t += d;
    return out;
  });
}

/** Index of the word being spoken at time t (-1 before the first word). */
export function wordAt(words: WordTiming[], t: number): number {
  let idx = -1;
  for (let i = 0; i < words.length; i++) if (t >= words[i].start - 0.02) idx = i;
  return idx;
}

/** Warm the HTTP cache for the next step's files. */
const warmed = new Set<string>();
export function preload(urls: string[]) {
  for (const u of urls) {
    if (warmed.has(u)) continue;
    warmed.add(u);
    fetch(u, { priority: 'low' } as RequestInit).catch(() => {});
  }
}
