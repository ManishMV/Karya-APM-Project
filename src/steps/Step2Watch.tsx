import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp, useOnMount, usePlayClip, useSpeaking, useStopOnUnmount, useSub, wait } from '../AppContext';
import { AudioControls, VolumeTip, useCantHearHelp, useSlow } from '../components/AudioControls';
import { Eye, Headphones, Pencil } from '../components/Icons';
import { PromptBubble, usePrompt } from '../components/PromptBubble';
import { BigButton, LearnHeader, Screen, Sub } from '../components/ui';
import { graphemes } from '../lib/score';

type Phase = 'idle' | 'listening' | 'writing' | 'done';

/** Time per letter while "writing" (Kannada letters are grapheme clusters, e.g. ಕ್ಕೆ counts as one). */
const LETTER_MS = 110;
const WORD_GAP_MS = 260;

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Listen first, then see it written. The clip plays on its own with an empty page,
 * and only then is the line written out letter by letter, so she copies the real task order:
 * hear the whole thing, then write.
 */
export default function Step2Watch() {
  const { t, clips, next } = useApp();
  const clip = clips.demo;
  // Each word as a list of letters, so the pencil writes one letter at a time.
  const words = useMemo(() => clip.text.split(/\s+/).filter(Boolean).map((w) => graphemes(w)), [clip]);
  const prompt = usePrompt('learn_1');
  const playClip = usePlayClip();
  const speaking = useSpeaking();
  const sub = useSub();
  const [phase, setPhase] = useState<Phase>('idle');
  // How many letters are written so far, counted across the whole line.
  const [letters, setLetters] = useState(0);
  const [played, setPlayed] = useState(false);
  // After the first demo, the guide introduces the three audio buttons, lighting up each one as she names it.
  const [coach, setCoach] = useState<'play' | 'slow' | 'cantHear' | null>(null);
  const coached = useRef(false);
  const { slow, rate, toggle } = useSlow();
  const run = useRef(0);
  useStopOnUnmount();
  useEffect(() => () => void ++run.current, []); // stop the writing loop on unmount

  const total = words.reduce((n, w) => n + w.length, 0);

  const watch = async (r0 = rate) => {
    const my = ++run.current;
    const live = () => my === run.current;
    setCoach(null);
    setPlayed(true);
    setLetters(0);
    setPhase('listening');

    // 1. Listen: the whole clip, page empty.
    const r = await playClip(clip, { rate: r0 });
    if (r === 'stopped' || !live()) return;
    await wait(450);
    if (!live()) return;

    // 2. Write: letter by letter, a short pause between words. Slow writes slower too.
    setPhase('writing');
    if (reducedMotion()) {
      setLetters(total);
    } else {
      const k = r0 < 1 ? 1.7 : 1;
      let n = 0;
      for (const w of words) {
        for (let i = 0; i < w.length; i++) {
          await wait(LETTER_MS * k);
          if (!live()) return;
          setLetters(++n);
        }
        await wait(WORD_GAP_MS * k);
        if (!live()) return;
      }
    }
    setPhase('done');

    if (coached.current) return;
    coached.current = true;
    await wait(500);
    for (const [k, key] of [['play', 'controls_replay'], ['slow', 'controls_slow'], ['cantHear', 'controls_canthear']] as const) {
      if (!live()) return;
      setCoach(k);
      const res = await prompt.play(key);
      if (my === run.current) setCoach(null);
      if (res === 'stopped' || !live()) return;
      await wait(250);
    }
  };

  const help = useCantHearHelp(clip.id, (k) => prompt.play(k), (r) => watch(r));

  useOnMount(async (alive) => {
    const r = await prompt.play('learn_1');
    if (r === 'stopped' || !alive()) return;
    await wait(400);
    if (alive()) void watch();
  });

  // Build the written part of the line from the letter count.
  let left = letters;
  const written = words.map((w) => {
    const take = Math.min(w.length, Math.max(0, left));
    left -= w.length;
    return w.slice(0, take).join('');
  });
  // The pencil sits after the last letter written so far (also during the pause between words).
  const current = written.reduce((last, w, i) => (w ? i : last), -1);
  const done = phase === 'done';

  return (
    <Screen
      header={<LearnHeader title={t('learning')} step={2} speaking={speaking} onAvatar={() => void prompt.play('learn_1', true)} avatarLabel={t('hearAgain')} />}
      footer={
        <BigButton onClick={next} hint={done}>
          {t('continue')}
        </BigButton>
      }
    >
      <PromptBubble k={prompt.key} word={prompt.word} onReplay={() => void prompt.play('learn_1', true)} />

      <div className="mt-4">
        <AudioControls
          played={played}
          playing={speaking}
          slow={slow}
          onPlay={() => void watch()}
          onSlow={() => toggle(clip.id, (r) => void watch(r))}
          onCantHear={() => void help.onCantHear()}
          coach={coach}
        />
        {help.tip && <VolumeTip />}
      </div>

      {/* A sheet of lined paper: stays empty while she listens, then the line is written out.
          Marked as an example so it never reads as "your turn": no text box, no keyboard. */}
      <section
        className="relative mt-5 min-h-[190px] rounded-2xl border-2 border-dashed border-[#BFD9D2] bg-white px-5 pb-6 pt-6"
        aria-live="polite"
        data-phase={phase}
      >
        <span className="absolute -top-3.5 left-4 flex items-center gap-1.5 rounded-full bg-teal px-3 py-1 text-[13px] font-semibold text-white" data-example>
          <Eye size={16} /> {t('exampleJustWatch')}
        </span>
        <p className="mb-2 flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wide text-brand">
          {phase === 'listening' ? (
            <>
              <Headphones size={18} /> {t('listenFirstNow')}
            </>
          ) : phase === 'idle' ? (
            t('listenFirstNow')
          ) : (
            <>
              <Pencil size={18} /> {t('nowWritten')}
            </>
          )}
        </p>

        {phase === 'listening' || phase === 'idle' ? (
          <div className="flex min-h-[96px] items-center justify-center gap-1.5" aria-hidden>
            {[18, 34, 26, 44, 30, 40, 22, 36, 16].map((h, i) => (
              <span
                key={i}
                className={`w-2 rounded-full bg-brand-soft ${phase === 'listening' && speaking ? 'motion-safe:animate-pulse' : 'opacity-40'}`}
                style={{ height: h, animationDelay: `${i * 110}ms` }}
              />
            ))}
          </div>
        ) : (
          <p
            className="min-h-[96px] text-[26px] font-medium leading-[48px] text-ink"
            style={{ backgroundImage: 'repeating-linear-gradient(transparent 0 45px, #DCEBE7 45px 47px, transparent 47px 48px)' }}
          >
            {written.map((w, i) =>
              w ? (
                <span key={i} className={i === current && !done ? 'text-brand-dark' : ''}>
                  {w}
                  {i === current && !done && (
                    <span className="inline-block align-middle motion-safe:animate-bounce" aria-hidden>
                      <Pencil size={26} />
                    </span>
                  )}{' '}
                </span>
              ) : null,
            )}
          </p>
        )}
        {done && <Sub>{sub(clip.gloss)}</Sub>}
      </section>
    </Screen>
  );
}
