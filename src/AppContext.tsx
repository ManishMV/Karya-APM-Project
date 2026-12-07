import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { PROMPTS, type Lang, type PromptKey } from './content/prompts';
import type { StringKey } from './content/strings';
import { audio, estimateSeconds, loadPromptMeta, promptSrc, spreadEvenly, wordAt, type PlayResult, type WordTiming } from './lib/audio';
import { withDuration, type Clip, type ClipSet } from './lib/clips';
import { log } from './lib/events';
import type { Progress } from './lib/progress';
import type { Review } from './lib/review';

export interface ReviewerAction {
  label: string;
  run: () => void;
  secondary?: boolean;
}

export interface AppCtx {
  lang: Lang;
  subtitles: boolean;
  t: (k: StringKey) => string;
  clips: ClipSet;
  next: () => void;
  goHome: () => void;
  goTo: (step: number) => void;
  setActions: (a: ReviewerAction[]) => void;
  /** Saved progress, for the home card. */
  progress: Progress;
  updateProgress: (patch: Partial<Progress>) => void;
  /** Home card tap: continue where she left off. */
  resume: () => void;
  /** Her review results: from her own answers, or a reviewer-picked sample. */
  review: Review;
}

export const Ctx = createContext<AppCtx | null>(null);

export function useApp(): AppCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp outside provider');
  return c;
}

/** Subtitle (English) for a Kannada line, only when the reviewer switch is on. */
export function useSub() {
  const { lang, subtitles } = useApp();
  return (en: string | undefined) => (lang === 'kn' && subtitles && en ? en : null);
}

/** Stop all audio when a step unmounts. */
export function useStopOnUnmount() {
  useEffect(() => () => audio.stop(), []);
}

export function useSpeaking() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const off = audio.onSpeaking(setOn);
    return () => {
      off();
    };
  }, []);
  return on;
}

/** Play a voice prompt, reporting which word is being spoken. */
export function useSay() {
  const { lang } = useApp();
  return useCallback(
    async (key: PromptKey, opts: { onWord?: (i: number) => void; replay?: boolean } = {}): Promise<PlayResult> => {
      const text = PROMPTS[key][lang];
      const meta = await loadPromptMeta(lang, key);
      const words: WordTiming[] =
        meta?.words?.length === text.split(/\s+/).filter(Boolean).length ? meta.words : spreadEvenly(text, meta?.duration ?? estimateSeconds(text));
      log(opts.replay ? 'audio_replayed' : 'audio_played', { kind: 'prompt', key });
      let last = -2;
      const r = await audio.play(promptSrc(lang, key), {
        fallbackDuration: meta?.duration ?? estimateSeconds(text),
        onTime: (t) => {
          const i = wordAt(words, t);
          if (i !== last) {
            last = i;
            opts.onWord?.(i);
          }
        },
      });
      if (r !== 'stopped') opts.onWord?.(-1);
      return r;
    },
    [lang],
  );
}

// Clip play counts per session, so the first play is audio_played and the rest are audio_replayed.
const clipPlays = new Map<string, number>();
export function resetClipPlays() {
  clipPlays.clear();
}

export function usePlayClip() {
  return useCallback(
    (clip: Clip, opts: { rate?: number; onWord?: (i: number, clip: Clip) => void; start?: number; end?: number; reason?: string } = {}) => {
      const n = (clipPlays.get(clip.id) ?? 0) + 1;
      clipPlays.set(clip.id, n);
      log(n === 1 ? 'audio_played' : 'audio_replayed', { kind: 'clip', clip: clip.id, rate: opts.rate ?? 1, reason: opts.reason });
      let c = clip;
      let last = -2;
      const fallback = clip.words.length ? clip.words[clip.words.length - 1].end + 0.2 : 3;
      return audio.play(clip.src, {
        rate: opts.rate,
        start: opts.start,
        end: opts.end,
        fallbackDuration: fallback,
        noise: clip.placeholder && clip.difficulty === 'unclear',
        onTime: (t) => {
          if (!c.timed) c = withDuration(clip, audio.duration());
          const i = wordAt(c.words, t);
          if (i !== last) {
            last = i;
            opts.onWord?.(i, c);
          }
        },
      });
    },
    [],
  );
}

/** Runs once per mount; `alive()` turns false after unmount so async chains stop cleanly. */
export function useOnMount(fn: (alive: () => boolean) => void) {
  const ref = useRef(fn);
  useEffect(() => {
    let alive = true;
    ref.current(() => alive);
    return () => {
      alive = false;
    };
  }, []);
}

export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
