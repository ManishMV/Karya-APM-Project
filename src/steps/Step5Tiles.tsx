import { useMemo, useState } from 'react';
import { useApp, useOnMount, usePlayClip, useSpeaking, useStopOnUnmount, useSub, wait } from '../AppContext';
import { AudioControls, VolumeTip, useCantHearHelp, useSlow } from '../components/AudioControls';
import { PromptBubble, usePrompt } from '../components/PromptBubble';
import { BigButton, LearnHeader, Screen, Sub } from '../components/ui';
import { WordTiles, shuffleTiles } from '../components/WordTiles';
import { log } from '../lib/events';
import { firstWrongTile } from '../lib/score';

export default function Step5Tiles() {
  const { t, clips, next } = useApp();
  const clip = clips.tiles;
  const gold = useMemo(() => clip.text.split(/\s+/), [clip]);
  const pool = useMemo(() => shuffleTiles([...gold, ...clip.distractorWords.slice(0, 2)]), [gold, clip]);
  const prompt = usePrompt('tiles_1');
  const playClip = usePlayClip();
  const speaking = useSpeaking();
  const sub = useSub();
  const [placed, setPlaced] = useState<number[]>([]);
  const [wrongIndex, setWrongIndex] = useState(-1);
  const [solved, setSolved] = useState(false);
  const [checks, setChecks] = useState(0);
  const { slow, rate, toggle } = useSlow();
  const help = useCantHearHelp(clip.id, (k) => prompt.play(k), (r) => playClip(clip, { rate: r, reason: 'cant_hear' }));
  useStopOnUnmount();

  useOnMount(async (alive) => {
    const r = await prompt.play('tiles_1');
    if (r === 'stopped' || !alive()) return;
    await wait(300);
    if (alive()) void playClip(clip, { rate });
  });

  const change = (p: number[]) => {
    setPlaced(p);
    setWrongIndex(-1);
  };

  const check = async () => {
    const words = placed.map((i) => pool[i]);
    const wrong = firstWrongTile(words, gold);
    const n = checks + 1;
    setChecks(n);
    log('tiles_check', { clip: clip.id, correct: wrong === -1, first_wrong: wrong, check: n, placed: words.length });
    if (wrong === -1) {
      setSolved(true);
      void prompt.play('correct');
    } else {
      setWrongIndex(wrong);
      void prompt.play('almost');
    }
  };

  return (
    <Screen
      header={<LearnHeader title={t('learning')} step={5} speaking={speaking} onAvatar={() => void prompt.play(prompt.key, true)} avatarLabel={t('hearAgain')} />}
      footer={
        solved ? (
          <BigButton onClick={next} hint>
            {t('continue')}
          </BigButton>
        ) : (
          <BigButton onClick={() => void check()} disabled={placed.length === 0} arrow={false}>
            {t('check')}
          </BigButton>
        )
      }
    >
      <PromptBubble k={prompt.key} word={prompt.word} onReplay={() => void prompt.play(prompt.key, true)} />

      <div className="my-3">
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

      <WordTiles pool={pool} placed={placed} onChange={change} wrongIndex={wrongIndex} solved={solved} />
      {solved && (
        <p className="mt-3 text-center text-[18px] font-semibold text-brand-dark motion-safe:animate-pop">
          {t('wellDone')}
          <Sub>{sub(clip.gloss)}</Sub>
        </p>
      )}
    </Screen>
  );
}
