/**
 * Turns her real trial-batch answers into review results.
 * In the real product, people review the clips. Here the phone stands in for them:
 * a clip is accepted only if it matches the correct line exactly (same rule as practice).
 */
import type { Lang } from '../content/prompts';
import { REVIEW_SAMPLES, type Outcome } from '../content/reviewSample';
import type { Clip } from './clips';
import { cer } from './score';

export interface RealAnswer {
  clipId: string;
  /** App language when she typed it (the correct line depends on it). */
  lang: Lang;
  text: string;
  skipped: boolean;
}

export interface ReviewRow {
  clipId: string;
  verdict: 'accepted' | 'needs_work';
  /** What she typed. Only for 'needs_work'. */
  typed?: string;
  skipped?: boolean;
}

export interface Review {
  outcome: Outcome;
  rows: ReviewRow[];
  /** true = built from what she actually typed; false = reviewer-picked sample data. */
  fromAnswers: boolean;
}

/** Pass 4–5, Almost 2–3, Needs practice 0–1. */
export function outcomeFor(accepted: number): Outcome {
  if (accepted >= 4) return 'pass';
  if (accepted >= 2) return 'almost';
  return 'practice';
}

/** Rows from her answers, or null if she hasn't finished a batch in this language. */
export function reviewAnswers(answers: RealAnswer[], batch: Clip[], lang: Lang): ReviewRow[] | null {
  if (batch.length === 0) return null;
  const rows: ReviewRow[] = [];
  for (const clip of batch) {
    const a = answers.find((x) => x.clipId === clip.id);
    if (!a || a.lang !== lang) return null;
    const ok = !a.skipped && cer(a.text, clip.text) === 0;
    rows.push(ok ? { clipId: clip.id, verdict: 'accepted' } : { clipId: clip.id, verdict: 'needs_work', typed: a.text, skipped: a.skipped });
  }
  return rows;
}

/**
 * Her own answers decide the outcome, unless the reviewer picks a sample outcome
 * (or she hasn't typed a batch yet, e.g. the reviewer jumped straight to the results).
 */
export function buildReview(answers: RealAnswer[], batch: Clip[], lang: Lang, override: Outcome | null): Review {
  const real = override ? null : reviewAnswers(answers, batch, lang);
  if (real) {
    const accepted = real.filter((r) => r.verdict === 'accepted').length;
    return { outcome: outcomeFor(accepted), rows: real, fromAnswers: true };
  }
  const outcome = override ?? 'pass';
  return {
    outcome,
    rows: REVIEW_SAMPLES[outcome].map((r) => ({ clipId: r.clipId, verdict: r.verdict, typed: r.typed?.[lang] })),
    fromAnswers: false,
  };
}
