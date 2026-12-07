import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp, useOnMount, usePlayClip, useSpeaking, useStopOnUnmount, useSub, wait } from '../AppContext';
import type { PromptKey } from '../content/prompts';
import type { Clip } from '../lib/clips';
import { log } from '../lib/events';
import { score, type ScoreResult, type WordToken } from '../lib/score';
import { buildLexicon, commitAll, commitFinished, loadTypeMode, pendingWord, saveTypeMode, suggest, type TypeMode } from '../lib/translit';
import { COMMON_KN } from '../content/kannadaWords';
import { AudioControls, VolumeTip, useSlow } from './AudioControls';
import { Check } from './Icons';
import { PromptBubble, usePrompt } from './PromptBubble';
import { BigButton, LearnHeader, Screen, Sub } from './ui';

export type TypingOutcome = { kind: 'done' | 'skipped'; cer: number | null; text: string };

const MAX_TRIES = 3;

/** One word slot that's too short or wrong: tap to hear just that word. */
export function DiffWord({ tok, onHear }: { tok: WordToken; onHear: (i: number) => void }) {
  if (tok.status === 'ok') return <span className="text-ink">{tok.text} </span>;
  const cls =
    tok.status === 'missing'
      ? 'inline-block min-w-[3.2em] rounded-md border-2 border-dashed border-[#E0675A] text-transparent'
      : 'text-[#A3271C] underline decoration-[#E0675A] decoration-wavy decoration-2 underline-offset-[6px]';
  if (tok.goldIndex === null) return <span className={cls}>{tok.text} </span>;
  return (
    <>
      <button type="button" onClick={() => onHear(tok.goldIndex!)} className={`${cls} rounded-md px-0.5 hover:bg-[#FDE8E6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E0675A]`}>
        {tok.status === 'missing' ? '___' : tok.text}
      </button>{' '}
    </>
  );
}

export function TypingTask({
  clip,
  mode,
  intro,
  step,
  chip,
  onDone,
  onFirstInput,
  tag,
}: {
  /** Called once, the first time she types (the real batch uses it to save "started"). */
  onFirstInput?: () => void;
  /** Override the header's practice/real tag (e.g. the refresher on the review step). */
  tag?: 'practice' | 'real' | null;
  clip: Clip;
  mode: 'practice' | 'real';
  intro: PromptKey | null;
  step: number;
  chip?: React.ReactNode;
  onDone: (o: TypingOutcome) => void;
}) {
  const { t, lang, setActions, clips } = useApp();
  const playClip = usePlayClip();
  const prompt = usePrompt(intro ?? 'type_1');
  const speaking = useSpeaking();
  const sub = useSub();
  const [text, setText] = useState('');
  const { slow, toggle: toggleSlow } = useSlow();
  const [played, setPlayed] = useState(false);
  const [tries, setTries] = useState(0);
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState<'great' | 'shown' | 'skipped' | 'submitted' | null>(null);
  const [cantHear, setCantHear] = useState(0);
  const [volumeTip, setVolumeTip] = useState(false);
  const [choice, setChoice] = useState(false);
  const [showPrompt, setShowPrompt] = useState(intro !== null);
  const busy = useRef(false);
  const lastCer = useRef<number | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  // Kannada only: she can type with a Kannada keyboard, or in English letters that turn into Kannada.
  const [typeMode, setTypeMode] = useState<TypeMode>(loadTypeMode);
  const latin = lang === 'kn' && typeMode === 'latin';
  const lex = useMemo(
    () => buildLexicon([...COMMON_KN, ...clips.all.flatMap((c) => [...c.text.split(/\s+/), ...c.distractorWords])]),
    [clips],
  );
  const pending = latin ? pendingWord(text) : '';
  const options = pending ? suggest(pending, lex) : [];
  const switchMode = (m: TypeMode) => {
    setTypeMode(m);
    saveTypeMode(m);
    log('type_mode_changed', { mode: m, via: 'typing_screen' });
    box.current?.focus();
  };
  const pickWord = (w: string) => {
    log('suggestion_picked', { clip: clip.id, typed: pending, word: w });
    onType(text.slice(0, text.length - pending.length) + w + ' ');
    box.current?.focus();
  };
  /** Before Check / Submit: the last word she was typing turns into Kannada too. */
  const finalText = () => {
    if (!latin) return text;
    const v = commitAll(text, lex);
    if (v !== text) setText(v);
    return v;
  };
  useStopOnUnmount();

  const play = (rate = slow ? 0.5 : 1, reason?: string) => {
    setPlayed(true);
    return playClip(clip, { rate, reason });
  };

  useOnMount(async (alive) => {
    if (intro) {
      const r = await prompt.play(intro);
      if (r === 'stopped' || !alive()) return;
      await wait(300);
    }
    if (alive()) void play(1, 'auto');
  });

  // Reviewer-only helpers (desktop reviewers usually can't type Kannada).
  useEffect(() => {
    const words = clip.text.split(' ');
    const swap = clip.distractorWords[0] ?? words[0];
    const mistake = words.map((w, i) => (i === words.length - 1 ? swap : w)).join(' ');
    setActions([
      { label: 'Fill sample answer', run: () => setText(clip.text) },
      { label: 'Fill with one wrong word', run: () => setText(mistake), secondary: true },
    ]);
    return () => setActions([]);
  }, [clip, setActions]);

  const onSlow = () => toggleSlow(clip.id, (r) => void play(r, 'slow_toggle'));

  /**
   * "Can't hear" never skips on its own.
   * 1st press: volume/earphones tip + a slower replay. 2nd press on: she chooses, listen slowly or skip.
   */
  const onCantHear = async () => {
    if (finished) return;
    const n = cantHear + 1;
    setCantHear(n);
    log('cant_hear_pressed', { clip: clip.id, count: n });
    setShowPrompt(true);
    if (n === 1) {
      setVolumeTip(true);
      const r = await prompt.play('cant_hear_1');
      if (r !== 'stopped') await play(0.75, 'cant_hear');
      setVolumeTip(false);
    } else {
      setChoice(true);
      void prompt.play('cant_hear_choice');
    }
  };

  const chooseListen = () => {
    log('cant_hear_choice', { clip: clip.id, choice: 'listen_slowly' });
    setChoice(false);
    void play(0.5, 'cant_hear_slow');
  };

  const chooseSkip = async () => {
    log('cant_hear_choice', { clip: clip.id, choice: 'skip' });
    log('clip_skipped', { clip: clip.id, mode });
    setChoice(false);
    setFinished('skipped');
    const r = await prompt.play('cant_hear_2');
    if (r !== 'stopped') {
      await wait(400);
      onDone({ kind: 'skipped', cer: null, text: '' });
    }
  };

  const hearWord = (i: number) => {
    const w = clip.words[i];
    if (!w) return;
    void playClip(clip, { start: Math.max(0, w.start - 0.08), end: w.end + 0.12, rate: 0.8, reason: 'marked_word' });
  };

  const check = async () => {
    if (busy.current || !text.trim()) return;
    busy.current = true;
    const answer = finalText();
    const r = score(answer, clip.text);
    lastCer.current = r.cer;
    const n = tries + 1;
    setTries(n);
    const slips = r.words.filter((w) => w.status !== 'ok').length;
    log('typing_check', { clip: clip.id, cer: +r.cer.toFixed(3), band: r.band, try: n, slips });
    setResult(r);
    setShowPrompt(true);
    try {
      if (r.band === 'great') {
        setFinished('great');
        await prompt.play('correct_typed');
      } else if (n >= MAX_TRIES) {
        log('answer_shown', { clip: clip.id, tries: n });
        setRevealed(true);
        setFinished('shown');
        await prompt.play('show_answer');
      } else if (r.band === 'almost') {
        await prompt.play('almost');
      } else {
        const res = await prompt.play('retry');
        if (res !== 'stopped') void play(slow ? 0.5 : 1, 'retry');
      }
    } finally {
      busy.current = false;
    }
  };

  const submit = () => {
    if (busy.current || !text.trim()) return;
    busy.current = true;
    const answer = finalText();
    const r = score(answer, clip.text);
    log('real_clip_submitted', { clip: clip.id, cer: +r.cer.toFixed(3), band: r.band, slow_used: slow, cant_hear: cantHear });
    setFinished('submitted');
    onDone({ kind: 'done', cer: r.cer, text: answer });
  };

  const onType = (raw: string) => {
    const v = latin ? commitFinished(raw, lex) : raw;
    if (!text && v) onFirstInput?.();
    setText(v);
    if (result && !finished) setResult(null); // marks go away once she edits
  };

  const band = result?.band;
  const practice = mode === 'practice';

  return (
    <Screen
      header={<LearnHeader title={t('learning')} step={step} tag={tag} speaking={speaking} onAvatar={() => void prompt.play(prompt.key, true)} avatarLabel={t('hearAgain')} />}
      footer={
        finished === 'great' || finished === 'shown' ? (
          <BigButton hint onClick={() => onDone({ kind: 'done', cer: lastCer.current, text })}>
            {t('continue')}
          </BigButton>
        ) : finished === 'skipped' ? null : practice ? (
          <BigButton onClick={check} disabled={!text.trim()} arrow={false}>
            {t('check')}
          </BigButton>
        ) : (
          <BigButton onClick={submit} disabled={!text.trim() || finished === 'submitted'}>
            {t('submit')}
          </BigButton>
        )
      }
    >
      {chip ? <div className="flex items-center justify-between pt-3">{chip}</div> : <div className="pt-1" />}
      {showPrompt && <PromptBubble k={prompt.key} word={prompt.word} onReplay={() => void prompt.play(prompt.key, true)} />}

      <div className="mt-4">
        <AudioControls played={played} playing={speaking} slow={slow} onPlay={() => void play()} onSlow={onSlow} onCantHear={onCantHear} />
      </div>

      {volumeTip && !choice && finished !== 'skipped' && (
        <VolumeTip />
      )}

      {choice && !finished && (
        <div className="mt-3 rounded-xl border-2 border-[#D5E0DD] bg-white p-3 motion-safe:animate-rise" role="group" aria-label={t('stillCantHear')} data-cant-hear-choice>
          <p className="text-[17px] font-semibold text-ink">{t('stillCantHear')}</p>
          <div className="mt-2.5 flex gap-2">
            <button
              type="button"
              onClick={chooseListen}
              className="min-h-[52px] flex-1 rounded-xl bg-teal px-2 text-[15px] font-semibold text-white transition active:scale-[.97] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {t('listenSlowly')}
            </button>
            <button
              type="button"
              onClick={() => void chooseSkip()}
              className="min-h-[52px] flex-1 rounded-xl border-2 border-[#D5E0DD] bg-white px-2 text-[15px] font-semibold text-ink transition active:scale-[.97] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {t('skipClip')}
            </button>
          </div>
          <p className="mt-2 text-[13px] text-ink-soft">{t('skipOk')}</p>
        </div>
      )}

      {finished === 'skipped' ? (
        <p className="mt-5 rounded-xl bg-brand-light px-4 py-4 text-center text-[17px] font-medium text-brand-dark">{t('skipped')}</p>
      ) : (
        <>
          {lang === 'kn' && finished !== 'great' && finished !== 'shown' && finished !== 'submitted' && (
            <div className="mt-4 flex rounded-xl border-2 border-[#D5E0DD] bg-white p-1" role="radiogroup" aria-label={t('modeNative')}>
              {(['native', 'latin'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={typeMode === m}
                  onClick={() => switchMode(m)}
                  className={`min-h-[40px] flex-1 rounded-lg px-2 text-[14px] font-semibold transition ${
                    typeMode === m ? 'bg-teal text-white' : 'text-ink-soft hover:bg-mint-bg'
                  }`}
                >
                  {m === 'native' ? t('modeNative') : t('modeLatin')}
                </button>
              ))}
            </div>
          )}
          <label className={lang === 'kn' ? 'mt-2 block' : 'mt-4 block'}>
            <span className="sr-only">{t('writeHere')}</span>
            <textarea
              ref={box}
              value={text}
              onChange={(e) => onType(e.target.value)}
              lang={latin ? 'en' : lang}
              inputMode="text"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              readOnly={finished === 'great' || finished === 'shown' || finished === 'submitted'}
              placeholder={latin ? t('writeHereLatin') : t('writeHere')}
              rows={3}
              className={`block w-full resize-none rounded-xl border-2 bg-white px-4 py-3 text-[22px] leading-relaxed text-ink outline-none placeholder:text-[17px] placeholder:text-[#9AA5A3] focus:border-brand ${
                band === 'great' ? 'border-brand' : band ? 'border-[#E0A15A]' : 'border-[#C9D6D3]'
              }`}
            />
          </label>

          {options.length > 0 && (
            <div className="mt-2" data-suggestions>
              <div className="flex flex-wrap gap-2">
                {options.map((w, i) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => pickWord(w)}
                    className={`min-h-[44px] rounded-xl border-2 px-3 text-[19px] transition active:scale-[.97] ${
                      i === 0 ? 'border-brand bg-brand-light text-brand-dark' : 'border-[#D5E0DD] bg-white text-ink'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-[13px] text-ink-soft">{t('pickWord')}</p>
            </div>
          )}

          {practice && result && !revealed && (
            <div
              className={`mt-3 rounded-xl px-4 py-3 motion-safe:animate-rise ${
                band === 'great' ? 'bg-brand-light' : band === 'almost' ? 'bg-[#FFF4E2]' : 'bg-[#FDEDEB]'
              }`}
              role="status"
            >
              <p className={`flex items-center gap-2 text-[17px] font-semibold ${band === 'great' ? 'text-brand-dark' : band === 'almost' ? 'text-[#8A5A12]' : 'text-[#A3271C]'}`}>
                {band === 'great' && <Check size={20} />}
                {band === 'great' ? t('great') : band === 'almost' ? t('almost') : t('tryAgain')}
              </p>
              {/* "Almost" shows the marks. "Great" is an exact match, so there is nothing to mark. */}
              {(band === 'almost' || (band === 'great' && result.words.some((w) => w.status !== 'ok'))) && (
                <>
                  <p className="mt-2 text-[20px] leading-[1.9]">
                    {result.words.map((tok, i) => (
                      <DiffWord key={i} tok={tok} onHear={hearWord} />
                    ))}
                  </p>
                  <p className="mt-1 text-[13px] text-ink-soft">{band === 'great' ? t('checkWord') : t('tapMarked')}</p>
                </>
              )}
            </div>
          )}

          {revealed && (
            <div ref={(el) => el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })} className="mt-3 rounded-xl border-2 border-brand bg-white px-4 py-3 motion-safe:animate-rise">
              <p className="text-[13px] font-semibold text-brand-dark">{t('correctAnswer')}</p>
              <p className="mt-1 text-[22px] leading-relaxed text-ink">
                {clip.text}
                <Sub>{sub(clip.gloss)}</Sub>
              </p>
            </div>
          )}
        </>
      )}
    </Screen>
  );
}
