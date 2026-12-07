import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import { Ctx, resetClipPlays, type AppCtx, type ReviewerAction } from './AppContext';
import { INTRO_KEYS, type Lang, type PromptKey } from './content/prompts';
import { STRINGS } from './content/strings';
import { REVIEWER_NOTES } from './content/reviewerNotes';
import { audio, preload, promptSrc } from './lib/audio';
import { buildClipSet, loadManifest, type ClipEntry, type ClipSet } from './lib/clips';
import { log, setStep as setLogStep, startSession } from './lib/events';
import { homeCard, loadProgress, progressForStep, resetProgress, resumeStep, saveProgress, type Progress } from './lib/progress';
import type { Outcome } from './content/reviewSample';
import { buildReview } from './lib/review';
import { RecapBar } from './components/RecapBar';
import { PhoneFrame, usePhoneScale } from './components/PhoneFrame';
import { MobileReviewer, ReviewerPanel, TopBar } from './components/ReviewerPanel';
import { Intro, introPending, markIntroSeen } from './components/Intro';
import Step0Home from './steps/Step0Home';
import Step1Intro from './steps/Step1Intro';
import Step2Watch from './steps/Step2Watch';
import Step3Mistakes from './steps/Step3Mistakes';
import Step4Match from './steps/Step4Match';
import Step5Tiles from './steps/Step5Tiles';
import Step6Typing from './steps/Step6Typing';
import Step7Real from './steps/Step7Real';
import Step8NextDay from './steps/Step8NextDay';
import Step9Review from './steps/Step9Review';

const WALK = '#walkthrough';
const ABOUT = '#about';
/** Which view the URL asks for. A bare URL shows the intro only to first-time visitors. */
function introFromUrl(): boolean {
  if (location.hash === WALK) return false;
  if (location.hash === ABOUT) return true;
  return introPending();
}

const STEPS: ComponentType[] = [Step0Home, Step1Intro, Step2Watch, Step3Mistakes, Step4Match, Step5Tiles, Step6Typing, Step7Real, Step8NextDay, Step9Review];
const LAST = STEPS.length - 1;

/** Audio each step needs, so the step before can warm the cache. */
const FEEDBACK: PromptKey[] = ['correct', 'almost', 'retry'];
function assetsFor(step: number, lang: Lang, c: ClipSet): string[] {
  const p = (keys: PromptKey[]) => keys.flatMap((k) => [promptSrc(lang, k), promptSrc(lang, k).replace(/\.mp3$/, '.json')]);
  switch (step) {
    case 1: return p(INTRO_KEYS);
    case 2: return [...p(['learn_1', 'controls_replay', 'controls_slow', 'controls_canthear', 'cant_hear_1']), c.demo.src];
    case 3: return [...p(['mistakes_intro', 'mistake_1', 'mistake_2', 'mistake_3']), c.demo.src];
    case 4: return [...p(['match_1', 'cant_hear_1', ...FEEDBACK]), ...c.match.map((x) => x.src)];
    case 5: return [...p(['tiles_1']), c.tiles.src];
    case 6: return [...p(['type_1', 'correct_typed', 'almost', 'retry', 'show_answer', 'cant_hear_1', 'cant_hear_choice', 'cant_hear_2']), ...c.typing.map((x) => x.src)];
    case 7: return [...p(['real_1', 'checking_1']), ...c.realBatch.map((x) => x.src)];
    case 8: return p(['home_2']);
    case 9: return [
      ...p(['review_pass', 'review_almost', 'review_practice', 'certificate_1', 'refresher_1', 'second_trial_1', 'correct_typed', 'almost', 'retry']),
      ...p(['tip_wrong_script', 'tip_vowel_sign', 'tip_missing_word', 'tip_spelling', 'tip_extra_word']),
      ...c.refresher.map((x) => x.src),
    ];
    default: return [];
  }
}

const LANG_KEY = 'learnhub.lang';
function initialLang(): Lang {
  try {
    const v = localStorage.getItem(LANG_KEY);
    if (v === 'en' || v === 'kn') return v;
  } catch {
    /* ignore */
  }
  return 'kn';
}

function useIsDesktop() {
  const q = '(min-width: 1024px)';
  const [m, setM] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return m;
}

const TOP_BAR = 60;
const PAD_Y = 48; // breathing room above and below the phone

export default function App() {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [subtitles, setSubtitles] = useState(false);
  const [step, setStep] = useState(0);
  const [nonce, setNonce] = useState(0);
  const [entries, setEntries] = useState<ClipEntry[] | null>(null);
  const [actions, setActions] = useState<ReviewerAction[]>([]);
  const [missingAudio, setMissingAudio] = useState(0);
  // Saved progress (survives closing the app) and the reviewer-only outcome switch for the review step.
  const [progress, setProgressState] = useState<Progress>(loadProgress);
  // null = results come from her own answers.
  const [outcomeOverride, setOutcomeState] = useState<Outcome | null>(null);
  // Step she resumed into from the home card, for the one-line "welcome back" recap.
  const [recap, setRecap] = useState<number | null>(null);
  const isDesktop = useIsDesktop();
  const [intro, setIntro] = useState(introFromUrl);
  const scale = usePhoneScale(TOP_BAR + PAD_Y);

  useEffect(() => {
    startSession(lang);
    loadManifest().then(setEntries).catch(() => setEntries([]));
    const off = audio.onMissing(() => setMissingAudio(audio.missing.size));
    return () => {
      off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Intro and walkthrough each get a URL, so the browser's back/forward buttons move between them.
  useEffect(() => {
    if (!introFromUrl() && location.hash !== WALK) history.replaceState(null, '', WALK);
    const onPop = () => {
      audio.stop();
      setIntro(location.hash !== WALK);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Log each step start (re-fires on language switch / restart, which restart the step).
  useEffect(() => {
    setLogStep(step);
    log('step_started', { name: REVIEWER_NOTES[step]?.title, lang });
  }, [step, nonce, lang]);

  useEffect(() => {
    if (step > 0) setProgressState((p) => saveProgress(progressForStep(step, p)));
    if (step !== recap) setRecap(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const updateProgress = useCallback((patch: Partial<Progress>) => {
    // A newly submitted batch is reviewed from her answers, not a sample the reviewer picked earlier.
    if (patch.batch === 'submitted' && patch.answers === undefined) setOutcomeState(null);
    setProgressState(saveProgress(patch));
  }, []);

  const next = useCallback(() => {
    log('step_completed', { name: REVIEWER_NOTES[step]?.title });
    audio.stop();
    setStep((s) => Math.min(s + 1, LAST));
  }, [step]);

  const goTo = useCallback((s: number) => {
    audio.stop();
    audio.unlock(); // reviewer click counts as the gesture
    setStep(s);
    setNonce((n) => n + 1);
  }, []);

  /** Home card tap: pick up where she left off. Training gets a one-line recap. */
  const resume = useCallback(() => {
    const p = loadProgress();
    const to = resumeStep(p);
    if (to === null) return;
    log('app_resumed', { card: homeCard(p), to });
    audio.stop();
    setRecap(homeCard(p) === 'training' && to > 1 ? to : null);
    setStep(to);
    setNonce((n) => n + 1);
  }, []);

  const setOutcome = useCallback((o: Outcome | null) => {
    setOutcomeState(o);
    log('reviewer_outcome', { outcome: o ?? 'her_answers' });
    setNonce((n) => n + 1);
  }, []);

  const restart = useCallback(() => {
    audio.stop();
    resetClipPlays();
    resetProgress();
    setOutcomeState(null);
    setProgressState(loadProgress());
    setRecap(null);
    startSession(lang);
    setStep(0);
    setNonce((n) => n + 1);
  }, [lang]);

  const switchLang = (l: Lang) => {
    if (l === lang) return;
    audio.stop();
    audio.unlock();
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      /* ignore */
    }
    setLang(l);
    if (l === 'en') setSubtitles(false);
    log('language_selected', { lang: l, via: 'reviewer_switch' });
    setNonce((n) => n + 1);
  };

  const clips = useMemo(() => (entries && entries.length ? buildClipSet(entries, lang) : null), [entries, lang]);

  // Preload one step ahead (and the current step, in case we arrived via language switch or a jump).
  useEffect(() => {
    if (clips) preload([...assetsFor(step, lang, clips), ...assetsFor(step + 1, lang, clips)]);
  }, [step, lang, clips]);

  const ctx: AppCtx | null = useMemo(
    () =>
      clips && {
        lang,
        subtitles,
        t: (k) => STRINGS[lang][k],
        clips,
        next,
        goHome: restart,
        goTo,
        setActions,
        progress,
        updateProgress,
        resume,
        review: buildReview(progress.answers, clips.realBatch, lang, outcomeOverride),
      },
    [clips, lang, subtitles, next, restart, goTo, progress, updateProgress, resume, outcomeOverride],
  );

  const StepView = STEPS[step];
  const app = ctx ? (
    <Ctx.Provider value={ctx}>
      <div className="flex h-full flex-col" lang={lang}>
        {recap === step && <RecapBar step={step} onClose={() => setRecap(null)} />}
        <div key={`${step}-${nonce}-${lang}`} className="relative min-h-0 flex-1 overflow-hidden">
          <StepView />
        </div>
      </div>
    </Ctx.Provider>
  ) : (
    <div className="grid h-full place-items-center bg-mint-bg text-ink-soft">{entries ? 'Could not load clips.' : '…'}</div>
  );

  const placeholder = !!clips?.all.some((c) => c.placeholder);
  const openIntro = () => {
    audio.stop();
    history.pushState({ fromWalkthrough: true }, '', ABOUT);
    setIntro(true);
    window.scrollTo(0, 0);
  };
  const controls = { lang, setLang: switchLang, subtitles, setSubtitles, restart, onAbout: openIntro };
  const panel = {
    step,
    goTo,
    actions,
    placeholder,
    missingAudio,
    outcome: outcomeOverride,
    setOutcome,
    herAnswers: clips ? buildReview(progress.answers, clips.realBatch, lang, null) : null,
    card: homeCard(progress),
  };

  if (intro) {
    return (
      <Intro
        onStart={() => {
          markIntroSeen();
          goTo(0);
          // Opened from the walkthrough: step back to it, so history doesn't pile up.
          if (history.state?.fromWalkthrough) history.back();
          else history.pushState(null, '', WALK);
          setIntro(false);
        }}
      />
    );
  }

  if (!isDesktop) {
    return (
      <div className="h-[100dvh] bg-mint-bg">
        {app}
        <MobileReviewer {...controls} {...panel} />
      </div>
    );
  }

  const phoneH = 764 * scale;
  return (
    <div
      className="min-h-full bg-rv-bg"
      style={{ backgroundImage: 'linear-gradient(#ECEDF0 1px, transparent 1px), linear-gradient(90deg, #ECEDF0 1px, transparent 1px)', backgroundSize: '48px 48px' }}
    >
      <TopBar {...controls} />
      <main className="mx-auto flex max-w-[1200px] items-start justify-center gap-12 px-6" style={{ paddingTop: PAD_Y / 2, paddingBottom: PAD_Y / 2 }}>
        <PhoneFrame scale={scale}>{app}</PhoneFrame>
        <aside className="w-[420px] shrink-0 overflow-y-auto border border-rv-line bg-rv-bg/95 p-6" style={{ height: phoneH }}>
          <ReviewerPanel {...panel} />
        </aside>
      </main>
    </div>
  );
}
