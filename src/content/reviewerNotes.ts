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
    title: 'Home: a new task shows up',
    sees: 'Her home screen. A finished profile task, and a highlighted "Transcription · Learn" card with a big Start button.',
    hears: '"You have a new task. Tap Start to begin." It plays after her first tap, since browsers don\'t play sound until you tap.',
    why: "Her real first task would start here, on her home screen, after a coordinator gives her a transcription project. She chose her language when she installed the app, so everything stays in that language. Switching between two languages means twice the reading for someone new to phones.",
    logs: ['session_started', 'step_started', 'audio_played'],
  },
  {
    title: 'Voice intro',
    sees: 'A guide with a speech bubble. Each word lights up as it is spoken.',
    hears: 'Four short lines: what the task is, that every finished task counts, and that mistakes are okay. I left pay out on purpose, because I don\'t know how Karya pays.',
    why: 'She can follow it just by listening, and the text is there to read along. Lighting up each word as it\'s spoken also connects the sound to the written word, which is exactly what she is about to learn.',
    logs: ['audio_played', 'audio_replayed (Hear again)', 'step_completed'],
  },
  {
    title: 'Watch and learn',
    sees: `A card marked "Example · just watch", with a dashed border and no text box or keyboard. It stays empty while the demo clip plays, then the line is written out letter by letter. After that the guide goes through the audio bar, and Replay, Slow and Can't hear each light up as she names them.`,
    hears: `"This is an example. You don't need to type anything. First listen, then watch how it is written." Then the clip, then one short line for each button.`,
    why: `Before she does anything herself, she sees the whole task once, in the real order: listen to the full clip, then write. Seeing it done is easier than reading instructions. The label, the missing text box and the guide's words all tell her it isn't her turn yet, so she doesn't go looking for a keyboard. The three buttons stay in the same place on every later step, so she only has to learn them once.`,
    logs: ['audio_played (prompt + clip)', 'audio_replayed', 'slow_toggled', 'cant_hear_pressed'],
  },
  {
    title: 'Watch out for these',
    sees: `The sentence from Step 2 again, written correctly in a green card at the top. Below it, three common mistakes, one at a time, in a dashed red card marked "Not like this": a missing word, one wrong letter (ಬೆಳಿಗೆ instead of ಬೆಳಿಗ್ಗೆ), and an extra word she didn't hear (ಜೋರಾಗಿ, "heavily"). In English: texting short forms, a missing word and a spelling mistake.`,
    hears: `"Now let's look at some common mistakes. Don't write like this." Then one short rule per card, for example "Don't leave out any word. Write every word you hear."`,
    why: `If I showed only one mistake, she might think it's the only one to avoid, so I show the three most common ones. The correct line stays at the top and is the biggest thing on screen, so that's the version she remembers. The app looks for these same mistakes when she practises typing and when it picks her review tip, so she sees each one three times. Next only works once she has heard each rule, and Continue unlocks after all three.`,
    logs: ['mistake_card_seen (card, kind)', 'audio_played'],
  },
  {
    title: 'Pick the match',
    sees: `The audio bar (Replay, Slow, Can't hear) and two written lines. One matches the clip and the other is close but wrong. Three rounds. If she turns Slow on, it stays on for the next rounds.`,
    hears: 'The clip, then "That\'s right!" or "Listen once more and try again." A wrong pick plays the clip again.',
    why: "No typing yet. Choosing between two lines shows her what transcribing means, and she gets a few easy wins before the harder steps. She can try as many times as she needs. A wrong pick gets a small shake, never a red X.",
    logs: ['match_attempt (round, correct, attempt #)', 'audio_replayed', 'slow_toggled', 'cant_hear_pressed'],
  },
  {
    title: 'Build with word tiles',
    sees: "The audio bar (Replay, Slow, Can't hear), then the words from the clip plus 2 extra words as shuffled tiles. She taps them in order to build the line.",
    hears: '"Tap the words in the order you heard them." Then "Almost!" with the first wrong tile marked, or "That\'s right!"',
    why: `Tiles sit between listening and typing. She learns how the task works before she has to use a keyboard. In Steps 2 to 5, Can't hear tells her to turn up the volume or use earphones, then plays the clip slowly. There's no skip in practice.`,
    logs: ['tiles_check (correct, first wrong index)', 'slow_toggled', 'cant_hear_pressed'],
  },
  {
    title: 'Guided typing',
    sees: 'The same audio bar and a large text box. "Almost" underlines the exact words that are wrong, and she can tap one to hear just that word. Only an exact match is "Great". Even one wrong or missing letter is "Almost", so she fixes it before moving on.',
    hears: `Spoken feedback. The first time she taps Can't hear: "Turn up your phone's volume, or use earphones", a slower replay and a tip card. The second time: "Still hard to hear?" with two buttons, Listen slowly or Skip this clip. It never skips by itself.`,
    why: "Typing in her own script may be completely new to her. Replay and Slow are always there, and Can't hear never counts against her. Usually it's a quiet phone or a noisy room, so the first response is a fix, not a skip. Skipping is her choice, and the app tells her plainly that it's okay. In real work, skips are useful too, because they point to clips with bad audio. After 3 wrong tries she's shown the answer, since being stuck doesn't help anyone learn.",
    logs: ['typing_check (CER, band, try #, slips)', 'slow_toggled', 'cant_hear_pressed', 'cant_hear_choice (listen_slowly / skip)', 'clip_skipped', 'answer_shown'],
  },
  {
    title: 'Real work: trial batch of 5',
    sees: `She goes straight from practice to "Real clip 1 of 5", tagged "Real task · reviewed later". No Check button, no marks, no answer, just Submit. She types all five, and her place is saved after each one. Then: "Your work is being checked. Results by tomorrow.", with a note that she can take more work once results are in. No amount shown, nothing marked right or wrong.`,
    hears: `"Training done! Now the real work. No hints from here, and your clips will be checked." After the batch: "Well done! Your work is being checked. You will get the results by tomorrow."`,
    why: `I'm testing three things here. First, a batch of 5. One clip is too little to judge anyone, and with ten she could repeat the same mistake for a long time before anyone notices. Five gives a fair read early. Second, work pauses until the batch is checked, so one misunderstanding doesn't spread across fifty clips. Third, help stops here. Practice (Steps 1 to 6) uses gold clips, which have known answers, so feedback can be instant. Real clips have no answer on the phone, so they go for review and results come back later. Clip 1 is quietly still a gold clip, so we can measure her first-clip accuracy anyway.`,
    logs: ['real_clip_submitted (CER, band)', 'trial_batch_submitted (clips)'],
  },
  {
    title: 'Next day: results are ready',
    sees: `The same home screen the next morning, with a red dot on the bell and a card at the top: "Your work was checked · See results". Below it is yesterday's trial batch, "5/5 sent for checking".`,
    hears: `"Your work was checked. Tap to see your results." (after her first tap)`,
    why: `Results show up where she already looks, on her home screen, not in a separate inbox. Progress is saved on the phone, so the home card always shows where she is: partway through training ("Continue · step X of 6", with a one-line recap when she comes back), training done ("Start real work · 0 of 5"), partway through the batch, waiting to be checked (no button, since work is paused), or results ready. To try it, tap Home in the step list or reload the page. The app always opens on her home screen.`,
    logs: ['app_resumed (card, to)'],
  },
  {
    title: 'Review results and what happens next',
    sees: `Her 5 trial clips. Accepted ones get a tick. The ones that need work open up to show what she typed next to the correct line, with the mistake underlined (tap it to hear). Then one of three paths, which you can switch with "Review outcome" above. Pass (4 or 5 of 5): "Certificate unlocked", a button to download her certificate, and full access to transcription projects. Almost (2 or 3 of 5): her most common mistake, named and explained, a 2-clip refresher on it with full help, then a second batch of 5. Needs practice (0 or 1 of 5): "Let's practise a bit more", back to guided practice, and a call from her coordinator.`,
    hears: `Pass: "Great news! Four of your five clips were accepted…" then one tip. Almost: "You are close! Three of your five clips were accepted. Two have the same small mistake…" then the tip for that mistake. Needs practice: "Let's practise a bit more. Everyone learns at their own pace. Your coordinator will call you to help."`,
    why: `Results are there to help her improve, not to grade her. The word "failed" never shows up, and the app tells her that work she's already done still counts. The short refresher is one more thing I'm testing: if most of her misses are the same kind of mistake, two clips on just that mistake should help more than redoing all of training. The app sorts each wrong word into one of five types (Kanglish, vowel sign, missing word, extra word or spelling) and picks the tip and the refresher from that. If two trial batches don't go well, her coordinator decides what's next, not the app. Unless you type the 5 real clips yourself, the results here are sample data.`,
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
