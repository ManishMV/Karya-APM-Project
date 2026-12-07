import { useState } from 'react';
import { useApp, useOnMount, useSay, useSpeaking, useStopOnUnmount } from '../AppContext';
import { Avatar } from '../components/Avatar';
import { Clock } from '../components/Icons';
import { TypingTask } from '../components/TypingTask';
import { BigButton, LearnHeader, Screen } from '../components/ui';
import { log } from '../lib/events';

const BATCH = 5;

/**
 * After the batch: no right/wrong, no amount. Work pauses until it's reviewed,
 * and she's told when results come.
 */
function BeingChecked() {
  const { t, next, updateProgress } = useApp();
  const say = useSay();
  const speaking = useSpeaking();
  useStopOnUnmount();
  useOnMount(() => {
    log('trial_batch_submitted', { clips: BATCH });
    updateProgress({ batch: 'submitted' });
    void say('checking_1');
  });

  return (
    <Screen
      header={<LearnHeader title={t('learning')} step={7} avatar={false} />}
      footer={
        <BigButton onClick={next} hint>
          {t('continue')}
        </BigButton>
      }
    >
      <div className="flex min-h-full flex-col items-center justify-center gap-5 py-6 text-center" data-phase="checking">
        <Avatar size={88} speaking={speaking} />
        {/* The dots sit 84px from the centre, 20px outside the circle: my-6 keeps them clear of the avatar and the text. */}
        <div className="relative my-6">
          {Array.from({ length: 8 }, (_, i) => (
            <span
              key={i}
              className={`absolute left-1/2 top-1/2 -ml-1.5 -mt-1.5 h-3 w-3 rounded-full motion-safe:animate-ping ${i % 2 ? 'bg-brand-soft' : 'bg-mint-banner'}`}
              style={{ transform: `rotate(${i * 45}deg) translateY(-78px)`, animationDelay: `${i * 60}ms`, animationIterationCount: 2 }}
              aria-hidden
            />
          ))}
          <div className="grid h-32 w-32 place-items-center rounded-full bg-teal text-mint-banner shadow-[0_10px_30px_rgba(10,58,59,.3)] motion-safe:animate-pop">
            <Clock size={60} />
          </div>
        </div>
        <div>
          <p className="text-[22px] font-bold leading-tight text-teal">{t('beingChecked')}</p>
          <p className="mt-1 text-[17px] font-semibold text-brand-dark">{t('resultsTomorrow')}</p>
          <p className="mx-auto mt-3 max-w-[280px] rounded-xl bg-pill-bg px-3 py-2 text-[14px] text-teal">{t('pauseNote')}</p>
        </div>
      </div>
    </Screen>
  );
}

/** Real work as a trial batch of 5: she types all five, one after another. Her place is saved after each clip. */
export default function Step7Real() {
  const { t, lang, clips, progress, updateProgress } = useApp();
  const [i, setI] = useState(() => Math.min(progress.batch === 'started' ? progress.done : 0, BATCH));

  if (i >= BATCH) return <BeingChecked />;
  const clip = clips.realBatch[i];
  return (
    <TypingTask
      key={clip.id}
      clip={clip}
      mode="real"
      intro={i === 0 ? 'real_1' : null}
      step={7}
      chip={
        <span className="rounded-full border-2 border-[#D99A1E] bg-[#FFF4E2] px-3 py-0.5 text-[14px] font-semibold text-[#8A5A12]" data-real-clip={i + 1}>
          {t('realClipOf').replace('{n}', String(i + 1))}
        </span>
      }
      onFirstInput={() => updateProgress({ batch: 'started' })}
      // Submitted or skipped, the batch moves on: real work is never graded on the phone.
      onDone={(o) => {
        const answer = { clipId: clip.id, lang, text: o.text, skipped: o.kind === 'skipped' };
        const answers = [...(i === 0 ? [] : progress.answers.filter((a) => a.clipId !== clip.id)), answer];
        updateProgress({ batch: 'started', done: i + 1, answers });
        setI(i + 1);
      }}
    />
  );
}
