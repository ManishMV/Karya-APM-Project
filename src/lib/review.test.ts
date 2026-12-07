import { describe, expect, it } from 'vitest';
import { buildReview, outcomeFor, reviewAnswers, type RealAnswer } from './review';
import type { Clip } from './clips';

const clip = (id: string, text: string) => ({ id, text }) as unknown as Clip;
const BATCH = [clip('a', 'ನಾಳೆ ಮಳೆ'), clip('b', 'ಹಾಲು ಬಿಸಿ'), clip('c', 'ಬಸ್ ಬರುತ್ತದೆ'), clip('d', 'ಅಮ್ಮ ಮನೆ'), clip('e', 'ಊರು ಹಬ್ಬ')];
const ans = (texts: string[], skipped: number[] = []): RealAnswer[] =>
  BATCH.map((c, i) => ({ clipId: c.id, lang: 'kn', text: texts[i], skipped: skipped.includes(i) }));

describe('outcomeFor', () => {
  it('maps accepted counts to the three paths', () => {
    expect([5, 4, 3, 2, 1, 0].map(outcomeFor)).toEqual(['pass', 'pass', 'almost', 'almost', 'practice', 'practice']);
  });
});

describe('reviewAnswers', () => {
  it('accepts only exact matches; a dropped vowel sign needs work', () => {
    const rows = reviewAnswers(ans(['ನಾಳೆ ಮಳೆ', 'ಹಾಲು ಬಿಸಿ', 'ಬಸ್ ಬರುತ್ತದ', 'ಅಮ್ಮ ಮನೆ', 'ಊರು ಹಬ್ಬ']), BATCH, 'kn')!;
    expect(rows.map((r) => r.verdict)).toEqual(['accepted', 'accepted', 'needs_work', 'accepted', 'accepted']);
    expect(rows[2].typed).toBe('ಬಸ್ ಬರುತ್ತದ');
  });

  it('a skipped clip needs work', () => {
    const rows = reviewAnswers(ans(['ನಾಳೆ ಮಳೆ', '', 'ಬಸ್ ಬರುತ್ತದೆ', 'ಅಮ್ಮ ಮನೆ', 'ಊರು ಹಬ್ಬ'], [1]), BATCH, 'kn')!;
    expect(rows[1]).toMatchObject({ verdict: 'needs_work', skipped: true });
  });

  it('returns null for an unfinished batch or another language', () => {
    expect(reviewAnswers(ans(['x', 'x', 'x', 'x', 'x']).slice(0, 4), BATCH, 'kn')).toBeNull();
    expect(reviewAnswers(ans(['x', 'x', 'x', 'x', 'x']), BATCH, 'en')).toBeNull();
  });
});

describe('buildReview', () => {
  it('uses her answers unless a sample is picked', () => {
    const a = ans(['x', 'x', 'ಬಸ್ ಬರುತ್ತದೆ', 'x', 'x']);
    expect(buildReview(a, BATCH, 'kn', null)).toMatchObject({ outcome: 'practice', fromAnswers: true });
    expect(buildReview(a, BATCH, 'kn', 'pass')).toMatchObject({ outcome: 'pass', fromAnswers: false });
    expect(buildReview([], BATCH, 'kn', null)).toMatchObject({ outcome: 'pass', fromAnswers: false });
  });
});
