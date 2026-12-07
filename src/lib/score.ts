/**
 * Transcription scoring. Runs fully in the browser, no API.
 *
 * CER = Levenshtein(graphemes(answer), graphemes(gold)) / graphemes(gold).length
 * Graphemes (not code points) so a Kannada letter with its vowel sign counts as one unit.
 */

export type Band = 'great' | 'almost' | 'retry';

/** Only an exact match (after spacing/punctuation/case clean-up) is "great". Any slip, even one letter, must be fixed. */
export const GREAT_MAX = 0;
export const ALMOST_MAX = 0.35;

// Latin + Indic + common typographic punctuation. Danda (।) and double danda (॥) included.
const PUNCT = /[.,?!।॥;:"'“”‘’()[\]{}…\-–—_/\\|*~`]/g;

export function normalize(input: string): string {
  return (input ?? '')
    .normalize('NFC')
    .replace(PUNCT, ' ')
    .replace(/[​﻿]/g, '') // drop zero-width space / BOM; keep ZWJ/ZWNJ, which matter in Kannada
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase(); // no-op for Kannada, makes English clips case-insensitive
}

type Segmenter = { segment(s: string): Iterable<{ segment: string }> };

let segmenter: Segmenter | null | undefined;
function getSegmenter(): Segmenter | null {
  if (segmenter !== undefined) return segmenter;
  try {
    const S = (Intl as unknown as { Segmenter?: new (l: string, o: object) => Segmenter }).Segmenter;
    segmenter = S ? new S('kn', { granularity: 'grapheme' }) : null;
  } catch {
    segmenter = null;
  }
  return segmenter;
}

export function graphemes(s: string): string[] {
  const seg = getSegmenter();
  if (seg) return Array.from(seg.segment(s), (x) => x.segment);
  return Array.from(s);
}

export function levenshtein<T>(a: readonly T[], b: readonly T[]): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  let curr = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[b.length];
}

export function cer(answer: string, gold: string): number {
  const g = graphemes(normalize(gold));
  const a = graphemes(normalize(answer));
  if (g.length === 0) return a.length === 0 ? 0 : 1;
  return levenshtein(a, g) / g.length;
}

export function band(c: number): Band {
  if (c <= GREAT_MAX) return 'great';
  if (c <= ALMOST_MAX) return 'almost';
  return 'retry';
}

export type WordStatus = 'ok' | 'wrong' | 'extra' | 'missing';
export interface WordToken {
  /** The word as she typed it (or the gold word, for 'missing'). */
  text: string;
  status: WordStatus;
  /** Index of the aligned gold word (for playing that word's audio). null for 'extra'. */
  goldIndex: number | null;
}

/**
 * Word-level alignment (Levenshtein backtrace over words).
 * Tokens come out in reading order: her words, with gold words she left out
 * inserted as 'missing' where they belong.
 */
export function wordDiff(answer: string, gold: string): WordToken[] {
  const a = normalize(answer).split(' ').filter(Boolean);
  const g = normalize(gold).split(' ').filter(Boolean);
  const n = a.length;
  const m = g.length;
  const d: number[][] = Array.from({ length: n + 1 }, (_, i) =>
    Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === g[j - 1] ? 0 : 1));

  const out: WordToken[] = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === g[j - 1] ? 0 : 1)) {
      out.push({ text: a[i - 1], status: a[i - 1] === g[j - 1] ? 'ok' : 'wrong', goldIndex: j - 1 });
      i--;
      j--;
    } else if (j > 0 && d[i][j] === d[i][j - 1] + 1) {
      out.push({ text: g[j - 1], status: 'missing', goldIndex: j - 1 });
      j--;
    } else {
      out.push({ text: a[i - 1], status: 'extra', goldIndex: null });
      i--;
    }
  }
  return out.reverse();
}

export interface ScoreResult {
  cer: number;
  band: Band;
  words: WordToken[];
}

export function score(answer: string, gold: string): ScoreResult {
  const c = cer(answer, gold);
  return { cer: c, band: band(c), words: wordDiff(answer, gold) };
}

/** Index of the first placed tile that is wrong, or -1 if all placed tiles are right and complete. */
export function firstWrongTile(placed: readonly string[], gold: readonly string[]): number {
  for (let k = 0; k < Math.max(placed.length, gold.length); k++) {
    if (placed[k] !== gold[k]) return k;
  }
  return -1;
}

/* ── Mistake classification (for the next-day review tip) ─────────────────── */

export type MistakeKind = 'wrong_script' | 'vowel_sign' | 'missing_word' | 'extra_word' | 'spelling';

/** Kannada dependent vowel signs, virama, anusvara, visarga. */
const KN_SIGNS = /[ಂಃಾ-್ೕೖ]/g;

const KANNADA = /[\u0C80-\u0CFF]/;
const LATIN = /[A-Za-z]/;

/** Kannada heard, but typed in English letters ("Kanglish"). */
function wrongScript(typed: string, gold: string): boolean {
  return KANNADA.test(gold) && LATIN.test(typed) && !KANNADA.test(typed);
}

/** Strip Kannada vowel signs so "ಆಗಿದ" and "ಆಗಿದೆ" compare equal. */
function stripSigns(word: string): string {
  return normalize(word).replace(KN_SIGNS, '');
}

/**
 * One label per wrong word in an answer:
 * - wrong_script when a Kannada word was typed in English letters
 * - missing_word / extra_word from the word alignment
 * - vowel_sign when the word matches gold once vowel signs are removed (Kannada)
 * - spelling otherwise
 */
export function classifyMistakes(answer: string, gold: string): MistakeKind[] {
  const goldWords = normalize(gold).split(' ').filter(Boolean);
  const out: MistakeKind[] = [];
  for (const w of wordDiff(answer, gold)) {
    if (w.status === 'missing') out.push('missing_word');
    else if (w.status === 'extra') out.push('extra_word');
    else if (w.status === 'wrong') {
      const g = w.goldIndex === null ? "" : goldWords[w.goldIndex];
      if (wrongScript(w.text, g)) {
        out.push('wrong_script');
        continue;
      }
      const a = stripSigns(w.text);
      out.push(a !== '' && a === stripSigns(g) && w.text !== g ? 'vowel_sign' : 'spelling');
    }
  }
  return out;
}

/** The most frequent mistake across several answers. Ties go to the earlier kind in TIP_ORDER. */
const TIP_ORDER: MistakeKind[] = ['wrong_script', 'vowel_sign', 'missing_word', 'spelling', 'extra_word'];

export function mostCommonMistake(items: { answer: string; gold: string }[]): MistakeKind | null {
  const counts = new Map<MistakeKind, number>();
  for (const { answer, gold } of items) {
    for (const k of classifyMistakes(answer, gold)) counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  let best: MistakeKind | null = null;
  for (const k of TIP_ORDER) {
    const n = counts.get(k) ?? 0;
    if (n > 0 && (best === null || n > (counts.get(best) ?? 0))) best = k;
  }
  return best;
}
