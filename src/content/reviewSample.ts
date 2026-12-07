/**
 * SAMPLE review results for her trial batch of 5 real clips (c08–c12).
 * In the real product these come from reviewers. Here a reviewer-only switch picks one of three outcomes.
 * The tip and the "most common mistake" are not hard-coded: they're picked by `mostCommonMistake`
 * from what she (supposedly) typed in the clips that need work.
 */
import type { Lang } from './prompts';

export type Outcome = 'pass' | 'almost' | 'practice';

export const OUTCOMES: { key: Outcome; label: string; range: string }[] = [
  { key: 'pass', label: 'Pass', range: '4–5 of 5 accepted' },
  { key: 'almost', label: 'Almost', range: '2–3 of 5 accepted' },
  { key: 'practice', label: 'Needs practice', range: '0–1 of 5 accepted' },
];

export interface ReviewedClip {
  clipId: string;
  verdict: 'accepted' | 'needs_work';
  /** What she typed, per language. Only for 'needs_work' (accepted ones matched gold). */
  typed?: Record<Lang, string>;
}

// The same slips reused across outcomes, so the sample stays believable.
const C10 = { kn: 'ದಯವಿಟ್ಟು ಬಾಗಿಲು ಮುಚ್ಚ', en: 'Please close door' }; // final vowel sign / "the" left out
const C12 = { kn: 'ಅಂಗಡಿ ಸಂಜೆ ಆರು ಗಂಟೆಗೆ ಮುಚ್ಚುತ್ತದ', en: 'The shop closes at six in evening' };

export const REVIEW_SAMPLES: Record<Outcome, ReviewedClip[]> = {
  pass: [
    { clipId: 'c08', verdict: 'accepted' },
    { clipId: 'c09', verdict: 'accepted' },
    { clipId: 'c10', verdict: 'needs_work', typed: C10 },
    { clipId: 'c11', verdict: 'accepted' },
    { clipId: 'c12', verdict: 'accepted' },
  ],
  almost: [
    { clipId: 'c08', verdict: 'accepted' },
    { clipId: 'c09', verdict: 'accepted' },
    { clipId: 'c10', verdict: 'needs_work', typed: C10 },
    { clipId: 'c11', verdict: 'accepted' },
    { clipId: 'c12', verdict: 'needs_work', typed: C12 },
  ],
  practice: [
    { clipId: 'c08', verdict: 'accepted' },
    { clipId: 'c09', verdict: 'needs_work', typed: { kn: 'ivattu oorinalli habba ide', en: 'There festival in village today' } },
    { clipId: 'c10', verdict: 'needs_work', typed: C10 },
    { clipId: 'c11', verdict: 'needs_work', typed: { kn: 'ಮಕ್ಕಳು ಹೋಗುತ್ತಿದ್ದಾರೆ', en: 'The children going to school' } },
    { clipId: 'c12', verdict: 'needs_work', typed: { kn: 'ಅಂಗಡಿ ಆರು ಗಂಟೆಗೆ ಮುಚ್ಚುತದೆ', en: 'The shop close at six' } },
  ],
};
