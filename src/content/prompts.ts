/**
 * Voice prompts. Source of truth for both the app and scripts/generate-voice.mjs.
 * Keep this file free of imports and non-erasable TS syntax: Node reads it directly.
 *
 * Kannada is a DRAFT. Manish must check and rewrite it in natural spoken Kannada,
 * then re-run `npm run voice -- --only=prompts --lang=kn --force`.
 */

export type Lang = 'kn' | 'en';

export const PROMPTS = {
  home_1: {
    en: 'You have a new task. Tap Start to begin.',
    kn: 'ನಿಮಗೆ ಒಂದು ಹೊಸ ಕೆಲಸ ಬಂದಿದೆ. ಶುರು ಮಾಡಲು "ಪ್ರಾರಂಭಿಸಿ" ಒತ್ತಿ.',
  },
  intro_1: { en: "Hello! Today you'll learn a new task.", kn: 'ನಮಸ್ಕಾರ! ಇಂದು ನೀವು ಒಂದು ಹೊಸ ಕೆಲಸ ಕಲಿಯುತ್ತೀರಿ.' },
  intro_2: {
    en: "You'll listen to a short recording and write what you hear.",
    kn: 'ನೀವು ಒಂದು ಚಿಕ್ಕ ಧ್ವನಿಯನ್ನು ಕೇಳಿ, ಕೇಳಿದ್ದನ್ನು ಬರೆಯಬೇಕು.',
  },
  intro_3: { en: 'Every task you finish is important.', kn: 'ನೀವು ಮುಗಿಸುವ ಪ್ರತಿ ಕೆಲಸವೂ ಮುಖ್ಯ.' },
  intro_4: { en: "Don't worry about mistakes. We'll help you.", kn: 'ತಪ್ಪಾದರೆ ಚಿಂತೆ ಬೇಡ. ನಾವು ಸಹಾಯ ಮಾಡುತ್ತೇವೆ.' },
  learn_1: {
    en: "This is an example. You don't need to type anything. First listen, then watch how it is written.",
    kn: 'ಇದು ಒಂದು ಉದಾಹರಣೆ. ನೀವು ಏನೂ ಬರೆಯಬೇಕಿಲ್ಲ. ಮೊದಲು ಕೇಳಿ, ನಂತರ ಹೇಗೆ ಬರೆಯುತ್ತಾರೆ ನೋಡಿ.',
  },
  mistakes_intro: {
    en: "Now let's look at some common mistakes. Don't write like this.",
    kn: 'ಈಗ ಕೆಲವು ಸಾಮಾನ್ಯ ತಪ್ಪುಗಳನ್ನು ನೋಡೋಣ. ಹೀಗೆ ಬರೆಯಬೇಡಿ.',
  },
  mistake_1: {
    en: 'Don\'t use short forms like t-m-r-w. Write every word in full.',
    kn: 'ಕೇಳಿದ್ದನ್ನು ಮಾತ್ರ ಬರೆಯಿರಿ. ಕೇಳದ ಪದವನ್ನು ಸೇರಿಸಬೇಡಿ.',
  },
  mistake_2: {
    en: "Don't leave out any word. Write every word you hear.",
    kn: 'ಯಾವ ಪದವನ್ನೂ ಬಿಡಬೇಡಿ. ಕೇಳಿದ ಪ್ರತಿಯೊಂದು ಪದವನ್ನೂ ಬರೆಯಿರಿ.',
  },
  mistake_3: {
    en: 'Check every letter and sign. Even one wrong letter changes the word.',
    kn: 'ಪ್ರತಿ ಅಕ್ಷರ ಮತ್ತು ಚಿಹ್ನೆಯನ್ನು ಗಮನಿಸಿ. ಒಂದು ಅಕ್ಷರ ತಪ್ಪಿದರೂ ಪದ ಬದಲಾಗುತ್ತದೆ.',
  },
  // Keyboard check before the first typing clip (Kannada only)
  kb_check: {
    en: "Before you start typing, let's check your keyboard. Type 'amma' below. Kannada letters or English letters, either is fine.",
    kn: "ಬರೆಯುವ ಮೊದಲು, ನಿಮ್ಮ ಕೀಬೋರ್ಡ್ ನೋಡೋಣ. ಕೆಳಗೆ 'ಅಮ್ಮ' ಎಂದು ಬರೆಯಿರಿ. ಕನ್ನಡ ಅಕ್ಷರದಲ್ಲಾದರೂ ಸರಿ, ಇಂಗ್ಲಿಷ್ ಅಕ್ಷರದಲ್ಲಾದರೂ ಸರಿ.",
  },
  kb_ok: { en: 'Your Kannada keyboard works. Tap Continue.', kn: 'ನಿಮ್ಮ ಕನ್ನಡ ಕೀಬೋರ್ಡ್ ಸರಿಯಾಗಿದೆ. ಮುಂದುವರಿಸಿ ಒತ್ತಿ.' },
  kb_latin: {
    en: "That's okay. You can type in English letters. We'll change it to Kannada for you.",
    kn: 'ಪರವಾಗಿಲ್ಲ. ನೀವು ಇಂಗ್ಲಿಷ್ ಅಕ್ಷರಗಳಲ್ಲಿ ಬರೆಯಬಹುದು. ನಾವು ಅದನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸುತ್ತೇವೆ.',
  },
  match_1: { en: 'Listen, then tap the line that matches.', kn: 'ಕೇಳಿ, ನಂತರ ಸರಿಯಾದ ಸಾಲನ್ನು ಒತ್ತಿ.' },
  tiles_1: { en: 'Tap the words in the order you heard them.', kn: 'ಕೇಳಿದ ಕ್ರಮದಲ್ಲಿ ಪದಗಳನ್ನು ಒತ್ತಿ.' },
  type_1: {
    en: 'Now write it yourself. You can listen as many times as you want.',
    kn: 'ಈಗ ನೀವೇ ಬರೆಯಿರಿ. ಬೇಕಾದಷ್ಟು ಸಲ ಕೇಳಬಹುದು.',
  },
  /** Steps 4–5: she taps, so "you did it well". */
  correct: { en: "That's right! Well done.", kn: 'ಸರಿಯಾಗಿದೆ! ಚೆನ್ನಾಗಿ ಮಾಡಿದ್ದೀರಿ.' },
  /** Typing (Step 6, refresher): "you wrote it well". */
  correct_typed: { en: "That's right! You wrote it well.", kn: 'ಸರಿಯಾಗಿದೆ! ಚೆನ್ನಾಗಿ ಬರೆದಿದ್ದೀರಿ.' },
  almost: { en: 'Almost! Listen to the marked word once more.', kn: 'ಬಹುತೇಕ ಸರಿ! ಗುರುತು ಮಾಡಿದ ಪದವನ್ನು ಇನ್ನೊಮ್ಮೆ ಕೇಳಿ.' },
  retry: { en: 'Listen once more and try again.', kn: 'ಇನ್ನೊಮ್ಮೆ ಕೇಳಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' },
  show_answer: { en: "That's okay. Here is the correct answer.", kn: 'ಪರವಾಗಿಲ್ಲ. ಸರಿಯಾದ ಉತ್ತರ ಇಲ್ಲಿದೆ.' },
  controls_replay: { en: 'To hear it again, tap Replay.', kn: 'ಮತ್ತೆ ಕೇಳಲು, "ಮತ್ತೆ ಕೇಳಿ" ಒತ್ತಿ.' },
  controls_slow: {
    en: "If it's too fast, tap Slow. It will play slowly.",
    kn: 'ತುಂಬಾ ವೇಗವಾಗಿದ್ದರೆ, "ನಿಧಾನ" ಒತ್ತಿ. ಅದು ನಿಧಾನವಾಗಿ ಕೇಳಿಸುತ್ತದೆ.',
  },
  controls_canthear: {
    en: "If the sound is not clear, tap Can't hear. We'll help you.",
    kn: 'ಧ್ವನಿ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲದಿದ್ದರೆ, "ಕೇಳಿಸುತ್ತಿಲ್ಲ" ಒತ್ತಿ. ನಾವು ಸಹಾಯ ಮಾಡುತ್ತೇವೆ.',
  },
  cant_hear_1: {
    en: "Let's try again. Turn up your phone's volume, or use earphones. I'll play it slowly.",
    kn: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸೋಣ. ಫೋನಿನ ಧ್ವನಿ ಹೆಚ್ಚಿಸಿ, ಅಥವಾ ಇಯರ್‌ಫೋನ್ ಬಳಸಿ. ನಿಧಾನವಾಗಿ ಕೇಳಿಸುತ್ತೇನೆ.',
  },
  cant_hear_choice: {
    en: 'Still hard to hear? You can listen once more, or skip this one. Skipping is okay.',
    kn: 'ಇನ್ನೂ ಕೇಳಿಸುತ್ತಿಲ್ಲವೇ? ಮತ್ತೊಮ್ಮೆ ಕೇಳಬಹುದು, ಅಥವಾ ಇದನ್ನು ಬಿಡಬಹುದು. ಬಿಡುವುದು ತಪ್ಪಲ್ಲ.',
  },
  cant_hear_2: {
    en: "Okay, we've skipped this one. Let's go to the next.",
    kn: 'ಸರಿ, ಇದನ್ನು ಬಿಟ್ಟಿದ್ದೇವೆ. ಮುಂದಿನದಕ್ಕೆ ಹೋಗೋಣ.',
  },
  real_1: {
    en: 'Training done! Now the real work. No hints from here, and your clips will be checked.',
    kn: 'ತರಬೇತಿ ಮುಗಿಯಿತು! ಈಗ ನಿಜವಾದ ಕೆಲಸ. ಇಲ್ಲಿಂದ ಸುಳಿವುಗಳಿಲ್ಲ, ನಿಮ್ಮ ಧ್ವನಿಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ.',
  },
  done: { en: 'Congratulations! You finished your first task.', kn: 'ಅಭಿನಂದನೆಗಳು! ನೀವು ಮೊದಲ ಕೆಲಸ ಮುಗಿಸಿದಿರಿ.' },
  checking_1: {
    en: 'Well done! Your work is being checked. You will get the results by tomorrow.',
    kn: 'ಶಾಭಾಷ್! ನಿಮ್ಮ ಕೆಲಸವನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ. ನಾಳೆಯೊಳಗೆ ಫಲಿತಾಂಶ ಸಿಗುತ್ತದೆ.',
  },
  home_resume: {
    en: 'Welcome back! Tap Continue to pick up where you left off.',
    kn: 'ಮತ್ತೆ ಸ್ವಾಗತ! ನಿಲ್ಲಿಸಿದ ಕಡೆಯಿಂದ ಮುಂದುವರಿಸಲು "ಮುಂದುವರಿಸಿ" ಒತ್ತಿ.',
  },
  home_checking: {
    en: 'Your work is being checked. You will get the results by tomorrow.',
    kn: 'ನಿಮ್ಮ ಕೆಲಸವನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ. ನಾಳೆಯೊಳಗೆ ಫಲಿತಾಂಶ ಸಿಗುತ್ತದೆ.',
  },
  home_2: {
    en: 'Your work was checked. Tap to see your results.',
    kn: 'ನಿಮ್ಮ ಕೆಲಸ ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಫಲಿತಾಂಶ ನೋಡಲು ಒತ್ತಿ.',
  },
  review_pass: {
    en: 'Great news! Your trial clips were accepted.',
    kn: 'ಒಳ್ಳೆಯ ಸುದ್ದಿ! ನಿಮ್ಮ ಪ್ರಯೋಗದ ಧ್ವನಿಗಳು ಸ್ವೀಕರಿಸಲಾಗಿದೆ.',
  },
  review_almost: {
    en: 'You are close! Some of your clips need a small fix. Let me show you.',
    kn: 'ನೀವು ಹತ್ತಿರದಲ್ಲಿದ್ದೀರಿ! ಕೆಲವು ಧ್ವನಿಗಳಿಗೆ ಸಣ್ಣ ತಿದ್ದುಪಡಿ ಬೇಕು. ತೋರಿಸುತ್ತೇನೆ.',
  },
  review_practice: {
    en: "Let's practise a bit more. Everyone learns at their own pace. Your coordinator will call you to help.",
    kn: 'ಇನ್ನೂ ಸ್ವಲ್ಪ ಅಭ್ಯಾಸ ಮಾಡೋಣ. ಪ್ರತಿಯೊಬ್ಬರೂ ತಮ್ಮದೇ ವೇಗದಲ್ಲಿ ಕಲಿಯುತ್ತಾರೆ. ಸಹಾಯಕ್ಕಾಗಿ ನಿಮ್ಮ ಸಂಯೋಜಕರು ನಿಮಗೆ ಕರೆ ಮಾಡುತ್ತಾರೆ.',
  },
  certificate_1: {
    en: 'Congratulations! Your certificate is ready. You can now do transcription tasks.',
    kn: 'ಅಭಿನಂದನೆಗಳು! ನಿಮ್ಮ ಪ್ರಮಾಣಪತ್ರ ಸಿದ್ಧವಾಗಿದೆ. ಈಗ ನೀವು ಕೇಳಿ ಬರೆಯುವ ಕೆಲಸಗಳನ್ನು ಮಾಡಬಹುದು.',
  },
  refresher_1: {
    en: "Let's practise this with two short clips.",
    kn: 'ಎರಡು ಚಿಕ್ಕ ಧ್ವನಿಗಳೊಂದಿಗೆ ಇದನ್ನು ಅಭ್ಯಾಸ ಮಾಡೋಣ.',
  },
  second_trial_1: {
    en: 'Well done! You are ready for a second trial batch of five clips.',
    kn: 'ಶಾಭಾಷ್! ಐದು ಧ್ವನಿಗಳ ಎರಡನೇ ಪ್ರಯೋಗಕ್ಕೆ ನೀವು ಸಿದ್ಧರಿದ್ದೀರಿ.',
  },
  tip_wrong_script: {
    en: 'A small tip: write in the same letters as the clip. Change your keyboard if you need to.',
    kn: "ಒಂದು ಸಣ್ಣ ಸಲಹೆ: ಉತ್ತರ ಕನ್ನಡ ಅಕ್ಷರಗಳಲ್ಲೇ ಇರಬೇಕು. ಇಂಗ್ಲಿಷ್ ಅಕ್ಷರಗಳಲ್ಲಿ ಬರೆಯುವುದಾದರೆ, 'abc → ಕನ್ನಡ' ಆಯ್ಕೆ ಮಾಡಿ.",
  },
  tip_vowel_sign: {
    en: 'A small tip: look at the sign at the end of each word. One missing sign changes the word.',
    kn: 'ಒಂದು ಸಣ್ಣ ಸಲಹೆ: ಪದದ ಕೊನೆಯ ಸ್ವರ ಚಿಹ್ನೆಯನ್ನು ಗಮನಿಸಿ. ಒಂದು ಚಿಹ್ನೆ ಬಿಟ್ಟರೆ ಪದವೇ ಬದಲಾಗುತ್ತದೆ.',
  },
  tip_missing_word: {
    en: 'A small tip: small words are easy to miss. Play the clip once more and count the words.',
    kn: 'ಒಂದು ಸಣ್ಣ ಸಲಹೆ: ಚಿಕ್ಕ ಪದಗಳು ಸುಲಭವಾಗಿ ತಪ್ಪಿಹೋಗುತ್ತವೆ. ಇನ್ನೊಮ್ಮೆ ಕೇಳಿ, ಪದಗಳನ್ನು ಎಣಿಸಿ.',
  },
  tip_spelling: {
    en: 'A small tip: listen to a hard word slowly, and write it the way you hear it.',
    kn: 'ಒಂದು ಸಣ್ಣ ಸಲಹೆ: ಕಷ್ಟದ ಪದವನ್ನು ನಿಧಾನವಾಗಿ ಕೇಳಿ, ಕೇಳಿದಂತೆ ಬರೆಯಿರಿ.',
  },
  tip_extra_word: {
    en: 'A small tip: write only what you hear. If you are not sure about a word, listen again.',
    kn: 'ಒಂದು ಸಣ್ಣ ಸಲಹೆ: ಕೇಳಿದ್ದನ್ನು ಮಾತ್ರ ಬರೆಯಿರಿ. ಒಂದು ಪದದ ಬಗ್ಗೆ ಅನುಮಾನವಿದ್ದರೆ, ಮತ್ತೆ ಕೇಳಿ.',
  },
} as const;

export type PromptKey = keyof typeof PROMPTS;

/**
 * English subtitles under Kannada audio, for lines where the English-mode line is deliberately different
 * (the English lesson is about English mistakes). Everywhere else the subtitle is the English line itself.
 */
const KN_SUBTITLES: Partial<Record<PromptKey, string>> = {
  mistake_1: "Write only what you hear. Don't add a word you didn't hear.",
  tip_wrong_script: "A small tip: your answer must be in Kannada letters. If you type in English letters, choose 'abc → Kannada'.",
};

/** The English subtitle shown under a prompt in Kannada mode. */
export function subtitleFor(k: PromptKey): string {
  return KN_SUBTITLES[k] ?? PROMPTS[k].en;
}

export const INTRO_KEYS: PromptKey[] = ['intro_1', 'intro_2', 'intro_3', 'intro_4'];
