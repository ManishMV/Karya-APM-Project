import type { Lang } from '../content/prompts';
import { clipUrl, spreadEvenly, type WordTiming } from './audio';

export type Purpose = 'demo' | 'match' | 'tiles' | 'typing' | 'real' | 'refresher';
export type Difficulty = 'easy' | 'medium' | 'unclear';

/** One entry in public/clips/manifest.json. English fields are optional extras for the English app. */
export interface ClipEntry {
  id: string;
  file: string;
  text_kn: string;
  gloss_en: string;
  purpose: Purpose;
  difficulty: Difficulty;
  distractor_line_kn: string;
  distractor_words_kn: string[];
  words: WordTiming[];
  placeholder?: boolean;
  spare?: boolean;
  file_en?: string;
  distractor_line_en?: string;
  distractor_words_en?: string[];
  words_en?: WordTiming[];
}

/** A clip as the app uses it, already resolved for one language. */
export interface Clip {
  id: string;
  src: string;
  text: string;
  /** English meaning, for reviewer subtitles only. */
  gloss: string;
  distractorLine: string;
  distractorWords: string[];
  words: WordTiming[];
  difficulty: Difficulty;
  placeholder: boolean;
  /** false when the manifest had no word timings (real recording) and we're estimating. */
  timed: boolean;
}

export function resolveClip(c: ClipEntry, lang: Lang): Clip {
  const kn = lang === 'kn';
  const text = kn ? c.text_kn : c.gloss_en;
  const words = (kn ? c.words : c.words_en) ?? [];
  return {
    id: c.id,
    src: clipUrl(kn ? c.file : c.file_en ?? c.file),
    text,
    gloss: c.gloss_en,
    distractorLine: (kn ? c.distractor_line_kn : c.distractor_line_en) ?? '',
    distractorWords: (kn ? c.distractor_words_kn : c.distractor_words_en) ?? [],
    // Real recordings may ship without timings: spread an estimate now, refined once duration is known.
    words: words.length ? words : spreadEvenly(text, Math.max(2, text.length * 0.09)),
    difficulty: c.difficulty,
    placeholder: c.placeholder !== false,
    timed: words.length > 0,
  };
}

/** Rebuild timings from the real duration once the audio has loaded (for clips without timings). */
export function withDuration(clip: Clip, duration: number): Clip {
  if (clip.timed || !isFinite(duration) || duration <= 0) return clip;
  return { ...clip, words: spreadEvenly(clip.text, duration) };
}

export interface ClipSet {
  demo: Clip;
  match: Clip[];
  tiles: Clip;
  typing: Clip[];
  /** First clip of the real trial batch (the one she actually types). */
  real: Clip;
  /** The whole trial batch of 5 real clips. */
  realBatch: Clip[];
  /** Two short practice clips for the "Almost" refresher. */
  refresher: Clip[];
  all: Clip[];
}

export async function loadManifest(): Promise<ClipEntry[]> {
  const r = await fetch('/clips/manifest.json');
  if (!r.ok) throw new Error(`manifest ${r.status}`);
  return r.json();
}

export function buildClipSet(entries: ClipEntry[], lang: Lang): ClipSet {
  const main = entries.filter((e) => !e.spare);
  const pick = (p: Purpose) => main.filter((e) => e.purpose === p).map((e) => resolveClip(e, lang));
  const typing = pick('typing');
  // medium first, then the unclear one (to exercise "can't hear")
  typing.sort((a, b) => (a.difficulty === 'unclear' ? 1 : 0) - (b.difficulty === 'unclear' ? 1 : 0));
  return {
    demo: pick('demo')[0],
    match: pick('match').slice(0, 3),
    tiles: pick('tiles')[0],
    typing: typing.slice(0, 2),
    real: pick('real')[0],
    realBatch: pick('real').slice(0, 5),
    refresher: pick('refresher').slice(0, 2),
    all: entries.map((e) => resolveClip(e, lang)),
  };
}
