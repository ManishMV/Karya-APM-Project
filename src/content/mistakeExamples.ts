/**
 * Step 3, "Watch out for these": three common mistakes, each shown on the Step 2 demo sentence.
 * The kinds match the classifier in lib/score.ts, so the same mistakes come back
 * as marks in typing practice and as the tip on the review screen.
 *
 * Tied to the demo clip (c01). If the demo sentence changes, update `gold` and the `wrong` lines here.
 * Kannada is a DRAFT: Manish must check it.
 */
import type { Lang, PromptKey } from './prompts';
import type { StringKey } from './strings';

export interface MistakeExample {
  /** Classifier kind this card teaches (for logging and the reviewer). */
  kind: 'wrong_script' | 'short_form' | 'missing_word' | 'spelling';
  /** Short name shown on the card. */
  label: StringKey;
  /** The line written the wrong way. */
  wrong: string;
  /** What the guide says for this card. */
  say: PromptKey;
  /** Mark the whole line (script mistakes) instead of word by word. */
  wholeLine?: boolean;
}

export const MISTAKE_GOLD: Record<Lang, string> = {
  kn: 'ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಮಳೆ ಬರಬಹುದು',
  en: 'It might rain tomorrow morning',
};

export const MISTAKES: Record<Lang, MistakeExample[]> = {
  kn: [
    { kind: 'wrong_script', label: 'mistakeScript', wrong: 'naale beligge male barabahudu', say: 'mistake_1', wholeLine: true },
    { kind: 'missing_word', label: 'mistakeMissing', wrong: 'ನಾಳೆ ಮಳೆ ಬರಬಹುದು', say: 'mistake_2' },
    { kind: 'spelling', label: 'mistakeLetter', wrong: 'ನಾಳೆ ಬೆಳಿಗೆ ಮಳೆ ಬರಬಹುದು', say: 'mistake_3' },
  ],
  en: [
    // English has no "wrong script" problem; the closest common habit is texting short forms.
    { kind: 'short_form', label: 'mistakeScript', wrong: 'It mite rain tmrw morning', say: 'mistake_1' },
    { kind: 'missing_word', label: 'mistakeMissing', wrong: 'It might rain morning', say: 'mistake_2' },
    { kind: 'spelling', label: 'mistakeLetter', wrong: 'It might rain tomorow morning', say: 'mistake_3' },
  ],
};
