import { useMemo, useState } from 'react';
import { useApp, useOnMount, usePlayClip, useSay, useSpeaking, useStopOnUnmount, useSub, wait } from '../AppContext';
import type { PromptKey } from '../content/prompts';
import type { Outcome } from '../content/reviewSample';
import type { Review } from '../lib/review';
import type { StringKey } from '../content/strings';
import { Avatar } from '../components/Avatar';
import { Check, Download, Pencil } from '../components/Icons';
import { PromptBubble, usePrompt } from '../components/PromptBubble';
import { DiffWord, TypingTask } from '../components/TypingTask';
import { BigButton, LearnHeader, Screen, Sub } from '../components/ui';
import { log } from '../lib/events';
import { mostCommonMistake, wordDiff, type MistakeKind } from '../lib/score';
import { downloadCertificate } from '../lib/certificate';

const OPENING: Record<Outcome, PromptKey> = { pass: 'review_pass', almost: 'review_almost', practice: 'review_practice' };

type Phase = 'results' | 'certificate' | 'refresher' | 'second';

/**
 * The trial batch comes back. The outcome comes from what she typed in the 5 real clips
 * (a reviewer-only switch can show sample data for each path instead):
 *  Pass (4–5/5)          → certificate unlocked, full access to transcription projects
 *  Almost (2–3/5)        → her most common mistake explained → 2-clip refresher → second trial batch
 *  Needs practice (0–1/5) → back to guided practice, coordinator will call
 * Never says "failed", and never suggests she loses work already done.
 */
export default function Step9Review() {
  const { review } = useApp();
  const [phase, setPhase] = useState<Phase>('results');
  const [refIdx, setRefIdx] = useState(0);
  const { clips } = useApp();

  if (phase === 'certificate') return <Certificate />;
  if (phase === 'second') return <SecondTrial />;
  if (phase === 'refresher') {
    const clip = clips.refresher[refIdx];
    return (
      <RefresherClip
        key={clip.id}
        idx={refIdx}
        onDone={() => {
          if (refIdx + 1 < clips.refresher.length) setRefIdx(refIdx + 1);
          else {
            log('refresher_completed', { clips: clips.refresher.length });
            setPhase('second');
          }
        }}
      />
    );
  }
  return <Results key={`${review.outcome}-${review.fromAnswers}`} review={review} onNext={(p) => setPhase(p)} />;
}

function Results({ review, onNext }: { review: Review; onNext: (p: Phase) => void }) {
  const { outcome } = review;
  const { t, clips, goTo, progress, updateProgress } = useApp();
  const playClip = usePlayClip();
  const speaking = useSpeaking();
  const sub = useSub();
  useStopOnUnmount();

  const rows = useMemo(
    () =>
      review.rows.flatMap((r) => {
        const clip = clips.all.find((c) => c.id === r.clipId);
        return clip ? [{ ...r, clip }] : [];
      }),
    [clips, review],
  );
  const accepted = rows.filter((r) => r.verdict === 'accepted').length;
  const needsWork = rows.length - accepted;
  const mistake: MistakeKind | null = useMemo(
    () => mostCommonMistake(rows.filter((r) => r.verdict === 'needs_work' && !r.skipped && r.typed).map((r) => ({ answer: r.typed!, gold: r.clip.text }))),
    [rows],
  );
  // Pass and Almost get one specific tip. Needs practice gets help from a person instead.
  // (A clean 5/5 needs no tip.)
  const tipKey: PromptKey | null = outcome === 'practice' || !mistake ? null : `tip_${mistake}`;
  const opening = OPENING[outcome];

  const prompt = usePrompt(opening);
  const [tipShown, setTipShown] = useState(false);

  const speakAll = async (replay: boolean) => {
    const r = await prompt.play(opening, replay);
    if (r === 'stopped' || !tipKey) return;
    await wait(350);
    setTipShown(true);
    await prompt.play(tipKey, replay);
  };

  useOnMount(async (alive) => {
    // Passing earns the one transcription certificate. Seeing Pass again never makes a second one.
    if (outcome === 'pass' && !progress.certificateAt) {
      updateProgress({ certificateAt: Date.now() });
      log('certificate_earned', { source: review.fromAnswers ? 'her_answers' : 'sample' });
    }
    log('results_opened', { outcome, accepted, needs_work: needsWork, tip: mistake, source: review.fromAnswers ? 'her_answers' : 'sample' });
    if (alive()) await speakAll(false);
  });

  const footer =
    outcome === 'pass' ? (
      <BigButton onClick={() => onNext('certificate')} hint>
        {t('seeCertificate')}
      </BigButton>
    ) : outcome === 'almost' ? (
      <BigButton onClick={() => onNext('refresher')} hint>
        {t('practiseThis')}
      </BigButton>
    ) : (
      <BigButton
        onClick={() => {
          log('practice_again', { to_step: 6 });
          goTo(6);
        }}
        hint
      >
        {t('practiseAgain')}
      </BigButton>
    );

  return (
    <Screen
      header={<LearnHeader title={t('reviewTitle')} step={9} speaking={speaking} onAvatar={() => void speakAll(true)} avatarLabel={t('hearAgain')} />}
      footer={footer}
    >
      <div className="flex items-center justify-between pt-3">
        <span className="rounded-full bg-pill-bg px-3 py-1 text-[14px] font-semibold text-pill">{t('yesterday')}</span>
      </div>

      <PromptBubble k={opening} word={prompt.key === opening ? prompt.word : -1} onReplay={() => void prompt.play(opening, true)} />

      {/* Almost: name her specific mistake before the tip */}
      {outcome === 'almost' && mistake && (
        <p className="mt-3 rounded-xl bg-[#FFF4E2] px-3 py-2 text-[15px] text-[#8A5A12]" data-mistake-kind={mistake}>
          <span className="block text-[12px] font-semibold uppercase tracking-wide">{t('yourMistake')}</span>
          <span className="font-semibold">{t(`mk_${mistake}` as StringKey)}</span>
        </p>
      )}

      {tipShown && tipKey && (
        <section className="mt-3 rounded-2xl border-2 border-brand-soft bg-brand-light px-3 pb-3 pt-2.5 motion-safe:animate-rise" data-tip={mistake ?? 'none'}>
          <p className="px-1 text-[13px] font-semibold text-brand-dark">{t('tipTitle')}</p>
          <PromptBubble k={tipKey} word={prompt.key === tipKey ? prompt.word : -1} onReplay={() => void prompt.play(tipKey, true)} />
        </section>
      )}

      {/* Needs practice: a person helps, and nothing already done is lost */}
      {outcome === 'practice' && (
        <section className="mt-3 rounded-2xl bg-white p-4 shadow-sm" data-practice-note>
          <p className="text-[18px] font-semibold text-teal">{t('practiseMore')}</p>
          <p className="mt-1 text-[15px] text-ink">{t('coordinatorCall')}</p>
          <p className="mt-2 text-[14px] text-ink-soft">{t('workCounts')}</p>
        </section>
      )}

      <section className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
        <p className="text-[15px] font-semibold text-ink">{t('reviewedOf')}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="flex items-center gap-1.5 rounded-full bg-brand-light px-3 py-1 text-[14px] font-semibold text-brand-dark">
            <Check size={16} /> {accepted} {t('accepted')}
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-[#FFF4E2] px-3 py-1 text-[14px] font-semibold text-[#8A5A12]">
            <Pencil size={16} /> {needsWork} {t('needsWork')}
          </span>
        </div>

        <ol className="mt-2 divide-y divide-[#E3ECEA]">
          {rows.map((r, i) => {
            const ok = r.verdict === 'accepted';
            const diff = !ok && !r.skipped && r.typed !== undefined ? wordDiff(r.typed, r.clip.text) : null;
            const hearWord = (gi: number) => {
              const w = r.clip.words[gi];
              if (w) void playClip(r.clip, { start: Math.max(0, w.start - 0.08), end: w.end + 0.12, rate: 0.8, reason: 'review_word' });
            };
            return (
              <li key={r.clipId} className="py-2.5" data-verdict={r.verdict}>
                <div className="flex items-center gap-3">
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${ok ? 'bg-brand text-white' : 'bg-[#F2B233] text-teal-dark'}`} aria-hidden>
                    {ok ? <Check size={16} /> : <Pencil size={16} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium text-ink">
                      {t('clip')} {i + 1}
                    </span>
                    <span className={`block text-[13px] ${ok ? 'text-brand-dark' : 'font-semibold text-[#8A5A12]'}`}>{ok ? t('accepted') : t('needsWork')}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => void playClip(r.clip, { reason: 'review_clip' })}
                    aria-label={`${t('play')} ${t('clip')} ${i + 1}`}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-teal text-white transition active:scale-95"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
                      <path d="M8 5v14l11-7z" fill="currentColor" />
                    </svg>
                  </button>
                </div>
                {!ok && r.skipped && (
                  <div className="mt-2.5 rounded-xl bg-[#FFF8EC] px-3 py-2.5">
                    <p className="text-[13px] font-semibold text-[#8A5A12]">{t('skippedClip')}</p>
                    <p className="mt-1.5 text-[12px] font-semibold text-brand-dark">{t('correctAnswer')}</p>
                    <p className="mt-0.5 text-[19px] leading-relaxed text-ink">
                      {r.clip.text}
                      <Sub>{sub(r.clip.gloss)}</Sub>
                    </p>
                  </div>
                )}
                {diff && (
                  <div className="mt-2.5 rounded-xl bg-[#FFF8EC] px-3 py-2.5">
                    <p className="text-[12px] font-semibold text-[#8A5A12]">{t('youWrote')}</p>
                    <p className="mt-0.5 text-[19px] leading-[1.9]">
                      {diff.map((tok, k) => (
                        <DiffWord key={k} tok={tok} onHear={hearWord} />
                      ))}
                    </p>
                    <p className="mt-1.5 text-[12px] font-semibold text-brand-dark">{t('correctAnswer')}</p>
                    <p className="mt-0.5 text-[19px] leading-relaxed text-ink">
                      {r.clip.text}
                      <Sub>{sub(r.clip.gloss)}</Sub>
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </Screen>
  );
}

/** Pass: certificate unlocked, full access to transcription projects. */
function Certificate() {
  const { t, lang, goTo } = useApp();
  const say = useSay();
  const speaking = useSpeaking();
  useStopOnUnmount();
  useOnMount(() => void say('certificate_1'));

  return (
    <Screen
      header={<LearnHeader title={t('certUnlocked')} step={9} avatar={false} />}
      footer={
        <>
          <BigButton
            variant="outline"
            arrow={false}
            onClick={() => {
              log('certificate_downloaded', { lang });
              downloadCertificate({ name: t('workerName'), skill: t('certFor'), lang, title: t('certUnlocked') });
            }}
          >
            <span className="flex items-center gap-2">
              <Download size={20} /> {t('downloadCert')}
            </span>
          </BigButton>
          <BigButton onClick={() => goTo(0)} hint>
            {t('backHome')}
          </BigButton>
        </>
      }
      pattern
    >
      <div className="flex flex-col items-center pt-6 text-center" data-phase="certificate">
        <div className="w-full rounded-2xl border-4 border-double border-[#F2B233] bg-white px-5 py-6 shadow-[0_8px_24px_rgba(10,58,59,.12)] motion-safe:animate-pop">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-teal text-[#F2B233]">
            <Check size={34} />
          </div>
          <p className="mt-3 text-[22px] font-bold text-teal">{t('certUnlocked')}</p>
          <p className="mt-1 text-[18px] font-medium text-ink">{t('workerName')}</p>
          <p className="text-[15px] text-ink-soft">{t('certFor')}</p>
        </div>
        <p className="mt-4 max-w-[290px] text-[16px] text-ink">{t('certSub')}</p>
        <p className="mt-2 max-w-[290px] text-[13px] text-ink-soft" data-cert-hint>{t('certSavedHint')}</p>
        <div className="mt-3">
          <Avatar size={60} speaking={speaking} />
        </div>
      </div>
    </Screen>
  );
}

/** Almost: two short practice clips on her mistake type, with full help. */
function RefresherClip({ idx, onDone }: { idx: number; onDone: () => void }) {
  const { t, clips } = useApp();
  return (
    <TypingTask
      clip={clips.refresher[idx]}
      mode="practice"
      intro={idx === 0 ? 'refresher_1' : null}
      step={9}
      tag="practice"
      chip={
        <span className="rounded-full border-2 border-pill bg-pill-bg px-3 py-0.5 text-[14px] font-semibold text-pill">
          {t('refresherChip')} {idx + 1}/{clips.refresher.length}
        </span>
      }
      onDone={onDone}
    />
  );
}

/** Almost, after the refresher: a second trial batch, same rules. */
function SecondTrial() {
  const { t, goTo } = useApp();
  const say = useSay();
  const speaking = useSpeaking();
  useStopOnUnmount();
  useOnMount(() => {
    log('second_trial_offered', { batch: 2 });
    void say('second_trial_1');
  });

  return (
    <Screen
      header={<LearnHeader title={t('reviewTitle')} step={9} avatar={false} />}
      footer={
        <BigButton onClick={() => goTo(7)} hint>
          {t('startTrial')}
        </BigButton>
      }
      pattern
    >
      <div className="flex min-h-full flex-col items-center justify-center gap-4 py-6 text-center" data-phase="second">
        <Avatar size={96} speaking={speaking} />
        <p className="text-[22px] font-bold text-teal">{t('secondTrialTitle')}</p>
        <p className="max-w-[290px] text-[16px] text-ink">{t('secondTrialSub')}</p>
        <p className="max-w-[290px] rounded-xl bg-pill-bg px-3 py-2 text-[14px] text-teal">{t('workCounts')}</p>
      </div>
    </Screen>
  );
}
