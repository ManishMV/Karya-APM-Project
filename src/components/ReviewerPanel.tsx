import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { ReviewerAction } from '../AppContext';
import type { Lang } from '../content/prompts';
import { MODES, REVIEWER_NOTES, REVIEWER_STEP_COUNT } from '../content/reviewerNotes';
import { downloadSession, subscribe, type LogEvent } from '../lib/events';
import { OUTCOMES, type Outcome } from '../content/reviewSample';
import type { HomeCard } from '../lib/progress';
import type { Review } from '../lib/review';
import { AboutLink } from './Intro';

const CARD_LABEL: Record<HomeCard, string> = {
  fresh: 'Not started',
  training: 'Mid-training',
  trainingDone: 'Training done',
  midBatch: 'Mid-batch',
  checking: 'Submitted, being checked',
  results: 'Results ready',
};

/* Reviewer chrome only (outside the phone). Editorial style: hairlines, square corners, serif titles, mono labels. */

const Label = ({ children }: { children: ReactNode }) => (
  <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-rv-mute">{children}</p>
);

export interface ReviewerControls {
  lang: Lang;
  setLang: (l: Lang) => void;
  subtitles: boolean;
  setSubtitles: (on: boolean) => void;
  restart: () => void;
  /** Reopens the intro screen. */
  onAbout: () => void;
}

function LangSwitch({ lang, setLang }: Pick<ReviewerControls, 'lang' | 'setLang'>) {
  const opt = (l: Lang, label: string) => (
    <button
      type="button"
      role="radio"
      aria-checked={lang === l}
      onClick={() => setLang(l)}
      className={`h-[32px] px-3 text-[13px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rv-blue ${
        lang === l ? 'bg-rv-ink text-white' : 'text-rv-ink hover:bg-rv-bg'
      }`}
    >
      {label}
    </button>
  );
  return (
    <div role="radiogroup" aria-label="App language" className="flex border border-rv-line bg-white">
      {opt('kn', 'ಕನ್ನಡ')}
      {opt('en', 'English')}
    </div>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex items-center gap-2 text-[13px] font-medium text-rv-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rv-blue">
      <span className={`relative h-[18px] w-[32px] border transition-colors ${on ? 'border-rv-blue bg-rv-blue' : 'border-rv-line bg-white'}`}>
        <span className={`absolute top-[2px] h-[12px] w-[12px] transition-all ${on ? 'left-[16px] bg-white' : 'left-[2px] bg-rv-mute'}`} />
      </span>
      {label}
    </button>
  );
}

function RestartButton({ restart }: { restart: () => void }) {
  return (
    <button
      type="button"
      onClick={restart}
      className="flex h-[32px] items-center gap-1.5 border border-rv-line bg-white px-3 text-[13px] font-medium text-rv-ink hover:bg-rv-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rv-blue"
    >
      <span aria-hidden>↺</span> Restart
    </button>
  );
}

export function TopBar(c: ReviewerControls) {
  return (
    <header className="sticky top-0 z-20 h-[60px] border-b border-rv-line bg-white/85 font-ui backdrop-blur">
      <div className="mx-auto flex h-full max-w-[1200px] items-center gap-6 px-6">
        <div className="flex items-center gap-3">
          {/* Logo goes back to the intro, like a site's home link */}
          <a
            href="/"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
              e.preventDefault();
              c.onAbout();
            }}
            aria-label="Learn Hub: back to the intro"
            className="flex items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rv-blue"
          >
          <span className="grid h-7 w-7 place-items-center bg-rv-ink text-white" aria-hidden>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
              <path d="M4 14h3v6H4zM17 14h3v6h-3z" fill="currentColor" />
            </svg>
          </span>
          <span className="font-serif text-[21px] leading-none tracking-[-0.02em] text-rv-ink">Learn Hub</span>
          </a>
          <span className="hidden border-l border-rv-line pl-3 font-mono text-[10.5px] uppercase tracking-[0.08em] text-rv-mute xl:inline">First task · Phase 1</span>
        </div>

        <div className="ml-auto flex items-center gap-4">
          <Label>App language</Label>
          <LangSwitch lang={c.lang} setLang={c.setLang} />
          {c.lang === 'kn' && <Toggle on={c.subtitles} onChange={c.setSubtitles} label="English subtitles" />}
          <span className="h-5 w-px bg-rv-line" aria-hidden />
          <RestartButton restart={c.restart} />
          <AboutLink onClick={c.onAbout} />
        </div>
      </div>
    </header>
  );
}

function stepLabel(step: number) {
  return step === 0 ? 'Home · before the flow' : `Step ${step} of ${REVIEWER_STEP_COUNT}`;
}

function fmtData(e: LogEvent) {
  const d = e.data ?? {};
  const keep = ['key', 'clip', 'round', 'correct', 'attempt', 'cer', 'band', 'try', 'slips', 'on', 'count', 'first_wrong', 'rate', 'reason', 'lang', 'accepted', 'needs_work', 'tip', 'choice', 'card', 'kind', 'outcome', 'to', 'batch', 'clips', 'source'];
  return keep
    .filter((k) => d[k] !== undefined && d[k] !== null)
    .map((k) => `${k}=${typeof d[k] === 'number' && !Number.isInteger(d[k]) ? (d[k] as number).toFixed(2) : String(d[k])}`)
    .join(' ');
}

function EventLog() {
  const [events, setEvents] = useState<LogEvent[]>([]);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const off = subscribe(setEvents);
    return () => {
      off();
    };
  }, []);
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [events.length]);
  const t0 = events[0]?.ts ?? 0;
  return (
    <div ref={box} className="max-h-[220px] min-h-[120px] overflow-y-auto border border-rv-line bg-white font-mono text-[11px] leading-[1.6]" aria-live="polite">
      {events.length === 0 && <p className="p-3 text-rv-mute">No events yet.</p>}
      {events.map((e, i) => (
        <div key={e.id} className={`flex gap-2 border-b border-rv-line/70 px-3 py-1 last:border-0 ${i === events.length - 1 ? 'bg-[#EEF3FD]' : ''}`}>
          <span className="w-11 shrink-0 tabular-nums text-rv-mute">+{((e.ts - t0) / 1000).toFixed(1)}s</span>
          <span className="shrink-0 font-medium text-rv-ink">{e.type}</span>
          <span className="truncate text-rv-mute">{fmtData(e)}</span>
        </div>
      ))}
    </div>
  );
}

export interface PanelProps {
  step: number;
  goTo: (s: number) => void;
  actions: ReviewerAction[];
  placeholder: boolean;
  missingAudio: number;
  /** null = her own answers decide. */
  outcome: Outcome | null;
  setOutcome: (o: Outcome | null) => void;
  /** Review built from her answers (fromAnswers false if she hasn't typed a batch). */
  herAnswers: Review | null;
  card: HomeCard;
  lang: Lang;
}

/** Saved progress (what her home card shows) and, on the results steps, which review outcome to show. */
function StateAndOutcome({ step, outcome, setOutcome, herAnswers, card }: PanelProps) {
  const real = herAnswers?.fromAnswers ? herAnswers : null;
  const acc = real ? real.rows.filter((r) => r.verdict === 'accepted').length : 0;
  const realLabel = OUTCOMES.find((o) => o.key === real?.outcome)?.label;
  // With no batch typed yet, the sample "Pass" is what shows.
  const selected: Outcome | 'answers' = outcome ?? (real ? 'answers' : 'pass');
  const opt = (key: Outcome | 'answers', label: string, range: string, disabled = false) => (
    <button
      key={key}
      type="button"
      role="radio"
      aria-checked={selected === key}
      disabled={disabled}
      onClick={() => setOutcome(key === 'answers' ? null : key)}
      className={`border-r border-rv-line px-2 py-1.5 text-left last:border-r-0 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rv-blue ${
        selected === key ? 'bg-rv-ink text-white' : 'bg-white text-rv-ink hover:bg-rv-bg'
      }`}
    >
      <span className="block text-[13px] font-medium">{label}</span>
      <span className={`block font-mono text-[10px] ${selected === key ? 'text-white/70' : 'text-rv-mute'}`}>{range}</span>
    </button>
  );
  return (
    <div className="border border-rv-line bg-white p-4">
      <div className="flex items-baseline justify-between gap-3">
        <Label>Saved progress</Label>
        <span className="font-mono text-[10.5px] text-rv-mute" data-saved-state={card}>
          home card: {CARD_LABEL[card]}
        </span>
      </div>
      {step >= 8 && (
        <div className="mt-4">
          <Label>Review results</Label>
          <div className="mt-2 grid grid-cols-4 border border-rv-line" role="radiogroup" aria-label="Review outcome">
            {opt('answers', 'Her answers', real ? `${acc}/5 · ${realLabel}` : 'type the 5 clips', !real)}
            {OUTCOMES.map((o) => opt(o.key, o.label, 'sample'))}
          </div>
          <p className="mt-2 text-[12px] text-rv-mute">
            {real
              ? 'These results come from what you typed in the 5 real clips (a clip is accepted only if it is an exact match). Pick a sample to see the other paths.'
              : 'No batch typed yet, so this shows sample data. Type the 5 real clips in Step 7 to get results from your own answers.'}
          </p>
        </div>
      )}
    </div>
  );
}

/** Step 6 only: a gap I found after building the flow, and how I'd close it. Kept apart from the usual notes. */
function TypingGap({ bare = false }: { bare?: boolean }) {
  const skipped: [string, string][] = [
    ['Typing by speaking', 'Speaking the line skips the job. The audio is the work.'],
    ['Fixing a machine-written draft', "Faster. But people accept what's on screen, and mistakes slip through."],
    ['Building our own keyboard', "Works on any phone, but it's one more thing to learn. Only worth it if many phones have no keyboard for their language."],
    ['Tapping words instead of typing', 'Gives away the answer in practice. Real work has no answer to give.'],
    ['Starting with listen-only tasks', "Non-typers could start by checking transcripts, Yes or No. Good idea, but it depends on Karya's task mix, which I can't see."],
  ];
  return (
    <section className={bare ? 'p-4' : 'border border-[#E8C98A] bg-[#FFF7E6] p-4'}>
      {!bare && <Label>A gap I missed at first</Label>}
      <h3 className={`${bare ? '' : 'mt-1.5 '}font-serif text-[19px] leading-snug text-rv-ink`}>Not everyone can type in their own language.</h3>
      <p className="mt-2 text-rv-ink/85">
        I assumed she could type in her own language. Many can't. Their phone comes with an English keyboard by default, so they text in English letters, like "amma". So I added two things:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-rv-ink/85">
        <li>
          <span className="font-medium text-rv-ink">A keyboard check.</span> Before the first clip, she types one word. If she can't, the app switches her to English letters. Nothing to fail.
        </li>
        <li>
          <span className="font-medium text-rv-ink">English letters in, her script out.</span> She types "amma", it shows ಅಮ್ಮ in Kannada. Word suggestions fix loose spelling. The answer is still in her language, so the work doesn't change.
        </li>
      </ul>
      <p className="mt-2 text-[13px] text-rv-mute">See it: switch App language to ಕನ್ನಡ. The prototype shows it in Kannada. The same idea works for Odia, Hindi and other languages.</p>

      <p className="mt-4 font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-rv-mute">What I left out, and why</p>
      <ul className="mt-2 space-y-2.5 text-[13.5px] text-rv-ink/85">
        {skipped.map(([k, v]) => (
          <li key={k}>
            <span className="block font-semibold text-rv-ink">{k}</span>
            {v}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ReviewerPanel(props: PanelProps) {
  const { step, goTo, actions, placeholder, missingAudio } = props;
  // Step 6 in a native language: the typing-gap note replaces the usual notes. In English it sits below them, folded.
  const gapFirst = step === 6 && props.lang !== 'en';
  const n = REVIEWER_NOTES[step];
  return (
    <div className="space-y-6 font-ui text-[14px] leading-relaxed text-rv-ink">
      <div>
        <div className="flex items-center justify-between">
          <Label>{stepLabel(step)}</Label>
          <div className="flex gap-1.5">
            {placeholder && <span className="border border-[#E8C98A] bg-[#FFF7E6] px-1.5 py-px font-mono text-[10px] uppercase tracking-wider text-[#8A5A12]">placeholder audio</span>}
            {missingAudio > 0 && <span className="border border-[#F0B4AD] bg-[#FDEDEB] px-1.5 py-px font-mono text-[10px] uppercase tracking-wider text-[#A3271C]">{missingAudio} file(s) missing</span>}
          </div>
        </div>
        <h2 className="mt-2 font-serif text-[30px] leading-[1.1] tracking-[-0.02em]">{n.title}</h2>

        {/* jump to any step while reviewing */}
        {/* Jump to any step. Chip number = "Step N" label = screen shown. Grouped by mode. */}
        <nav className="mt-4 flex gap-1.5" aria-label="Jump to step">
          {[
            { label: '', steps: [0] },
            ...MODES.map((m) => ({ label: m.short, steps: m.steps })),
          ].map((g) => (
            <div key={g.label || 'home'} style={{ flex: `${g.label ? g.steps.length : 1.6} 1 0` }}>
              <div className="mb-1 h-3 font-mono text-[9.5px] uppercase tracking-[0.1em] text-rv-mute">{g.label}</div>
              <div className="flex border border-rv-line bg-white">
                {g.steps.map((i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={i === step ? 'step' : undefined}
                    aria-label={i === 0 ? 'Home' : `Step ${i}`}
                    className={`h-8 flex-1 border-r border-rv-line font-mono text-[12px] last:border-r-0 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rv-blue ${
                      i === step ? 'bg-rv-ink text-white' : 'text-rv-mute hover:bg-rv-bg hover:text-rv-ink'
                    }`}
                  >
                    {i === 0 ? 'Home' : i}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {gapFirst && <TypingGap />}

      <StateAndOutcome {...props} />

      {!gapFirst && (
      <dl className="grid gap-px border border-rv-line bg-rv-line">
        {[
          ['What she sees', n.sees],
          ['What she hears', n.hears],
        ].map(([k, v]) => (
          <div key={k} className="bg-white p-4">
            <dt>
              <Label>{k}</Label>
            </dt>
            <dd className="mt-1.5 text-rv-ink/85">{v}</dd>
          </div>
        ))}
        <div className="bg-white p-4">
          <dt>
            <Label>Why I built it this way</Label>
          </dt>
          <dd className="mt-1.5 font-serif text-[17px] leading-[1.45] text-rv-ink">{n.why}</dd>
        </div>
      </dl>
      )}

      {step === 6 && !gapFirst && (
        <details className="group border border-[#E8C98A] bg-[#FFF7E6]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
            <span>
              <Label>A gap I missed at first</Label>
              <span className="mt-1 block font-serif text-[16px] leading-snug text-rv-ink">For workers whose first language isn't English</span>
            </span>
            <span className="shrink-0 text-rv-mute transition-transform group-open:rotate-180" aria-hidden>▾</span>
          </summary>
          <div className="border-t border-[#E8C98A]">
            <TypingGap bare />
          </div>
        </details>
      )}

      {step === 7 && (
        <p className="border-l-2 border-rv-blue pl-3 text-[13px] text-rv-mute">
          No money is shown here on purpose. I don't know Karya's pay scheme, so the prototype celebrates the submission instead of an amount.
        </p>
      )}
      {step === 9 && (
        <p className="border-l-2 border-[#E8C98A] pl-3 text-[13px] text-rv-mute">
          The verdicts come from what was typed in the 5 real clips: a clip is accepted only on an exact match. In the real product, people review the clips. The tip is not hard-coded: the app classifies the wrong words and picks the most common mistake. The samples above show each path without typing.
        </p>
      )}

      {actions.length > 0 && (
        <div>
          <Label>Reviewer helpers</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            {actions.map((a) => (
              <button
                key={a.label}
                type="button"
                onClick={a.run}
                className={`h-[34px] px-3 text-[13px] font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rv-blue ${
                  a.secondary ? 'border border-rv-line bg-white text-rv-ink hover:bg-rv-bg' : 'bg-rv-blue text-white hover:bg-rv-blueDark'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* The instrumentation behind "How I'd measure it". Folded by default to keep the notes short. */}
      <details className="group border border-rv-line bg-white">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 hover:bg-rv-bg focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rv-blue [&::-webkit-details-marker]:hidden">
          <span>
            <Label>What gets logged</Label>
            <span className="mt-1 block text-[12.5px] text-rv-mute">{n.logs.join(' · ')}</span>
          </span>
          <span className="shrink-0 text-rv-mute transition-transform group-open:rotate-180" aria-hidden>
            ▾
          </span>
        </summary>
        <div className="border-t border-rv-line p-3">
          <EventLog />
          <button
            type="button"
            onClick={downloadSession}
            className="mt-3 flex h-[38px] w-full items-center justify-center gap-2 border border-rv-line bg-white text-[14px] font-medium text-rv-ink transition-colors hover:bg-rv-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rv-blue"
          >
            Download session JSON <span aria-hidden>↓</span>
          </button>
        </div>
      </details>
    </div>
  );
}

/** Mobile: a small "i" tab opens the reviewer notes (and switches) in a bottom sheet. */
export function MobileReviewer(props: PanelProps & ReviewerControls) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open reviewer notes"
        className="fixed right-0 top-1/2 z-30 grid h-11 w-8 -translate-y-1/2 place-items-center rounded-l-lg bg-rv-ink/80 font-serif text-[18px] italic text-white shadow-lg backdrop-blur"
      >
        i
      </button>
      {open && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end bg-rv-ink/40" onClick={() => setOpen(false)}>
          <div className="max-h-[85dvh] overflow-y-auto bg-rv-bg px-4 pb-8 pt-3 shadow-2xl motion-safe:animate-rise" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Reviewer notes">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-serif text-[20px] text-rv-ink">Reviewer notes</span>
              <button type="button" onClick={() => setOpen(false)} className="h-9 border border-rv-line bg-white px-3 font-ui text-[13px] font-medium text-rv-ink">
                Close
              </button>
            </div>
            <div className="mb-5 flex flex-wrap items-center gap-3 font-ui">
              <LangSwitch lang={props.lang} setLang={props.setLang} />
              {props.lang === 'kn' && <Toggle on={props.subtitles} onChange={props.setSubtitles} label="English subtitles" />}
              <RestartButton
                restart={() => {
                  setOpen(false);
                  props.restart();
                }}
              />
              <AboutLink
                onClick={() => {
                  setOpen(false);
                  props.onAbout();
                }}
              />
            </div>
            <ReviewerPanel
              {...props}
              goTo={(s) => {
                setOpen(false);
                props.goTo(s);
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
