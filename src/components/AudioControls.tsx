import { useState } from 'react';
import { useApp } from '../AppContext';
import { log } from '../lib/events';
import type { PromptKey } from '../content/prompts';
import type { PlayResult } from '../lib/audio';
import { EarOff, Headphones, Play, Replay, Turtle } from './Icons';

/**
 * "Can't hear" on practice steps (2–5): there's nothing to skip, so every press gives the
 * volume/earphones tip and a slower replay. Typing steps (6–7) add the listen-or-skip choice.
 */
export function useCantHearHelp(clipId: string, say: (k: PromptKey) => Promise<PlayResult>, replay: (rate: number) => Promise<unknown>) {
  const [count, setCount] = useState(0);
  const [tip, setTip] = useState(false);
  const onCantHear = async () => {
    const n = count + 1;
    setCount(n);
    setTip(true);
    log('cant_hear_pressed', { clip: clipId, count: n });
    const r = await say('cant_hear_1');
    if (r !== 'stopped') await replay(0.75);
    setTip(false); // the tip is only on screen while she's dealing with it
  };
  return { tip, onCantHear };
}

export function VolumeTip() {
  const { t } = useApp();
  return (
    <p className="mt-3 flex items-center gap-2.5 rounded-xl bg-pill-bg px-3 py-2.5 text-[15px] font-medium text-teal motion-safe:animate-rise" role="status">
      <Headphones size={22} />
      {t('volumeTip')}
    </p>
  );
}

/** Slow (0.5x) toggle shared by every practice/real step: same state, same logging. */
export function useSlow() {
  const [slow, setSlow] = useState(false);
  const toggle = (clipId: string, replay: (rate: number) => void) => {
    const on = !slow;
    setSlow(on);
    log('slow_toggled', { on, clip: clipId });
    replay(on ? 0.5 : 1);
  };
  return { slow, rate: slow ? 0.5 : 1, toggle };
}

/**
 * The one audio bar, in the same place on Steps 2–7: Play/Replay · Slow (0.5x toggle) · Can't hear.
 * Same three buttons on every step, so she learns them once (in Step 2).
 */
export function AudioControls({
  played,
  playing,
  slow,
  onPlay,
  onSlow,
  onCantHear,
  coach = null,
}: {
  /** The button the guide is talking about right now gets a glowing ring. */
  coach?: 'play' | 'slow' | 'cantHear' | null;
  played: boolean;
  playing: boolean;
  slow: boolean;
  onPlay: () => void;
  onSlow: () => void;
  onCantHear?: () => void;
}) {
  const { t } = useApp();
  const btn =
    'flex min-h-[68px] flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[13px] font-semibold leading-tight transition active:scale-[.97] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand';
  const glow = (k: typeof coach) => (coach === k ? 'relative z-10 outline outline-4 outline-offset-2 outline-[#F2B233] motion-safe:animate-pulse' : '');
  return (
    <div className="flex gap-2">
      <button type="button" onClick={onPlay} aria-label={played ? t('replay') : t('play')} className={`${btn} bg-teal text-white ${playing && !coach ? 'motion-safe:animate-ring' : ''} ${glow('play')}`}>
        {played ? <Replay size={26} /> : <Play size={26} />}
        {played ? t('replay') : t('play')}
      </button>
      <button
        type="button"
        onClick={onSlow}
        aria-pressed={slow}
        aria-label={t('slow')}
        className={`${btn} border-2 ${slow ? 'border-brand bg-brand-light text-brand-dark' : 'border-[#D5E0DD] bg-white text-ink'} ${glow('slow')}`}
      >
        <Turtle size={26} />
        {t('slow')} {slow && '½×'}
      </button>
      {onCantHear && (
        <button type="button" onClick={onCantHear} aria-label={t('cantHear')} className={`${btn} border-2 border-[#D5E0DD] bg-white text-ink ${glow('cantHear')}`}>
          <EarOff size={26} />
          {t('cantHear')}
        </button>
      )}
    </div>
  );
}
