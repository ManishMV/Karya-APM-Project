import { useState } from 'react';
import { useApp, useOnMount, usePlayClip, useSpeaking, useStopOnUnmount, wait } from '../AppContext';
import { MISTAKES, MISTAKE_GOLD } from '../content/mistakeExamples';
import { Check, Close } from '../components/Icons';
import { PromptBubble, usePrompt } from '../components/PromptBubble';
import { DiffWord } from '../components/TypingTask';
import { BigButton, LearnHeader, Screen } from '../components/ui';
import { log } from '../lib/events';
import { wordDiff } from '../lib/score';

/**
 * "Watch out for these": the Step 2 sentence again, written the right way, with three common
 * mistakes shown one at a time underneath. The correct line stays on top and stays bigger,
 * so the right version is what sticks. Continue unlocks once she has heard all three.
 */
export default function Step3Mistakes() {
  const { t, lang, clips, next } = useApp();
  const clip = clips.demo;
  const gold = MISTAKE_GOLD[lang];
  const cards = MISTAKES[lang];
  const prompt = usePrompt('mistakes_intro');
  const playClip = usePlayClip();
  const speaking = useSpeaking();
  const [idx, setIdx] = useState(-1); // -1 while the intro line plays
  const [heard, setHeard] = useState<ReadonlySet<number>>(new Set());
  useStopOnUnmount();

  const allHeard = heard.size === cards.length;
  const card = idx >= 0 ? cards[idx] : null;
  // Tap-to-hear uses the demo clip's word timings, so only when the sentence matches the clip.
  const canHearWords = clip.text === gold;

  const show = async (i: number, replay = false) => {
    setIdx(i);
    log('mistake_card_seen', { card: i + 1, kind: cards[i].kind });
    const r = await prompt.play(cards[i].say, replay);
    if (r !== 'stopped') setHeard((h) => (h.has(i) ? h : new Set(h).add(i)));
  };

  useOnMount(async (alive) => {
    const r = await prompt.play('mistakes_intro');
    if (r === 'stopped' || !alive()) return;
    await wait(300);
    if (alive()) void show(0);
  });

  const hearWord = (gi: number) => {
    const w = clip.words[gi];
    if (w && canHearWords) void playClip(clip, { start: Math.max(0, w.start - 0.08), end: w.end + 0.12, rate: 0.8, reason: 'mistake_word' });
  };

  const onLast = idx === cards.length - 1;
  const canNext = idx >= 0 && heard.has(idx);

  return (
    <Screen
      header={
        <LearnHeader
          title={t('learning')}
          step={3}
          speaking={speaking}
          onAvatar={() => void (card ? show(idx, true) : prompt.play('mistakes_intro', true))}
          avatarLabel={t('hearAgain')}
        />
      }
      footer={
        onLast || allHeard ? (
          <BigButton onClick={next} hint={allHeard} disabled={!allHeard}>
            {t('continue')}
          </BigButton>
        ) : (
          <BigButton onClick={() => void show(idx + 1)} disabled={!canNext} variant="outline">
            {t('nextMistake')}
          </BigButton>
        )
      }
    >
      <PromptBubble k={prompt.key} word={prompt.word} onReplay={() => void (card ? show(idx, true) : prompt.play('mistakes_intro', true))} />

      {/* The right way, always on top. Tap to hear the sentence. */}
      <button
        type="button"
        onClick={() => void playClip(clip, { reason: 'mistakes_gold' })}
        className="mt-4 w-full rounded-2xl border-2 border-brand bg-white px-4 py-3 text-left shadow-sm transition active:scale-[.99] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand"
        data-gold
      >
        <span className="flex items-center gap-2 text-[13px] font-semibold text-brand-dark">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-brand text-white">
            <Check size={14} />
          </span>
          {t('rightWay')}
        </span>
        <span className="mt-1 block text-[24px] font-medium leading-snug text-ink">{gold}</span>
      </button>

      <div className="mt-5 flex items-center justify-between">
        <p className="text-[15px] font-semibold text-teal">{t('watchOut')}</p>
        <span className="flex gap-1.5" aria-hidden>
          {cards.map((c, i) => (
            <span key={c.kind} className={`h-2.5 rounded-full transition-all ${i === idx ? 'w-6 bg-[#E0675A]' : heard.has(i) ? 'w-2.5 bg-[#F2B0A8]' : 'w-2.5 bg-[#C9D3D1]'}`} />
          ))}
        </span>
      </div>

      {/* One mistake at a time, marked the same way her own mistakes are marked later. */}
      {card && (
        <div key={idx} className="mt-2 rounded-2xl border-2 border-dashed border-[#E9A39A] bg-[#FFF7F5] px-4 py-3 motion-safe:animate-rise" data-mistake={card.kind}>
          <span className="flex items-center gap-2 text-[13px] font-semibold text-[#A3271C]">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-[#E0675A] text-white">
              <Close size={14} />
            </span>
            {t('notLikeThis')} · {t(card.label)}
          </span>
          <p className="mt-1 text-[21px] leading-[1.9]">
            {card.wholeLine ? (
              <span className="text-[#A3271C] underline decoration-[#E0675A] decoration-wavy decoration-2 underline-offset-[6px]">{card.wrong}</span>
            ) : (
              (() => {
                // wordDiff lowercases for comparison; show her words with their original capitals.
                const typed = card.wrong.split(/\s+/);
                let j = 0;
                return wordDiff(card.wrong, gold).map((tok, k) => (
                  <DiffWord key={k} tok={tok.status === 'missing' ? tok : { ...tok, text: typed[j++] ?? tok.text }} onHear={hearWord} />
                ));
              })()
            )}
          </p>
        </div>
      )}
    </Screen>
  );
}
