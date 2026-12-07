# Learn Hub: First Task. Phase 1 build brief

> Concept prototype by Manish M V. Not affiliated with or endorsed by Karya.
> Phase 1 = the worker learning flow only. Phase 2 (coordinator dashboard) and Phase 3 (case study page) come later. Do not build them now, but keep the event log ready for Phase 2.

---

## 1. Context (read first)

**Karya** pays rural Indians, mostly women, to do short AI data tasks on a phone: recording speech, transcribing short clips, labelling images. Many workers are first-time smartphone users and have only used WhatsApp. Karya's app is built around minimal text, icons, audio guidance in local languages and offline support.

**The problem:** learning a transcription task for the first time. She has to understand what "transcribe" means, deal with replaying audio, and type in her own script (often for the first time), without reading long instructions.

**The bet this prototype shows:**
> New workers who learn with voice guidance, easy wins first, and instant feedback on practice clips get more of their first 10 real clips accepted.

**North star:** acceptance rate of a worker's first 10 real clips. Not completion rate, because someone can tap through training and still get every real clip wrong.

**Design principles (non-negotiable)**
1. **Voice first.** Every screen can be understood by listening alone. Text is support, not the main channel.
2. **One language per screen.** No mixed Kannada and English on the worker's screen.
3. **Easy wins before hard parts.** Listening, then choosing, then building with word tiles, then typing.
4. **No dead ends.** Replay, slow down and "can't hear" are always available. Never punish a skip.
5. **Low-end Android first.** 360×640 viewport, big tap targets (min 56px), works on slow 3G, small audio files.
6. **Respect.** Warm, adult tone. No childish visuals.

---

## 2. Languages

- Worker app supports **Kannada (default)** and **English**. In the real app she picks her language once at install, so there is **no language picker in her flow**. Instead, the reviewer top bar has a **Kannada / English switch** that re-renders the whole app in that language, as if she'd chosen it at install. Switching restarts the current step.
- All copy lives in `src/content/strings.ts` keyed by language, so Odia or other languages can be added later with no code changes.
- **Reviewer "English subtitles" switch** (outside the phone frame, off by default): when on, shows the English line in small grey text under each Kannada line. Reviewer-only, never part of the worker's view.

---

## 3. Presentation (two modes)

**Desktop (≥1024px), the reviewer view**
- Left/centre: the app rendered inside a phone frame (360×740).
- Right: **Reviewer panel** in English, updating per step:
  - Step name and number ("Step 3 of 7: Pick the match")
  - What she sees / what she hears
  - Why it's designed this way (1–3 lines)
  - What gets logged (events shown live as they fire)
- Top bar: project title, **Kannada / English app language switch**, "English subtitles" switch (only shown when the app language is Kannada), "Restart" button, small "Concept prototype, not affiliated with Karya" note.
- Reviewer-only helper on typing steps: **"Fill sample answer"** button (desktop reviewers usually can't type Kannada).

**Mobile (<1024px), the worker view**
- App full screen, exactly as a worker would see it.
- A small floating "ⓘ" button opens the reviewer notes in a bottom sheet.

---

## 4. The flow (7 steps)

Browsers block autoplay, so the first screen needs a tap to unlock audio. After that, each step's voice prompt plays automatically.

### Step 0: Home screen, a new task appears
- She already chose her language when she installed the app, so **the prototype starts on her home dashboard**, after onboarding. There's no language picker in her flow.
- Context: her coordinator has just assigned her first transcription project. The dashboard shows a greeting with her name (use a sample name like "Lakshmi") and one highlighted card: **"Transcription · Learn"**, with a headphone icon, "New" badge, "about 10 min", and a big "Start ▶" button. Optionally there's a small, already-completed "Profile task ✓" card above it, so the screen feels like the real thing.
- A short voice prompt `home_1` ("You have a new task. Tap Start to begin.") plays **after her first tap anywhere** (browsers block autoplay), with a pulsing speaker icon inviting the tap.
- Tapping "Start" unlocks audio and opens Step 1.

### Step 1: Voice intro (about 30s)
- Friendly avatar (original illustration, not Karya's) with a speech bubble.
- Plays prompts `intro_1` to `intro_4` in sequence. The current line is shown big, and **words highlight as they're spoken** (use ElevenLabs timestamps, see §7).
- Buttons: big "Continue ▶" and a smaller "🔁 Hear again".

### Step 2: Watch and learn
- Plays the **demo clip**. Its words appear one by one as they're spoken, as if being typed by a hand icon.
- Prompt `learn_1` plays before the clip.
- Shows the full typed line at the end, then "Continue".

### Step 3: Pick the match (3 rounds, no typing)
- Prompt `match_1`. A big ▶ play button for the clip, two large cards with written lines (one correct, one distractor from the manifest).
- Correct: green tick, voice `correct`, next round. Wrong: gentle shake, voice `retry`, clip replays, she tries again (no limit).
- Log the attempts per round.

### Step 4: Build with word tiles
- Prompt `tiles_1`. The clip's words plus 2 distractor words appear as shuffled tiles. She taps them in order to build the line. Tapping a placed tile removes it.
- "Check" button: correct → `correct`. Wrong → highlight the first wrong tile, voice `almost`.
- This teaches what transcription is without needing a keyboard yet.

### Step 5: Guided typing (2 clips)
- Prompt `type_1`.
- **Audio controls (always visible, big):** ▶ Play/Replay · 🐢 Slow (0.5x via `playbackRate`, toggles) · 🙉 Can't hear.
- **Input:** a large textarea. On a phone she uses her own keyboard (e.g. Gboard Kannada). `lang="kn"`, `inputmode="text"`, autocorrect off.
- **"Check"** scores the answer (see §6):
  - **Great (CER ≤ 10%)** → voice `correct`, next.
  - **Almost (10–35%)** → voice `almost`, the wrong words are underlined in the text, she can fix and recheck.
  - **Try again (> 35%)** → voice `retry`, clip replays.
  - After 3 tries, show the correct answer gently, voice `show_answer`, and move on (no penalty).
- **Can't hear:** 1st tap replays at 0.75x with voice `cant_hear_1`. 2nd tap skips the clip with voice `cant_hear_2` ("your pay won't be cut"), then loads the next one. Log it.

### Step 6: First real clip
- Prompt `real_1` ("This is your first real task. You can do it!"). Same screen as Step 5, but with a "Real task" label.
- The clip is still a gold clip, scored silently. She gets one "Submit", no hints (that's what makes it real).
- On submit: earnings animation, "+₹ __" (**label the amount as "sample amount"** in reviewer notes, don't present it as Karya's real rate), voice `done`.

### Step 7: Badge and what's next
- "Level 1 Transcriber" badge (original design), a summary (clips done, replays used), and "Next: 9 more clips to unlock Level 2".
- Reviewer panel shows the session's event log and a **"Download session JSON"** button.

---

## 5. Clip data

`public/clips/manifest.json`, an array of:
```json
{
  "id": "c01",
  "file": "/clips/c01.mp3",
  "text_kn": "ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಮಳೆ ಬರಬಹುದು",
  "gloss_en": "It might rain tomorrow morning",
  "purpose": "demo | match | tiles | typing | real",
  "difficulty": "easy | medium | unclear",
  "distractor_line_kn": "ನಾಳೆ ಸಂಜೆ ಬಿಸಿಲು ಬರಬಹುದು",
  "distractor_words_kn": ["ಸಂಜೆ", "ಬಿಸಿಲು"],
  "words": [{ "w": "ನಾಳೆ", "start": 0.0, "end": 0.4 }],
  "placeholder": true
}
```
- **Manish will record real clips later** (10–12 clips, 3–6s each, his own voice and family members'). Until then, generate **placeholder clips** with ElevenLabs in Kannada, set `"placeholder": true`, and show a small "placeholder audio" tag in the reviewer panel. Swapping in the real recordings must only need replacing the mp3 files and editing the manifest.
- `words` timings: use ElevenLabs timestamps for placeholders. For real recordings, if no timings are given, split the duration evenly by word length.
- Clip allocation: 1 demo, 3 match, 1 tiles, 2 typing (1 medium, 1 "unclear" to test "can't hear"), 1 real. Plus 2–3 spares.
- **Manish must check every Kannada line** before shipping.

---

## 6. Scoring (runs in the browser, no API)

- Normalise both strings: Unicode NFC, trim, collapse spaces, strip punctuation (`.,?!।` etc.).
- Split into grapheme clusters with `Intl.Segmenter('kn', { granularity: 'grapheme' })` (fall back to `Array.from`).
- **CER** = Levenshtein distance between the grapheme arrays ÷ number of graphemes in the gold text.
- **Word diff:** word-level alignment to find which words to underline for "Almost".
- Put this in `src/lib/score.ts` with unit tests (Vitest) covering: exact match, one wrong letter, a missing word, extra spaces, empty input.

---

## 7. Voice prompts

All prompts in `src/content/prompts.ts` with `kn` and `en` text. Audio is **generated once at build time** with a script and saved as static files, so the live app needs **no API calls and no API keys**.

- Script: `scripts/generate-voice.mjs` (Node). Reads prompts and placeholder clip texts, calls the **ElevenLabs text-to-speech "with timestamps"** endpoint, and saves:
  - `public/audio/prompts/{lang}/{key}.mp3` (mono, ~64kbps)
  - `public/audio/prompts/{lang}/{key}.json` (word timings derived from the character alignment)
- Key read from `.env` (`ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`). `.env` in `.gitignore`. **Never ship the key.**
- Use a warm, adult female voice. Manish will pick the voice ID after listening to a few.
- Fallback if the Kannada quality is poor: Sarvam Bulbul (`kn-IN`). Keep the provider swappable in the script.

**Prompt copy.** The Kannada below is a draft. **Manish must check and rewrite it in natural spoken Kannada.**

| key | English | Kannada (draft, verify) |
|---|---|---|
| home_1 | You have a new task. Tap Start to begin. | ನಿಮಗೆ ಒಂದು ಹೊಸ ಕೆಲಸ ಬಂದಿದೆ. ಶುರು ಮಾಡಲು "ಪ್ರಾರಂಭಿಸಿ" ಒತ್ತಿ. |
| intro_1 | Hello! Today you'll learn a new task. | ನಮಸ್ಕಾರ! ಇಂದು ನೀವು ಒಂದು ಹೊಸ ಕೆಲಸ ಕಲಿಯುತ್ತೀರಿ. |
| intro_2 | You'll listen to a short recording and write what you hear. | ನೀವು ಒಂದು ಚಿಕ್ಕ ಧ್ವನಿಯನ್ನು ಕೇಳಿ, ಕೇಳಿದ್ದನ್ನು ಬರೆಯಬೇಕು. |
| intro_3 | You get paid for every task you do correctly. | ಪ್ರತಿ ಸರಿಯಾದ ಕೆಲಸಕ್ಕೆ ನಿಮಗೆ ಹಣ ಸಿಗುತ್ತದೆ. |
| intro_4 | Don't worry about mistakes. We'll help you. | ತಪ್ಪಾದರೆ ಚಿಂತೆ ಬೇಡ. ನಾವು ಸಹಾಯ ಮಾಡುತ್ತೇವೆ. |
| learn_1 | First, just watch. Listen, and see how the words are written. | ಮೊದಲು ನೋಡಿ. ಕೇಳಿ, ಪದಗಳು ಹೇಗೆ ಬರೆಯುತ್ತಾರೆ ನೋಡಿ. |
| match_1 | Listen, then tap the line that matches. | ಕೇಳಿ, ನಂತರ ಸರಿಯಾದ ಸಾಲನ್ನು ಒತ್ತಿ. |
| tiles_1 | Tap the words in the order you heard them. | ಕೇಳಿದ ಕ್ರಮದಲ್ಲಿ ಪದಗಳನ್ನು ಒತ್ತಿ. |
| type_1 | Now write it yourself. You can listen as many times as you want. | ಈಗ ನೀವೇ ಬರೆಯಿರಿ. ಬೇಕಾದಷ್ಟು ಸಲ ಕೇಳಬಹುದು. |
| correct | That's right! Very good. | ಸರಿ! ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ. |
| almost | Almost! Listen to the marked word once more. | ಬಹುತೇಕ ಸರಿ! ಗುರುತು ಮಾಡಿದ ಪದವನ್ನು ಇನ್ನೊಮ್ಮೆ ಕೇಳಿ. |
| retry | Listen once more and try again. | ಇನ್ನೊಮ್ಮೆ ಕೇಳಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. |
| show_answer | That's okay. Here is the correct answer. | ಪರವಾಗಿಲ್ಲ. ಸರಿಯಾದ ಉತ್ತರ ಇಲ್ಲಿದೆ. |
| cant_hear_1 | Okay, I'll play it slowly again. | ಸರಿ, ನಿಧಾನವಾಗಿ ಮತ್ತೆ ಕೇಳಿಸುತ್ತೇನೆ. |
| cant_hear_2 | No problem, let's skip this one. Your pay won't be cut. | ಪರವಾಗಿಲ್ಲ, ಇದನ್ನು ಬಿಟ್ಟು ಮುಂದೆ ಹೋಗೋಣ. ನಿಮ್ಮ ಹಣ ಕಡಿಮೆಯಾಗುವುದಿಲ್ಲ. |
| real_1 | This is your first real task. You can do it! | ಇದು ನಿಮ್ಮ ಮೊದಲ ನಿಜವಾದ ಕೆಲಸ. ನಿಮ್ಮಿಂದ ಸಾಧ್ಯ! |
| done | Congratulations! You finished your first task. | ಅಭಿನಂದನೆಗಳು! ನೀವು ಮೊದಲ ಕೆಲಸ ಮುಗಿಸಿದಿರಿ. |

---

## 8. Event log (for Phase 2)

`src/lib/events.ts` logs every event with a timestamp and session ID to `localStorage` (wrap all reads and writes in try/catch, and fall back to memory if storage fails).

Events: `session_started`, `language_selected`, `step_started`, `step_completed`, `audio_played`, `audio_replayed`, `slow_toggled`, `cant_hear_pressed`, `clip_skipped`, `match_attempt`, `tiles_check`, `typing_check` (with CER), `answer_shown`, `real_clip_submitted` (with CER), `badge_earned`, `session_completed`.

Show them live in the reviewer panel. "Download session JSON" exports them.

---

## 9. Tech

- **Vite + React + TypeScript + Tailwind**, static site, deployed to **Vercel**. No backend in Phase 1.
- Font: **Noto Sans Kannada** (self-host or Google Fonts, subset if possible) plus a clean Latin sans for English.
- Performance: aim for initial JS under ~200KB gzipped. Audio lazy-loads per step and is preloaded one step ahead.
- Accessibility: big buttons, visible focus, `aria-label`s on icon buttons, works with reduced motion.
- **Visual style: match Karya's current app** so this feels like a natural part of it. Reference screenshots are in `/reference` (onboarding, home dashboard, menu). **Look at every screenshot before building any UI** and match:
  - dark teal-green header bar with white text and round icon buttons (bell, help)
  - pale mint/off-white background with the faint line-icon pattern on the dashboard
  - white rounded task cards with a dark circular icon, progress bar and a solid green arrow button
  - avatar character in a circle with a white speech bubble for spoken instructions
  - full-width, solid green rounded bottom buttons with an arrow icon
  - Kannada set in a clean Noto Sans Kannada, sizes and spacing similar to the screenshots
- **Limits:** don't use Karya's logo file or trace their illustrations. Draw a simple original avatar in the same friendly style. Keep the "Concept prototype, not affiliated with Karya" label visible in the reviewer view.

**Folder structure**
```
/public/clips/manifest.json, *.mp3
/public/audio/prompts/{kn,en}/*.mp3, *.json
/scripts/generate-voice.mjs
/src/content/strings.ts, prompts.ts, reviewerNotes.ts
/src/lib/score.ts, events.ts, audio.ts
/src/steps/Step0Home.tsx ... Step7Badge.tsx
/src/components/PhoneFrame.tsx, ReviewerPanel.tsx, AudioControls.tsx, WordTiles.tsx
```

---

## 10. Reviewer notes copy (English, right panel)

Write one short block per step, in plain language, first person (Manish's voice). Examples:
- **Step 0:** "This starts where her real first task would: on her home screen, right after a coordinator assigns her a transcription project. She picked her language at install, so everything stays in that one language. Mixing languages doubles the reading load for someone new to smartphones."
- **Step 3:** "No typing yet. Picking between two lines teaches what 'transcribe' means and gives quick wins before the hard part."
- **Step 4:** "Word tiles bridge listening and typing. She learns the structure of the task before she has to use a keyboard."
- **Step 5:** "Typing in her own script may be brand new. Replay and slow-down are always there, and 'can't hear' never costs her money."
- **Step 6:** "The first real clip is still a gold clip behind the scenes, so we can measure first-clip accuracy without her knowing it's a test."
- **Step 7:** "What I'd measure: acceptance rate of her first 10 real clips, not whether she finished training."

---

## 11. Done when

- [ ] Full flow works end to end in Kannada and English on a 360px-wide phone and on desktop (phone frame + reviewer panel).
- [ ] Every step plays its voice prompt; word highlighting works on the intro.
- [ ] Replay, 0.5x slow, and both "can't hear" behaviours work.
- [ ] Scoring gives correct Great / Almost / Try again results; unit tests pass.
- [ ] "Fill sample answer" works for desktop reviewers.
- [ ] Event log fills up and exports as JSON.
- [ ] No API key in the built files (check `dist/`).
- [ ] Loads in under ~3s on Chrome DevTools "Slow 4G" with a mid-tier mobile profile.
- [ ] Deployed to Vercel with a clean URL.
