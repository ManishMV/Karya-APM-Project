/** Reviewer panel copy (English only, outside the worker's view). First person, Manish's voice. */

export interface ReviewerNote {
  title: string;
  sees: string;
  hears: string;
  why: string;
  logs: string[];
}

export const REVIEWER_NOTES: ReviewerNote[] = [
  {
    title: 'Home: a new task appears',
    sees: 'Her dashboard. A finished profile task, and one highlighted "Transcription · Learn" card with a big Start button.',
    hears: '"You have a new task. Tap Start to begin." This plays after her first tap, because browsers block autoplay.',
    why: "This starts where her real first task would: on her home screen, right after a coordinator assigns her a transcription project. She picked her language at install, so everything stays in that one language. Mixing languages doubles the reading load for someone new to smartphones.",
    logs: ['session_started', 'step_started', 'audio_played'],
  },
  {
    title: 'Voice intro',
    sees: 'A friendly guide with a speech bubble. Each word lights up as it is spoken.',
    hears: 'Four short lines: what the task is, that every finished task counts, and that mistakes are fine. I kept pay out of it on purpose, since I don\'t know Karya\'s pay scheme.',
    why: 'Voice carries the meaning and the text follows along, so she can understand it by listening alone. The highlighting quietly links spoken words to written ones, which is the skill she is about to learn.',
    logs: ['audio_played', 'audio_replayed (Hear again)', 'step_completed'],
  },
  {
    title: 'Watch and learn',
    sees: `A sheet marked "Example · just watch" (dashed border, no text box, no keyboard). It stays empty while the demo clip plays, then the line is written out letter by letter. Then the guide introduces the audio bar: Replay, Slow and Can't hear each light up while she names them.`,
    hears: `"This is an example. You don't need to type anything. First listen, then watch how it is written." Then the clip, then three short lines, one per button.`,
    why: `Before asking her to do anything, I show the whole task once, in the real order: hear the whole clip first, then write. A worked example beats any written instruction. It is marked three ways as "not your turn" (label, no input, the guide saying so), so she doesn't look for a keyboard. The same three buttons sit in the same spot on every step after this, so she learns them here, once, before she has to type.`,
    logs: ['audio_played (prompt + clip)', 'audio_replayed', 'slow_toggled', 'cant_hear_pressed'],
  },
  {
    title: 'Watch out for these',
    sees: `The Step 2 sentence again, written correctly in a green card on top. Below it, three common mistakes, one at a time, in a dashed red card marked "Not like this": Kannada typed in English letters ("Kanglish"), a missing word, and one wrong letter (ಬೆಳಿಗೆ for ಬೆಳಿಗ್ಗೆ). In English: texting short forms, a missing word, a misspelling.`,
    hears: `"Now let's look at some common mistakes. Don't write like this." Then one short rule per card, e.g. "Don't leave out any word. Write every word you hear."`,
    why: `One wrong example could suggest it's the only thing to avoid, so I show the three most common ones. The correct line stays on top and is the biggest thing on screen, so the right version is what sticks. These are the same mistake types the app marks in typing practice and picks the review tip from, so she meets each one three times: here, in her own practice, and in her review. Next only works after each rule has been heard, and Continue unlocks after all three.`,
    logs: ['mistake_card_seen (card, kind)', 'audio_played'],
  },
  {
    title: 'Pick the match',
    sees: `The audio bar (Replay, Slow, Can't hear) and two written lines. One matches the clip and one is a close distractor. Three rounds. Once she turns Slow on, it stays on for the next rounds.`,
    hears: 'The clip, then "That\'s right!" or "Listen once more and try again." A wrong pick replays the clip.',
    why: "No typing yet. Picking between two lines teaches what 'transcribe' means and gives quick wins before the hard part. Unlimited tries, with a gentle shake and no red X.",
    logs: ['match_attempt (round, correct, attempt #)', 'audio_replayed', 'slow_toggled', 'cant_hear_pressed'],
  },
  {
    title: 'Build with word tiles',
    sees: "The audio bar (Replay, Slow, Can't hear), then the clip's words plus 2 distractors as shuffled tiles. She taps them in order to build the line.",
    hears: '"Tap the words in the order you heard them." Then "Almost!" with the first wrong tile marked, or "That\'s right!"',
    why: `Word tiles bridge listening and typing. She learns the structure of the task before she has to use a keyboard. In Steps 2–5, "Can't hear" suggests turning the volume up or using earphones and replays slowly. There is no skip, because there is nothing to skip in practice.`,
    logs: ['tiles_check (correct, first wrong index)', 'slow_toggled', 'cant_hear_pressed'],
  },
  {
    title: 'Guided typing',
    sees: 'The same audio bar and a large text box. "Almost" underlines the exact wrong words, and she can tap one to hear just that word. Only an exact match is "Great": even one missing or wrong letter is "Almost", so she fixes it before moving on.',
    hears: `Feedback by voice. "Can't hear", 1st press: "Turn up your phone's volume, or use earphones" and a slower replay, with a tip card. 2nd press: "Still hard to hear?" with two buttons, Listen slowly or Skip this clip. It never skips on its own.`,
    why: "Typing in her own script may be brand new. Replay and slow-down are always there, and 'can't hear' is never treated as a failure. Most 'can't hear' moments are a quiet phone or a noisy room, so the first answer is a fix, not a skip. Skipping is her choice, and it's said plainly that it's okay. On real work a skip is useful data too: it flags clips with bad audio. After 3 wrong tries she sees the answer, because getting stuck teaches nothing.",
    logs: ['typing_check (CER, band, try #, slips)', 'slow_toggled', 'cant_hear_pressed', 'cant_hear_choice (listen_slowly / skip)', 'clip_skipped', 'answer_shown'],
  },
  {
    title: 'Real work: trial batch of 5',
    sees: `Straight from practice into "Real clip 1 of 5", tagged "Real task · reviewed later". No Check, no marks, no answer: one Submit. She types all five, "Real clip 1 of 5" to "5 of 5", and her place is saved after each one. Then "Your work is being checked. Results by tomorrow." and a note that she can take more work once results are in. No amount, no right or wrong.`,
    hears: `"Training done! Now the real work. No hints from here, and your clips will be checked." After the batch: "Well done! Your work is being checked. You will get the results by tomorrow."`,
    why: `Three ideas I'm testing here. Batch of 5: one clip is too noisy to judge someone, and ten is a long time to keep making the same mistake unseen, so five is enough signal, early. Pause until reviewed: she doesn't take more real work until this batch is checked, so a misunderstanding can't repeat across fifty clips. Help stops here: practice (steps 1–6) uses gold clips with known answers, so feedback can be instant. Real work has no answer key on the phone, so it goes to review and comes back later. Behind the scenes, clip 1 is still a gold clip, so first-clip accuracy is measured silently.`,
    logs: ['real_clip_submitted (CER, band)', 'trial_batch_submitted (clips)'],
  },
  {
    title: 'Next day: results are ready',
    sees: `The same home screen the next morning: a red dot on the bell and a top card, "Your work was checked · See results". Below it, yesterday's trial batch, "5/5 sent for checking".`,
    hears: `"Your work was checked. Tap to see your results." (after her first tap)`,
    why: `Results arrive where she already looks, her home screen, not in a separate inbox. Progress is saved on the phone, so the home card always shows where she is: mid-training ("Continue · step X of 6", resumes with a one-line recap), training done ("Start real work · 0 of 5"), mid-batch, being checked (no button, because work is paused), or results ready. To see it, tap Home in the step selector, or reload the page: the app always reopens on her home screen.`,
    logs: ['app_resumed (card, to)'],
  },
  {
    title: 'Review results and what happens next',
    sees: `Her 5 trial clips: accepted ones ticked, the ones that need work opened to show what she wrote (slip underlined, tap to hear) next to the correct line. Then one of three paths, picked with the "Review outcome" switch above. Pass (4–5 of 5): "Certificate unlocked", a Download worker certificate button, and full access to transcription projects. Almost (2–3 of 5): her most common mistake named and explained, a 2-clip refresher on it with full help, then a second trial batch of 5. Needs practice (0–1 of 5): "Let's practise a bit more", back to guided practice, and her coordinator will call her.`,
    hears: `Pass: "Great news! Four of your five clips were accepted…" then one tip. Almost: "You are close! Three of your five clips were accepted. Two have the same small mistake…" then the tip for that mistake. Needs practice: "Let's practise a bit more. Everyone learns at their own pace. Your coordinator will call you to help."`,
    why: `Results come back as learning, not a grade. The word "failed" never appears, and nothing suggests she loses work she's already done ("Work you've already done still counts"). The targeted refresher is the third idea I'm testing: if most misses are one kind of mistake, two clips aimed at that mistake should fix it faster than redoing all of training. The tip and the refresher are chosen by code that sorts each wrong word into wrong script (Kanglish), vowel sign, missing word, extra word or spelling. After 2 unsuccessful trial batches, her coordinator decides the next step: a person, not the app. The verdicts here are sample data.`,
    logs: ['results_opened (outcome, accepted, needs_work, tip)', 'certificate_downloaded', 'refresher_completed', 'second_trial_offered', 'practice_again'],
  },
];

/** Steps in the worker's progress bar (1–7: training and the real batch). The next day sits outside it. */
export const STEP_COUNT = 7;
/** Steps the reviewer can jump to (1–9; 0 is the home screen). */
export const REVIEWER_STEP_COUNT = REVIEWER_NOTES.length - 1;

export type Mode = 'practice' | 'real' | 'review';
export const MODES: { key: Mode; short: string; steps: number[]; text: string }[] = [
  {
    key: 'practice',
    short: 'Practice',
    steps: [1, 2, 3, 4, 5, 6],
    text: 'Gold clips with known answers, so feedback is instant: marks, replays, the answer after 3 tries.',
  },
  {
    key: 'real',
    short: 'Real',
    steps: [7],
    text: 'A trial batch of 5 clips. No help and no right/wrong on the phone. Work pauses until the batch is checked.',
  },
  {
    key: 'review',
    short: 'Review',
    steps: [8, 9],
    text: 'Next day, results come back to her as learning: pass → certificate; almost → targeted refresher and a second batch; needs practice → guided practice and a coordinator call.',
  },
];
export function modeOf(step: number): Mode | null {
  return MODES.find((m) => m.steps.includes(step))?.key ?? null;
}
