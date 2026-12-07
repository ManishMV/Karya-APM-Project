import { useRef, useState } from 'react';
import { useApp, useOnMount, usePlayClip, useSpeaking, useStopOnUnmount, useSub, wait } from '../AppContext';
import { AudioControls, VolumeTip, useCantHearHelp, useSlow } from '../components/AudioControls';
import { Check } from '../components/Icons';
import { PromptBubble, usePrompt } from '../components/PromptBubble';
import { BigButton, LearnHeader, Screen, Sub } from '../components/ui';
import { log } from '../lib/events';

// Where the correct line sits in each round (so it isn't always first).
const CORRECT_POS = [1, 0, 1];

export default function Step4Match() {
  const { t, clips, next } = useApp();
  const rounds = clips.match;
  const prompt = usePrompt('match_1');
  const playClip = usePlayClip();
  const speaking = useSpeaking();
  const sub = useSub();
  const [round, setRound] = useState(0);
  const [right, setRight] = useState<number | null>(null);
  const [wrong, setWrong] = useState<{ i: number; n: number } | null>(null);
  const [allDone, setAllDone] = useState(false);
  const attempts = useRef(0);
  const busy = useRef(false);
  const { slow, rate, toggle } = useSlow();
  const help = useCantHearHelp(rounds[round].id, (k) => prompt.play(k), (r) => playClip(rounds[round], { rate: r, reason: 'cant_hear' }));
  useStopOnUnmount();

  const clip = rounds[round];
  const correctPos = CORRECT_POS[round % CORRECT_POS.length];
  const options = correctPos === 0 ? [clip.text, clip.distractorLine] : [clip.distractorLine, clip.text];
  const glosses = correctPos === 0 ? [clip.gloss, null] : [null, clip.gloss];

  useOnMount(async (alive) => {
    const r = await prompt.play('match_1');
    if (r === 'stopped' || !alive()) return;
    await wait(300);
    if (alive()) void playClip(rounds[0], { rate });
  });

  const pick = async (i: number) => {
    if (busy.current || right !== null) return;
    busy.current = true;
    attempts.current += 1;
    const correct = i === correctPos;
    log('match_attempt', { round: round + 1, clip: clip.id, correct, attempt: attempts.current });
    try {
      if (correct) {
        setRight(i);
        setWrong(null);
        const r = await prompt.play('correct');
        if (r === 'stopped') return;
        await wait(300);
        if (round + 1 < rounds.length) {
          setRound(round + 1);
          setRight(null);
          attempts.current = 0;
          void playClip(rounds[round + 1], { rate });
        } else {
          setAllDone(true);
        }
      } else {
        setWrong((w) => ({ i, n: (w?.n ?? 0) + 1 }));
        const r = await prompt.play('retry');
        if (r === 'stopped') return;
        setWrong(null);
        void playClip(clip, { rate, reason: 'after_wrong' });
      }
    } finally {
      busy.current = false;
    }
  };

  return (
    <Screen
      header={<LearnHeader title={t('learning')} step={4} speaking={speaking} onAvatar={() => void prompt.play(prompt.key, true)} avatarLabel={t('hearAgain')} />}
      footer={
        allDone ? (
          <BigButton onClick={next} hint>
            {t('continue')}
          </BigButton>
        ) : undefined
      }
    >
      <PromptBubble k={prompt.key} word={prompt.word} onReplay={() => void prompt.play(prompt.key, true)} />

      <div className="mt-4 flex items-center justify-between">
        <span className="rounded-full border-2 border-pill bg-pill-bg px-3 py-0.5 text-[14px] font-semibold text-pill">
          {t('round')} {round + 1}/{rounds.length}
        </span>
        <span className="flex gap-1.5" aria-hidden>
          {rounds.map((r, i) => (
            <span key={r.id} className={`h-2.5 w-2.5 rounded-full ${i < round || allDone ? 'bg-brand' : i === round ? 'bg-brand-soft' : 'bg-[#C9D3D1]'}`} />
          ))}
        </span>
      </div>

      <div className="my-4">
        <AudioControls
          played
          playing={speaking}
          slow={slow}
          onPlay={() => void playClip(clip, { rate })}
          onSlow={() => toggle(clip.id, (r) => void playClip(clip, { rate: r, reason: 'slow_toggle' }))}
          onCantHear={() => void help.onCantHear()}
        />
        {help.tip && <VolumeTip />}
      </div>

      <div className="space-y-3" key={clip.id}>
        {options.map((line, i) => {
          const isRight = right === i;
          const isWrong = wrong?.i === i;
          return (
            <button
              key={`${i}-${isWrong ? wrong!.n : 0}`}
              type="button"
              onClick={() => void pick(i)}
              className={`flex min-h-[76px] w-full items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3 text-left text-[20px] font-medium leading-snug shadow-sm transition active:scale-[.98] focus-visible:outline focus-visible:outline-4 focus-visible:outline-brand motion-safe:animate-rise ${
                isRight ? 'border-brand bg-brand-light' : isWrong ? 'border-[#E0A15A] motion-safe:animate-shake' : 'border-[#C9D6D3]'
              }`}
            >
              <span className="optical-center flex-1">
                {line}
                <Sub>{isRight ? sub(glosses[i] ?? '') : null}</Sub>
              </span>
              {isRight && (
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-white motion-safe:animate-pop">
                  <Check size={22} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {allDone && <p className="mt-4 text-center text-[18px] font-semibold text-brand-dark motion-safe:animate-pop">{t('wellDone')}</p>}
    </Screen>
  );
}
