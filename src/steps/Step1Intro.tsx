import { useCallback, useRef, useState } from 'react';
import { useApp, useOnMount, useSay, useSpeaking, useStopOnUnmount, useSub, wait } from '../AppContext';
import { INTRO_KEYS, PROMPTS, subtitleFor } from '../content/prompts';
import { Avatar } from '../components/Avatar';
import { Replay } from '../components/Icons';
import { BigButton, Bubble, KaraokeLine, LearnHeader, Screen, TextButton } from '../components/ui';

export default function Step1Intro() {
  const { t, lang, next } = useApp();
  const say = useSay();
  const sub = useSub();
  const speaking = useSpeaking();
  const [line, setLine] = useState(0);
  const [word, setWord] = useState(-1);
  const [finished, setFinished] = useState(false);
  // Lines she has heard to the end at least once. Continue unlocks when all 4 are in, and stays unlocked.
  const [heard, setHeard] = useState<ReadonlySet<number>>(new Set());
  const unlocked = heard.size === INTRO_KEYS.length;
  const run = useRef(0);
  useStopOnUnmount();

  /** Play lines from `from` to the end. A newer run cancels an older one. */
  const playFrom = useCallback(
    async (from: number, replay: boolean, alive: () => boolean = () => true) => {
      const my = ++run.current;
      for (let i = from; i < INTRO_KEYS.length; i++) {
        if (my !== run.current || !alive()) return;
        setLine(i);
        setWord(-1);
        const r = await say(INTRO_KEYS[i], { onWord: setWord, replay });
        if (r === 'stopped' || my !== run.current || !alive()) return;
        setHeard((h) => (h.has(i) ? h : new Set(h).add(i)));
        await wait(i === INTRO_KEYS.length - 1 ? 0 : 450);
      }
      if (my === run.current && alive()) setFinished(true);
    },
    [say],
  );

  useOnMount((alive) => {
    void playFrom(0, false, alive);
  });

  const key = INTRO_KEYS[line];

  return (
    <Screen
      header={<LearnHeader title={t('learning')} step={1} avatar={false} />}
      footer={
        <>
          <BigButton onClick={next} hint={finished && unlocked} disabled={!unlocked}>
            {t('continue')}
          </BigButton>
          <TextButton
            onClick={() => {
              setFinished(false);
              void playFrom(0, true);
            }}
            icon={<Replay size={20} />}
          >
            {t('hearAgain')}
          </TextButton>
        </>
      }
    >
      <div className="flex min-h-full flex-col items-center justify-center gap-6 py-4">
        <Avatar size={156} speaking={speaking} onClick={() => void playFrom(line, true)} label={t('hearAgain')} />

        <div className="w-full" aria-live="polite">
          <Bubble tail="top-center" big sub={sub(subtitleFor(key))} onReplay={() => void playFrom(line, true)} replayLabel={t('hearAgain')}>
            <KaraokeLine text={PROMPTS[key][lang]} active={word} />
          </Bubble>
        </div>

        {/* Which of the 4 lines we're on */}
        <div className="flex gap-2" aria-hidden>
          {INTRO_KEYS.map((k, i) => (
            <span key={k} className={`h-2.5 rounded-full transition-all ${i === line ? 'w-6 bg-brand' : heard.has(i) ? 'w-2.5 bg-brand-soft' : 'w-2.5 bg-[#C9D3D1]'}`} />
          ))}
        </div>
      </div>
    </Screen>
  );
}
